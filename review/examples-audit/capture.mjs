import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve, dirname, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { examples } from '../../examples/index.js';

const spec = fileURLToPath(new URL('../..', import.meta.url));
const output = resolve(spec, 'review/local/examples-audit');
const args = process.argv.slice(2);
const argument = (name) => args.find((value) => value.startsWith('--' + name + '='))?.split('=')[1];
const bundles = [
  ['vue-antdv', 'vue-renderers'], ['vue-shadcn', 'vue-renderers'], ['vue-vuetify', 'vue-renderers'],
  ['react-antd', 'react-renderers'], ['react-shadcn', 'react-renderers'],
  ['svelte-flowbite', 'svelte'], ['svelte-skeleton', 'svelte'], ['svelte-shadcn', 'svelte'],
  ['svelte-shadcn-sketch', 'svelte'],
].map(([variant, repo]) => {
  const workspace = resolve(spec, '../jsonforms-' + repo);
  const tag = 'jsonforms-' + variant;
  const react = repo === 'react-renderers';
  const root = resolve(workspace, 'packages', tag + '-webcomponent/dist', react ? 'standalone' : '.');
  return { variant, workspace, tag, root, entry: react ? 'index.js' : tag + '.js' };
});
const chosen = (match, id) => !match || match.split(',').includes(id);
const selectedBundles = bundles.filter(({ variant }) => chosen(argument('renderer'), variant));
const selectedExamples = examples.filter(({ id }) => chosen(argument('example'), id));
const width = Number(argument('width') ?? 1280);
const requestedLocales = argument('locale') ?? 'en,bg';
if (!selectedBundles.length || !selectedExamples.length || !Number.isSafeInteger(width) || width < 320 ||
    requestedLocales.split(',').some((locale) => !['en', 'bg'].includes(locale))) {
  throw new Error('Select known renderers, examples and en/bg locales, with a width of at least 320.');
}
const require = createRequire(resolve(bundles[0].workspace, 'package.json'));
const { chromium } = require('playwright');
const localDir = dirname(fileURLToPath(import.meta.url));
const types = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.wasm': 'application/wasm',
};
const roots = new Map([['examples', resolve(spec, 'examples')], ...selectedBundles.map(({ variant, root }) => [variant, root])]);
const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html { color-scheme: light; } body { margin: 0; background: white; color: black; }
main { padding: 24px; } main>section+section { margin-top: 24px; }
.audit-heading { font: 600 16px/1.4 system-ui,sans-serif; margin: 0 0 12px; }
[data-form] { display: block; min-width: 0; }</style><main></main>`;
const server = createServer(async (req, res) => {
  try {
    const [, scope, ...segments] = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).split('/');
    if (scope === 'form') {
      res.writeHead(200, { 'Content-Type': types['.html'] }).end(html);
      return;
    }
    const root = roots.get(scope);
    const file = scope === 'host.mjs' ? resolve(localDir, 'host.mjs') : root && resolve(root, ...segments);
    if (!file || (scope !== 'host.mjs' && !file.startsWith(root + sep))) {
      res.writeHead(404).end();
      return;
    }
    const content = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(content);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((start, fail) => server.listen(0, '127.0.0.1', start).once('error', fail));
const origin = 'http://127.0.0.1:' + server.address().port;

async function collectGeometry(main) {
  return main.evaluate((node) => {
    const rows = [];
    const elements = 'input,select,textarea,button,label,legend,summary,th,h1,h2,h3,h4,[role=tab],[role=button],[role=checkbox],[role=combobox],[role=radio],[role=alert],[role=grid],[role=table]';
    const seen = new Set();
    function visit(root) {
      for (const element of root.children) {
        if (element.matches(elements) && !seen.has(element)) {
          seen.add(element);
          const rect = element.getBoundingClientRect();
          const style = getComputedStyle(element);
          if (rect.width && rect.height && style.visibility === 'visible' &&
              !element.closest('[aria-hidden=true],[inert]')) {
            rows.push({
              type: element.getAttribute('role') || element.localName,
              text: (element.getAttribute('aria-label') || element.labels?.[0]?.textContent ||
                element.innerText || element.title || '').trim().replace(/\s+/g, ' ').slice(0, 240),
              x: Math.round(rect.x + scrollX), y: Math.round(rect.y + scrollY),
              width: Math.round(rect.width), height: Math.round(rect.height),
              ...(element.localName === 'input' && {
                chrome: {
                  font: style.fontFamily, background: style.backgroundColor,
                  border: style.borderTop, shadow: style.boxShadow, outline: style.outline,
                },
              }),
              ...(element.localName === 'legend' && { borderBottom: style.borderBottom }),
            });
          }
        }
        if (element.shadowRoot) visit(element.shadowRoot);
        if (element.children.length) visit(element);
      }
    }
    visit(node);
    return rows;
  });
}

async function verifyTuplePager(main, variant, locale) {
  const bulgarian = locale === 'bg';
  const name = bulgarian ? 'Елементи на страница' : 'Items per page';
  const option = variant === 'vue-antdv'
    ? (bulgarian ? '10 / страница' : '10 / page')
    : '10';
  const position = (index) => (bulgarian ? `Елемент ${index}` : `Item ${index}`);
  const size = main.getByRole('combobox', { name, exact: true });
  await size.press('ArrowDown', { timeout: 5000 });
  await main.getByText(option, { exact: true }).click({ timeout: 5000 });
  const waitForPosition = async (index) => {
    try {
      await main.getByRole('textbox', { name: position(index), exact: true }).waitFor({ timeout: 5000 });
    } catch (error) {
      const snapshot = await main.ariaSnapshot({ timeout: 5000 });
      const state = snapshot.split('\n').filter((line) =>
        /Lesson| \/ (?:page|страница)|(?:Page|Страница) \d+/u.test(line));
      throw new Error(`Expected ${position(index)} after using the pager. ${state.map((line) => line.trim()).join(' · ')}`, { cause: error });
    }
  };
  await waitForPosition(11);
  await main.getByRole('button', {
    name: bulgarian ? 'Следваща страница' : 'Next page',
    exact: true,
  }).click({ timeout: 5000 });
  await waitForPosition(12);
  await main.getByRole('textbox', { name: position(2), exact: true }).waitFor({
    state: 'hidden',
    timeout: 5000,
  });
  if (variant === 'vue-antdv') {
    await main.getByRole('listitem', { name: '1', exact: true }).click({ timeout: 5000 });
    await waitForPosition(2);
  }
}

async function verifyStableLocalPager(page, main, tag, locale, example) {
  await page.evaluate((request) => window.auditHost.mount(request), {
    tag, id: 'additional-items-pagination', locale,
  });
  const bg = locale === 'bg';
  const nav = main.getByRole('navigation', { name: bg ? /^Страниц(?:и|иране)$/u : 'Pagination' });
  const next = nav.getByRole('button', { name: bg ? 'Следваща страница' : 'Next page', exact: true });
  const previous = nav.getByRole('button', { name: bg ? 'Предишна страница' : 'Previous page', exact: true });
  const buttonsDisabled = main.locator(':disabled,[aria-disabled="true"]');
  const size = nav.getByRole('combobox', { name: bg ? /^(?:Брой елементи|Елементи) на страница$/u : /^(?:Items|Rows) per page$/i });
  const fields = main.getByRole('textbox');
  const form = page.locator('[data-form]');
  const setCount = (count) => form.evaluate((element, data) => { element.data = data; }, {
    ...example.data,
    syllabus: example.data.syllabus.slice(0, count + 1),
  });
  if (tag === 'jsonforms-react-antd') {
    const pageCountLines = await nav.locator('[aria-live="polite"]').evaluate((element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return new Set(Array.from(range.getClientRects(), ({ top }) => top)).size;
    });
    if (pageCountLines !== 1) {
      throw new Error('The Ant Design page count must fit on one line.');
    }
  }
  await nav.evaluate((element) => { window.auditPager = element; });
  for (const count of [2, 0, 6, 2]) {
    try {
      await setCount(count);
      await fields.nth(1).waitFor({ state: count === 0 ? 'hidden' : 'visible', timeout: 3500 });
      if (count === 2) {
        await fields.nth(2).waitFor({ timeout: 3500 });
        await fields.nth(3).waitFor({ state: 'hidden', timeout: 3500 });
      }
      if (count > 5) {
        await next.or(previous).and(main.locator(':enabled:not([aria-disabled="true"])')).first().waitFor({ timeout: 3500 });
      } else {
        await previous.and(buttonsDisabled).waitFor({ timeout: 3500 });
        await next.and(buttonsDisabled).waitFor({ timeout: 3500 });
      }
      await size.waitFor({ timeout: 3500 });
      if (!await nav.evaluate((element) => element === window.auditPager)) {
        throw new Error('The pagination landmark was replaced.');
      }
    } catch (error) {
      throw new Error(`The pagination footer changed or was unavailable with ${count} trailing items.`, { cause: error });
    }
  }
  const uischema = structuredClone(example.uischema);
  const control = uischema.elements[0].elements[0].elements[0];
  control.options.additionalItems.pagination = { pageSize: 5, pageSizeOptions: [5] };
  try {
    await form.evaluate((element, ui) => { element.uischema = ui; }, uischema);
    await size.waitFor({ state: 'hidden', timeout: 3500 });
    await previous.and(buttonsDisabled).waitFor({ timeout: 3500 });
    await next.and(buttonsDisabled).waitFor({ timeout: 3500 });
  } catch (error) {
    const state = await main.ariaSnapshot({ timeout: 5000 });
    throw new Error(`The fixed-size pager is incorrect. ${state.split('\n').slice(-22).map((line) => line.trim()).join(' · ')}`, { cause: error });
  }
  try {
    const unpaginated = structuredClone(uischema);
    unpaginated.elements[0].elements[0].elements[0].options.additionalItems.pagination = false;
    await form.evaluate((element, ui) => { element.uischema = ui; }, unpaginated);
    await nav.waitFor({ state: 'hidden', timeout: 3500 });
  } catch (error) {
    throw new Error('The pager remained visible after disabling pagination.', { cause: error });
  }
}

async function measurePropertyRows(main) {
  return Object.fromEntries(await Promise.all(['sensor-gallery-a', 'sensor-x'].map(async (name) => {
    const row = main.locator(`[data-region-property="${name}"]`);
    const measurements = await row.evaluate((element) => {
      const measure = (node) => {
        if (!node) return null;
        const { x, y, width, height } = node.getBoundingClientRect();
        const { borderTopWidth, borderTopColor } = getComputedStyle(node);
        return { x, y, width, height, borderTopWidth, borderTopColor };
      };
      const input = element.querySelector('input:not([type="hidden"])');
      return {
        row: measure(element),
        label: measure(element.querySelector('[data-property-name], label')),
        indicator: measure(element.querySelector('[data-property-name-error]')),
        editor: measure(input),
        valueInvalid: input?.getAttribute('aria-invalid') === 'true',
        actions: Array.from(element.querySelectorAll('[class*="additional-properties-actions"] button'), measure),
      };
    });
    return [name, measurements];
  })));
}

async function verifyButtonOrder(first, second, message) {
  const [firstBox, secondBox] = await Promise.all([
    first.boundingBox({ timeout: 3500 }), second.boundingBox({ timeout: 3500 }),
  ]);
  if (!firstBox || !secondBox || firstBox.x >= secondBox.x) {
    throw new Error(message);
  }
}

const verifyDeleteBeforeAdd = (remove, add) => verifyButtonOrder(
  remove, add, 'Delete must appear before Add on the array table toolbar.',
);

async function verifyTableToolbarOrder(main, locale) {
  const collapse = main.getByRole('button', {
    name: /^(?:Collapse |Свиване на )?(?:Sessions|Сесии)$/u,
  });
  const remove = main.getByRole('button', {
    name: locale === 'bg' ? 'Изтриване на избраните редове' : 'Delete selected rows', exact: true,
  });
  const add = main.getByRole('button', { name: /^(?:Add\b|Добав|Бутон за добав)/u });
  await verifyButtonOrder(collapse, remove, 'Collapse must appear before Delete on the array table toolbar.');
  await verifyDeleteBeforeAdd(remove, add);
  await main.getByRole('table').first().getByRole('row').nth(1).getByRole('checkbox').click();
  await collapse.focus();
  await collapse.press('Tab');
  await remove.and(main.locator(':focus')).waitFor({ timeout: 2500 });
  await remove.press('Tab');
  await add.and(main.locator(':focus')).waitFor({ timeout: 2500 });
}

async function verifyReactGridToolbar(page, main, example, tag, variant, locale) {
  const elements = example.uischema.elements.map((element) => {
    if (element.type !== 'Categorization') return element;
    const grid = element.elements.find(({ name }) => name === 'grid');
    return { ...element, elements: [grid, ...element.elements.filter((category) => category !== grid)] };
  });
  await page.evaluate((request) => window.auditHost.mount(request), {
    tag, id: example.id, locale, overrides: { uischema: { ...example.uischema, elements } },
  });
  const bg = locale === 'bg';
  const button = (name) => main.getByRole('button', { name, exact: true });
  const remove = button(bg ? 'Премахване на избраните' : 'Remove selected');
  await verifyButtonOrder(button(bg ? 'Билети' : 'Tickets'), remove, 'Collapse must appear before Delete on the grid toolbar.');
  await verifyDeleteBeforeAdd(remove, button(bg ? 'Добавяне на ред' : 'Add row'));
  const folder = resolve(output, 'states', 'table-toolbar', locale);
  await mkdir(folder, { recursive: true });
  await main.screenshot({ path: resolve(folder, `${variant}-ag-grid.png`) });
}

async function verifyArrayDetailPresentation(main, variant) {
  if (variant === 'svelte-shadcn') {
    const frames = await main.locator('[data-slot="card"]').evaluateAll((cards) => cards.map((card) => {
      const { borderTopStyle, borderTopWidth, borderTopColor } = getComputedStyle(card);
      return borderTopStyle === 'solid' && parseFloat(borderTopWidth) > 0 && borderTopColor !== 'rgba(0, 0, 0, 0)';
    }));
    if (frames.length !== 6 || frames.some((visible) => !visible)) {
      throw new Error('Every array section must have a visible outer border in Svelte shadcn.');
    }
  }
  const remove = main.getByRole('button', { name: /^(?:Delete button|Remove|Бутон за изтриване|Премахване)$/iu }).first();
  const toggle = main.getByRole('button', { name: /Ada/u }).and(main.locator('[aria-expanded]')).first();
  const icon = variant === 'vue-vuetify'
    ? toggle.locator('.v-expansion-panel-title__icon')
    : toggle.locator('svg:visible:not([data-sketch-overlay])').last();
  await verifyButtonOrder(remove, icon, 'Delete must appear before the trailing item Collapse icon.');
  if (['vue-shadcn', 'svelte-skeleton'].includes(variant)) {
    await remove.click({ trial: true, timeout: 3500 });
    await remove.focus();
    await remove.press('Tab');
    await toggle.and(main.locator(':focus')).waitFor({ timeout: 2500 });
    await toggle.press('Enter');
    await toggle.and(main.locator('[aria-expanded="false"]')).waitFor({ timeout: 3500 });
    await toggle.press('Enter');
    await toggle.and(main.locator('[aria-expanded="true"]')).waitFor({ timeout: 3500 });
  }
}

async function verifyOutlinedButtons(main, locale) {
  const labels = locale === 'bg'
    ? ['Английски', 'Български', 'Изчистване', 'Без зададена команда']
    : ['English', 'Български', 'Reset', 'Declares neither'];
  for (const name of labels) {
    const button = main.getByRole('button', { name, exact: true });
    const outlined = await button.evaluate((element) => {
      const { borderTopStyle, borderTopWidth, borderTopColor, backgroundColor } = getComputedStyle(element);
      return borderTopStyle === 'solid' && parseFloat(borderTopWidth) > 0 &&
        borderTopColor !== 'rgba(0, 0, 0, 0)' && borderTopColor !== backgroundColor;
    });
    if (!outlined) throw new Error(`The ${name} button has no visible outline.`);
  }
  return labels.length;
}

function isCenteredAtTrailingEdge(field, action) {
  return field && action && action.x >= field.x + field.width / 2 &&
    action.x + action.width <= field.x + field.width + 1 && action.y >= field.y - 1 &&
    action.y + action.height <= field.y + field.height + 1 &&
    Math.abs(action.y + action.height / 2 - field.y - field.height / 2) <= 2;
}

async function verifyInlineClear(page, input, locale, folder, variant) {
  const main = page.locator('main');
  await page.mouse.move(0, 0);
  const clear = input.locator('..').getByRole('button', {
    name: locale === 'bg' ? 'Изчисти стойността' : 'Clear value',
    exact: true,
  });
  await input.focus();
  await main.screenshot({ path: resolve(folder, variant + '-focused.png'), animations: 'disabled' });
  const field = await input.boundingBox();
  const action = await clear.boundingBox();
  const opacity = () => clear.evaluate((button) => getComputedStyle(button).opacity);
  if (!isCenteredAtTrailingEdge(field, action) || await opacity() !== '1') {
    throw new Error('Clear must be visible and centered at the trailing edge of the focused field.');
  }
  const value = await input.inputValue();
  await input.blur();
  await main.screenshot({ path: resolve(folder, variant + '-blurred.png'), animations: 'disabled' });
  const blurred = await input.boundingBox();
  if (await opacity() !== '0' || blurred?.y !== field.y ||
      blurred?.height !== field.height || await input.inputValue() !== value) {
    throw new Error('Leaving the field must hide Clear and preserve its geometry and value.');
  }
  await input.focus();
  await clear.click();
  if (await input.inputValue() !== '') throw new Error('Clear must remove the field value.');
  return { field, action };
}

async function verifyContactClear(page, main, locale, folder, variant, exampleId) {
  const input = main.getByRole('textbox', {
    name: locale === 'bg' ? 'Име за контакт' : 'Contact name',
    exact: true,
  }).first();
  const evidence = await verifyInlineClear(page, input, locale, folder, variant);
  if (variant === 'react-shadcn' && exampleId === 'combinators') {
    const selector = main.getByRole('combobox', {
      name: locale === 'bg' ? 'Лице за контакт' : 'Who to contact',
      exact: true,
    });
    const branchClear = main.getByRole('button', {
      name: locale === 'bg' ? 'Изчистване на избора' : 'Clear selection',
      exact: true,
    });
    const [trigger, button] = await Promise.all([
      selector.boundingBox({ timeout: 3500 }),
      branchClear.boundingBox({ timeout: 3500 }),
    ]);
    const selectedBranch = locale === 'bg' ? 'Връзка по имейл' : 'Email contact';
    if (!isCenteredAtTrailingEdge(trigger, button) || (await selector.textContent())?.trim() !== selectedBranch) {
      throw new Error('Clearing Contact name must preserve the branch selection and its inline Clear action.');
    }
    evidence.branchClear = { trigger, button };
  }
  return evidence;
}

async function verifyMixedTypeClear(main, locale, folder, variant) {
  const bg = locale === 'bg';
  const selector = main.getByRole('combobox', {
    name: bg ? 'Тип на стойността' : 'Value type',
    exact: true,
  });
  const clear = main.getByRole('button', {
    name: bg ? 'Изчистване на типа' : 'Clear type',
    exact: true,
  });
  await selector.focus({ timeout: 3500 });
  await main.screenshot({ path: resolve(folder, variant + '-focused.png'), animations: 'disabled' });
  const [field, action, arrow] = await Promise.all([
    selector.boundingBox({ timeout: 3500 }),
    clear.boundingBox({ timeout: 3500 }),
    selector.locator('svg:not([data-sketch-overlay])').last().boundingBox({ timeout: 3500 }),
  ]);
  if (!isCenteredAtTrailingEdge(field, action) ||
      await clear.evaluate((button) => getComputedStyle(button).opacity) !== '1') {
    throw new Error('Clear type must be visible and centered inside the mixed type selector.');
  }
  if (!arrow || (action.x + action.width > arrow.x + 1 && arrow.x + arrow.width > action.x + 1)) {
    throw new Error('Clear type and the dropdown arrow must have separate space.');
  }
  await clear.click({ trial: true, timeout: 3500 });
  return { field, action, arrow };
}

async function observeInlineClearStartup(page, value, locale) {
  await page.mouse.move(0, 0);
  const label = locale === 'bg' ? 'Изчисти стойността' : 'Clear value';
  await page.evaluate(({ value, label }) => {
    const sample = { frames: 0, visibleFrames: 0, outsideFrames: 0, request: 0 };
    window.auditInlineClear = sample;
    function observe() {
      if (window.auditInlineClear !== sample) return;
      const root = document.querySelector('[data-form]')?.shadowRoot;
      const input = [...(root?.querySelectorAll('input') ?? [])].find((element) => element.value === value);
      const button = [...(input?.parentElement?.querySelectorAll('button') ?? [])]
        .find((element) => element.getAttribute('aria-label') === label);
      if (input && button) {
        const field = input.getBoundingClientRect();
        const action = button.getBoundingClientRect();
        if (field.width && action.width && getComputedStyle(button).visibility === 'visible') {
          sample.frames++;
          if (Number(getComputedStyle(button).opacity) > 0.01) sample.visibleFrames++;
          if (action.top < field.top - 1 || action.bottom > field.bottom + 1 ||
              action.left < field.left + field.width / 2 || action.right > field.right + 1 ||
              Math.abs(action.top + action.height / 2 - field.top - field.height / 2) > 2) {
            sample.outsideFrames++;
          }
        }
      }
      sample.request = requestAnimationFrame(observe);
    }
    sample.request = requestAnimationFrame(observe);
  }, { value, label });
}

async function finishInlineClearStartup(page) {
  await page.waitForFunction(() => window.auditInlineClear.frames >= 12, undefined, { timeout: 3500 });
  const startup = await page.evaluate(() => {
    const { request, ...frames } = window.auditInlineClear;
    cancelAnimationFrame(request);
    return frames;
  });
  if (startup.visibleFrames || startup.outsideFrames) {
    throw new Error(`Clear must stay hidden and centered in its field on mount: ${JSON.stringify(startup)}`);
  }
  return startup;
}

async function verifyInlineClearOnHover(page, main, input, value, locale, folder, variant) {
  if (await input.inputValue({ timeout: 3500 }) !== value) throw new Error('The populated input did not mount.');
  const clear = input.locator('..').getByRole('button', {
    name: locale === 'bg' ? 'Изчисти стойността' : 'Clear value',
    exact: true,
  });
  await input.hover();
  await main.screenshot({ path: resolve(folder, variant + '-hovered.png'), animations: 'disabled' });
  const hovered = await clear.boundingBox({ timeout: 3500 });
  if (!isCenteredAtTrailingEdge(await input.boundingBox(), hovered) ||
      await clear.evaluate((button) => getComputedStyle(button).opacity) !== '1') {
    throw new Error('Clear must be visible and centered inside the field on hover.');
  }
  return { hovered, ...await verifyInlineClear(page, input, locale, folder, variant) };
}

async function verifyReferenceClear(page, main, example, locale, folder, variant, checkStartup) {
  const value = example.data.references['guest-01'];
  const inputs = main.locator('input');
  const index = await inputs.evaluateAll((elements, value) =>
    elements.findIndex((input) => input.value === value), value);
  if (index < 0) throw new Error('Missing the populated guest-01 reference.');
  const input = inputs.nth(index);
  if (checkStartup) {
    await page.evaluate(() => window.auditSetClockRunning(true));
    try {
      const evidence = await verifyInlineClearOnHover(page, main, input, value, locale, folder, variant);
      await page.waitForFunction(() => document.querySelector('[data-form]').data?.references?.['guest-01'] === '',
        undefined, { timeout: 3500 });
      return evidence;
    } finally {
      await page.evaluate(() => window.auditSetClockRunning(false));
    }
  }

  const label = JSON.stringify(locale === 'bg' ? 'Изчисти стойността' : 'Clear value');
  const clear = input.locator(`xpath=ancestor::*[.//button[@aria-label=${label}]][1]`)
    .locator(`button[aria-label=${label}]`);
  await input.focus();
  await input.hover();
  await main.screenshot({ path: resolve(folder, variant + '-focused.png'), animations: 'disabled' });
  const [field, action] = await Promise.all([input.boundingBox(), clear.boundingBox({ timeout: 3500 })]);
  if (!await pickerFitsField(input, clear, variant, 2) || action.x < field.x + field.width / 2) {
    throw new Error('Clear must be centered inside the guest-01 reference.');
  }
  return { field, action };
}

