import assert from 'node:assert/strict';

export async function testRemotePresentation(page, host, vector, options = {}) {
  const { source, schema, uischema, id, record, nestedProperty } = vector.input;
  const variants = [
    ['flatDefault', false, false],
    ['nestedDefault', true, false],
    ['nestedExplicitTable', true, true],
  ];
  const observed = {};
  let sameLocalAndRemotePresentation = true;
  for (const [name, nested, table] of variants) {
    const row = { ...record };
    const shape = structuredClone(schema);
    if (nested) {
      shape.items.properties[nestedProperty.name] = nestedProperty.schema;
      row[nestedProperty.name] = nestedProperty.data;
    }
    const presentations = [];
    for (const remote of [false, true]) {
      await host.evaluate(
        (original, fixture) => {
          const form = document.createElement(original.localName);
          form.dataset.remotePresentation = '';
          Object.assign(form, {
            schema: fixture.shape,
            data: fixture.remote ? [] : [fixture.row],
            uischema: {
              ...fixture.uischema,
              options: {
                ...fixture.uischema.options,
                ...(fixture.table ? { variant: 'table' } : {}),
                ...(fixture.remote ? { dataSource: fixture.source } : {}),
              },
            },
          });
          if (fixture.remote) {
            form.collectionHost = {
              [fixture.source]: async () => ({
                rows: [{ id: fixture.id, data: fixture.row }],
                hasNext: false,
              }),
            };
          }
          document.body.append(form);
        },
        { source, shape, uischema, id, row, remote, table },
      );
      const form = page.locator('[data-remote-presentation]');
      const heading = form.getByRole('columnheader', {
        name: /Name/,
      });
      const detailButton = form.getByRole('button', { name: new RegExp(row.name) });
      const detail = options.findDisclosure?.(form, row.name) ?? detailButton;
      try {
        await heading
          .or(detail)
          .first()
          .waitFor()
          .catch(async (error) => {
            console.error(
              name,
              remote ? 'remote' : 'local',
              await form.evaluate(
                (element) =>
                  element.shadowRoot?.querySelector('main')?.textContent ??
                  element.shadowRoot?.textContent?.slice(-400),
              ),
            );
            throw error;
          });
        if (await heading.isVisible()) {
          await form
            .locator(`input[value=${JSON.stringify(row.name)}]`)
            .or(form.getByRole('cell', { name: row.name, exact: true }))
            .first()
            .waitFor();
          presentations.push('table');
        } else {
          if ((await detail.getAttribute('aria-expanded')) === 'false')
            await detail.click();
          assert.equal(await detail.getAttribute('aria-expanded'), 'true');
          await form.getByText(row.name, { exact: true }).first().waitFor();
          const propertyLabel =
            nestedProperty.name[0].toUpperCase() + nestedProperty.name.slice(1);
          await form
            .getByText(propertyLabel, { exact: true })
            .first()
            .waitFor();
          presentations.push('expandable');
        }
      } finally {
        await form.evaluate((element) => element.remove());
      }
    }
    observed[name] = presentations[0];
    sameLocalAndRemotePresentation &&= presentations[0] === presentations[1];
  }
  const result = { ...observed, sameLocalAndRemotePresentation };
  assert.deepEqual(result, vector.expected);
  return result;
}
