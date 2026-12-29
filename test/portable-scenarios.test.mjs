import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { compare, fingerprintSuite, suite, suiteSha256 } from '../conformance/check.mjs';
import { readJson, validators } from '../scripts/validation.mjs';

const ajv = addFormats(new Ajv({strict:false}));
const load = name => readJson(new URL('../conformance/' + name, import.meta.url));
const validSuite = ajv.compile(await load('scenarios.schema.json'));
const validEvidence = ajv.compile(await load('evidence.schema.json'));

test('the suite fingerprint changes when a referenced example asset changes', () => {
  const scenario = JSON.stringify({ cases: [{ fixture: { example: 'cards' } }] });
  const referenced = { id: 'cards', files: ['README.md', 'uischema.json', 'data.json'] };
  const catalog = [referenced, { id: 'unreferenced', files: ['data.json'] }];
  const assets = new Map([
    ['cards/data.json', '{"name":"Alex"}'],
    ['cards/uischema.json', '{"type":"Control","scope":"#"}'],
  ]);
  const readFixture = (id, filename) => assets.get(`${id}/${filename}`);
  const hash = () => fingerprintSuite(scenario, catalog, readFixture);
  const original = hash();
  assets.set('unreferenced/data.json', '[]');
  assert.equal(hash(), original);
  assets.set('cards/data.json', '{"name":"Bea"}');
  assert.notEqual(hash(), original);
});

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
    assert.equal(Object.hasOwn(fixture.config?.jsonformsExtended?.dynamicValues ?? {}, 'namespaces'), false, id + ': obsolete Label namespace switch');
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

