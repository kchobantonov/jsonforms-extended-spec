// Optional dependency-free comparator. Renderers need only read and write JSON.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const read = file => readFileSync(new URL(file, import.meta.url));
const bytes = read('scenarios.json');
export const suite = JSON.parse(bytes);
export function fingerprintSuite(scenarioBytes, catalog, readFixture) {
  const scenario = JSON.parse(scenarioBytes);
  const ids = [...new Set(scenario.cases.map(test => test.fixture.example).filter(Boolean))].sort();
  const hash = createHash('sha256').update(scenarioBytes);
  for (const id of ids) {
    const entry = catalog.find(example => example.id === id);
    assert.ok(entry, 'Missing example fixture: ' + id);
    hash.update('\n' + JSON.stringify(entry));
    for (const filename of entry.files.filter(file => file.endsWith('.json')).sort()) {
      hash.update('\n' + JSON.stringify([id, filename, readFixture(id, filename).toString('utf8')]));
    }
  }
  return hash.digest('hex');
}

export const suiteSha256 = fingerprintSuite(
  bytes,
  JSON.parse(read('../examples/catalog.json')),
  (id, filename) => read(`../examples/${id}/${filename}`),
);
const schema = JSON.parse(read('evidence.schema.json'));
const profiles = new Set(suite.cases.map(c => c.profile));

function sameJson(left, right) {
  if (left === right) return true;
  if (left === null || right === null || typeof left !== 'object' || typeof right !== 'object') {
    return false;
  }
  if (Array.isArray(left) || Array.isArray(right)) {
    return Array.isArray(left) && Array.isArray(right) && left.length === right.length &&
      right.every((item, index) => Object.hasOwn(left, index) && sameJson(left[index], item));
  }
  if (Object.getPrototypeOf(left) !== Object.getPrototypeOf(right)) return false;
  const keys = Object.keys(right);
  return Object.keys(left).length === keys.length &&
    keys.every(key => Object.hasOwn(left, key) && sameJson(left[key], right[key]));
}

function checkFields(value, shape) {
  assert.ok(value && typeof value === 'object' && !Array.isArray(value), 'Expected object');
  assert.deepEqual(Object.keys(value).sort(), shape.required.toSorted(), 'Unexpected or missing fields');
  for (const [key, type] of Object.entries(shape.properties)) {
    const v = value[key];
    if (type.type === 'string') assert.ok(typeof v === 'string' && v.trim(), key);
    if (type.pattern) assert.match(v, new RegExp(type.pattern), key);
    if (type.enum) assert.ok(type.enum.includes(v), key);
    if (type.type === 'array') assert.ok(Array.isArray(v) && v.length, key);
  }
}

export function compare(evidence, specRevision, selected = []) {
  checkFields(evidence, schema);
  assert.equal(evidence.protocol, suite.protocol);
  assert.equal(evidence.suiteSha256, suiteSha256, 'Wrong scenario and fixture digest');
  assert.equal(evidence.specRevision, specRevision, 'Wrong spec revision');
  // Date.parse alone accepts impossible dates by rolling into the next month.
  const day = evidence.timestamp.slice(0, 10);
  const midnight = Date.parse(day + 'T00:00:00Z');
  assert.ok(Number.isFinite(midnight) && new Date(midnight).toISOString().startsWith(day),
    'Invalid run date');
  for (const profile of selected) assert.ok(profiles.has(profile), 'Unknown profile ' + profile);
  const cases = suite.cases.filter(c => !selected.length || selected.includes(c.profile));
  const records = new Map();
  for (const record of evidence.results) {
    assert.ok(record && typeof record === 'object');
    checkFields(record, schema.properties.results.items.oneOf[Object.hasOwn(record, 'status') ? 1 : 0]);
    assert.ok(cases.some(c => c.id === record.id), 'Unknown or out-of-scope case ' + record.id);
    assert.ok(!records.has(record.id), 'Duplicate case ' + record.id);
    records.set(record.id, record);
  }
  const results = cases.map(({id, profile, section, steps}) => {
    const meta = {id, profile, section};
    const record = records.get(id);
    if (!record) return {...meta, status: 'unverified'};
    if (record.status) return {...meta, ...record};
    let i = 0;
    for (const [step, instruction] of steps.entries()) {
      if (!instruction.assert) continue;
      if (!sameJson(record.observations[i++], instruction.expected)) {
        return {...meta, status: 'failed', step, assertion: instruction.assert};
      }
    }
    if (i !== record.observations.length) return {...meta, status: 'failed', reason: 'Extra observations'};
    return {...meta, status: 'passed'};
  });
  return {...evidence, results, passed: results.every(r => r.status === 'passed')};
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [path, revision, ...selected] = process.argv.slice(2);
  if (path === '--digest') console.log(suiteSha256);
  else {
    assert.ok(path && revision, 'Usage: node conformance/check.mjs evidence.json SPEC_REVISION [PROFILE ...]');
    const report = compare(JSON.parse(readFileSync(path)), revision, selected);
    console.log(JSON.stringify(report, null, 2));
    if (!report.passed) process.exitCode = 1;
  }
}