async function verifyPropertyHeadings(page, main, example, tag, locale, referenceField) {
  const bg = locale === 'bg';
  const fallback = main.getByText(bg ? /^Допълнителни свойства\s*!?$/u : /^Additional properties\s*!?$/i);
  const propertyName = main.getByText(bg ? /^Име на свойство(?:то)?$/u : /^Property name$/i)
    .filter({ visible: true });
  await propertyName.first().waitFor({ timeout: 3500 });
  if (await fallback.count()) throw new Error('The booking add row must omit the generic section heading.');
  const emptyInput = main.locator('input').filter({ visible: true }).nth(1);
  const nameField = await emptyInput.boundingBox({ timeout: 3500 });
  if (!nameField || Math.abs(nameField.x - referenceField.x) > 24) {
    throw new Error('The property name entry must use the space beside Add.');
  }

  const mount = (schema, data = example.data) => page.evaluate((request) => window.auditHost.mount(request), {
    tag, id: example.id, locale, overrides: { schema, data },
  });
  const titled = structuredClone(example.schema);
  const title = bg ? 'Референции за гости' : 'Guest references';
  titled.properties.references.additionalProperties.title = title;
  await mount(titled);
  const authored = main.getByText(title, { exact: true });
  await authored.waitFor({ timeout: 3500 });
  if (await authored.count() !== 1 || await fallback.count()) {
    throw new Error('The authored property title must appear once.');
  }

  const rejecting = structuredClone(example.schema);
  Object.assign(rejecting.properties.references, {
    patternProperties: { '^guest-': { type: 'string' } },
    additionalProperties: false,
  });
  await mount(rejecting, {
    ...example.data, references: { unexpected: 'REF-invalid', ...example.data.references },
  });
  await fallback.waitFor({ timeout: 3500 });
  if (await fallback.count() !== 1 || !await main.getByText('unexpected', { exact: true }).count()) {
    throw new Error('The section must show one fallback heading and keep the rejected property editable.');
  }
  return { defaultHeading: false, authoredTitle: true, rejectionHeading: true };
}

