import test from 'node:test';
import assert from 'node:assert/strict';
import Ajv from 'ajv';
import { readdir } from 'node:fs/promises';
import { readJson, validators, atPointer } from '../scripts/validation.mjs';

const manifest = await readJson('conformance/metadata/pilot.json');
const validate = (await validators('.'))['renderer-manifest.schema.json'];
const local = new Ajv({ strict: false, validateFormats: false });
for (const file of await readdir('schemas')) {
  if (file.endsWith('.json')) local.addSchema(await readJson('schemas/' + file));
}

test('pilot registration schemas resolve offline and preserve authored values', () => {
  const copy = structuredClone(manifest);
  assert.ok(validate(manifest), JSON.stringify(validate.errors));
  const { string, map, command, group, stack } = manifest.renderers;
  const options = local.compile(string.optionsSchema);
  const authored = { customFlag: false };
  assert.ok(options(authored));
  assert.deepEqual(authored, { customFlag: false });
  assert.ok(options({ multi: true, placeholder: 'City' }));
  assert.ok(!options({ multi: 1 }));
  for (const control of string.inspector.elements) {
    const declaration = atPointer(string.optionsSchema, control.scope.slice(1));
    assert.ok(local.getSchema(declaration.$ref));
  }
  assert.ok(options(string.presets.textarea.uischema.options));
  assert.ok(!local.validate(map.optionsSchema, { zoom: 21 }));
  assert.ok(!local.validate(map.elementSchema, { latitudeScope: false }));
  assert.ok(!local.validate(command.elementSchema, { action: 0 }));
  assert.ok(!local.validate(group.optionsSchema, { collapsible: 'true' }));
  assert.ok(local.validate(stack.optionsSchema, { gap: 0 }));
  assert.deepEqual(manifest, copy);
});

test('manifest excludes executable inspectors, malformed paths and invalid schemas', () => {
  for (const change of [
    { tester: 'run()' },
    { dynamicTargets: ['options.multi'] },
    { resourceBindingTargets: ['/options/a~2b'] },
    { support: { '/options/multi': 'verified' } },
    { optionsSchema: { type: 'stringy' } },
    { inspector: { type: 'Button', script: 'run()' } },
    { inspector: { type: 'Group', elements: [{ type: 'Control', scope: '#/properties/x', $resources: {} }] } },
  ]) {
    const entry = { ...manifest.renderers.string, ...change };
    assert.equal(validate({ ...manifest, renderers: { id: entry } }), false);
  }
  assert.equal(validate({ ...manifest, manifestVersion: 2 }), false);
  assert.throws(() => local.compile({ $ref: 'https://unknown.invalid/model' }), /resolve reference/);
});

// Replay only object member operations from the portable fixtures. No editor
// or UI library is mounted by this check.
function applyMemberPatch(document, edits) {
  const inverse = [];
  for (const { op, path, value } of edits) {
    const segments = path.split('/');
    assert.equal(segments.shift(), '');
    const keys = segments.map(key => key.replaceAll('~1', '/').replaceAll('~0', '~'));
    const last = keys.pop();
    const parent = keys.reduce((record, key) => {
      assert.ok(Object.hasOwn(record, key));
      return record[key];
    }, document);
    assert.ok(parent && typeof parent === 'object' && !Array.isArray(parent));
    assert.ok(['add', 'replace', 'remove'].includes(op));
    assert.equal(Object.hasOwn(parent, last), op !== 'add');
    inverse.unshift({
      op: { add: 'remove', replace: 'replace', remove: 'add' }[op],
      path,
      value: Object.hasOwn(parent, last) ? parent[last] : undefined
    });
    if (op === 'remove') delete parent[last];
    else Object.defineProperty(parent, last, {
      value, writable: true, enumerable: true, configurable: true
    });
  }
  return inverse;
}

const { isMultiLineControl } = await import('@jsonforms/core');
for (const vector of await readJson('conformance/metadata/generic.json')) {
  test(vector.id + ' checks fixture round-trip, core predicate and publisher claim', () => {
    const doc = structuredClone(vector.input);
    const undo = applyMemberPatch(doc, vector.patch);
    const saved = JSON.parse(JSON.stringify(doc));
    assert.deepEqual(saved, vector.expected);
    const { uischema, schema = {} } = saved;
    assert.equal(isMultiLineControl(uischema, schema, { rootSchema: schema }), vector.coreMultiline);
    const entry = vector.registration && manifest.renderers[vector.registration];
    if (vector.registration) {
      assert.equal(entry.elementType, uischema.type);
      if (entry.optionsSchema) assert.ok(local.validate(entry.optionsSchema, uischema.options));
    }
    assert.equal(entry?.support?.[vector.query] ?? 'unknown', vector.claim);
    const redo = applyMemberPatch(saved, undo);
    assert.deepEqual(saved, vector.input);
    applyMemberPatch(saved, redo);
    assert.deepEqual(saved, vector.expected);
  });
}

test('generic selection fixture appends a literal member and restores the import on undo', async () => {
  const { input, newProperty, expected } = await readJson('conformance/metadata/generic-selection.json');
  const edited = structuredClone(input);
  const { name, value } = newProperty;
  const key = name.replaceAll('~', '~0').replaceAll('/', '~1');
  const undo = applyMemberPatch(edited, [{ op: 'add', path: '/uischema/options/' + key, value }]);
  assert.deepEqual(edited, expected.afterApply);
  assert.equal(edited.uischema.options[''], expected.emptyKeyValue);
  assert.deepEqual(expected.afterNameClear, {
    ...expected.initialSelection,
    name: '',
    documentWrites: expected.documentWritesAfterApply,
  });
  applyMemberPatch(edited, undo);
  assert.equal(expected.afterUndoMatchesInput, true);
  assert.deepEqual(edited, input);
});

test('perspective fixtures distinguish declared intersections from unknown support', async () => {
  const {input, targets, cases, afterEachSwitch} = await readJson('conformance/metadata/perspectives.json');
  const {customSize, opaque} = input.uischema.options;
  for (const row of cases) {
    const selected = row.targets.map(key => targets[key]);
    if (row.perspective === 'Portable') {
      const shared = selected[0].customSize.filter(value =>
        selected.every(target => target.customSize?.includes(value)));
      assert.deepEqual(shared, row.expected.sharedSizeChoices);
      assert.deepEqual(row.targets.filter(key => !targets[key].customSize), row.expected.unknownFor ?? []);
      assert.deepEqual(row.targets.filter(key => targets[key].customSize?.includes(customSize) === false),
        row.expected.incompatibleWith ?? []);
    } else if (row.perspective === 'Target-specific') {
      assert.deepEqual(selected[0].customSize, row.expected.sizeChoices);
    } else {
      assert.equal(row.perspective, 'Advanced');
      assert.equal(row.expected.opaque, opaque);
    }
  }
  assert.equal(afterEachSwitch.documentChangeEvents, 0);
  assert.equal(afterEachSwitch.liveResourceRequests, 0);
});
