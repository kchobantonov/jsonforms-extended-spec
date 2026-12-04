import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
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
