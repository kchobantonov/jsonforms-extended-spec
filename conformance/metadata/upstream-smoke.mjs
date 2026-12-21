// Optional integration probe for trusted local builds. No manifest or extended
// renderer registration participates in selection. See docs/renderer-metadata.md.
import assert from 'node:assert/strict';
import { createRequire, registerHooks } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const cases = JSON.parse(readFileSync(new URL('./generic.json', import.meta.url)));
const editor = resolve(process.env.EDITOR_PACKAGE || '../jsonforms-editor/packages/jsonforms-svelte-editor');
const material = resolve(process.env.MATERIAL_PACKAGE || '../jsonforms/packages/material-renderers');
const require = createRequire(resolve(material, 'package.json'));
const implementation = path => import(pathToFileURL(resolve(editor, 'dist/editor', path)).href);

// Node cannot load the Svelte-only package entry. Resolve just the editor's
// grid sizing dependency to its actual installed framework-independent module.
const hook = registerHooks({
  resolve(id, context, next) {
    if (id !== '@chobantonov/jsonforms-svelte-renderer-common') return next(id, context);
    const source = resolve(editor, 'node_modules', id, 'dist/layout/layoutSizing.js');
    return { url: pathToFileURL(source).href, shortCircuit: true };
  },
});
const [{ initialize, updateProperties }, { inspectorDefinition }] = await Promise.all([
  implementation('document/commands/index.js'), implementation('inspector/definition.js'),
]).finally(() => hook.deregister());

test('editor command to upstream Material registry without a manifest', async t => {
  const example = cases.find(c => c.id === 'generic.upstream-multiline');
  const doc = initialize(structuredClone(example.input));
  assert.ok(inspectorDefinition(doc, doc.uischema).fields.some(f => f.key === 'multi'));
  const updated = updateProperties(doc, [], { multi: true });
  assert.deepEqual(updated, example.expected);
  assert.deepEqual(doc, example.input);

  const { JSDOM } = require('jsdom');
  const { window } = new JSDOM('<body><div id="root"></div></body>', {
    url: 'https://fixture.invalid/', pretendToBeVisual: true,
  });
  t.after(() => window.close());
  for (const key of ['window', 'document', 'HTMLElement', 'Element', 'Node', 'SVGElement',
    'MutationObserver', 'requestAnimationFrame', 'cancelAnimationFrame', 'getComputedStyle']) {
    globalThis[key] = window[key];
  }
  const React = require('react');
  const { render, unmountComponentAtNode } = require('react-dom');
  const { act } = require('react-dom/test-utils');
  const { JsonForms } = require('@jsonforms/react');
  const { materialRenderers: renderers, materialCells: cells } = require(material);
  const root = document.getElementById('root');
  const data = { notes: 'Keep this text' };
  try {
    for (const [input, expected] of [[doc, 'INPUT'], [updated, 'TEXTAREA'], [doc, 'INPUT']]) {
      await act(async () => {
        render(React.createElement(JsonForms, { ...input, data, renderers, cells }), root);
      });
      const field = root.querySelector('input,textarea');
      assert.equal(field?.tagName, expected);
      assert.equal(field.value, data.notes);
    }
  } finally {
    act(() => { unmountComponentAtNode(root); });
  }
});

test('UI-only import preserves opaque keys and reports synthesized schema separately', t => {
  const { input } = cases.find(c => c.id === 'generic.custom-structure');
  const doc = initialize(structuredClone(input));
  assert.deepEqual(doc.uischema, input.uischema);
  if (Object.hasOwn(doc, 'schema')) {
    t.diagnostic('A schema was synthesized. Export preservation needs a separate editor check.');
  }
});