test('the comparator uses JSON number equality without coercing other types', () => {
  const results = suite.cases.filter(item => item.profile === 'mixed-code').map(item => ({
    id: item.id,
    observations: structuredClone(item.steps.filter(step => step.assert).map(step => step.expected)),
  }));
  const draft = results.find(item => item.id === 'draft.json');
  const committed = draft.observations.find(value => value?.amount?.x === 0);
  committed.amount.x = -0;
  assert.ok(compare({ ...evidence, results }, 'fixture', ['mixed-code']).passed);
  committed.amount.x = '0';
  assert.equal(compare({ ...evidence, results }, 'fixture', ['mixed-code']).passed, false);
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

test('composed visibility fixture hides only the item region for the scenario trigger', async () => {
  const { fixture, steps } = suite.cases.find(c => c.id === 'composed.items-visibility');
  const example = file => readJson(new URL(`../examples/${fixture.example}/${file}.json`, import.meta.url));
  const [ui, data] = await Promise.all([example('uischema'), example('data')]);
  const { elements } = ui.options.layoutTemplate;
  const itemRegion = elements.find(element => element.elements?.some(
    child => child.name === 'jsonformsExtended.array.items',
  ));
  assert.equal(itemRegion.rule.effect, 'HIDE');
  assert.equal(itemRegion.rule.condition.scope, '#');
  const matchesHideRule = ajv.compile(itemRegion.rule.condition.schema);
  assert.equal(matchesHideRule(data.customers), false);
  const [hide, restore] = steps.filter(step => step.action === 'updateData');
  assert.deepEqual(hide.value.customers.slice(1), data.customers.slice(1));
  assert.equal(matchesHideRule(hide.value.customers), true);
  assert.deepEqual(restore.value, data);
  assert.equal(matchesHideRule(restore.value.customers), false);
  assert.ok(elements.some(element => element.action === 'jsonformsExtended.array.add' && !element.rule));
  assert.ok(elements.some(element => element.name === 'jsonformsExtended.pagination.controls' && !element.rule));
});

test('tuple ownership inputs keep prefix and tail violations independent', async () => {
  const vectors = await load('behavior.json');
  const { input, expected } = vectors.find(({ id }) => id === 'tuple-error-ownership');
  const validator = new Ajv2020({ allErrors: true });
  for (const name of ['numeric', 'escaped', 'nested']) {
    const { schema, data } = input[name];
    const validate = validator.compile(schema);
    assert.equal(validate(data), false, name);
    const targets = validate.errors.map(({ instancePath, keyword, params }) =>
      keyword === 'items' ? `${instancePath}/${params.limit}` : instancePath);
    assert.deepEqual(targets.sort(), [...(expected[name].initialErrorTargets ?? expected[name].errorTargets)].sort(), name);
  }
  const validate = validator.compile(input.numeric.schema);
  assert.equal(validate(expected.numeric.afterRemoval.data), false);
  assert.deepEqual(validate.errors.map(({ instancePath }) => instancePath), expected.numeric.afterRemoval.errorTargets);
});

test('unrestricted metaschema mount samples distinguish validator defaults from renderer changes', async () => {
  const vectors = await load('behavior.json');
  const { input } = vectors.find(({ id }) => id === 'unrestricted-schema-positions');
  const schema = await readJson(new URL(`../examples/${input.arrayExample}/schema.json`, import.meta.url));
  const buildValidator = useDefaults => new Ajv({ strict: false, meta: false, validateSchema: false, useDefaults }).compile(schema);
  const validateWithoutDefaults = buildValidator(input.arrayValidation.assignDefaults);
  const validateWithDefaults = buildValidator(true);
  for (const { data } of input.arrayCases) {
    const unchanged = structuredClone(data);
    assert.ok(validateWithoutDefaults(unchanged));
    assert.deepEqual(unchanged, data);
    const assigned = structuredClone(data);
    assert.ok(validateWithDefaults(assigned));
    assert.notDeepEqual(assigned, data);
    for (const [key, value] of Object.entries(assigned)) {
      assert.deepEqual(value, Object.hasOwn(data, key) ? data[key] : schema.properties[key].default);
    }
  }
});

test('displayed-branch fixtures produce local errors at the exact literal instance paths', async () => {
  const vectors = await load('behavior.json');
  const ids = ['active-branch-literal-error-ownership', 'active-object-branch-literal-error-ownership'];
  for (const id of ids) {
    const { input, expected } = vectors.find(vector => vector.id === id);
    const [short, long] = input.branches;
    for (const [index, sample] of input.cases.entries()) {
      const schema = rule => ({ type: 'object', properties: { [sample.field]: rule, a: input.siblingSchema } });
      assert.equal(ajv.compile(schema({ anyOf: input.branches }))(sample.data), expected.documentValidThroughout[index]);
      for (const [branch, paths] of [[short, expected.shortBranchErrorPaths], [long, expected.longBranchErrorPaths]]) {
        const validate = ajv.compile(schema(branch));
        const observed = validate(sample.data) ? [] : validate.errors.map(({ instancePath }) => instancePath);
        assert.deepEqual(observed, paths[index]);
      }
    }
  }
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

test('literal sibling fixture scopes use escaped JSON Schema pointers', () => {
  const { fixture, steps } = suite.cases.find(c => c.id === 'path.siblings');
  for (const control of fixture.uischema.elements) {
    const targetSchema = control.scope.slice(2).split('/').reduce((value, segment) =>
      value[segment.replaceAll('~1','/').replaceAll('~0','~')], fixture.schema);
    assert.equal(targetSchema.type, 'string');
  }
  assert.equal(fixture.uischema.elements[1].scope, '#/properties/a~1b~0');
  assert.equal(steps[2].target.pointer, '/a~1b~0');
});

test('every scenario action and assertion has a documented interaction', async () => {
  const { readFile } = await import('node:fs/promises');
  const reference = await readFile(new URL('../docs/conformance.md', import.meta.url), 'utf8');
  const definitions = new Set(reference.split('\n').flatMap(line =>
    line.startsWith('|') ? line.split('|')[1].trim().split(/,\s*/) :
      [...line.matchAll(/`([A-Za-z]+)`/g)].map(match => match[1]),
  ));
  const used = new Set(suite.cases.flatMap(({ steps }) => steps.map(step => step.action ?? step.assert)));
  assert.deepEqual([...used].filter(name => !definitions.has(name)).sort(), []);
});

test('core 3.9 distinguishes raw mapper results from portable rule precedence', async () => {
  const { coreReducer, init, isInherentlyEnabled, isInherentlyReadonly } =
    await import('@jsonforms/core');
  const { input, expected } = (await load('behavior.json'))
    .find(({ id }) => id === 'readonly-rule-precedence-in-both-modes');
  const raw = [];
  for (const separate of input.modes) {
    const actual = [];
    for (const fixture of input.cases) {
      const schema = { type: 'string', readOnly: fixture.schemaReadonly };
      const options = { readonly: fixture.uiReadonly };
      const uischema = { type: 'Control', scope: '#', options };
      if (fixture.effect) {
        uischema.rule = {
          effect: fixture.effect,
          condition: { scope: '#', schema: { const: fixture.matches ? 'current' : 'other' } },
        };
      }
      const config = { separateReadonlyFromDisabled: separate };
      const core = coreReducer(undefined, init('current', schema, uischema, { ajv }));
      const state = { jsonforms: { core, config, readonly: fixture.formReadonly } };
      const props = { path: '', enabled: fixture.ancestorEnabled };
      const args = [state, props, uischema, schema, core.data];
      const readonly = isInherentlyReadonly(...args, config);
      raw.push(isInherentlyEnabled(...args, config));
      const eligible = props.enabled !== false && isInherentlyEnabled(
        ...args, { ...config, separateReadonlyFromDisabled: true },
      );
      actual.push({ enabled: eligible && (separate || !readonly), readonly });
    }
    assert.deepEqual(actual, expected[String(separate)]);
  }
  assert.deepEqual(raw.slice(0, 5), [false, true, true, true, true]);
});
