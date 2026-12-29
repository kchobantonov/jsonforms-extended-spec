import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { configEditorSchema, uiSchemaEditorSchema, uiSchemaRegistryEditorSchema, uiSchemaWarnings } from '../editor/schemas.js';

const load = async (name) =>
  JSON.parse(await readFile(new URL(`../examples/${name}/uischema.json`, import.meta.url), 'utf8'));

const ajv = new Ajv({ strict: false });
addFormats(ajv);
const validate = ajv.compile(uiSchemaEditorSchema);
const validateRegistry = ajv.compile(uiSchemaRegistryEditorSchema);

test('offline config editor resolves its shared profile and option definitions', () => {
  const validateConfig = ajv.compile(configEditorSchema);
  assert.ok(validateConfig({ signatureStrokeWidth: 2, jsonformsExtended: { group: { collapsed: true } } }));
  assert.equal(validateConfig({ signatureStrokeWidth: '2' }), false);
  assert.equal(validateConfig({ jsonformsExtended: { group: { collapsed: 'true' } } }), false);
});

test('authoring warnings identify contextual issues in otherwise valid UI schemas', async () => {
  const vectors = JSON.parse(await readFile(new URL('../conformance/behavior.json', import.meta.url), 'utf8'));
  const breakpoint = vectors.find(({ id }) => id === 'horizontal-responsive-unknown-breakpoint');
  const [warning] = uiSchemaWarnings(breakpoint.input.uischema);
  const { name, ...expected } = breakpoint.expected.warning;
  assert.deepEqual(warning, { ...expected, message: 'Unknown breakpoint "meduim".', details: { name } });
  assert.ok(validate(breakpoint.input.uischema));

  const table = vectors.find(({ id }) => id === 'table-layout-malformed-recovery');
  for (const { rows } of table.input.cases) {
    const ui = { type: 'TableLayout', columns: table.input.columns, rows };
    assert.ok(validate(ui));
    assert.ok(uiSchemaWarnings(ui).some(entry => entry.code === 'layout.invalidTable'));
  }
  const items = { type: 'Slot', name: 'jsonformsExtended.array.items' };
  const shell = { type: 'HorizontalLayout', options: { variant: 'splitter' }, elements: [items] };
  const array = { type: 'Control', scope: '#', options: { variant: 'composed', layoutTemplate: shell } };
  assert.equal(uiSchemaWarnings(array)[0].code, 'composition.invalidShell');
  assert.deepEqual(uiSchemaWarnings({ ...array, options: { ...array.options, layoutTemplate: { ...shell, options: {} } } }), []);
  const withShell = layoutTemplate => ({ ...array, options: { ...array.options, layoutTemplate } });
  const tableShell = { type: 'TableLayout', columns: 1, rows: [[items]] };
  assert.equal(uiSchemaWarnings(withShell(tableShell))[0].path, '/options/layoutTemplate/rows/0/0');
  const customShell = { type: 'CustomStack', elements: [items] };
  assert.deepEqual(uiSchemaWarnings(withShell(customShell)), []);
  assert.equal(
    uiSchemaWarnings(withShell(customShell), { acceptsSequence: () => false })[0].code,
    'composition.invalidShell',
  );
  assert.deepEqual(uiSchemaWarnings({ type: 'CustomRenderer', options: { vendorOption: true } }), []);
  const [customWarning] = uiSchemaWarnings({ type: 'CustomRenderer', options: { vendorOption: true } }, {
    optionWarnings: ({ type }) => type === 'CustomRenderer'
      ? [{ code: 'vendor.invalidOption', path: '/vendorOption', message: 'Expected a string.' }]
      : [],
  });
  assert.equal(customWarning.path, '/options/vendorOption');
});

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

test('offline UI schema editor accepts a column count and direct TableLayout child spans', async () => {
  const vectors = JSON.parse(await readFile(new URL('../conformance/behavior.json', import.meta.url), 'utf8'));
  const { input } = vectors.find(({ id }) => id === 'table-layout-column-count-and-child-spans');
  const { uischema } = input;
  assert.equal(validate(uischema), true, JSON.stringify(validate.errors));
  assert.equal(validate({ ...uischema, columns: [{}, {}] }), true, JSON.stringify(validate.errors));
  for (const columns of [0, 1.5, '2']) {
    assert.equal(validate({ ...uischema, columns }), false);
  }
  for (const [span, value] of [
    ['colSpan', 0],
    ['colSpan', 1001],
    ['rowSpan', 1.5],
    ['rowSpan', 65535],
  ]) {
    const invalid = structuredClone(uischema);
    invalid.rows[0][0].options.layout[span] = value;
    assert.equal(validate(invalid), false);
    assert.ok(validate.errors.some(error => error.instancePath === `/rows/0/0/options/layout/${span}`));
  }
});

