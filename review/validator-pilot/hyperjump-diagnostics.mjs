import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { loadHyperjump } from './hyperjump.mjs';
import { diagnosticKeywords, normalizeHyperjumpErrors } from './hyperjump-errors.mjs';

assert.ok(process.argv[2], 'Usage: hyperjump-diagnostics.mjs HYPERJUMP_DIRECTORY');
const candidate = await loadHyperjump(process.argv[2]);
const require = createRequire(import.meta.url);
const Ajv2020 = require('ajv/dist/2020');
const ajv = new Ajv2020({ strict: false, allErrors: true });
const read = name => JSON.parse(readFileSync(new URL(`../../conformance/${name}.json`, import.meta.url), 'utf8'));
const behavior = read('behavior');


const sortErrors = errors => errors.toSorted((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
async function compareOwnership(id, index, { schema, data, external = {} }) {
  const { check: validate, sources } = await candidate.compileWithSources(schema, external);
  const basic = validate(data, candidate.BASIC);
  const detailed = validate(data, candidate.DETAILED);
  const compare = ajv.compile(schema);
  assert.equal(compare(data), basic.valid);
  const normalized = normalizeHyperjumpErrors(basic, schema, data, sources);
  const expected = compare.errors.filter(error => diagnosticKeywords.has(error.keyword))
    .map(({ instancePath, keyword, params }) => ({ instancePath, keyword, params }));
  assert.deepEqual(sortErrors(normalized), sortErrors(expected), `${id} example ${index}`);
  return { id, index, basic, detailed, normalized };
}

const cases = [];
for (const id of ['anyof-error-owner', 'empty-key-error-message-ownership']) {
  const { input } = behavior.find(fixture => fixture.id === id);
  for (const [index, fixture] of (input.cases ?? [input]).entries())
    cases.push(await compareOwnership(id, index, fixture));
}

const forbiddenProperties = [];
for (const keyword of ['additionalProperties', 'unevaluatedProperties']) {
  const allowed = { properties: { known: { type: 'number' } } };
  const owner = keyword === 'additionalProperties' ? allowed : { allOf: [allowed] };
  forbiddenProperties.push(await compareOwnership(keyword, 0, {
    schema: { type: 'object', properties: { 'profile/~': { ...owner, type: 'object', [keyword]: false } } },
    data: { 'profile/~': { known: 1, 'new/~': 2, '': 3 } },
  }));
}

const dialect = [];
for (const { id, schema, samples } of read('dialects').filter(entry => entry.status === 'validator')) {
  const validate = await candidate.compile(schema);
  for (const [index, { data, valid }] of samples.entries())
    dialect.push({ id, index, expected: valid, actual: validate(data).valid });
}

const externalUri = 'https://registry.invalid/allowed';
const externalSchema = { type: 'string', minLength: 2 };
ajv.addSchema(externalSchema, externalUri);
const references = await compareOwnership('reference-diagnostic-ownership', 0, {
  schema: {
    $id: 'https://registry.invalid/form',
    type: 'object',
    properties: {
      'external/~': { $ref: externalUri },
      'internal/~': { $ref: 'embedded' },
      'literal%': { type: 'string', minLength: 4 },
    },
    $defs: {
      embedded: { $id: 'embedded', type: 'object', required: [''], properties: { '': { type: 'string' } } },
    },
  },
  external: { [externalUri]: externalSchema },
  data: { 'external/~': 'a', 'internal/~': {}, 'literal%': 'hi' },
});
const registered = await candidate.compile({ $ref: externalUri }, { [externalUri]: { type: 'string' } });
assert.equal(registered('text').valid, true);
assert.equal(registered(1).valid, false);
const missing = 'https://registry.invalid/missing';
await assert.rejects(candidate.compile({ $ref: missing }), { name: 'RetrievalError' });
assert.deepEqual(candidate.blockedRetrievals, [missing]);

console.log(JSON.stringify({
  version: candidate.version,
  dialect,
  cases,
  forbiddenProperties,
  references,
  offlineRegistry: { registeredReferenceResolved: true, missingReferenceRejected: true },
  blockedRetrievals: candidate.blockedRetrievals,
}, null, 2));
