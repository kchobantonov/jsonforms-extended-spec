import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { atPointer, validators, readJson, validateProject, dataSchemaValidator, validateExampleData } from '../scripts/validation.mjs';

test('example data checks require the exact expected validation errors', () => {
  const schema = {
    type: 'object',
    properties: { title: { type: 'string', minLength: 2 }, count: { type: 'number' } },
  };
  const expected = [['/title', 'minLength']];
  assert.equal(validateExampleData(schema, undefined, undefined, { title: 'x' }, expected).matches, true);
  assert.equal(validateExampleData(schema, undefined, undefined, { title: 'xy' }, expected).matches, false);
  assert.equal(
    validateExampleData(schema, undefined, undefined, { title: 'x', count: '1' }, expected).matches,
    false,
  );
  assert.equal(validateExampleData(schema, undefined, undefined, { title: 'x' }).matches, false);
});
import { examples } from '../examples/index.js';
const root = fileURLToPath(new URL('../', import.meta.url));
const checks = await validators(root);
for (const vector of await readJson(join(root,'conformance/authoring.json'))) {
  test(vector.id, () => {
    const before = structuredClone(vector.value);
    const check = checks[vector.schema];
    assert.equal(check(vector.value), vector.valid, JSON.stringify(check.errors));
    assert.deepEqual(vector.value, before, 'Authoring validation must not modify a document');
  });
}
test('all example documents and declared negative cases', async () => {
  assert.equal((await validateProject(root)).examples, (await readJson(join(root, 'examples/catalog.json'))).length);
});
test('catalog includes every example directory exactly once', async () => {
  const entries = await readdir(join(root,'examples'),{withFileTypes:true});
  const catalog = await readJson(join(root,'examples/catalog.json'));
  assert.deepEqual(catalog.map(x=>x.id).sort(),entries.filter(x=>x.isDirectory()).map(x=>x.name).sort());
  assert.equal(new Set(catalog.map(x=>x.id)).size,catalog.length);
});
test('portable JSON registries hydrate pure testers for JavaScript hosts', async () => {
  for (const example of examples.filter(entry => entry.uischemas)) {
    const portable = await readJson(join(root, 'examples', example.id, 'uischemas.json'));
    assert.deepEqual(example.uischemas.map(({ tester: _tester, ...entry }) => entry), portable);
    for (const entry of example.uischemas) {
      assert.equal(typeof entry.tester, 'function');
      assert.equal(entry.tester({ title: 'unrelated' }, '#', ''), -1);
      assert.ok(checks['jsonforms-extended-uischema.schema.json'](entry.uischema));
    }
  }
});
test('behavior vectors are identified separately from executed authoring tests', async () => {
  const vectors = await readJson(join(root,'conformance/behavior.json'));
  assert.equal(new Set(vectors.map(x=>x.id)).size,vectors.length);
  for (const v of vectors) { assert.ok(v.section); assert.ok(v.input); assert.ok(v.expected); }
});
test('the portable suite indexes all fixture documents and resolves each case', async () => {
  const { version, caseReference, verificationGuide, exampleCatalog, collections } =
    await readJson(join(root, 'conformance/suite.json'));
  assert.equal(version, 1);
  for (const path of [caseReference, verificationGuide, exampleCatalog]) {
    await readFile(join(root, 'conformance', path));
  }
  const paths = await readdir(join(root, 'conformance'), { recursive: true });
  const supportFiles = new Set(['suite.json', 'metadata/pilot.json']);
  const fixtures = paths.filter(path =>
    path.endsWith('.json') && !path.endsWith('.schema.json') && !supportFiles.has(path));
  assert.deepEqual([...new Set(collections.map(entry => entry.file))].sort(), fixtures.sort());

  const keys = new Set();
  for (const { file, pointer, idField, single, kind } of collections) {
    assert.ok(kind, file);
    const document = await readJson(join(root, 'conformance', file));
    const selected = atPointer(document, pointer);
    const entries = single ? [selected] : selected;
    assert.ok(Array.isArray(entries) && entries.length > 0, file + '#' + pointer);
    for (const [index, entry] of entries.entries()) {
      assert.ok(entry && typeof entry === 'object' && !Array.isArray(entry), file);
      const id = idField ? entry[idField] : single ? pointer : pointer + '/' + index;
      assert.ok(typeof id === 'string' && id.length > 0, file);
      const key = file + '#' + id;
      assert.ok(!keys.has(key), 'Duplicate case ' + key);
      keys.add(key);
    }
  }
});
test('spec, catalog and walkthroughs stay independent of component libraries', async () => {
  const catalog = await readJson(join(root,'examples/catalog.json'));
  for (const path of ['docs/spec.md','examples/catalog.json',...catalog.map(x=>`examples/${x.id}/README.md`)]) {
    const text = await readFile(join(root,path),'utf8');
    assert.doesNotMatch(text,/\b(?:ant design|antd|primereact|shadcn|mui|vuetify|svelte|vue)\b/i,path);
  }
});

