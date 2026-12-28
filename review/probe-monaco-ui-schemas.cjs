const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const { resolve } = require('node:path');

const playwrightRequire = createRequire(resolve(__dirname, '../../jsonforms-react-renderers/package.json'));
const { chromium } = playwrightRequire('playwright');
const targets = {
  4200: 'React Ant Design',
  4201: 'React shadcn',
  4210: 'Vue Ant Design',
  4211: 'Vue shadcn',
  4212: 'Vue Vuetify',
  4220: 'Svelte shadcn',
  4221: 'Svelte shadcn Sketch',
  4222: 'Svelte Flowbite',
  4223: 'Svelte Skeleton',
};

async function verify(browser, port, name) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  let step = 'open example';
  try {
    await page.goto(`http://127.0.0.1:${port}/#/examples/spec-responsive-horizontal-layout`);
    const tab = (label) => page.getByRole('tab', { name: label, exact: true })
      .or(page.getByRole('button', { name: label, exact: true })).first();
    const editor = page.locator('.monaco-editor:visible').last();
    const input = editor.locator('.inputarea, .native-edit-context').first();
    const problems = editor.locator('.squiggly-error, .squiggly-warning');
    const write = async (value) => {
      await editor.locator('.view-lines').click();
      await input.focus();
      await page.keyboard.press('ControlOrMeta+A');
      await input.evaluate((element, content) => {
        const clipboardData = new DataTransfer();
        clipboardData.setData('text/plain', content);
        element.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }));
      }, value);
      await page.waitForFunction(
        (expected) => Array.from(document.querySelectorAll('.monaco-editor .view-lines'))
          .some((lines) => lines.getClientRects().length && lines.textContent.replace(/\s/g, '') === expected),
        value,
        { timeout: 5000 },
      );
    };

    step = 'open UI Schema';
    await tab('UI Schema').click({ timeout: 25000 });
    await input.waitFor({ state: 'attached', timeout: 25000 });

    step = 'complete the discriminator';
    await write('{"type":"TableL"}');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Control+Space');
    await editor.locator('.suggest-widget.visible').getByText(/^"?TableLayout"?$/)
      .waitFor({ timeout: 10000 });
    await page.keyboard.press('Escape');

    step = 'validate responsive breakpoints';
    await write('{"type":"HorizontalLayout","options":{"breakpoints":{"medium":"640px"}},"elements":[]}');
    await problems.first().waitFor({ timeout: 10000 });
    await write('{"type":"HorizontalLayout","options":{"breakpoints":{"medium":640}},"elements":[]}');
    await problems.first().waitFor({ state: 'hidden', timeout: 10000 });

    step = 'open UI Schemas';
    await tab('UI Schemas').click();
    await input.waitFor({ state: 'attached', timeout: 10000 });
    const table = (colSpan) => JSON.stringify([{
      name: 'summary',
      uischema: { type: 'TableLayout', columns: [{}], rows: [[{ element: null, colSpan }]] },
    }]);
    step = 'validate a table span inside the registry';
    await write(table(0));
    await problems.first().waitFor({ timeout: 10000 });
    await write(table(1));
    await problems.first().waitFor({ state: 'hidden', timeout: 10000 });
    console.log(`${name} passed completion, UI Schema validation and registry validation.`);
  } catch (error) {
    const labels = await page.getByRole('tab').allTextContents().catch(() => []);
    const text = await page.locator('.monaco-editor:visible .view-lines').first().innerText({ timeout: 500 }).catch(() => '');
    throw new Error(`${name}, ${step}: ${error.message}\nTabs: ${labels.join(', ')}\nEditor: ${text.slice(0,300)}\n${errors.slice(0, 2).join('\n')}`);
  } finally {
    await page.close();
  }
}

async function main() {
  const scope = process.argv.slice(2);
  assert.ok(scope.every((port) => Object.hasOwn(targets, port)), 'Unknown demo port');
  const browser = await chromium.launch();
  try {
    const selected = Object.entries(targets).filter(([port]) => !scope.length || scope.includes(port));
    for (const [port, name] of selected) {
      try {
        await verify(browser, port, name);
      } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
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
