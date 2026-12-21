// Optional bridge for a built renderer checkout. No renderer dependencies in the spec.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { suite, suiteSha256 } from './check.mjs';

const [directory, specRevision] = process.argv.slice(2);
if (!directory || !specRevision) throw Error('Pass a built React Ant Design package directory and spec revision');
const require = createRequire(resolve(directory, 'package.json'));
const { JSDOM } = require('jsdom');
const dom = new JSDOM('<!doctype html><body></body>', {url: 'https://fixture.invalid/', pretendToBeVisual: true});
const { window } = dom;
for (const key of ['window','document','HTMLElement','Element','ShadowRoot','Node','SVGElement',
  'File','FileReader','Blob','MutationObserver','requestAnimationFrame','cancelAnimationFrame']) {
  globalThis[key] = window[key];
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {},
  addEventListener() {}, removeEventListener() {} });
const style = window.getComputedStyle.bind(window);
globalThis.getComputedStyle = window.getComputedStyle = element => style(element);
const { act, createElement } = require('react');
const { createRoot } = require('react-dom/client');
const { JsonForms, useJsonForms } = require('@jsonforms/react');
const { createAjv } = require('@jsonforms/core');
const { ConfigProvider } = require('antd');
const entry = require.resolve(resolve(directory));
const { antdRenderers, antdCells: cells } = require(entry);
const pkg = require('./package.json');
const digest = createHash('sha256').update(readFileSync(entry)).digest('hex');

async function run({fixture, steps}) {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  const validate = createAjv().compile(structuredClone(fixture.schema));
  let { data, config } = fixture;
  let observed;
  const renderers = antdRenderers.map(entry => ({
    ...entry,
    renderer: function Observe(props) {
      observed = useJsonForms().core.data;
      return createElement(entry.renderer, props);
    },
  }));
  const draw = () => createElement(ConfigProvider, {theme:{token:{motion:false}}},
    createElement(JsonForms, {...fixture, data, config, renderers, cells, onChange: change => { data = change.data; }}));
  const headers = () => [...container.querySelectorAll('.ant-collapse-header')];
  const picker = () => container.querySelector('input[type=file]');
  const clearButton = () => container.querySelector('button[aria-label="Clear all files"]');
  const regions = () => {
    const output = {header: [], body: []};
    const walker = document.createTreeWalker(container, window.NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const text = node.textContent.trim();
      if (!text || !fixture.uischema.elements.some(c => c.text === text)) continue;
      let visible = true;
      for (let el = node.parentElement; el; el = el.parentElement) {
        if (el.hidden || style(el).display === 'none' || style(el).visibility === 'hidden') visible = false;
      }
      if (visible) output[node.parentElement.closest('[data-group-header]') ? 'header' : 'body'].push(text);
    }
    return output;
  };
  const observations = [];
  try {
    await act(async () => root.render(draw()));
    for (const {action, target, value, assert} of steps) {
      if (action === 'chooseFile') {
        const input = picker();
        const file = new File([Buffer.from(value.base64, 'base64')], value.name, {type:value.mediaType});
        const before = data;
        await act(async () => {
          Object.defineProperty(input, 'files', {value:[file]});
          input.dispatchEvent(new window.Event('change', {bubbles:true}));
        });
        const deadline = Date.now() + suite.timeoutMs;
        while (data === before && Date.now() < deadline) await act(async () => delay(10));
        if (data === before) throw Error('No committed file before timeout');
      } else if (action === 'pressKey' || action === 'activate') {
        const matching = headers().filter(h => h.textContent.trim() === target.name);
        if (matching.length !== 1) throw Error('Expected one header for ' + target.name);
        const [header] = matching;
        await act(async () => {
          header.focus();
          if (action === 'activate') header.click();
          else header.dispatchEvent(new window.KeyboardEvent('keydown', {key:value, bubbles:true}));
        });
      } else if (action === 'updateConfig') {
        config = value;
        await act(async () => root.render(draw()));
      } else if (action === 'updateData') {
        data = value;
        await act(async () => root.render(draw()));
      } else if (action === 'clearAll') {
        await act(async () => clearButton().click());
      } else if (assert === 'canClearAll') {
        const button = clearButton();
        observations.push(Boolean(button && !button.disabled && button.getAttribute('aria-disabled') !== 'true'
          && !button.closest('[hidden]') && style(button).display !== 'none'));
      } else if (assert === 'regions') observations.push(regions());
      else if (assert === 'filePicker') observations.push(Boolean(picker()));
      else if (assert === 'valid') observations.push(validate(observed));
      else if (assert === 'data') observations.push(structuredClone(observed));
      else if (assert === 'expanded') observations.push(headers()
        .filter(h => h.getAttribute('aria-expanded') === 'true').map(h => h.textContent.trim()));
      else throw Error('Unsupported step ' + (action || assert));
    }
    return observations;
  } finally {
    await act(async () => root.unmount());
    container.remove();
  }
}

const results = [];
for (const scenario of suite.cases.filter(c => ['accordion', 'accordion-settings', 'file', 'group', 'file-array'].includes(c.profile))) {
  try {
    results.push({id: scenario.id, observations: await run(structuredClone(scenario))});
  } catch (e) {
    results.push({id: scenario.id, status: 'failed', reason: String(e)});
  }
}
window.close();
console.log(JSON.stringify({
  protocol: suite.protocol, suiteSha256, specRevision,
  renderer: pkg.name + '@' + pkg.version + ' entry-sha256=' + digest,
  driver: 'react-antd-driver.mjs@' + specRevision, platform: process.platform + ' ' + process.version,
  environment: 'jsdom ' + require('jsdom/package.json').version + ', React ' + require('react').version +
    ', ' + Intl.DateTimeFormat().resolvedOptions().timeZone + ', Ant Design ' + require('antd/package.json').version + ', 1024x768, simulated file and keyboard events',
  timestamp: new Date().toISOString(), results
}, null, 2));
