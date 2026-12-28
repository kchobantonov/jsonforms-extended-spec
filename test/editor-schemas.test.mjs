import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { uiSchemaEditorSchema, uiSchemaRegistryEditorSchema } from '../editor/schemas.js';

const load = async (name) =>
  JSON.parse(await readFile(new URL(`../examples/${name}/uischema.json`, import.meta.url), 'utf8'));

const ajv = new Ajv({ strict: false });
addFormats(ajv);
const validate = ajv.compile(uiSchemaEditorSchema);
const validateRegistry = ajv.compile(uiSchemaRegistryEditorSchema);

test('offline UI schema editor accepts the authored layouts and validates nested sizing', async () => {
  const table = await load('table-layout-spans');
  const responsive = await load('responsive-horizontal-layout');
  assert.equal(validate(table), true, JSON.stringify(validate.errors));
  assert.equal(validate(responsive), true, JSON.stringify(validate.errors));

  assert.equal(
    validate({
      type: 'TableLayout',
      columns: [{}],
      rows: [[{ element: { type: 'Label', text: 'Test' }, colSpan: 0 }]],
    }),
    false,
  );
  assert.ok(validate.errors.some(({ instancePath }) => instancePath === '/rows/0/0/colSpan'));

  responsive.options.breakpoints.medium = '640px';
  assert.equal(validate(responsive), false);
  assert.equal(validate.errors[0].instancePath, '/options/breakpoints/medium');
  assert.equal(validate({ type: 'HostExtension' }), true);
});

test('registry entries use the same recursive UI schema definition', async () => {
  const uischema = await load('responsive-horizontal-layout');
  const registry = [{ name: 'checkout', match: { rank: 3, exists: true }, uischema }];
  assert.equal(validateRegistry(registry), true, JSON.stringify(validateRegistry.errors));
  uischema.elements[0].options.layout.responsive.medium.span = 0;
  assert.equal(validateRegistry(registry), false);
  assert.equal(
    validateRegistry.errors[0].instancePath,
    '/0/uischema/elements/0/options/layout/responsive/medium/span',
  );
  assert.ok(
    uiSchemaEditorSchema.definitions['jsonforms-extended-uischema.schema.json'].$defs.element
      .properties.type.examples.includes('TableLayout'),
  );
});
