import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { publicWorkspacePackages } from './public-packages.mjs';
import { mergeIntegrationLineHits, mergePackageCoverage } from './coverage-merge.mjs';

/** Merge public package LCOV with compatible line observations from packaged consumers. */
export function writeWorkspaceCoverage({
  root = process.cwd(),
  integrationReports,
  packageTestCommand,
}) {
  const publicPackages = publicWorkspacePackages(root);
  const reports = [];
  const missing = [];
  for (const { manifest, sourceRoot } of publicPackages) {
    const filename = path.join(sourceRoot, 'coverage/lcov.info');
    if (existsSync(filename)) {
      reports.push({ report: readFileSync(filename, 'utf8'), sourceRoot });
    } else {
      missing.push(manifest.name);
    }
  }
  assert.equal(
    missing.length,
    0,
    `Missing package LCOV reports for ${missing.join(', ')}. Run ${packageTestCommand} first.`,
  );
  assert.ok(reports.length, `No package LCOV reports found; run ${packageTestCommand} first`);
  const packages = mergePackageCoverage(reports, root);
  const supplemental = integrationReports.filter(({ file }) => existsSync(file)).map(({ file, sourceRoot }) => ({
    report: readFileSync(file, 'utf8'),
    sourceRoot,
  }));
  const merged = mergeIntegrationLineHits(packages.report, supplemental, root);
  assert.match(merged.report, /^SF:/m, 'Merged coverage has no source records');
  mkdirSync(path.join(root, 'coverage'), { recursive: true });
  writeFileSync(path.join(root, 'coverage/lcov.info'), merged.report);
  console.log(
    `Supplemented ${merged.matched} integration line records. ${merged.unmapped} additional line records remain in the integration artifacts. ${packages.incompatibleBranches} branch maps and ${packages.incompatibleFunctions} function maps differ from their owner and contribute line hits only.`,
  );
  return merged;
}