async function verifyCategorizationValidation(main, locale) {
  const bg = locale === 'bg';
  const minimumLength = bg ? 'Използвайте поне 3 символа.' : 'Use at least 3 characters.';
  await main.getByText(minimumLength, { exact: true }).first().waitFor({ timeout: 3000 });
  return minimumLength;
}

async function verifyDraft07Tree(main, example, variant, locale) {
  const messages = example.translations[locale];
  const label = messages['specDraft07Metaschema.ui.elements.1.label'];
  const root = variant === 'react-shadcn'
    ? main.getByRole('button', { name: label, exact: true, pressed: true })
    : main.getByRole('treeitem', { name: label });
  await root.first().waitFor({ timeout: 4000 });
  const title = main.getByRole('textbox', { name: messages['title.label'], exact: true }).first();
  if (await title.inputValue({ timeout: 4000 }) !== example.data.title) {
    throw new Error('The selected root must show the schema document’s Title editor.');
  }
  if (variant === 'react-antd' || variant.startsWith('vue-')) {
    // Text editors debounce commits using Date.now().
    await main.page().evaluate(() => window.auditSetClockRunning(true));
    const expectedTitle = 'Inventory schema updated';
    try {
      await title.fill(expectedTitle);
      await main.page().waitForFunction((label) =>
        document.querySelector('[data-form]')?.data?.title === label, expectedTitle, { timeout: 4500 });
      await main.getByRole('treeitem', { name: /required/u }).first().click({ timeout: 4000 });
      await root.first().click({ timeout: 4000 });
      if (await title.inputValue({ timeout: 4000 }) !== expectedTitle) {
        throw new Error('Returning to the root must restore the schema document’s Title editor.');
      }
    } finally {
      await main.page().evaluate(() => window.auditSetClockRunning(false));
    }
  }
  return label;
}

async function measureGroupIndicatorOrder(main, example, locale) {
  const messages = example.translations[locale];
  const marker = main.getByRole('img', { name: messages['group.dataIndicator'], exact: true });
  await marker.waitFor({ timeout: 3500 });
  return marker.evaluate((data, { heading, errorLabel }) => {
    let header = data.parentElement;
    while (header && !header.textContent.includes(heading)) header = header.parentElement;
    const validation = [...(header?.querySelectorAll('[aria-label]') ?? [])].find((element) =>
      element.getAttribute('aria-label') === errorLabel &&
      element.getBoundingClientRect().width > 0);
    if (!validation) throw new Error('Emergency contact is missing its visible validation indicator.');
    const validationBounds = validation.getBoundingClientRect();
    const dataBounds = data.getBoundingClientRect();
    return {
      validationFirst: Boolean(validation.compareDocumentPosition(data) & Node.DOCUMENT_POSITION_FOLLOWING),
      validationRight: validationBounds.right,
      dataLeft: dataBounds.left,
      verticalCenterOffset: Math.abs(
        validationBounds.top + validationBounds.height / 2 - dataBounds.top - dataBounds.height / 2,
      ),
    };
  }, { heading: messages['emergencyContact.label'], errorLabel: messages['validation.containerHasErrors'] });
}

async function verifyCategoryDataIndicators(main, locale) {
  const bg = locale === 'bg';
  const marker = bg ? 'Секцията съдържа данни' : 'Section contains data';
  const categories = bg
    ? ['Раздели', 'Стъпки', 'Акордеон', 'Контакт', 'Планиране', 'Бележки']
    : ['Tabs', 'Stepper', 'Accordion', 'Contact', 'Planning', 'Notes'];
  for (const [index, name] of categories.entries()) {
    const tab = main.getByRole('tab', { name: new RegExp(`^${name}`, 'u') });
    const data = tab.getByRole('img', { name: marker, exact: true });
    try {
      await data.waitFor({ timeout: 2500 });
    } catch (error) {
      throw new Error(`The ${name} header is missing its localized data-presence marker.`, { cause: error });
    }
    const validationName = bg ? /грешки/u : /contains errors/i;
    const validation = tab.getByRole('img', { name: validationName })
      .or(tab.getByRole('button', { name: validationName }));
    if (index < categories.length - 1) {
      await verifyButtonOrder(validation, data,
        `The ${name} data marker must follow its validation marker.`);
    } else if (await validation.count() !== 0) {
      throw new Error(`The ${name} header must show data without a validation marker.`);
    }
  }
  return categories.length;
}

