import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { browserValidatorBundle } from './browser-bundles.mjs';

const [candidate, workspace] = process.argv.slice(2).map(path => resolve(path));
assert.ok(candidate && workspace, 'Usage: hyperjump-browser-host.mjs HYPERJUMP_DIRECTORY SVELTE_CHECKOUT');
const { chromium } = createRequire(join(workspace, 'tests/package.json'))('playwright');
const ajv = createRequire(import.meta.url).resolve('ajv/dist/2020');
const normalizer = fileURLToPath(new URL('./hyperjump-errors.mjs', import.meta.url));
const bundle = await browserValidatorBundle(candidate, `
  import { registerSchema, unregisterSchema, validate } from '@hyperjump/json-schema/draft-2020-12';
  import { BASIC } from '@hyperjump/json-schema/experimental';
  import { addUriSchemePlugin } from '@hyperjump/browser';
  import { normalizeHyperjumpErrors } from ${JSON.stringify(normalizer)};
  export { default as Ajv2020 } from ${JSON.stringify(ajv)};
  export const blockedRetrievals = [];
  for (const scheme of ['file', 'http', 'https']) {
    addUriSchemePlugin(scheme, { retrieve(uri) {
      blockedRetrievals.push(uri);
      throw Error('Schema is absent from the local pilot registry.');
    }});
  }
  let index = 0;
  export async function prepare(schema) {
    const uri = 'https://validator-fixture.invalid/schemas/' + index++;
    registerSchema(schema, uri);
    try {
      const compiled = await validate(uri);
      return data => {
        const result = compiled(data, BASIC);
        return { valid: result.valid, errors: normalizeHyperjumpErrors(result, schema, data)
          .map(error => ({ ...error, schemaPath: '' })) };
      };
    } finally { unregisterSchema(uri); }
  }
`);

const cases = JSON.parse(readFileSync(new URL('../../conformance/dialects.json', import.meta.url), 'utf8'))
  .filter(entry => entry.status === 'validator');
const host = 'https://validator-fixture.invalid';
const dist = resolve(workspace, 'packages/jsonforms-svelte-flowbite-webcomponent/dist');
const contentTypes = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(6500);
  const requestedOutsideFixture = [];
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== host) {
      requestedOutsideFixture.push(url.origin);
      return route.abort();
    }
    if (url.pathname === '/') return route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><script type="module" src="/jsonforms-svelte-flowbite.js"></script>',
    });
    if (url.pathname === '/pilot.js') return route.fulfill({
      contentType: 'text/javascript', body: Buffer.from(bundle),
    });
    const path = resolve(dist, '.' + url.pathname);
    assert.ok(path.startsWith(dist + sep), 'Asset must stay in the local bundle');
    return route.fulfill({ path, contentType: contentTypes[extname(path)] ?? 'application/octet-stream' });
  });
  await page.goto(host);
  await page.evaluate(async () => { await customElements.whenDefined('jsonforms-svelte-flowbite'); });
  const dialect = await page.evaluate(async ({ cases, host }) => {
    const api = await import(host + '/pilot.js');
    const results = [];
    for (const { id, schema, samples } of cases) {
      const check = await api.prepare(schema);
      for (const sample of samples) results.push({ id, expected: sample.valid, ...check(sample.data) });
    }
    return results;
  }, { cases, host });
  assert.equal(dialect.length, 4);
  for (const result of dialect) assert.equal(result.valid, result.expected, result.id);

  const tail = cases.find(entry => entry.id === 'dialect.contains-tail');
  // Exercise a real scalar editor independently of the $ref sibling validator
  // fixture. This standalone registry does not select a root editor for that schema.
  const scalarEditor = {
    schema: { $schema: tail.schema.$schema, type: 'string', minLength: 2 },
    samples: cases.find(entry => entry.id === 'dialect.sibling').samples,
  };
  for (const { schema, samples } of [tail, scalarEditor]) {
    const invalid = samples.find(sample => !sample.valid).data;
    const valid = samples.find(sample => sample.valid).data;
    await page.evaluate(async ({ schema, invalid, host }) => {
      const api = await import(host + '/pilot.js');
      const check = await api.prepare(schema);
      const form = document.createElement('jsonforms-svelte-flowbite');
      window.pilot = { updates: [], writes: 0 };
      let previous = JSON.stringify(invalid);
      function evaluate(data) {
        const start = performance.now();
        const result = check(data);
        const duration = performance.now() - start;
        window.pilot.updates.push({ data, duration, ...result });
        form.additionalErrors = result.errors;
      }
      Object.assign(form, {
        schema, data: invalid, validationMode: 'NoValidation',
        ajv: new api.Ajv2020({ strict: false }),
        uischema: { type: 'Control', scope: '#', label: 'Value' },
      });
      evaluate(invalid);
      form.addEventListener('validity-change', event => { window.pilot.validity = event.detail; });
      form.addEventListener('change', event => {
        const fingerprint = JSON.stringify(event.detail.data);
        if (fingerprint === previous) return;
        previous = fingerprint;
        window.pilot.writes++;
        evaluate(event.detail.data);
      });
      window.pilot.replace = next => {
        previous = JSON.stringify(next);
        form.data = next;
        evaluate(next);
      };
      document.body.replaceChildren(form);
    }, { schema, invalid, host });

    await page.waitForFunction(() => window.pilot.validity?.additionalErrors.length === 1);
    const invalidError = await page.evaluate(() => window.pilot.validity.additionalErrors[0]);
    assert.equal(invalidError.keyword, Array.isArray(invalid) ? 'unevaluatedItems' : 'minLength');
    assert.equal(invalidError.instancePath, Array.isArray(invalid) ? '/2' : '');
    if (Array.isArray(invalid)) {
      await page.evaluate(next => window.pilot.replace(next), valid);
    } else {
      const form = page.locator('jsonforms-svelte-flowbite');
      const editor = form.getByRole('textbox');
      assert.equal(await editor.count(), 1, await form.ariaSnapshot());
      assert.equal(await editor.inputValue(), invalid);
      await editor.fill(valid);
      await editor.press('Tab');
    }
    await page.waitForFunction(() => window.pilot.updates.length === 2 && window.pilot.validity?.additionalErrors.length === 0);
    const observed = await page.evaluate(() => ({ writes: window.pilot.writes, updates: window.pilot.updates }));
    assert.deepEqual(observed.updates.map(update => ({ data: update.data, valid: update.valid })), [
      { data: invalid, valid: false }, { data: valid, valid: true },
    ]);
    assert.equal(observed.writes, Array.isArray(invalid) ? 0 : 1);
    console.log(JSON.stringify({ mounted: schema.type ?? '$ref sibling', ...observed }));
  }
  const unregistered = 'https://registry.invalid/unregistered';
  const registryCheck = await page.evaluate(async ({ host, unregistered }) => {
    const api = await import(host + '/pilot.js');
    try {
      await api.prepare({ $schema: 'https://json-schema.org/draft/2020-12/schema', $ref: unregistered });
    } catch {
      return { rejected: true, blockedRetrievals: api.blockedRetrievals };
    }
    return { rejected: false, blockedRetrievals: api.blockedRetrievals };
  }, { host, unregistered });
  assert.deepEqual(registryCheck, { rejected: true, blockedRetrievals: [unregistered] });
  assert.deepEqual(requestedOutsideFixture, []);
  assert.deepEqual(pageErrors, []);
  console.log(JSON.stringify({ chromium: browser.version(), dialect, registryCheck, requestedOutsideFixture }));
} finally {
  await browser.close();
}
