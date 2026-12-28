const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { createRequire } = require('node:module');
const { join, resolve } = require('node:path');

const workspace = resolve(__dirname, '../..');
const requireBrowser = createRequire(join(workspace, 'jsonforms-react-renderers/package.json'));
const { chromium } = requireBrowser('playwright');
const { input, expected } = require('../conformance/behavior.json').find(
  ({ id }) => id === 'horizontal-responsive-mode-replacement',
);
const sample = require(`../examples/${input.example}/uischema.json`);
const registries = {
  'react-renderers': ['react-antd', 'react-shadcn'],
  svelte: ['svelte-flowbite', 'svelte-skeleton', 'svelte-shadcn', 'svelte-shadcn-sketch'],
  'vue-renderers': ['vue-antdv', 'vue-shadcn', 'vue-vuetify'],
};

async function verify(browser, repository, registry) {
  const tag = `jsonforms-${registry}`;
  const base = join(workspace, `jsonforms-${repository}/packages/${tag}-webcomponent/dist`);
  const standalone = repository === 'react-renderers';
  const distribution = standalone ? join(base, 'standalone') : base;
  const entry = standalone ? 'index.js' : `${tag}.js`;
  const page = await browser.newPage({ viewport: { width: 1450, height: 850 } });
  page.setDefaultTimeout(12000);
  try {
    await page.route('https://responsive.invalid/**', async (route) => {
      const path = new URL(route.request().url()).pathname;
      if (path === '/') {
        return route.fulfill({
          contentType: 'text/html',
          body: `<!doctype html><div id="frame"></div><script type="module" src="/${entry}"></script>`,
        });
      }
      const file = join(distribution, path);
      const contentType = path.endsWith('.css') ? 'text/css' : 'text/javascript';
      try {
        await route.fulfill({ contentType, body: await readFile(file) });
      } catch {
        await route.abort();
      }
    });
    await page.goto('https://responsive.invalid/');
    await page.waitForFunction((name) => Boolean(customElements.get(name)), tag);
    await page.evaluate(({ tag, options, layout, width }) => {
      const host = Object.assign(document.createElement(tag), {
        schema: { type: 'object', properties: { first: { type: 'string' }, second: { type: 'string' } } },
        data: { first: 'Original', second: 'Other' },
        uischema: {
          type: 'HorizontalLayout',
          options,
          elements: [
            { type: 'Control', scope: '#/properties/first', label: 'First', options: { layout } },
            { type: 'Control', scope: '#/properties/second', label: 'Second', options: { layout: { weight: 1 } } },
          ],
        },
      });
      const frame = document.querySelector('#frame');
      frame.style.width = width + 'px';
      frame.append(host);
    }, { tag, options: sample.options, layout: input.childLayout, width: input.containerInlineSizes[0] });
    const form = page.locator(tag);
    const first = form.getByRole('textbox', { name: /^First$/ });
    await first.fill('Draft');
    await first.evaluate((el) => el.setSelectionRange(1, 4));
    const original = await first.elementHandle();

    for (const [index, width] of input.containerInlineSizes.entries()) {
      await page.locator('#frame').evaluate((frame, size) => {
        frame.style.width = size + 'px';
      }, width);
      const sizing = expected.sizing[index];
      await page.waitForFunction(({ node, width, sizing }) => {
        const row = node.closest('[data-layout="row"], .jsonforms-portable-layout');
        if (!row) return false;
        const item = Array.from(row.children).find((child) => child.contains(node));
        if (!item) return false;
        const style = getComputedStyle(item);
        const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
        const actual = item.getBoundingClientRect().width;
        if (parseFloat(style.minWidth) !== sizing.minWidth) return false;
        if (sizing.width) return Math.abs(actual - sizing.width) < 2;
        if (sizing.span) return Math.abs(actual - (width - gap) / 2) < 2;
        return Number(style.flexGrow) === sizing.weight &&
          Math.abs(actual - (width - gap) * 2 / 3) < 2;
      }, { node: original, width, sizing }, { timeout: 3500 });
      assert.deepEqual(await original.evaluate((el) => ({
        connected: el.isConnected,
        focused: el.getRootNode().activeElement === el,
        value: el.value,
        selection: [el.selectionStart, el.selectionEnd],
      })), { connected: true, focused: true, value: 'Draft', selection: [1, 4] });
    }
    console.log(`${registry}: width, span, weight, restored width; editor and focus preserved`);
  } finally {
    await page.close();
  }
}

async function main() {
  const selected = process.argv.slice(2);
  const browser = await chromium.launch();
  try {
    for (const [repository, names] of Object.entries(registries)) {
      for (const registry of names) {
        if (selected.length && !selected.includes(registry)) continue;
        try {
          await verify(browser, repository, registry);
        } catch (error) {
          console.error(registry, error);
          process.exitCode = 1;
        }
      }
    }
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