async function verifyVueCategoryVariants(page, main, tag, variant, locale, example) {
  const marker = locale === 'bg' ? 'Секцията съдържа данни' : 'Section contains data';
  const markers = main.getByRole('img', { name: marker, exact: true });
  const outer = example.uischema.elements.find(({ type }) => type === 'Categorization');
  const section = (name) => outer.elements.find(({ label }) => label === name).elements.find(({ type }) => type === 'Categorization');
  const mount = (uischema) => page.evaluate((request) => window.auditHost.mount(request), {
    tag, locale, id: example.id, overrides: { uischema },
  });
  const stepper = section('Stepper');
  const presentations = [
    ['stepper', stepper],
    ['accordion', section('Accordion')],
    ['vertical-stepper', { ...stepper, options: { ...stepper.options, vertical: true } }],
  ];
  const folder = resolve(output, 'states', 'categorization', locale);
  await mkdir(folder, { recursive: true });
  for (const [name, uischema] of presentations) {
    await mount(uischema);
    await markers.nth(2).waitFor({ timeout: 3500 });
    if (await markers.count() !== 3) throw new Error(`The ${name} must show exactly three populated categories.`);
    await main.screenshot({ path: resolve(folder, `${variant}-${name}.png`) });
  }
  const tabs = structuredClone(section('Tabs'));
  tabs.elements[0].options = { ...tabs.elements[0].options, showDataIndicator: false };
  await mount(tabs);
  const notes = main.getByRole('tab', { name: locale === 'bg' ? /^Бележки/u : /^Notes/u });
  await notes.getByRole('img', { name: marker, exact: true }).waitFor({ timeout: 3500 });
  if (await markers.count() !== 2) throw new Error('A local false must override the global category data marker option.');
  await page.locator('[data-form]').evaluate((element, data) => { element.data = data; }, { ...example.data, notes: '  ' });
  await notes.getByRole('img', { name: marker, exact: true }).waitFor({ state: 'hidden', timeout: 3500 });
  if (await markers.count() !== 1) throw new Error('Clearing Notes must remove only its data marker.');
}

function hasVisibleInsetRing(shadow) {
  return shadow.split(/,(?![^()]*\))/).some((layer) =>
    /\binset\b/.test(layer) && !/rgba\([^)]*,\s*0\)|\/\s*0\s*\)/.test(layer),
  );
}

async function pickerFitsField(editor, button, variant, centerTolerance) {
  const trigger = await button.boundingBox({ timeout: 3500 });
  if (!trigger) return false;
  return editor.evaluate((input, { trigger, variant, centerTolerance }) => {
    const editor = input.getBoundingClientRect();
    for (let node = input; node; node = node.parentElement) {
      const frame = node.getBoundingClientRect();
      if (frame.height > editor.height + 32) break;
      if (trigger.x < frame.left - 1 || trigger.x + trigger.width > frame.right + 1 ||
        trigger.y < frame.top - 1 || trigger.y + trigger.height > frame.bottom + 1) continue;
      const style = getComputedStyle(node);
      const bordered = ['Top', 'Bottom'].some((edge) =>
        style['border' + edge + 'Style'] === 'solid' &&
        parseFloat(style['border' + edge + 'Width']) > 0 &&
        style['border' + edge + 'Color'] !== 'rgba(0, 0, 0, 0)');
      if (bordered || (style.boxShadow !== 'none' && /\binset\b/.test(style.boxShadow)) ||
        node.matches('[data-sketch-outline]') ||
        (variant === 'vue-vuetify' && node.matches('.v-field'))) {
        return centerTolerance === undefined ||
          Math.abs(trigger.y + trigger.height / 2 - frame.top - frame.height / 2) <= centerTolerance;
      }
    }
    return false;
  }, { trigger, variant, centerTolerance }, { timeout: 3500 });
}

async function verifyCronPickerFrames(main, variant, example, locale) {
  const editors = main.getByRole('textbox');
  const triggers = main.getByRole('button', {
    name: locale === 'bg' ? 'Изберете график' : 'Choose a schedule',
    exact: true,
  });
  const fields = ['stockSync', 'supplierFeed', 'monthEndReport'];
  if (await editors.count() !== fields.length + 1 || await triggers.count() !== fields.length) {
    throw new Error('The Cron example must expose the job name and three schedule editors with picker buttons.');
  }
  for (const [index, key] of fields.entries()) {
    const name = example.translations[locale][`cronExample/properties/selectedBySchema/properties/${key}.label`];
    const editor = editors.nth(index + 1);
    if (!await pickerFitsField(editor, triggers.nth(index), variant, 2)) {
      throw new Error(`The Cron picker for ${name} must be centered inside its field.`);
    }
    if (index === 0 && variant === 'react-shadcn') {
      const trigger = triggers.first();
      const initial = await editor.inputValue();
      const expanded = trigger.and(main.locator('[aria-expanded="true"]'));
      await trigger.press('Enter');
      await expanded.waitFor({ timeout: 3500 });
      await main.page().keyboard.press('Escape');
      await expanded.waitFor({ state: 'hidden', timeout: 3500 });
      if (await editor.inputValue() !== initial) throw new Error('Dismissing the Cron picker must preserve its value.');
    }
  }
  return fields.length;
}

async function verifyColorPickerFrames(main, variant, locale) {
  const editors = main.getByRole('textbox');
  const triggers = main.getByRole('button', {
    name: /choose (?:a )?color|picker$|изберете цвят|избор на/i,
  });
  if (await editors.count() !== 4 || await triggers.count() !== 4) {
    throw new Error('The color formats example must expose four editors and four picker buttons.');
  }
  for (let index = 0; index < 4; index++) {
    const framed = await pickerFitsField(editors.nth(index), triggers.nth(index), variant);
    if (!framed) throw new Error(`Color picker ${index + 1} sits outside the text field boundary.`);
  }
  if (variant === 'vue-antdv' || variant === 'vue-shadcn') {
    const trigger = triggers.first();
    const editor = editors.first();
    const initial = await editor.inputValue();
    const dialog = main.page().getByRole('dialog', {
      name: locale === 'bg' ? 'Изберете цвят' : 'Choose a color',
    });
    await trigger.press('Enter');
    await dialog.getByRole('textbox', {
      name: locale === 'bg' ? 'Стойност на каналите' : 'Channel value',
    }).waitFor({ timeout: 4000 });
    await dialog.getByRole('button', { name: /^(Close|Затваряне|Затвори)$/i }).press('Enter');
    await dialog.waitFor({ state: 'hidden', timeout: 4000 });
    if (await editor.inputValue() !== initial) {
      throw new Error('Opening and closing the color picker must preserve the field value.');
    }
  }
  return 4;
}

const adornedPickerControls = {
  Password: /^(Show password|Показване на паролата)$/,
  Date: /^(Choose date|Избор на дата)$/,
  'Date-time': /^(Choose date and time|Избор на дата и час)$/,
  Time: /^(Choose time|Избор на час)$/,
  Duration: /^(Choose duration|Избор на продължителност)$/,
  Cron: /^(Choose a schedule|Изберете график)$/,
  Color: /^(Choose color|Избор на цвят)$/,
};

async function verifyAdornedPickers(main, example, variant, locale) {
  const react = variant === 'react-shadcn';
  const types = Object.keys(adornedPickerControls).filter((type) =>
    !react || type !== 'Password');
  let checked = 0;
  for (const group of example.uischema.elements.filter(({ label }) => types.includes(label))) {
    for (const { scope } of group.elements[0].elements) {
      const key = scope.split('/').at(-1);
      const name = example.translations[locale][`specInputAdornments.schema.properties.${key}.label`];
      const input = main.getByLabel(name, { exact: true }).and(main.locator('input'));
      const position = await input.evaluate((editor, { react, pickerName }) => {
        const frame = editor.closest('[data-input-adornments]');
        if (!frame) return null;
        const buttons = Array.from(frame.querySelectorAll('button'));
        const button = react
          ? buttons.find((element) => element.dataset.adornmentAnchor === 'start')
          : buttons.find((element) => new RegExp(pickerName).test(element.getAttribute('aria-label') ?? ''));
        if (!button) return null;
        const bounds = editor.getBoundingClientRect();
        const picker = button.getBoundingClientRect();
        const start = frame.querySelector('[data-adornment-group="start"], .jf-adornment-group.start');
        const style = getComputedStyle(editor);
        const rtl = style.direction === 'rtl';
        const contentStart = rtl
          ? bounds.right - parseFloat(style.paddingRight) - parseFloat(style.borderRightWidth)
          : bounds.left + parseFloat(style.paddingLeft) + parseFloat(style.borderLeftWidth);
        const startBounds = start?.getBoundingClientRect();
        return {
          center: Math.abs((picker.top + picker.bottom - bounds.top - bounds.bottom) / 2),
          inside: picker.width > 0 && picker.height > 0 && picker.top >= bounds.top - 1 &&
            picker.bottom <= bounds.bottom + 1 && picker.left >= bounds.left - 1 &&
            picker.right <= bounds.right + 1,
          beforeValue: rtl ? picker.left >= contentStart - 2 : picker.right <= contentStart + 2,
          afterPrefix: !startBounds || (rtl
            ? picker.right <= startBounds.left + 1
            : picker.left >= startBounds.right - 1),
        };
      }, { react, pickerName: adornedPickerControls[group.label].source }, { timeout: 3500 });
      if (!position?.inside || position.center > 2 || !position.beforeValue || !position.afterPrefix) {
        throw new Error(`${name} picker must be centered between the prefix and the value (${JSON.stringify(position)}).`);
      }
      checked++;
    }
  }
  return checked;
}

async function verifyVuetifyAdornmentText(main) {
  const text = main.locator('.v-field [data-adornment-group] > span > span:first-child');
  const widths = await text.evaluateAll((elements) => elements.map((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    return { text: element.textContent, lines: range.getClientRects().length };
  }).filter(({ text }) => text?.trim()));
  if (widths.length < 30 || widths.some(({ lines }) => lines !== 1)) {
    throw new Error(`Vuetify adornments must read on one line (${JSON.stringify(widths.filter(({ lines }) => lines !== 1))}).`);
  }
  return widths.length;
}

async function verifyAdornedNativeSelects(main) {
  const fields = main.locator('[data-adorned-native-select] select');
  const arrows = await fields.evaluateAll((elements) => elements.map((select) => {
    const control = select.closest('.jf-adorned-input-control');
    const replacement = getComputedStyle(control, '::after');
    return getComputedStyle(select).backgroundImage === 'none' &&
      replacement.content !== 'none' && replacement.borderInlineEndWidth !== '0px';
  }));
  if (arrows.length !== 2 || arrows.some((singleArrow) => !singleArrow)) {
    throw new Error('The two Flowbite selects with an end adornment must show only the repositioned arrow.');
  }
  return arrows.length;
}

