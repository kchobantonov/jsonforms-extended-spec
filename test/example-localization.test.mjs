import assert from 'node:assert/strict';
import test from 'node:test';
import { examples } from '../examples/index.js';

const schemaChildren = [
  'items', 'prefixItems', 'allOf', 'anyOf', 'oneOf', 'contains',
  'additionalProperties', 'unevaluatedProperties', 'additionalItems',
  'unevaluatedItems', 'propertyNames', 'if', 'then', 'else', 'not',
];
const schemaMaps = [
  'properties', 'patternProperties', '$defs', 'definitions', 'dependentSchemas',
];
const uiChildren = [
  'elements', 'rows', 'columns', 'element', 'header', 'caption', 'options',
  'detail', 'choices', 'content', 'selectedContent', 'uischema',
];

const own = (node, key) => (node && Object.hasOwn(node, key) ? node[key] : undefined);

function message(catalog, key) {
  const exact = own(catalog, key);
  return typeof exact === 'string' ? exact : key.split('.').reduce(own, catalog);
}

function checkSchema(node, path, report, keyword) {
  if (Array.isArray(node)) {
    for (const item of node) checkSchema(item, path, report, keyword);
    return;
  }
  if (!node || typeof node !== 'object') return;
  const prefix = node.i18n ?? (path.join('.') || 'root');
  const choice = keyword === 'oneOf' && Object.hasOwn(node, 'const');
  if (typeof node.title === 'string' || (choice && typeof node.const === 'string')) {
    report(choice ? prefix : `${prefix}.label`);
  }
  if (typeof node.description === 'string') report(`${prefix}.description`);
  if (Array.isArray(node.enum)) {
    for (const value of node.enum) {
      if (typeof value === 'string') report(`${prefix}.${value}`);
    }
  }
  if (Array.isArray(node.items?.enum)) {
    for (const value of node.items.enum) {
      if (typeof value === 'string') report(`${prefix}.${value}`);
    }
  }
  if (Array.isArray(node.oneOf)) {
    const choices = node.oneOf.filter((item) => item?.i18n && Object.hasOwn(item, 'const'));
    const distinctLabels = new Set(choices.map((item) => item.title ?? item.const));
    const distinctKeys = new Set(choices.map((item) => item.i18n));
    assert.ok(distinctKeys.size >= distinctLabels.size, `${prefix} reuses a key for distinct choice labels`);
  }
  for (const key of schemaChildren) checkSchema(node[key], path, report, key);
  for (const key of schemaMaps) {
    for (const [name, child] of Object.entries(node[key] ?? {})) {
      checkSchema(child, key === 'properties' ? [...path, name] : path, report, key);
    }
  }
}

function checkUi(node, report) {
  if (Array.isArray(node)) {
    for (const item of node) checkUi(item, report);
    return;
  }
  if (!node || typeof node !== 'object') return;
  if (node.type === 'Link' && node.href === '/untranslated' && node.label === 'Untranslated link') {
    assert.equal(node.i18n, undefined, 'This link demonstrates the authored fallback');
    return;
  }
  for (const field of ['label', 'text', 'alt', 'description']) {
    if (
      typeof node[field] === 'string' && node[field].trim()
      && !(field === 'text' && node.$dynamic?.text)
    ) {
      report(`${node.i18n}.${field}`);
    }
  }
  if (
    node.type === 'Label' && node.text === undefined && typeof node.i18n === 'string'
    && !node.$dynamic?.text
  ) {
    report(`${node.i18n}.text`);
  }
  for (const key of uiChildren) checkUi(node[key], report);
}

test('each published example resolves its authored labels and choice messages in English and Bulgarian', async (suite) => {
  for (const example of examples) {
    await suite.test(example.id, () => {
      const { en, bg } = example.translations ?? {};
      assert.ok(en && bg, 'Both form catalogs must ship with the example');
      const keys = new Set();
      const report = (key) => keys.add(key);
      checkSchema(example.schema, [], report);
      checkSchema(example.configuration?.schema, [], report);
      checkUi(example.uischema, report);
      checkUi(example.uischemas, report);
      checkUi(example['dynamic-uischema'], report);
      checkUi(example.configuration?.uischema, report);
      const missing = [...keys].filter((key) => ![en, bg].every((catalog) => {
        const value = message(catalog, key);
        return typeof value === 'string' && value.trim().length > 0;
      }));
      assert.deepEqual(missing, []);
    });
  }
});
