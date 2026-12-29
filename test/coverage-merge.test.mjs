import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mergeIntegrationLineHits } from '../conformance/reporting/coverage-merge.mjs';

const canonical =
  'TN:\nSF:./packages/shared/src/value.ts\nFN:1,sourceFunction\nFNDA:0,sourceFunction\nFNF:1\nFNH:0\nDA:1,0,checksum\nDA:2,3\nLF:2\nLH:1\nBRDA:1,0,0,0\nBRDA:1,0,1,3\nBRF:2\nBRH:1\nend_of_record\n';

test('bundle hits improve canonical lines without inventing uncovered branches or generated functions', () => {
  const report =
    'SF:../packages/shared/src/value.ts\nDA:1,4\nDA:2,0\nDA:99,7\nFN:1,generatedFunction\nFNDA:8,generatedFunction\nBRDA:1,42,0,0\nBRDA:1,42,1,0\nBRDA:99,43,0,7\nend_of_record\n';
  const result = mergeIntegrationLineHits(
    canonical,
    [{ report, sourceRoot: '/repo/scripts' }],
    '/repo',
  );
  assert.equal(result.matched, 2);
  assert.equal(result.unmapped, 1);
  assert.match(result.report, /^DA:1,4,checksum$/m);
  assert.match(result.report, /^DA:2,3$/m);
  assert.match(result.report, /^LH:2$/m);
  assert.match(result.report, /^LF:2$/m);
  assert.deepEqual(
    result.report.match(/^BR.*$/gm),
    canonical.match(/^BR.*$/gm),
  );
  assert.deepEqual(
    result.report.match(/^FN.*$/gm),
    canonical.match(/^FN.*$/gm),
  );
  assert.doesNotMatch(result.report, /DA:99|generatedFunction/);
});

test('normalizes absolute paths and accumulates independent integration line hits', () => {
  const report =
    'SF:/repo/packages/shared/src/value.ts\nDA:1,2\nend_of_record\n';
  const result = mergeIntegrationLineHits(
    canonical,
    [
      { report, sourceRoot: '/repo/tests' },
      { report, sourceRoot: '/repo/scripts' },
    ],
    '/repo',
  );
  assert.match(result.report, /^DA:1,4,checksum$/m);
  assert.equal(result.matched, 2);
});

test('retains the entire canonical denominator when integrations are absent', () => {
  assert.equal(
    mergeIntegrationLineHits(canonical, [], '/repo').report,
    canonical,
  );
});

test('rejects integration sources missing from package coverage instead of silently dropping them', () => {
  assert.throws(
    () =>
      mergeIntegrationLineHits(
        canonical,
        [
          {
            report:
              'SF:/repo/packages/new/src/value.ts\nDA:1,3\nend_of_record\n',
            sourceRoot: '/repo/tests',
          },
        ],
        '/repo',
      ),
    /has no package coverage map/,
  );
});

test('different consumer compilation maps cannot inflate the owning source branch/function denominator', async () => {
  const { mergePackageCoverage } = await import('../conformance/reporting/coverage-merge.mjs');
  const consumer =
    'SF:../shared/src/value.ts\nDA:1,5\nDA:2,0\nFN:1,generatedFunction\nFNDA:9,generatedFunction\nBRDA:1,42,0,0\nBRDA:1,42,1,0\nBRDA:2,43,0,9\nend_of_record\n';
  const owner = canonical.replace('./packages/shared/', '');
  const result = mergePackageCoverage(
    [
      { report: owner, sourceRoot: '/repo/packages/shared' },
      { report: consumer, sourceRoot: '/repo/packages/consumer' },
    ],
    '/repo',
  );
  assert.equal(result.incompatibleBranches, 1);
  assert.equal(result.incompatibleFunctions, 1);
  assert.match(result.report, /^DA:1,5,checksum$/m);
  assert.match(result.report, /^BRF:2$/m);
  assert.match(result.report, /^BRH:1$/m);
  assert.match(result.report, /^FNF:1$/m);
  assert.match(result.report, /^FNH:0$/m);
});

test('matching consumer maps credit branches and functions without changing the denominator', async () => {
  const { mergePackageCoverage } = await import('../conformance/reporting/coverage-merge.mjs');
  const owner = canonical.replace('./packages/shared/', '');
  const consumer = canonical
    .replace('./packages/shared/', '../shared/')
    .replace('FNDA:0,', 'FNDA:2,')
    .replace('BRDA:1,0,0,0', 'BRDA:1,0,0,2');
  const result = mergePackageCoverage(
    [
      { report: owner, sourceRoot: '/repo/packages/shared' },
      { report: consumer, sourceRoot: '/repo/packages/consumer' },
    ],
    '/repo',
  );
  assert.equal(result.incompatibleBranches, 0);
  assert.equal(result.incompatibleFunctions, 0);
  assert.match(result.report, /^BRF:2$/m);
  assert.match(result.report, /^BRH:2$/m);
  assert.match(result.report, /^FNF:1$/m);
  assert.match(result.report, /^FNH:1$/m);
});

