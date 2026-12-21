import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { compare, suite, suiteSha256 } from '../conformance/check.mjs';
import { readJson, validators } from '../scripts/validation.mjs';

const ajv = addFormats(new Ajv({strict:false}));
const load = name => readJson(new URL('../conformance/' + name, import.meta.url));
const validSuite = ajv.compile(await load('scenarios.schema.json'));
const validEvidence = ajv.compile(await load('evidence.schema.json'));

test('scenario definitions validate and reference real fixtures', async () => {
  assert.ok(validSuite(suite), ajv.errorsText(validSuite.errors));
  assert.equal(new Set(suite.cases.map(c => c.id)).size, suite.cases.length);
  const root = fileURLToPath(new URL('../', import.meta.url));
  const checks = await validators(root);
  const catalog = await readJson(root + 'examples/catalog.json');
  for (const {id,fixture,steps} of suite.cases) {
    assert.ok(steps.at(-1).assert, id);
    for (const step of steps) {
      if (step.action !== 'updateConfig') continue;
      const check = checks['jsonforms-extended-config.schema.json'];
      assert.ok(check(step.value), id + ': ' + ajv.errorsText(check.errors));
    }
    if (fixture.example) {
      assert.ok(catalog.some(e => e.id === fixture.example), id);
      continue;
    }
    assert.ok(ajv.compile(fixture.schema)(fixture.data), id);
    if (fixture.uischema.$resources) {
      const scoped = checks['jsonforms-scoped-uischema.schema.json'];
      assert.ok(scoped(fixture.uischema), id + ': ' + ajv.errorsText(scoped.errors));
    }
    for (const key of ['uischema','config']) {
      if (!fixture[key]) continue;
      const check = checks['jsonforms-extended-' + key + '.schema.json'];
      assert.ok(check(fixture[key]), id + ': ' + ajv.errorsText(check.errors));
    }
  }
  const unknown = structuredClone(suite);
  unknown.cases[0].steps[0] = {action:'unsupported'};
  assert.equal(validSuite(unknown), false);
});

// Simulated comparator input only. This never runs a renderer.
const evidence = {
  protocol:1, specRevision:'fixture', suiteSha256, renderer:'fake/1', driver:'fake/1',
  platform:'test', environment:'synthetic', timestamp:'2026-01-01T00:00:00Z',
  results:[{id:'accordion.closure', observations:[['Alpha'],['Beta'],[],{Alpha:'saved'}]}]
};
test('require complete, correctly scoped evidence with independent expectations', () => {
  assert.ok(validEvidence(evidence));
  const run = results => compare({...evidence,results},'fixture',['accordion']);
  assert.ok(run(evidence.results).passed);
  assert.equal(compare(evidence,'fixture').passed,false);
  for (const observations of [[false], [['Alpha']], [...evidence.results[0].observations, null]]) {
    assert.equal(run([{id:'accordion.closure', observations}]).passed,false);
  }
  for (const status of ['failed','unsupported','not-applicable','blocked']) {
    assert.equal(run([{id:'accordion.closure',status,reason:'fixture'}]).passed,false);
  }
  assert.throws(() => run([{id:'accordion.closure',status:'passed',reason:'self-reported'}]));
  assert.throws(() => run([...evidence.results,...evidence.results]));
  assert.throws(() => run([{id:'unknown',observations:[null]}]));
  assert.throws(() => compare(evidence,'stale'));
  assert.throws(() => compare({...evidence,suiteSha256:'old'},'fixture'));
  assert.throws(() => compare(evidence,'fixture',['unknown']));
});

test('CLI reports case-level failures and exits nonzero for missing evidence', async t => {
  const { spawnSync } = await import('node:child_process');
  const { mkdtemp, writeFile, rm } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const directory = await mkdtemp(join(tmpdir(), 'renderer-evidence-'));
  t.after(() => rm(directory, {recursive:true, force:true}));
  const path = join(directory, 'evidence.json');
  await writeFile(path, JSON.stringify(evidence));
  const cli = fileURLToPath(new URL('../conformance/check.mjs', import.meta.url));
  const run = (...profiles) => spawnSync(process.execPath, [cli, path, 'fixture', ...profiles], {encoding:'utf8'});
  const targeted = run('accordion');
  assert.equal(targeted.status, 0, targeted.stderr);
  assert.equal(JSON.parse(targeted.stdout).results[0].status, 'passed');
  const incomplete = run('accordion', 'paths');
  assert.equal(incomplete.status, 1);
  assert.equal(JSON.parse(incomplete.stdout).results.find(r => r.profile === 'paths').status, 'unverified');
});

test('an invalid imported table value triggers only the intended row schema failure', () => {
  const {fixture, steps} = suite.cases.find(c => c.id === 'validation.table');
  const validate = ajv.compile(fixture.schema);
  const [invalid, corrected] = steps.filter(s => s.action === 'updateData');
  assert.equal(validate(invalid.value), false);
  assert.deepEqual(validate.errors.map(e => e.instancePath), ['/rows/1/active']);
  assert.equal(validate(corrected.value), true);
});

test('discarding an invalid editing draft fails even when committed data survives', () => {
  const result = compare({...evidence, results:[{
    id:'conditional.retained-draft', observations:[false,true,'5',[],{show:false,extra:'stored',amount:5}]
  }]}, 'fixture', ['conditional-code']);
  assert.equal(result.passed, false);
  assert.equal(result.results[0].assertion, 'editorText');
});

test('resource fixtures distinguish absent data from a successful null and constrain provider errors', () => {
  const invalid = structuredClone(suite);
  const scenario = invalid.cases.find(c => c.id === 'resource.null');
  const [pending, success] = scenario.steps.filter(s => s.assert === 'snapshot');
  assert.equal(success.expected.data, null);
  assert.equal(success.expected.hasData, true);
  pending.expected.data = [];
  assert.equal(validSuite(invalid), false);
  pending.expected.data = null;
  const failure = invalid.cases.find(c => c.id === 'resource.refresh-failure');
  failure.steps.find(s => s.action === 'failMock').value.stack = 'provider internal';
  assert.equal(validSuite(invalid), false);
});

test('the schema and comparator reject blank provenance and impossible run dates', () => {
  for (const fields of [{driver:' '}, {timestamp:'2026-02-30T00:00:00Z'}, {timestamp:'2026-01-01T24:00:00Z'}]) {
    const invalid = {...evidence,...fields};
    assert.equal(validEvidence(invalid),false);
    assert.throws(() => compare(invalid,'fixture',['accordion']));
  }
});

test('re-expansion restores the last selected category, not the first or initial one', () => {
  const run = name => compare({...evidence, results:[{
    id:'accordion.reopen', observations:[['Beta'],['Gamma'],[],[name],{}]
  }]}, 'fixture', ['accordion-settings']);
  assert.equal(run('Gamma').passed, true);
  for (const name of ['Alpha','Beta']) {
    const result = run(name);
    assert.equal(result.passed, false);
    assert.equal(result.results[0].assertion, 'expanded');
  }
});
