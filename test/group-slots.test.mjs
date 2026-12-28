import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validators } from '../scripts/validation.mjs';
const read = async path => JSON.parse(await readFile(new URL('../' + path, import.meta.url), 'utf8'));

// Authoring/fixture checks only. Behavior vectors still require real renderer adapters.
test('published Group examples expose every child through elements', async () => {
  for (const path of ['examples/group-layout/uischema.json', 'examples/kitchen-sink/uischema.json']) {
    let regions = 0;
    const visit = node => {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'Group') {
        for (const key of ['cover', 'header', 'footer', 'slots']) assert.equal(Object.hasOwn(node, key), false);
        const assigned = node.elements.filter(child => child.slot !== undefined).map(child => child.slot);
        assert.equal(new Set(assigned).size, assigned.length);
        for (const slot of assigned) assert.ok(['cover', 'header', 'footer'].includes(slot));
        regions += assigned.length;
      }
      for (const value of Object.values(node)) {
        if (Array.isArray(value)) value.forEach(visit);
        else visit(value);
      }
    };
    visit(await read(path));
    assert.ok(regions > 0, path);
  }
});

test('both authoring profiles declare slot metadata and retire Group child fields', async () => {
  for (const name of ['jsonforms-uischema.schema.json', 'jsonforms-extended-uischema.schema.json']) {
    const schema = await read('schemas/' + name);
    assert.equal(schema.$defs.element.properties.slot.type, 'string');
    for (const key of ['cover', 'header', 'footer', 'slots']) {
      assert.equal(Object.hasOwn(schema.$defs.group.properties, key), false);
    }
  }
});

test('Group frame options validate in both authoring profiles and match the example', async () => {
  const ui = await read('examples/group-layout/uischema.json');
  const category = ui.elements[0].elements.find(category => category.i18n === 'groupFrame.tab');
  const vectors = await read('conformance/behavior.json');
  const { input } = vectors.find(vector => vector.id === 'group-border-and-label-placement');
  assert.deepEqual(category.elements.map(group => group.options ?? {}), input.cases.map(({ options }) => options));

  const checks = await validators('.');
  for (const profile of ['jsonforms-uischema.schema.json', 'jsonforms-extended-uischema.schema.json']) {
    const validate = checks[profile];
    for (const { options } of input.cases) {
      assert.ok(validate({ ...input.uischema, options }), JSON.stringify(validate.errors));
    }
    for (const [key, value] of [['showBorder', 'false'], ['labelPlacement', 'outside'], ['labelPlacement', true]]) {
      assert.equal(validate({ ...input.uischema, options: { [key]: value } }), false);
      assert.ok(validate.errors.some(error => error.instancePath === `/options/${key}`));
    }
  }

  const schema = await read('schemas/jsonforms-uischema.schema.json');
  const groupOptions = schema.$defs.group.properties.options.properties;
  assert.equal(groupOptions.showBorder.default, true);
  assert.equal(groupOptions.labelPlacement.default, 'inside');
});

test('all-region indicator acceptance includes footer-only fields and unknown body slots', async () => {
  const vectors = await read('conformance/behavior.json');
  const vector = vectors.find(vector => vector.id === 'group-child-slot-all-region-indicators');
  assert.deepEqual(vector.input.placements, ['cover', 'header', 'footer', 'body', 'unknown', null]);
  assert.ok(vector.input.uischema.label.trim(), 'every placement needs the same heading for the indicator');
  assert.equal(vector.expected.groupDataIndicator, true);
  assert.equal(vector.expected.groupDescendantValidationIndicator, true);
  assert.equal(vector.expected.presentationOnlyChildrenContribute, false);
  assert.equal(vector.input.uischema.elements.find(child => child.type === 'ImageView').alt, '');
  const ui = await read('examples/group-layout/uischema.json');
  const category = ui.elements[0].elements.find(category => category.i18n === 'featureNavigation.regionBindings');
  const group = category.elements[0];
  assert.equal(group.options.collapsed, true);
  const footer = group.elements.find(child => child.slot === 'footer');
  assert.equal(footer.elements[0].scope, '#/properties/regionNote');
  assert.equal(group.elements.filter(child => !child.slot).some(child => child.type === 'Control'), false);
});