test('record delimiters do not split filenames containing end_of_record', () => {
  const report = canonical.replace('value.ts', 'end_of_record.ts');
  assert.equal(mergeIntegrationLineHits(report, [], '/repo').report, report);
});

test('publishes one workspace LCOV file using public owners and available integration reports', async () => {
  const { mkdtemp, mkdir, writeFile, readFile, rm } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { writeWorkspaceCoverage } = await import('../conformance/reporting/merge-workspace-coverage.mjs');
  const root = await mkdtemp(join(tmpdir(), 'jsonforms-coverage-test-'));
  try {
    for (const name of ['shared', 'private']) {
      const dir = join(root, 'packages', name);
      await mkdir(join(dir, 'coverage'), { recursive: true });
      await writeFile(join(dir, 'package.json'), JSON.stringify({ name, private: name === 'private' }));
      await writeFile(join(dir, 'coverage', 'lcov.info'), canonical.replace('./packages/shared/', ''));
    }
    const browser = join(root, 'browser');
    await mkdir(browser);
    const file = join(browser, 'lcov.info');
    await writeFile(file, 'SF:../packages/shared/src/value.ts\nDA:1,7\nend_of_record\n');
    const result = writeWorkspaceCoverage({
      root,
      integrationReports: [{ file, sourceRoot: browser }, { file: join(browser, 'missing'), sourceRoot: browser }],
      packageTestCommand: 'pnpm test:coverage',
    });
    assert.match(result.report, /^DA:1,7,checksum$/m);
    assert.doesNotMatch(result.report, /packages\/private/);
    assert.equal(await readFile(join(root, 'coverage', 'lcov.info'), 'utf8'), result.report);
    const unverified = join(root, 'packages', 'unverified');
    await mkdir(unverified);
    await writeFile(join(unverified, 'package.json'), JSON.stringify({ name: 'unverified' }));
    assert.throws(
      () => writeWorkspaceCoverage({ root, integrationReports: [], packageTestCommand: 'pnpm test:coverage' }),
      /Missing package LCOV reports for unverified/,
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('loads the executed chunk source map and diagnoses a missing referenced map', async () => {
  const { readBrowserSourceMap } = await import('../conformance/reporting/browser-source-map.mjs');
  const url = 'http://127.0.0.1:3000/chunks/entry.js';
  const source = 'export {};\n//# sourceMappingURL=entry.js.map';
  const map = { version: 3, sources: ['src/entry.ts'], mappings: '' };
  const page = {
    request: {
      async get(request) {
        assert.equal(request, url + '.map');
        return { ok: () => true, json: async () => map };
      },
    },
  };
  assert.equal(await readBrowserSourceMap(page, source, url), map);
  assert.equal(await readBrowserSourceMap(page, 'export {};', url), undefined);
  await assert.rejects(readBrowserSourceMap({
    request: { async get(request) { return { ok: () => false, url: () => request }; } },
  }, source, url), /Missing integration coverage source map/);
});

test('browser coverage caches one map per script and keeps recording scopes independent', async () => {
  const { createBrowserSourceCache } = await import('../conformance/reporting/browser-source-map.mjs');
  const records = [];
  let reads = 0;
  const page = {
    request: {
      async get(url) {
        reads++;
        return { ok: () => true, url: () => url, json: async () => ({ sources: ['owned.ts'] }) };
      },
    },
  };
  const save = createBrowserSourceCache({
    acceptsSource: (file) => file === '/workspace/owned.ts',
    normalizeSource: (file) => '/workspace/' + file,
    writeSource: async (record) => { records.push(record); },
  });
  const source = 'export {};\n//# sourceMappingURL=bundle.js.map';
  const url = 'https://fixture.invalid/bundle.js';
  const [first, second] = await Promise.all([save(page, source, url, 'a'), save(page, source, url, 'a')]);
  assert.equal(first, second);
  assert.equal(await save(page, source, url, 'b'), first);
  assert.equal(reads, 2);
  assert.deepEqual(records.map(({ scope }) => scope), ['a', 'b']);
  assert.deepEqual(records[0].map.sources, ['/workspace/owned.ts']);
});
