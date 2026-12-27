import assert from 'node:assert/strict';

export async function testWebComponentUrlPolicy(page, tag, vector) {
  const imageRoute = '**/conformance-image.png';
  const image = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNg+A8AAQIBAEK+vGgAAAAASUVORK5CYII=',
    'base64',
  );
  const serveImage = (route) => route.fulfill({ contentType: 'image/png', body: image });
  await page.route(imageRoute, serveImage);
  try {
    return await observeUrlPolicy(page, tag, vector);
  } finally {
    await page.unroute(imageRoute, serveImage);
  }
}

async function observeUrlPolicy(page, tag, vector) {
  const { schema, linkLabel, imageLabel, variants } = vector.input;
  const results = {};
  for (const variant of variants) {
    await page.evaluate(({ tag, schema, linkLabel, imageLabel, variant }) => {
      const host = document.createElement(tag);
      host.dataset.urlPolicy = '';
      Object.assign(host, {
        schema,
        data: {},
        config: { jsonformsExtended: { security: { urlPolicy: variant.options } } },
        uischema: {
          type: 'VerticalLayout',
          elements: [
            { type: 'Link', href: variant.href, label: linkLabel },
            { type: 'ImageView', src: variant.src, alt: imageLabel },
          ],
        },
      });
      document.body.append(host);
    }, { tag, schema, linkLabel, imageLabel, variant });
    const host = page.locator('[data-url-policy]');
    try {
      await host.getByText(linkLabel, { exact: true }).waitFor();
      const link = host.getByRole('link', { name: linkLabel, exact: true });
      const image = host.locator('img').and(host.getByAltText(imageLabel, { exact: true }));
      results[variant.id] = {
        href: await link.count() ? await link.getAttribute('href') : null,
        src: await image.count() ? await image.getAttribute('src') : null,
      };
    } finally {
      await host.evaluate((element) => element.remove());
    }
  }
  assert.deepEqual(results, vector.expected);
  return results;
}
