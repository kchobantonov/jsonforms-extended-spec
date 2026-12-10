import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { examples } from '../examples/index.js';

const visit = (node, inspect, path = '#') => {
  if (!node || typeof node !== 'object') return;
  inspect(node, path);
  for (const [key, value] of Object.entries(node)) visit(value, inspect, `${path}/${key}`);
};

// Inspect canonical files, not only each generated example's root schema.
// Named UI registries and embedded schema/configuration documents are included.
test('all canonical example JSON documents avoid conflicting data-URL/Base64 declarations', async () => {
  let documents = 0;
  const audit = async (directory) => {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const url = new URL(entry.name + (entry.isDirectory() ? '/' : ''), directory);
      if (entry.isDirectory()) await audit(url);
      else if (entry.name.endsWith('.json')) {
        documents++;
        visit(JSON.parse(await readFile(url, 'utf8')), (schema, path) => {
          assert.ok(
            !['uri', 'binary'].includes(schema.format) || schema.contentEncoding !== 'base64',
            `${url.pathname} ${path}: complete data URLs conflict with raw Base64 contentEncoding`,
          );
        });
      }
    }
  };
  await audit(new URL('../examples/', import.meta.url));
  assert.ok(documents > examples.length, 'Audit the complete canonical document set');
});

for (const [id, scope] of [
  ['file-control', '#/properties/logo'],
  ['job-application', '#/properties/applicant/properties/profilePicture'],
]) {
  test(`${id} selects its URI image upload through UI options`, () => {
    const example = examples.find((entry) => entry.id === id);
    assert.ok(example);
    const schema = scope.slice(2).split('/').reduce((node, key) => node[key], example.schema);
    assert.equal(schema.format, 'uri');
    assert.equal(schema.contentEncoding, undefined);
    assert.equal(schema.contentMediaType, 'image/*');
    const controls = [];
    const inspect = (node) => {
      if (node.type === 'Control' && node.scope === scope) controls.push(node);
    };
    visit(example.uischema, inspect);
    for (const entry of example.uischemas ?? []) visit(entry.uischema, inspect);
    assert.ok(controls.length > 0, 'The image must have a bound upload Control');
    assert.ok(controls.every((control) => control.options?.format === 'file'));
  });
}


test('kitchen sink covers explicit URI uploads, referenced arrays, and both file-cell registries', () => {
  const kitchen = examples.find((example) => example.id === 'kitchen-sink');
  const controls = [];
  visit(kitchen.uischema, (node) => { if (node.type === 'Control') controls.push(node); });
  for (const field of ['portfolioImage', 'supportingImages']) {
    const control = controls.find((entry) => entry.scope === `#/properties/${field}`);
    assert.equal(control?.options?.format, 'file', field);
    assert.ok(kitchen.data[field], 'Start with a concrete encoded value');
  }
  assert.equal(kitchen.schema.properties.portfolioImage.format, 'uri');
  const imageRef = kitchen.schema.properties.supportingImages.items.$ref;
  assert.equal(imageRef, '#/definitions/uploadImage');
  assert.equal(kitchen.schema.definitions.uploadImage.format, 'uri');
  assert.notEqual(controls.find((entry) => entry.scope === '#/properties/website')?.options?.format, 'file');
  for (const field of ['team', 'gridTeam']) {
    const control = controls.find((entry) => entry.scope === `#/properties/${field}`);
    assert.equal(control.options.cells.image.format, 'file');
    assert.equal(control.options.cells.images.format, 'file');
    assert.equal(kitchen.schema.properties[field].items.properties.images.items.$ref, imageRef);
  }
});
