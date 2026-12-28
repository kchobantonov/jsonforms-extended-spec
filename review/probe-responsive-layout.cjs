const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const { resolve } = require('node:path');

const playwrightRequire = createRequire(
  resolve(__dirname, '../../jsonforms-react-renderers/package.json')
);
const { chromium } = playwrightRequire('playwright');
const vector = require('../conformance/behavior.json').find(
  ({ id }) => id === 'horizontal-responsive-container-size'
);
const { containerInlineSizes, example } = vector.input;
const { spans } = vector.expected;
const { options } = require(`../examples/${example}/uischema.json`);
const targets = {
  'React Ant Design': 4190,
  'Vue Ant Design': 4191,
  'Svelte shadcn': 4192,
  'React shadcn': 4193,
};

async function verify(browser, name, port) {
  const viewport = { width: 1700, height: 900 };
  const page = await browser.newPage({ viewport });
  try {
    await page.goto(`http://127.0.0.1:${port}/#/examples/spec-${example}`);
    const orderNotes = page.getByRole('textbox', { name: 'Order notes', exact: true });
    const deliveryNotes = page.getByRole('textbox', { name: 'Delivery notes', exact: true });
    await orderNotes.waitFor({ timeout: 35000 });
    const layout = page
      .locator('[data-layout="row"], .jsonforms-portable-layout')
      .filter({ has: orderNotes })
      .filter({ has: deliveryNotes })
      .last();
    await layout.evaluate((row) => {
      row.setAttribute('data-responsive-test-row', '');
      const style = document.createElement('style');
      style.textContent = `
        [data-responsive-test-row] {
          box-sizing: content-box !important;
          inline-size: var(--responsive-probe-inline-size) !important;
          min-inline-size: 0 !important;
          max-inline-size: none !important;
          padding-inline: 13px !important;
          border-inline: 2px solid transparent !important;
          flex-shrink: 0 !important;
        }
      `;
      document.head.append(style);
    });

    const draft = 'Keep this in-progress edit';
    await orderNotes.fill(draft);
    await orderNotes.focus();
    await orderNotes.evaluate((input) => input.setSelectionRange(3, 8));
    const originalInput = await orderNotes.elementHandle();

    for (const [index, width] of containerInlineSizes.entries()) {
      await page.evaluate((size) => {
        document.documentElement.style.setProperty('--responsive-probe-inline-size', `${size}px`);
      }, width);
      await page.waitForFunction(
        ({ width, expectedSpans, columns }) => {
          const row = document.querySelector('[data-responsive-test-row]');
          const gap = Number.parseFloat(getComputedStyle(row).columnGap);
          const boxes = Array.from(row.children, (item) => item.getBoundingClientRect());
          const matchesWidth =
            boxes.length === expectedSpans.length &&
            boxes.every((box, position) => {
              const fraction = expectedSpans[position] / columns;
              const expected = fraction * width - (1 - fraction) * gap;
              return Math.abs(box.width - expected) < 1;
            });
          if (!matchesWidth) return false;
          return expectedSpans[0] === columns
            ? boxes[1].top > boxes[0].bottom
            : Math.abs(boxes[1].top - boxes[0].top) < 1;
        },
        { width, expectedSpans: spans[index], columns: options.gridColumns },
        { timeout: 4000 }
      ).catch(async (error) => {
        const actual = await layout.evaluate((row) => ({
          size: row.getBoundingClientRect().width,
          parent: row.parentElement.getBoundingClientRect().width,
          items: Array.from(row.children, (item) => ({
            width: item.getBoundingClientRect().width,
            flex: getComputedStyle(item).flex,
          })),
        }));
        throw new Error(`At ${width}px expected spans ${spans[index].join('/')}, got ${JSON.stringify(actual)}`, {
          cause: error,
        });
      });
      const result = await originalInput.evaluate((input) => ({
        focused: input === document.activeElement,
        draft: input.value,
        selection: [input.selectionStart, input.selectionEnd],
        viewportWidth: window.innerWidth,
      }));
      assert.deepEqual(result, {
        focused: true,
        draft,
        selection: [3, 8],
        viewportWidth: viewport.width,
      });
    }
    console.log(`${name} passed all six container sizes with focus, selection and draft intact.`);
  } finally {
    await page.close();
  }
}

async function main() {
  const browser = await chromium.launch();
  try {
    const results = await Promise.allSettled(
      Object.entries(targets).map(async ([name, port]) => {
        try {
          await verify(browser, name, port);
        } catch (error) {
          throw new Error(`${name} at port ${port}: ${error.message}`, { cause: error });
        }
      })
    );
    for (const result of results) {
      if (result.status === 'rejected') {
        console.error(result.reason.message);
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
