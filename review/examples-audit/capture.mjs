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

async function verifyCategorizationValidation(main, locale) {
  const bg = locale === 'bg';
  const minimumLength = bg ? 'Използвайте поне 3 символа.' : 'Use at least 3 characters.';
  await main.getByText(minimumLength, { exact: true }).first().waitFor({ timeout: 3000 });
  return minimumLength;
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

async function verifyColorPickerFrames(main, variant, locale) {
  const editors = main.getByRole('textbox');
  const triggers = main.getByRole('button', {
    name: /choose (?:a )?color|picker$|изберете цвят|избор на/i,
  });
  if (await editors.count() !== 4 || await triggers.count() !== 4) {
    throw new Error('The color formats example must expose four editors and four picker buttons.');
  }
  for (let index = 0; index < 4; index++) {
    const trigger = await triggers.nth(index).boundingBox();
    const framed = await editors.nth(index).evaluate((input, { trigger, variant }) => {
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
          (variant === 'vue-vuetify' && node.matches('.v-field'))) return true;
      }
      return false;
    }, { trigger, variant });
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
    globalThis.Date = new Proxy(date, {
      construct(target, args, receiver) { return Reflect.construct(target, args.length ? args : [reference], receiver); },
      apply() { return new date(reference).toString(); },
      get(target, key, receiver) { return key === 'now' ? () => reference : Reflect.get(target, key, receiver); },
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
          const host = await page.evaluate((request) => window.auditHost.mount(request), { tag, id: example.id, locale });
          Object.assign(report, host);
          await page.evaluate(async () => { await document.fonts.ready; });
          const main = page.locator('main');
          const skeletonTable = example.id === 'table-layout' && variant === 'svelte-skeleton';
          await main.screenshot({ path: resolve(folder, variant + '.png'), animations: 'disabled', timeout: 12000 });
          report.geometry = await collectGeometry(main);
          report.aria = await main.ariaSnapshot({ timeout: 5000 });
          report.diagnostics = await page.evaluate(() => window.auditHost.diagnostics());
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