async function verifyJobStepper(main, variant, locale) {
  const previous = main.getByRole('button', { exact: true, name: locale === 'bg' ? 'Назад' : 'Previous' });
  const next = main.getByRole('button', { exact: true, name: locale === 'bg' ? 'Напред' : 'Next' });
  if (!await previous.isDisabled() || !await next.isEnabled()) {
    throw new Error('The first Job Application step must offer Next and disable Previous.');
  }

  const shadcn = ['svelte-shadcn', 'svelte-shadcn-sketch'].includes(variant);
  const verifyFirstStep = async () => {
    const first = main.getByRole('tab', {
      exact: true, name: locale === 'bg' ? '1 Лична информация' : '1 Personal Information',
    });
    if (await first.getAttribute('aria-selected') !== 'true' ||
        !await first.evaluate((trigger) => {
          const viewport = trigger.closest('[data-slot="stepper-nav"]').parentElement.getBoundingClientRect();
          const indicator = trigger.querySelector('[data-slot="stepper-indicator"]').getBoundingClientRect();
          const title = document.createRange();
          title.selectNodeContents(trigger.querySelector('[data-slot="stepper-title"]'));
          return [indicator, ...title.getClientRects()].every((rect) =>
            rect.width > 0 && rect.left >= viewport.left - 1 && rect.right <= viewport.right + 1 &&
            rect.top >= viewport.top - 1 && rect.bottom <= viewport.bottom + 1,
          );
        })) {
      throw new Error('The full first step number and Personal Information label must be visible.');
    }
  };
  if (shadcn) await verifyFirstStep();
  if (variant === 'vue-antdv') {
    const titles = main.locator('.jsonforms-antdv-categorization-steps .ant-steps-item-title');
    const visibleTitles = await titles.evaluateAll((elements) => elements.map((title) => {
      const item = title.closest('.ant-steps-item').getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(title);
      return [...range.getClientRects()].every((rect) =>
        rect.left >= item.left - 1 && rect.right <= item.right + 1,
      );
    }));
    if (visibleTitles.length !== 8 || !visibleTitles.every(Boolean)) {
      throw new Error('Ant Design Vue must show the full text of all eight Job Application step labels.');
    }
  }

  const antDesign = ['react-antd', 'vue-antdv'].includes(variant);
  let gap;
  if (antDesign) {
    const [back, forward] = await Promise.all([previous.boundingBox(), next.boundingBox()]);
    gap = forward.x - back.x - back.width;
    if (gap < 8 || Math.abs(back.y + back.height / 2 - forward.y - forward.height / 2) > 2) {
      throw new Error('Ant Design navigation buttons must be aligned with a visible gap.');
    }
  }

  await next.press('Enter');
  await previous.and(main.locator(':enabled')).waitFor({ timeout: 4000 });
  if (shadcn) {
    const second = main.getByRole('tab', {
      exact: true, name: locale === 'bg' ? '2 Информация за позицията' : '2 Position Information',
    });
    if (await second.getAttribute('aria-selected') !== 'true') {
      throw new Error('Next must select Position Information.');
    }
  }
  if (antDesign) {
    await next.evaluate((button) => button.blur());
    const appearances = await Promise.all([previous, next].map((button) => button.evaluate(async (node) => {
      await Promise.allSettled(node.getAnimations().map((animation) => animation.finished));
      const { backgroundColor, borderColor, color } = getComputedStyle(node);
      return [backgroundColor, borderColor, color].join(' / ');
    })));
    if (appearances[0] !== appearances[1]) {
      throw new Error(`Enabled Previous and Next must match (${appearances.join(' vs ')}).`);
    }
  }
  await previous.press('Enter');
  await previous.and(main.locator(':disabled')).waitFor({ timeout: 4000 });
  if (shadcn) await verifyFirstStep();
  return { navigation: true, firstStepFits: shadcn || undefined, gap };
}

const mixedTypeLabelsBg = {
  string: 'низ', integer: 'цяло число', number: 'число', boolean: 'булева стойност',
  null: 'null', object: 'обект', array: 'масив',
};

async function verifyMixedTypeLabels(main, example, variant, locale, folder) {
  const page = main.page();
  const form = main.locator('[data-form]');
  const getData = () => form.evaluate((element) => JSON.stringify(element.data));
  const data = await getData();
  const labelFor = (type, language) => language === 'bg' ? mixedTypeLabelsBg[type] : type;
  const selector = (property, language, index) => {
    const messages = example.translations[language];
    const vueLabelKey = property === 'payload'
      ? 'mixedExampleUI/elements/0/elements/2/elements/1.label'
      : `mixedExample/properties/${property}.label`;
    const name = messages[variant.startsWith('vue-') ? vueLabelKey : 'mixed.typeLabel'];
    return main.getByRole('combobox', { name, exact: true }).nth(variant.startsWith('vue-') ? 0 : index);
  };
  const selected = async (control, type, language) => {
    const element = await control.elementHandle({ timeout: 3500 });
    const expected = labelFor(type, language);
    try {
      await page.waitForFunction(({ element, expected }) => {
        if (element instanceof HTMLSelectElement) return element.selectedOptions[0]?.textContent?.trim() === expected;
        const item = element.closest('.ant-select, .v-select')
          ?.querySelector('.ant-select-selection-item, .ant-select-content-has-value, .v-select__selection-text');
        if (item) return item.textContent?.trim() === expected;
        if (element instanceof HTMLInputElement) return element.value === expected;
        return element.textContent?.trim() === expected;
      }, { element, expected }, { timeout: 3500 });
    } catch {
      throw new Error(`The selected mixed type must display “${expected}” in ${language}.`);
    } finally {
      await element.dispose();
    }
  };
  await selected(selector('label', locale, 0), 'string', locale);
  await selected(selector('quantity', locale, 1), 'integer', locale);
  const checkOptions = async (property, language, captureMenu = false) => {
    const control = selector(property, language, 0);
    const native = await control.evaluate((element) => element.tagName === 'SELECT');
    const ant = variant === 'react-antd' || variant === 'vue-antdv';
    if (!native) {
      const triggerClass = ant ? 'ant-select' : variant === 'vue-vuetify' ? 'v-field' : undefined;
      const trigger = triggerClass ? control.locator(
        `xpath=ancestor::*[contains(concat(" ", normalize-space(@class), " "), " ${triggerClass} ")][1]`,
      ) : control;
      await trigger.click({ timeout: 3500 });
    }
    for (const type of example.schema.properties[property].type) {
      const name = labelFor(type, language);
      const option = ant
        ? page.locator('.ant-select-dropdown:visible .ant-select-item-option').getByText(name, { exact: true })
        : (native ? control : page).getByRole('option', { exact: true, name });
      await option.first().waitFor({ state: 'attached', timeout: 3500 });
    }
    if (!native) {
      if (captureMenu) {
        await main.screenshot({ path: resolve(folder, variant + '-options.png'), animations: 'disabled' });
      }
      await page.keyboard.press('Escape');
    }
  }
  await checkOptions('label', locale, true);

  const other = locale === 'bg' ? 'en' : 'bg';
  await form.evaluate((element, language) => { element.locale = language; }, other);
  await selected(selector('label', other, 0), 'string', other);
  await selected(selector('quantity', other, 1), 'integer', other);
  await checkOptions('label', other);
  if (variant === 'vue-vuetify') {
    const structured = example.uischema.elements[0].elements.find(
      (section) => section.i18n === 'featureNavigation.section3',
    );
    await form.evaluate((element, elements) => {
      element.uischema = { type: 'VerticalLayout', elements };
    }, structured.elements);
  } else {
    await main.getByRole('tab', {
      name: example.translations[other]['featureNavigation.section3.label'], exact: true,
    }).click();
  }
  await selected(selector('payload', other, 0), 'object', other);
  await checkOptions('payload', other);
  if (await getData() !== data) throw new Error('Switching the mixed selector language must preserve its data.');
  return { selected: 3, options: 9, liveLocale: true };
}

async function verifyNullCheckboxes(main, example, variant, locale) {
  const page = main.page();
  const form = main.locator('[data-form]');
  const messages = example.translations[locale];
  const properties = ['noSurcharge', 'exceptionsChecked', 'legacyApproval'];
  const controls = properties.map((property) => main.getByRole('checkbox', {
    name: new RegExp(`^${messages[`specNullControl.schema.properties.${property}.label`]}(?:\\s*\\*)?$`),
  }));
  const states = await Promise.all(controls.map((control) => control.evaluate((element) => {
    const aria = element.getAttribute('aria-checked');
    if (element.indeterminate || aria === 'mixed' || element.dataset.state === 'indeterminate') return 'mixed';
    return element.checked || aria === 'true' ? 'checked' : 'unchecked';
  })));
  if (states.join() !== 'checked,unchecked,mixed') {
    throw new Error(`Explicit null, absent and invalid data must have different states (${states.join(', ')}).`);
  }
  if (JSON.stringify(await form.evaluate((element) => element.data)) !== JSON.stringify(example.data)) {
    throw new Error('Mounting a null checkbox must preserve the imported value.');
  }
  for (const key of ['error.required', 'error.type']) {
    await main.getByText(messages[key], { exact: true }).waitFor({ timeout: 3500 });
  }
  if (variant.startsWith('vue-')) {
    const descriptions = await Promise.all(controls.map((control) => control.evaluate((element) => {
      const ids = element.getAttribute('aria-describedby')?.split(/\s+/) ?? [];
      const status = ids.map((id) => element.getRootNode().getElementById(id))
        .find((node) => node?.matches('.jsonforms-primitive-state'));
      return status && getComputedStyle(status).clipPath === 'inset(50%)';
    })));
    if (!descriptions.every(Boolean)) {
      throw new Error('Vue must keep the null-state descriptions available without visible captions.');
    }
  }
  const handle = await form.elementHandle();
  await page.evaluate(() => window.auditSetClockRunning(true));
  try {
    await controls[0].press('Space');
    await page.waitForFunction((host) => host.data.noSurcharge === undefined, handle, { timeout: 3500 });
    await controls[0].press('Space');
    await controls[1].press('Space');
    await controls[2].press('Space');
    await page.waitForFunction((host) => host.data.noSurcharge === null &&
      host.data.exceptionsChecked === null && host.data.legacyApproval === null, handle, { timeout: 3500 });
  } finally {
    await page.evaluate(() => window.auditSetClockRunning(false));
    await handle.dispose();
  }
  return states;
}