test('published schemas do not advertise unimplemented options', async () => {
  // The per-type detail overrides were promoted: the editor-details example
  // authors them and the renderers read them, so they belong in the published
  // schemas and no longer belong on this list.
  const absent = new Set(['$dynamic', 'showRemoveButton', 'removeLabel',
    'showClearButton', 'timezone', 'saveTimezone',
    'showTimezoneSelector', 'timezoneChangeMode', 'allowHtml', 'allowImages']);
  function inspect(node) {
    if (!node || typeof node !== 'object') return;
    for (const key of Object.keys(node.properties ?? {})) assert.ok(!absent.has(key), `Unsupported schema option: ${key}`);
    if (node.properties?.span && node.properties?.weight) {
      assert.ok(!('start' in node.properties));
    }
    for (const child of Object.values(node)) inspect(child);
  }
  for (const name of await readdir(join(root, 'schemas'))) if (name.endsWith('.json') && name !== 'jsonforms-dynamic-uischema.schema.json') {
    const schema = await readJson(join(root, 'schemas', name)); inspect(schema);
    for (const name of ['dynamicLeaf','dynamicNode','dynamicOverlay']) assert.ok(!schema.$defs?.[name]);
  }
  assert.ok(checks['jsonforms-extended-config.schema.json']({jsonformsExtended:{dynamicValues:{enabled:true}}}));
  assert.equal(checks['jsonforms-extended-config.schema.json']({jsonformsExtended:{dynamicValues:{enabled:'yes'}}}),false);
});

test('example data schemas use the standard meta-schema, without redefining extension keywords', () => {
  assert.equal(dataSchemaValidator({type:'object', properties:{name:{type:'string', minLength:-1}}}), false);
  assert.equal(dataSchemaValidator({type:'string', transform:['hostDefinedTransform']}), true);
});

test('example data schemas use the configured meta-schema unless the schema declares its own', () => {
  const draft07 = 'http://json-schema.org/draft-07/schema';
  const draft2020 = 'https://json-schema.org/draft/2020-12/schema';
  const tuple = { type: 'array', prefixItems: [] };
  const config = { jsonformsExtended: { defaultSchemaDialect: draft2020 + '#' } };

  assert.equal(dataSchemaValidator(tuple), true, 'Draft-07 treats prefixItems as an unknown keyword');
  assert.equal(dataSchemaValidator(tuple, config), false, 'Draft 2020-12 requires a nonempty prefixItems array');
  assert.equal(dataSchemaValidator({ ...tuple, $schema: draft07 }, config), true);
  assert.equal(dataSchemaValidator({ ...tuple, $schema: draft2020 + '#' }), false);
  assert.equal(dataSchemaValidator({ ...tuple, prefixItems: [{ type: 'number' }] }, config), true);
  assert.equal(dataSchemaValidator(tuple, { jsonformsExtended: { defaultSchemaDialect: 'unknown' } }), true);
  assert.throws(() => dataSchemaValidator({ ...tuple, $schema: '' }, config), /declaration is empty/);
  assert.throws(() => dataSchemaValidator({ ...tuple, $schema: 'https://example.org/unknown' }, config), /no schema/);
});

test('the portable config inventory matches current and retired schema paths', async () => {
  const documents = new Map();
  for (const name of await readdir(join(root, 'schemas'))) if (name.endsWith('.json')) {
    documents.set(name, await readJson(join(root, 'schemas', name)));
  }
  const declared = new Set();
  function inspect(node, file, path, seen = new Set()) {
    if (!node || typeof node !== 'object') return;
    if (node.$ref) {
      const [target, fragment = ''] = node.$ref.split('#');
      const targetFile = target || file;
      // Every schema referenced from a config property contributes its declared
      // members, including shared UI-schema definitions used by config bags.
      if (documents.has(targetFile)) {
        const id = `${targetFile}#${fragment}:${path}`;
        if (!seen.has(id)) {
          let value = documents.get(targetFile);
          for (const part of fragment.split('/').slice(1)) value = value[part.replaceAll('~1', '/').replaceAll('~0', '~')];
          inspect(value, targetFile, path, new Set([...seen, id]));
        }
      }
    }
    for (const [key, value] of Object.entries(node.properties ?? {})) {
      declared.add(`${path}.${key}`);
      inspect(value, file, `${path}.${key}`, seen);
    }
    for (const branch of node.allOf ?? []) inspect(branch, file, path, seen);
    if (typeof node.additionalProperties === 'object') inspect(node.additionalProperties, file, `${path}.*`, seen);
  }
  for (const name of ['jsonforms-config.schema.json', 'jsonforms-extended-config.schema.json']) {
    inspect(documents.get(name), name, 'config');
  }
  const audit = await readJson(join(root, 'conformance/config-consumption.json'));
  assert.equal(new Set(audit.properties.map(p => p.path)).size, audit.properties.length);
  assert.deepEqual([...declared].sort(), audit.properties.filter(p => p.declaredAfter).map(p => p.path).sort());
  for (const item of audit.properties) {
    assert.deepEqual(Object.keys(item).sort(), ['declaredAfter', 'declaredBefore', 'path', 'status'], item.path);
    if (item.declaredAfter) assert.ok(['consumed', 'core', 'core-default-only', 'container', 'pending-implementation'].includes(item.status), item.path);
    else assert.equal(declared.has(item.path), false, item.path);
  }
  const common = documents.get('jsonforms-config.schema.json');
  const validateCommon = checks['jsonforms-config.schema.json'];
  assert.ok(validateCommon({showEmptyButton:true}));
  assert.ok(validateCommon({showEmptyButton:false}));
  assert.equal(validateCommon({showEmptyButton:'true'}), false);
  for (const key of ['elementLabelProp', 'detail', 'summary']) {
    assert.equal(Object.hasOwn(common.properties, key), false);
    assert.ok(Object.hasOwn(documents.get('jsonforms-uischema.schema.json').$defs.controlOptions.properties, key));
  }
});