test('offline UI schema editor checks Group label placement inside object detail', async () => {
  const group = {
    type: 'Group',
    label: 'Contact',
    options: { showBorder: true, labelPlacement: 'legend' },
    elements: [],
  };
  const ui = { type: 'Control', scope: '#', options: { detail: group } };
  assert.equal(validate(ui), true, JSON.stringify(validate.errors));
  group.options.labelPlacement = 'outside';
  assert.equal(validate(ui), false);
  assert.ok(validate.errors.some(error => error.instancePath === '/options/detail/options/labelPlacement'));
});


test('malformed table structures receive schema markers and unusable breakpoints warn at the override', async () => {
  const cell = { type: 'Control', scope: '#/properties/note' };
  for (const shape of [
    { columns: [{header:'bad'}], rows: [[cell]] },
    { columns: 0, rows: [[cell]] },
    { rows: [[cell]] },
    { columns: [null], rows: [[cell]] },
    { columns: 1, rows: { invalid: true } },
    { columns: 1, rows: [false, [cell]] },
    { columns: 1, rows: [['bad']] },
    { columns: 1, rows: [[cell]], caption: 'bad' },
  ]) {
    const invalid = { type: 'TableLayout', ...shape };
    assert.equal(validate(invalid), false);
  }
  const ui = await load('responsive-horizontal-layout');
  ui.options.breakpoints.medium = -1;
  assert.equal(validate(ui), false);
  assert.ok(uiSchemaWarnings(ui).some(warning =>
    warning.code === 'layout.unknownBreakpoint' && warning.path.endsWith('/responsive/medium'),
  ));
});

test('shared control options and collection options are checked offline', () => {
  const bundled = uiSchemaEditorSchema.definitions;
  const common = bundled['jsonforms-uischema.schema.json'].$defs.controlOptions.properties;
  const extended = bundled['jsonforms-extended-uischema.schema.json'].$defs.controlOptions.properties;
  assert.deepEqual(Object.keys(common).filter(name => !Object.hasOwn(extended, name)), []);
  const control = { type: 'Control', scope: '#' };
  for (const options of [
    { structuredLayout: 'bogus' },
    { recursiveTree: { childrenProperty: 'children' } },
    { rows: 0 },
    { resizable: 'false' },
    { accept: ['.png'] },
  ]) assert.equal(validate({ ...control, options }), false, JSON.stringify(options));
  assert.equal(validate({ type: 'Categorization', elements: [], options: { collapsed: 'false' } }), false);
  for (const invalid of [
    { scope: 'invalid' },
    { options: { dataSource: 42 } },
    { options: { pagination: { pageSize: -1 } } },
  ]) assert.equal(validate({ ...control, type: 'ListWithDetail', ...invalid }), false);
});

test('offline validation and authoring warnings reach nested element positions', () => {
  const child = { type: 'Label', $resources: { users: false } };
  const table = { type: 'TableLayout', columns: 1, rows: [[]] };
  const control = { type: 'Control', scope: '#' };
  for (const ui of [
    { ...table, caption: child },
    { ...table, columns: [{ header: child }] },
    { ...table, rows: [[child]] },
    { ...table, rows: [[{ element: child }]] },
    { ...control, options: { recursiveTree: { childrenProperty: 'children', labelProperty: 'name', detail: child } } },
  ]) assert.equal(validate(ui), false, JSON.stringify(ui));
  for (const options of [
    { 'string-detail': table },
    { cells: { name: { detail: table } } },
    { recursiveTree: { detail: table } },
    { choices: [{ selectedContent: table }] },
  ]) {
    assert.equal(uiSchemaWarnings({ ...control, options })[0]?.code, 'layout.invalidTable');
  }
  assert.equal(validateRegistry([{ match: { rank: 1, equals: { roles: ['admin'] } }, uischema: control }]), true);
});