async function verifyPasswordReveal(main, variant, locale, folder) {
  const field = main.locator('input[type="password"]:visible').first();
  const bg = locale === 'bg';
  const show = main.getByRole('button', { exact: true, name: bg ? 'Покажи паролата' : 'Show password' });
  const hide = main.getByRole('button', { exact: true, name: bg ? 'Скрий паролата' : 'Hide password' });
  if (!await pickerFitsField(field, show, variant, 2)) {
    throw new Error('The reveal button must be centered inside the password field boundary.');
  }

  const input = main.locator(`input[id=${JSON.stringify(await field.getAttribute('id'))}]`);
  const original = await input.inputValue();
  const data = () => main.locator('[data-form]').evaluate((form) => JSON.stringify(form.data));
  const initial = await data();
  if (variant === 'vue-shadcn') {
    const clear = main.locator('.jsonforms-password-field:visible').getByRole('button', {
      exact: true, name: bg ? 'Изчисти стойността' : 'Clear value',
    });
    const rest = await show.boundingBox();
    await input.focus();
    await main.screenshot({ path: resolve(folder, variant + '-focused.png'), animations: 'disabled' });
    const [focused, clearBox] = await Promise.all([show.boundingBox(), clear.boundingBox()]);
    if (!await pickerFitsField(input, clear, variant, 2) ||
        await clear.evaluate((button) => Number(getComputedStyle(button).opacity)) !== 1 ||
        Math.abs(rest.x - focused.x) > 1 || Math.abs(rest.y - focused.y) > 1 ||
        focused.x + focused.width > clearBox.x + 1) {
      throw new Error('Clear must stay inside the input after the reveal button without shifting it.');
    }
  }
  await show.press('Enter');
  await hide.waitFor({ timeout: 3500 });
  if (await input.getAttribute('type') !== 'text' || await input.inputValue() !== original ||
      await data() !== initial) {
    throw new Error('Revealing the password must preserve its value.');
  }
  await hide.press('Enter');
  await show.waitFor({ timeout: 3500 });
  if (await input.getAttribute('type') !== 'password') throw new Error('The password must be masked again.');
  return true;
}

async function verifyVueFileFields(main, example, folder, variant, locale) {
  const page = main.page();
  const fields = main.locator('[data-file-control]');
  if (await fields.count() !== 2) throw new Error('Expected two supporting file fields.');
  for (let index = 0; index < 2; index++) {
    const field = fields.nth(index);
    const picker = field.locator('[data-file-picker]');
    const name = field.getByText('agreement.txt', { exact: true });
    const remove = field.locator('[data-file-remove]');
    const clear = field.locator('[data-file-clear]');
    const [frame, leading, filename, individual] = await Promise.all(
      [field, picker, name, remove].map((locator) => locator.boundingBox({ timeout: 3500 })),
    );
    const inline = (bounds) => bounds && bounds.x >= frame.x &&
      bounds.x + bounds.width <= frame.x + frame.width &&
      Math.abs(bounds.y + bounds.height / 2 - frame.y - frame.height / 2) <= 3;
    if (!frame || frame.width < 200 || ![leading, filename, individual].every(inline) ||
        leading.x >= filename.x || filename.x >= individual.x ||
        await field.locator('input[type="file"]').isVisible()) {
      throw new Error('The file picker, filename and remove action must share one outlined field.');
    }
    if (index === 0) {
      if (!await remove.isDisabled() || await clear.count()) {
        throw new Error('The restricted field must protect its last attachment.');
      }
    } else {
      const trailing = await clear.boundingBox({ timeout: 3500 });
      if (!await remove.isEnabled() || !inline(trailing) ||
          frame.x + frame.width - (trailing.x + trailing.width) > 16) {
        throw new Error('Clear all must be available at the trailing edge of the file field.');
      }
    }
  }

  const field = fields.nth(1);
  const input = field.locator('input[type="file"]');
  const clear = field.locator('[data-file-clear]');
  await field.getByText('agreement.txt', { exact: true }).hover();
  const clearButton = await clear.elementHandle();
  try {
    await page.waitForFunction((button) => getComputedStyle(button).opacity === '1', clearButton, {
      timeout: 3500,
    });
  } finally {
    await clearButton.dispose();
  }
  await main.screenshot({ path: resolve(folder, variant + '-hovered.png'), animations: 'disabled' });
  const getAttachments = () => main.locator('[data-form]').evaluate((form) => form.data.unrestrictedDocuments);
  const original = example.data.unrestrictedDocuments;
  const chooser = page.waitForEvent('filechooser', { timeout: 3500 });
  await field.locator('[data-file-picker]').press('Enter');
  if (!(await chooser).isMultiple()) throw new Error('The picker must allow multiple selection.');
  await input.dispatchEvent('cancel');
  if (!await field.getByText('agreement.txt', { exact: true }).isVisible() ||
      JSON.stringify(await getAttachments()) !== JSON.stringify(original)) {
    throw new Error('Cancelling the chooser must keep the committed attachments.');
  }

  await input.setInputFiles({
    name: 'second.txt', mimeType: 'text/plain', buffer: Buffer.from('Second attachment'),
  });
  await field.getByText('second.txt', { exact: true }).waitFor({ timeout: 4000 });
  const added = await getAttachments();
  if (added.length !== 2 || added[0] !== original[0]) {
    throw new Error('Selecting another file must append to the committed attachment list.');
  }
  await field.locator('[data-file-remove]').nth(1).click();
  await field.getByText('second.txt', { exact: true }).waitFor({ state: 'hidden', timeout: 4000 });
  if (JSON.stringify(await getAttachments()) !== JSON.stringify(original)) {
    throw new Error('Removing one attachment must preserve the other.');
  }
  await clear.press('Enter');
  await field.getByText('agreement.txt', { exact: true }).waitFor({ state: 'hidden', timeout: 4000 });
  if ((await getAttachments())?.length) throw new Error('Clear must remove the committed attachments.');

  const labels = example.translations[locale];
  await main.getByRole('tab', { name: labels['featureNavigation.section2.label'], exact: true }).click();
  const scalar = fields.filter({ has: page.locator('input[type="file"]:not([multiple])') })
    .filter({ hasText: 'agreement.txt', visible: true });
  await scalar.getByText('agreement.txt', { exact: true }).waitFor({ timeout: 4000 });
  await scalar.locator('[data-file-picker]').waitFor({ timeout: 4000 });

  if (width === 1280) {
    await main.getByRole('tab', { name: labels['featureNavigation.section4.label'], exact: true }).click();
    const tableNames = main.locator('td [data-file-control]').getByText('agreement.txt', { exact: true });
    await tableNames.first().waitFor({ timeout: 4000 });
    if (await tableNames.count() !== 2) {
      throw new Error('The single-file and multiple-file table cells must both show their stored name.');
    }
  }
  return 2;
}

async function verifyArrayChoiceFrames(main, variant, locale) {
  const labels = locale === 'bg'
    ? ['Канали за предупреждения', 'Уведомявани екипи']
    : ['Alert channels', 'Notified teams'];
  const fields = await Promise.all(labels.map(async (name) => {
    const role = variant === 'react-shadcn' ? 'button' : 'combobox';
    const trigger = main.getByRole(role, { name, exact: true });
    const { shadow, ...boundary } = await trigger.evaluate((node, variant) => {
      const field = variant === 'react-shadcn' ? node.parentElement : node;
      const style = getComputedStyle(field);
      const sketch = field.hasAttribute('data-sketch-outline') && Boolean(
        field.querySelector('svg[data-sketch-overlay] path') ??
        field.parentElement.querySelector(':scope > svg[data-sketch-overlay] path'),
      );
      return {
        border: style.borderTopStyle === 'solid' && parseFloat(style.borderTopWidth) > 0 &&
          style.borderTopColor !== 'rgba(0, 0, 0, 0)',
        sketch,
        shadow: style.boxShadow,
      };
    }, variant);
    return { ...boundary, ring: hasVisibleInsetRing(shadow) };
  }));
  const checkbox = main.getByRole('checkbox', { name: 'SMS', exact: true });
  if (variant === 'react-shadcn') {
    const visible = await checkbox.evaluate((node) => getComputedStyle(node).borderTopStyle === 'solid' &&
      parseFloat(getComputedStyle(node).borderTopWidth) > 0);
    if (!visible) throw new Error('The unchecked shadcn choice has no visible border.');
  }
  if (fields.some(({ border, ring, sketch }) => variant === 'svelte-shadcn-sketch' ? !sketch : !border && !ring)) {
    throw new Error(`A multi-select has no themed field boundary. ${JSON.stringify(fields)}`);
  }
  const trigger = main.getByRole(variant === 'react-shadcn' ? 'button' : 'combobox', { name: labels[0], exact: true });
  await trigger.press(variant === 'svelte-skeleton' ? 'ArrowDown' : 'Enter');
  await trigger.and(main.locator('[aria-expanded="true"]')).waitFor({ timeout: 3500 });
  await trigger.press('Escape');
  await trigger.and(main.locator('[aria-expanded="false"]')).waitFor({ timeout: 3500 });
  return fields;
}

async function measureApplicantEditors(main, variant) {
  const row = main.getByRole('table').first().getByRole('row', { name: /Alex Rivera/ });
  return Promise.all(['Alex Rivera', 'alex.rivera@example.com', '1'].map(async (value) => {
    const { editorShadow, ...geometry } = await row.locator('input').evaluateAll((inputs, { value, variant }) => {
      const input = inputs.find((element) => element.value === value && element.type !== 'checkbox');
      const cell = input?.closest('td');
      if (!cell) throw new Error('Missing inline editor for ' + value);
      const editor = variant === 'vue-vuetify'
        ? input.closest('.v-field').querySelector('.v-field__outline')
        : input.closest('.ant-input-affix-wrapper, .ant-input-number') ?? input;
      const cellStyle = getComputedStyle(cell);
      const style = getComputedStyle(editor);
      const padding = parseFloat(cellStyle.paddingLeft) + parseFloat(cellStyle.paddingRight);
      const sketchStroke = input.hasAttribute('data-sketch-outline') &&
        input.parentElement.querySelector('svg[data-sketch-overlay] path');
      const borderVisible = variant === 'vue-vuetify'
        ? getComputedStyle(editor, '::before').borderBottomStyle === 'solid'
        : Boolean(sketchStroke) || (parseFloat(style.borderTopWidth) > 0 &&
          style.borderTopStyle !== 'none' && style.borderTopColor !== 'rgba(0, 0, 0, 0)');
      return {
        value,
        cellWidth: cell.clientWidth - padding,
        editorWidth: editor.getBoundingClientRect().width,
        borderVisible,
        editorShadow: style.boxShadow,
      };
    }, { value, variant });
    return { ...geometry, borderVisible: geometry.borderVisible || hasVisibleInsetRing(editorShadow) };
  }));
}

