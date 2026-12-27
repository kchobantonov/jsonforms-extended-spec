import { execFileSync, spawnSync } from 'node:child_process';
import {
  copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import assert from 'node:assert/strict';

const { values } = parseArgs({ options: {
  fallow: { type: 'string' },
  check: { type: 'boolean' },
} });
const projects = fileURLToPath(new URL('../../', import.meta.url));
const fallow = resolve(values.fallow ??
  join(projects, 'jsonforms-extended-core/node_modules/.bin/fallow'));
const snapshot = mkdtempSync(join(tmpdir(), 'jsonforms-renderer-fallow-'));
const extensions = new Set([
  '.js', '.cjs', '.mjs', '.jsx', '.ts', '.tsx', '.cts', '.mts',
  '.svelte', '.vue', '.css', '.html', '.astro',
]);
const config = { ignorePatterns: [], duplicates: { ignore: [] } };
const largeFiles = [];

for (const [name, directory] of [
  ['react', 'jsonforms-react-renderers'],
  ['svelte', 'jsonforms-svelte'],
]) {
  const checkout = join(projects, directory);
  const projectConfig = JSON.parse(readFileSync(join(checkout, '.fallowrc.json'), 'utf8'));
  config.ignorePatterns.push(...(projectConfig.ignorePatterns ?? []).map(path => name + '/' + path));
  config.duplicates.ignore.push(...(projectConfig.duplicates?.ignore ?? []).map(path => name + '/' + path));
  const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], {
    cwd: checkout, encoding: 'utf8',
  });
  for (const path of new Set(files.split('\0'))) {
    if (!extensions.has(extname(path))) continue;
    const source = join(checkout, path);
    if (!statSync(source, { throwIfNoEntry: false })?.isFile()) continue;
    const relativePath = name + '/' + path;
    const target = join(snapshot, relativePath);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(source, target);
    if (path.includes('/src/')) {
      const lines = readFileSync(source, 'utf8').replace(/\n$/, '').split('\n').length;
      if (lines >= 400) largeFiles.push({ path: relativePath, lines });
    }
  }
}

const report = join(snapshot, 'dupes.json');
writeFileSync(join(snapshot, '.fallowrc.json'), JSON.stringify(config, null, 2) + '\n');
writeFileSync(join(snapshot, 'large-files.json'), JSON.stringify(
  largeFiles.sort((left, right) => right.lines - left.lines || left.path.localeCompare(right.path)),
  null, 2,
) + '\n');
console.log(snapshot);
let run;
try {
  run = spawnSync(fallow, [
    '--root', snapshot, 'dupes', '--no-cache', '--format', 'json',
    '--no-fragments', '--output-file', report,
  ], { stdio: 'inherit' });
} finally {
  for (const name of ['react', 'svelte']) {
    rmSync(join(snapshot, name), { recursive: true, force: true });
  }
}
if (run.error) throw run.error;
assert.equal(run.status, 0, 'Combined Fallow scan failed');
const results = JSON.parse(readFileSync(report, 'utf8'));
const crossProject = results.clone_groups.filter(group =>
  new Set(group.instances.map(instance => instance.file.split('/')[0])).size > 1);
console.log(JSON.stringify({
  ...results.stats,
  crossProjectCloneGroups: crossProject.length,
  largeSourceFiles: largeFiles.length,
  sourceFilesAtLeast600Lines: largeFiles.filter(file => file.lines >= 600).length,
}, null, 2));
if (values.check && results.clone_groups.length) process.exitCode = 1;
