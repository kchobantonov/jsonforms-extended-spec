import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadHyperjump } from './hyperjump.mjs';
import { normalizeHyperjumpErrors } from './hyperjump-errors.mjs';

const [directory, reactDirectory] = process.argv.slice(2);
assert.ok(directory && reactDirectory, 'Usage: hyperjump-mounted.mjs HYPERJUMP_DIRECTORY REACT_CHECKOUT');
const candidate = await loadHyperjump(directory);
const react = resolve(reactDirectory);
const require = createRequire(resolve(react, 'package.json'));
const { chromium } = require('playwright');
const { registryPage } = await import(pathToFileURL(resolve(react, 'scripts/registry-page.mjs')).href);
process.chdir(react);

const vectors = JSON.parse(readFileSync(new URL('../../conformance/behavior.json', import.meta.url), 'utf8'));
const { input, expected } = vectors.find(case_ => case_.id === 'isolated-literal-host-error-owner');
const { schema, uischema, data: initial, additionalErrors, translations, locale, validationMode, edit } = input;
const host = additionalErrors.at(-1);
const [namePath, countPath] = additionalErrors.map(error => error.instancePath);
const nameMessage = expected.messagesBeforeEdit[namePath];
const countMessage = expected.messagesBeforeEdit[countPath];
const validate = await candidate.compile(schema);
function validateData(data) {
  const raw = validate(data, candidate.BASIC);
  const errors = normalizeHyperjumpErrors(raw, schema, data)
    .map(error => ({ ...error, schemaPath: '' }));
  return { valid: raw.valid, errors };
}

async function show(page, result) {
  await page.evaluate(({ schema, uischema, initial, errors, translations, locale, validationMode }) => {
    const i18n = {
      locale,
      translate(key, fallback, context) {
        return translations[key]?.replace('{limit}', String(context.error.params.limit)) ?? fallback;
      },
    };
    window.mount({
      schema, uischema, data: initial, additionalErrors: errors,
      i18n, validationMode, trackWrites: true,
    }, true);
  }, { schema, uischema, initial, errors: [...result.errors, host], translations, locale, validationMode });
}

async function verify(page, family) {
  const first = validateData(initial);
  assert.deepEqual(first.errors, additionalErrors.slice(0, -1));
  await show(page, first);
  const message = text => page.getByText(text, { exact: true }).first();
  await message(nameMessage).waitFor();
  await message(countMessage).waitFor();
  await message(host.message).waitFor();
  const input = page.locator('#form input').first();
  assert.equal(await input.inputValue(), 'x');
  await input.fill(edit.value);
  await input.blur();
  await page.waitForFunction(({ pointer, value }) => {
    const actual = pointer.slice(1).split('/').reduce(
      (data, key) => data?.[key.replaceAll('~1', '/').replaceAll('~0', '~')],
      window.result,
    );
    return actual === value;
  }, edit);
  const data = await page.evaluate(() => window.result);
  const second = validateData(data);
  assert.deepEqual(second.errors.map(error => error.instancePath), [countPath]);
  await page.evaluate(errors => window.updatePresentation({ additionalErrors: errors }), [...second.errors, host]);
  await message(nameMessage).waitFor({ state: 'hidden' });
  await message(countMessage).waitFor();
  await message(host.message).waitFor();
  const observed = await page.evaluate(() => ({ data: window.result, errors: window.validity.additionalErrors, writes: window.editWrites }));
  assert.deepEqual(observed.data, expected.dataAfterEdit);
  assert.deepEqual(observed.errors, [...second.errors, host]);
  assert.equal(observed.writes, expected.documentWrites);
  return {
    family,
    initialPaths: first.errors.map(error => error.instancePath),
    pathsAfterEditingName: second.errors.map(error => error.instancePath),
    initialMessages: [nameMessage, countMessage, host.message],
    messagesAfterEditingName: [countMessage, host.message],
    edits: observed.writes,
  };
}

const browser = await chromium.launch();
try {
  const results = [];
  for (const family of ['antd', 'shadcn']) {
    const page = await browser.newPage();
    page.setDefaultTimeout(6500);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    try {
      const attach = await registryPage(family);
      await attach(page);
      await page.goto('https://form.invalid/');
      await page.waitForFunction(() => typeof window.mount === 'function');
      results.push(await verify(page, family));
      assert.deepEqual(errors, []);
    } catch (error) {
      const state = await page.evaluate(() => ({
        text: document.querySelector('#form')?.innerText,
        inputs: [...document.querySelectorAll('#form input')].map(input => ({
          value: input.value, invalid: input.getAttribute('aria-invalid'),
        })),
        diagnostics: window.validity?.additionalErrors,
      }));
      console.error(JSON.stringify({ family, state, errors }));
      throw error;
    } finally {
      await page.close();
    }
  }
  console.log(JSON.stringify({ version: candidate.version, chromium: browser.version(), results }, null, 2));
} finally {
  await browser.close();
}