async function verifyApplicantsTable(main, variant, locale) {
  const bg = locale === 'bg';
  const table = main.getByRole('table').first();
  const first = table.getByRole('row', { name: /Alex Rivera/ });
  const select = first.getByRole('checkbox');
  const deleteSelected = main.getByRole('button', { name: bg ? 'Изтриване на избраните редове' : 'Delete selected rows', exact: true });
  await select.waitFor({ timeout: 2500 });
  await table.getByRole('columnheader').getByRole('checkbox').waitFor({ timeout: 2500 });
  if (!(await deleteSelected.isDisabled())) throw new Error('Bulk delete should start disabled.');
  if (variant === 'react-shadcn') {
    for (const control of [select, first.getByRole('textbox').first()]) {
      const visibleBorder = await control.evaluate((element) => {
        const { borderTopStyle, borderTopWidth, borderTopColor } = getComputedStyle(element);
        return borderTopStyle === 'solid' && parseFloat(borderTopWidth) > 0 && borderTopColor !== 'rgba(0, 0, 0, 0)';
      });
      if (!visibleBorder) throw new Error('The shadcn table control has no visible border.');
    }
    const tabBorder = await main.getByRole('tab').first().evaluate((element) => getComputedStyle(element).borderTopColor);
    if (tabBorder !== 'rgba(0, 0, 0, 0)') throw new Error('The shadcn tab border should remain transparent.');
  }
  if (variant === 'vue-antdv' && await table.locator('tbody td').first().evaluate((cell) => parseFloat(getComputedStyle(cell).borderInlineEndWidth) > 0)) {
    throw new Error('The Ant Design Vue table has full-height cell dividers.');
  }
  if (variant === 'vue-vuetify') {
    await first.locator('.v-field--variant-underlined').first().waitFor({ timeout: 2500 });
  }
  if (['vue-antdv', 'vue-shadcn', 'vue-vuetify'].includes(variant)) {
    const details = first.getByRole('button', { name: bg ? /редактирай подробностите за ред 1/i : /edit details for row 1/i });
    if (!(await details.locator('svg, .v-icon').count()) || (await details.innerText()).trim()) {
      throw new Error('The whole-row action should use a localized icon button.');
    }
    await details.hover();
    const text = bg ? /подробностите за ред 1/i : /edit details for row 1/i;
    const tooltip = variant === 'vue-shadcn'
      ? main.locator('[data-slot="tooltip-content"]').filter({ hasText: text })
      : main.page().getByRole('tooltip').filter({ hasText: text });
    await tooltip.waitFor({ timeout: 3500 }).catch(async (error) => {
      const snapshot = await main.page().locator('body').ariaSnapshot();
      const labels = snapshot.split('\n').filter((line) => line.includes('tooltip')).map((line) => line.trim());
      throw new Error(`The localized row-details tooltip did not open. ${labels.join(' · ')}`, { cause: error });
    });
    await details.press('Escape');
  }
  await select.click();
  const second = table.getByRole('row', { name: /Blair Chen/ });
  await second.getByRole('checkbox').click();
  if (await deleteSelected.isDisabled()) throw new Error('Bulk delete did not enable for two selected rows.');
  await deleteSelected.click();
  const dialog = main.page().getByRole('dialog').or(main.page().getByRole('alertdialog'));
  const confirm = dialog.getByRole('button', {
    name: bg ? /^(Потвърди|Да|Изтриване на избраните редове|Изтрий)$/u : /^(Confirm|Yes|Delete selected rows|Delete)$/,
  });
  try {
    await confirm.click({ timeout: 3500 });
    await first.waitFor({ state: 'hidden', timeout: 3500 });
    await second.waitFor({ state: 'hidden', timeout: 3500 });
    await table.getByRole('row', { name: /Casey Patel/ }).waitFor({ timeout: 3500 });
  } catch (error) {
    throw new Error(`Bulk delete did not remove precisely the checked rows. ${error.message.split('\n').find((line) => line.includes('waiting for')) ?? error.message.split('\n')[0]}`);
  }
}

async function verifyVuetifyApplicantErrors(page, main, example, tag, locale) {
  const invalid = structuredClone(example.data);
  invalid.applicants[0].email = 'invalid email';
  const mount = (uischema) => page.evaluate((request) => window.auditHost.mount(request), {
    tag, id: example.id, locale, overrides: { data: invalid, uischema },
  });
  await mount(example.uischema);
  const verifyCell = async (cell) => {
    const input = cell.locator('input').first();
    await cell.locator('[data-cell-feedback] button').waitFor({ timeout: 3500 });
    const described = await input.evaluate((element) => {
      const ids = (element.getAttribute('aria-describedby') ?? '').split(/\s+/);
      return ids.some((id) => element.getRootNode().getElementById(id)?.textContent.trim());
    });
    if (await cell.locator('.v-messages__message:visible').count() || !described) {
      throw new Error('Vuetify must expose the email error on the cell indicator without an inline message.');
    }
    if (locale === 'bg') {
      await main.getByText('Някои елементи съдържат грешки.', { exact: true }).first().waitFor({ timeout: 2500 });
    }
  };
  const row = main.getByRole('row', { name: /Alex Rivera/ });
  try {
    await verifyCell(row.getByRole('cell').nth(2));
    const states = resolve(output, 'states', 'applicants', locale);
    await mkdir(states, { recursive: true });
    await main.screenshot({ path: resolve(states, 'vuetify-normal-table-error.png') });
  } catch (error) {
    throw new Error(`Vuetify normal-table validation failed. ${error.message.split('\n').find((line) => line.includes('waiting for')) ?? error.message}`, { cause: error });
  }
  try {
    const [normal, grid, ...rest] = example.uischema.elements;
    await mount({ ...example.uischema, elements: [grid, normal, ...rest] });
    await main.locator('.ag-root').waitFor({ timeout: 4500 });
    const toolbar = main.locator('.v-toolbar').first();
    await verifyDeleteBeforeAdd(
      toolbar.getByRole('button', { name: /^(?:Delete\b|Remove\b|Изтри|Премах|Бутон за изтри)/u }),
      toolbar.getByRole('button', { name: /^(?:Add\b|Добав|Бутон за добав)/u }),
    );
    await verifyCell(main.locator('[col-id="email"] .jsonforms-vuetify-cell-invalid'));
    await main.screenshot({ path: resolve(output, 'states', 'applicants', locale, 'vuetify-ag-grid-error.png') });
  } catch (error) {
    throw new Error(`Vuetify AG Grid validation failed. ${error.message.split('\n').find((line) => line.includes('waiting for')) ?? error.message}`, { cause: error });
  }
}

