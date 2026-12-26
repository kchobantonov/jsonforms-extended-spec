import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { performance } from 'node:perf_hooks';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { loadHyperjump } from './hyperjump.mjs';
import { browserValidatorBundle } from './browser-bundles.mjs';

assert.ok(process.argv[2], 'Usage: hyperjump-benchmark.mjs HYPERJUMP_DIRECTORY');
const root = resolve(process.argv[2]);
const candidate = await loadHyperjump(root);
const require = createRequire(import.meta.url);
const Ajv2020 = require('ajv/dist/2020');
const ajvPath = require.resolve('ajv/dist/2020');

const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  required: ['reviewers'],
  properties: { reviewers: { type: 'array', items: { $ref: '#/$defs/member' } } },
  $defs: { member: {
    type: 'object', required: ['name', 'count', 'active'], additionalProperties: false,
    properties: {
      name: { type: 'string', minLength: 3 },
      count: { type: 'integer', minimum: 0 },
      active: { type: 'boolean' },
    },
  } },
};
const valid = { reviewers: Array.from({ length: 120 }, (_, index) => ({ name: `Reviewer ${index}`, count: index, active: true })) };
const invalid = { reviewers: valid.reviewers.map((item, index) => index % 12 ? item : { ...item, name: 'x', count: -1 }) };
const ajv = new Ajv2020({ allErrors: true, validateFormats: false, strict: false });
const current = ajv.compile(schema);
const proposed = await candidate.compile(schema);
assert.equal(current(valid), true);
assert.equal(proposed(valid).valid, true);
assert.equal(current(invalid), false);
assert.equal(proposed(invalid).valid, false);
assert.equal(current.errors.length, 20);
assert.equal(proposed(invalid, candidate.BASIC).errors.length, current.errors.length);
const operations = {
  ajvValid: () => current(valid),
  hyperjumpValid: () => proposed(valid),
  ajvInvalidAllErrors: () => current(invalid),
  hyperjumpInvalidBasic: () => proposed(invalid, candidate.BASIC),
};
const median = values => values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)];
function measure(callback, iterations) {
  const start = performance.now();
  for (let index = 0; index < iterations; index++) callback();
  return (performance.now() - start) / iterations;
}
for (const callback of Object.values(operations)) measure(callback, 100);
const measurements = Object.fromEntries(Object.keys(operations).map(name => [name, []]));
for (let round = 0; round < 5; round++) {
  const entries = Object.entries(operations);
  if (round % 2) entries.reverse();
  for (const [name, callback] of entries) measurements[name].push(measure(callback, 300));
}

const bundles = {};
for (const [name, contents] of Object.entries({
  ajv: `export { default as Ajv2020 } from ${JSON.stringify(ajvPath)};`,
  hyperjump: `export { registerSchema, unregisterSchema, validate } from '@hyperjump/json-schema/draft-2020-12';
export { BASIC } from '@hyperjump/json-schema/experimental';`,
})) {
  const bytes = await browserValidatorBundle(root, contents);
  bundles[name] = { minifiedBytes: bytes.length, gzipBytes: gzipSync(bytes).length };
}

console.log(JSON.stringify({
  node: process.version,
  hyperjump: candidate.version,
  ajv: require('ajv/package.json').version,
  fixture: { rows: valid.reviewers.length, invalidRows: 10, errors: 20 },
  iterationsPerBatch: 300,
  validationMilliseconds: Object.fromEntries(Object.entries(measurements).map(([name, values]) => [name, { median: median(values), samples: values }])),
  browserBundles: bundles,
  browserResolution: 'Hyperjump browser entry aliases explicitly mirror the installed dependency browser mappings.',
  blockedRetrievals: candidate.blockedRetrievals,
}, null, 2));