async function captureBundle(browser, bundle) {
  const { variant, root, entry, tag, workspace } = bundle;
  if (!existsSync(resolve(root, entry))) throw new Error(`Missing build for ${variant} at ${root}/${entry}`);
  const context = await browser.newContext({
    viewport: { width, height: 900 }, deviceScaleFactor: 1, colorScheme: 'light',
    timezoneId: 'UTC', reducedMotion: 'reduce',
  });
  await context.addInitScript(() => {
    addEventListener('vite:preloadError', (event) => {
      console.error('Vite preload:', event.payload?.stack ?? event.payload);
    });
    // Keep schema-driven date defaults comparable across the capture run.
    const date = Date;
    const reference = date.parse('2026-12-28T12:00:00Z');
    let resumed;
    const now = () => reference + (resumed === undefined ? 0 : Math.floor(performance.now() - resumed));
    window.auditSetClockRunning = (running) => { resumed = running ? performance.now() : undefined; };
    globalThis.Date = new Proxy(date, {
      construct(target, args, receiver) { return Reflect.construct(target, args.length ? args : [now()], receiver); },
      apply() { return new date(now()).toString(); },
      get(target, key, receiver) { return key === 'now' ? now : Reflect.get(target, key, receiver); },
    });
  });
  const page = await context.newPage();
  const errors = [];
  const network = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (entry) => {
    if (entry.type() === 'error') network.push(entry.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400 && response.url().startsWith(origin)) {
      network.push(response.status() + ' ' + new URL(response.url()).pathname);
    }
  });
  const reports = [];
  try {
    const url = origin + '/form/?ref=AB-1234&campaign=spring&source=review';
    await page.goto(url);
    await page.evaluate(async ({ variant, entry, tag }) => {
      await import('/' + variant + '/' + entry);
      if (!customElements.get(tag)) throw new Error('Missing custom-element registration for ' + tag);
      window.auditHost = await import('/host.mjs');
    }, { variant, entry, tag });
    for (const example of selectedExamples) {
      for (const locale of requestedLocales.split(',')) {
        if (locale !== 'en' && !example.translations?.[locale]) continue;
        errors.length = 0;
        network.length = 0;
        const folder = resolve(output, String(width), example.id, locale);
        await mkdir(folder, { recursive: true });
        const report = { id: example.id, locale, variant, width, errors: [], hostRequirements: example.hostRequirements };
        try {
          const checkGateClear = example.id === 'destructive-confirmation' &&
            ['react-shadcn', 'svelte-shadcn', 'svelte-shadcn-sketch'].includes(variant);
          const checkFirstNameClear = example.id === 'kitchen-sink' &&
            ['react-shadcn', 'svelte-shadcn', 'svelte-shadcn-sketch'].includes(variant);
          const checkReferenceStartup = example.id === 'property-pagination' &&
            ['react-shadcn', 'svelte-shadcn', 'svelte-shadcn-sketch'].includes(variant);
          const clearSample = checkGateClear ? example.data.notes.gate : checkFirstNameClear ?
            example.data.firstName : checkReferenceStartup ? example.data.references['guest-01'] : undefined;
          if (clearSample) {
            await observeInlineClearStartup(page, clearSample, locale);
          }
          const host = await page.evaluate((request) => window.auditHost.mount(request), { tag, id: example.id, locale });
          Object.assign(report, host);
          if (checkGateClear) report.gateClearStartup = await finishInlineClearStartup(page);
          if (checkFirstNameClear) report.firstNameClearStartup = await finishInlineClearStartup(page);
          if (checkReferenceStartup) report.referenceClearStartup = await finishInlineClearStartup(page);
          await page.evaluate(async () => { await document.fonts.ready; });
          const main = page.locator('main');
          const skeletonTable = example.id === 'table-layout' && variant === 'svelte-skeleton';
          await main.screenshot({ path: resolve(folder, variant + '.png'), animations: 'disabled', timeout: 12000 });
          report.geometry = await collectGeometry(main);
          report.aria = await main.ariaSnapshot({ timeout: 5000 });
          if (example.id === 'property-pagination') {
            report.referenceClear = await verifyReferenceClear(page, main, example, locale, folder, variant, checkReferenceStartup);
            report.propertyHeadings = await verifyPropertyHeadings(page, main, example, tag, locale, report.referenceClear.field);
          }
          if (example.id === 'draft-07-metaschema') {
            report.draft07TreeLabel = await verifyDraft07Tree(main, example, variant, locale);
          }
          if (example.id === 'editor-details' &&
              ['react-shadcn', 'svelte-shadcn', 'svelte-shadcn-sketch'].includes(variant)) {
            report.mixedTypeClear = await verifyMixedTypeClear(main, locale, folder, variant);
          }
          if (checkGateClear) {
            report.gateClear = await verifyInlineClearOnHover(
              page, main, main.getByRole('textbox').nth(1), example.data.notes.gate, locale, folder, variant,
            );
            await page.evaluate((request) => window.auditHost.mount(request), { tag, id: example.id, locale });
          }
          if (checkFirstNameClear) {
            const input = main.getByRole('textbox', { exact: true, name: example.translations[locale]['firstName.label'] });
            report.firstNameClear = await verifyInlineClearOnHover(
              page, main, input, example.data.firstName, locale, folder, variant,
            );
            if (!await input.evaluate((editor) => editor.getRootNode().activeElement === editor)) {
              throw new Error('Clearing First name must preserve focus on the input.');
            }
          }
          if (['combinators', 'categorization'].includes(example.id) &&
              ['react-shadcn', 'svelte-shadcn', 'svelte-shadcn-sketch'].includes(variant)) {
            report.contactClear = await verifyContactClear(page, main, locale, folder, variant, example.id);
            await page.evaluate((request) => window.auditHost.mount(request), { tag, id: example.id, locale });
          }
          report.diagnostics = await page.evaluate(() => window.auditHost.diagnostics());
          if (example.id === 'container-validation-indicator') {
            report.groupIndicatorOrder = await measureGroupIndicatorOrder(main, example, locale);
            const { validationFirst, validationRight, dataLeft, verticalCenterOffset } = report.groupIndicatorOrder;
            if (!validationFirst || validationRight > dataLeft + 1 || verticalCenterOffset > 4) {
              throw new Error('Emergency contact must show validation before data presence on the same row.');
            }
          }
          if (example.id === 'cron-control') {
            report.cronPickerFrames = await verifyCronPickerFrames(main, variant, example, locale);
          }
          if (example.id === 'composed-regions') {
            const course = example.translations[locale]['course.tab.label'];
            const lessons = main.getByRole('tab', { name: course, exact: true });
            const selectedLesson = main.getByRole('tab', { name: course, exact: true, selected: true });
            await lessons.click({ timeout: 3500 });
            try {
              await selectedLesson.waitFor({ timeout: 3500 });
            } catch (error) {
              if (variant !== 'vue-vuetify' || error.name !== 'TimeoutError') throw error;
              // Capture the same lesson controls even when this bundle leaves the first tab active.
              const [profile, courseCategory] = example.uischema.elements;
              const uischema = { ...example.uischema, elements: [courseCategory, profile] };
              await page.evaluate((request) => window.auditHost.mount(request), {
                tag, id: example.id, locale, overrides: { uischema },
              });
              report.composedTupleSetup = 'Course lessons mounted first after tab activation did not select it.';
              await selectedLesson.waitFor({ timeout: 3500 });
            }
            if (variant.startsWith('svelte-')) {
              const lesson = example.translations[locale]['course.lesson.label'];
              await main.getByRole('textbox', { name: lesson, exact: true }).first().waitFor({ timeout: 3500 });
            }
            await main.screenshot({ path: resolve(folder, variant + '-lessons.png'), animations: 'disabled' });
            report.composedTupleGeometry = await collectGeometry(main);
            report.composedTupleAria = await main.ariaSnapshot({ timeout: 5000 });
          }
          if (skeletonTable) {
            report.skeletonTableFields = await main.evaluate((node) => {
              const root = node.querySelector('[data-form]').shadowRoot;
              const select = root.querySelector('td [role="combobox"]');
              const input = root.querySelector('td input:not([role="combobox"])');
              const icon = root.querySelector('td [data-scope="combobox"][data-part="trigger"] svg');
              const { top, bottom, height } = select.getBoundingClientRect();
              const iconBounds = icon.getBoundingClientRect();
              return {
                selectHeight: height,
                inputHeight: input.getBoundingClientRect().height,
                iconHeight: iconBounds.height,
                iconFits: iconBounds.top >= top && iconBounds.bottom <= bottom,
                iconCenterOffset: Math.abs((iconBounds.top + iconBounds.bottom - top - bottom) / 2),
                font: getComputedStyle(input).fontFamily,
              };
            });
          }
          if (example.id === 'categorization') {
            report.categorizationValidation = await verifyCategorizationValidation(main, locale);
            report.categoryDataIndicators = await verifyCategoryDataIndicators(main, locale);
            if (variant.startsWith('vue-')) {
              await verifyVueCategoryVariants(page, main, tag, variant, locale, example);
              report.categoryIndicatorVariants = true;
            }
          }
          if (example.id === 'button-actions' && ['react-shadcn', 'svelte-shadcn'].includes(variant)) {
            report.outlinedButtons = await verifyOutlinedButtons(main, locale);
          }
          if (example.id === 'array-detail-modes' && !variant.endsWith('antd') && variant !== 'vue-antdv') {
            await verifyArrayDetailPresentation(main, variant);
            report.arrayDetailPresentation = true;
          }
          if (example.id === 'array-controls') {
            await verifyTableToolbarOrder(main, locale);
            report.tableToolbarOrder = true;
            if (variant.startsWith('react-')) {
              await verifyReactGridToolbar(page, main, example, tag, variant, locale);
              report.gridToolbarOrder = true;
            }
          }
          if (example.id === 'array-choices' && ['react-shadcn', 'svelte-shadcn', 'svelte-shadcn-sketch', 'svelte-skeleton'].includes(variant)) {
            report.arrayChoiceFrames = await verifyArrayChoiceFrames(main, variant, locale);
          }
          if (example.id === 'color-control') {
            report.colorPickerFrames = await verifyColorPickerFrames(main, variant, locale);
          }
          if (example.id === 'input-adornments') {
            if (['react-shadcn', 'svelte-shadcn', 'svelte-shadcn-sketch', 'svelte-skeleton'].includes(variant)) {
              report.adornedPickers = await verifyAdornedPickers(main, example, variant, locale);
            }
            if (variant === 'vue-vuetify') {
              report.adornmentText = await verifyVuetifyAdornmentText(main);
            }
            if (variant === 'svelte-flowbite') {
              report.adornedNativeSelects = await verifyAdornedNativeSelects(main);
            }
          }
          if (example.id === 'job-application') {
            report.jobStepper = await verifyJobStepper(main, variant, locale);
          }
          if (example.id === 'mixed-control') {
            report.mixedTypeLabels = await verifyMixedTypeLabels(main, example, variant, locale, folder);
          }
          if (example.id === 'null-control') {
            report.nullCheckboxes = await verifyNullCheckboxes(main, example, variant, locale);
          }
          if (example.id === 'password-control') {
            report.passwordReveal = await verifyPasswordReveal(main, variant, locale, folder);
          }
          if (example.id === 'file-control' && ['vue-antdv', 'vue-shadcn'].includes(variant)) {
            report.fileFields = await verifyVueFileFields(main, example, folder, variant, locale);
          }
          if (example.id === 'ag-grid') {
            report.applicantEditors = await measureApplicantEditors(main, variant);
            for (const { value, editorWidth, cellWidth, borderVisible } of report.applicantEditors) {
              if (!borderVisible || cellWidth - editorWidth > 3 || editorWidth - cellWidth > 3) {
                throw new Error(`Applicant editor ${value} uses ${Math.round(editorWidth)} of ${Math.round(cellWidth)} pixels and has ${borderVisible ? 'a visible border' : 'no visible border'}.`);
              }
            }
            await verifyApplicantsTable(main, variant, locale);
            report.applicantsTable = true;
            if (variant === 'vue-vuetify') {
              await verifyVuetifyApplicantErrors(page, main, example, tag, locale);
              report.applicantCellErrors = true;
            }
          }
          if (example.id === 'additional-properties' && ['vue-antdv', 'vue-shadcn'].includes(variant)) {
            report.propertyRows = await measurePropertyRows(main);
          }
          if (example.id === 'additional-items-pagination' && ['vue-antdv', 'vue-shadcn'].includes(variant)) {
            await verifyTuplePager(main, variant, locale);
            report.pageSizeInteraction = true;
          }
          if (example.id === 'additional-items-pagination') {
            await verifyStableLocalPager(page, main, tag, locale, example);
            report.stableLocalPager = true;
          }
        } catch (error) {
          errors.push(error.message.split('\n')[0]);
        }
        report.errors = [...new Set(errors)];
        report.browserMessages = [...new Set(network)];
        reports.push(report);
        await writeFile(resolve(folder, variant + '.json'), JSON.stringify(report, null, 2) + '\n');
        if (report.errors.length) console.error(variant, example.id, locale, ...report.errors);
      }
      if (reports.length % 20 < 2) console.log(variant, reports.length, 'captures attempted');
    }
  } finally {
    await context.close();
  }
  const revision = execFileSync('git', ['-C', workspace, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const changes = execFileSync('git', ['-C', workspace, 'status', '--porcelain'], { encoding: 'utf8' }).split('\n').filter(Boolean).length;
  await writeFile(resolve(output, String(width), variant + '.json'), JSON.stringify({
    variant, revision, changes, browser: browser.version(), reports: reports.length,
    screenshots: reports.filter(({ aria }) => aria !== undefined).length,
    errors: reports.filter((report) => report.errors.length).length,
  }, null, 2) + '\n');
  console.log(variant, 'completed', reports.length);
}

const browser = await chromium.launch();
try {
  const jobs = selectedBundles.slice();
  const workers = Math.min(3, jobs.length);
  const results = await Promise.allSettled(Array.from({ length: workers }, async () => {
    for (let bundle = jobs.shift(); bundle; bundle = jobs.shift()) {
      try {
        await captureBundle(browser, bundle);
      } catch (error) {
        console.error(bundle.variant, error);
        process.exitCode = 1;
      }
    }
  }));
  for (const result of results) if (result.status === 'rejected') throw result.reason;
} finally {
  await browser.close();
  await new Promise((done) => server.close(done));
}
