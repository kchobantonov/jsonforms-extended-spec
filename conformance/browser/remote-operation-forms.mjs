import assert from 'node:assert/strict';

export async function testRemoteOperationForms(page, host, vector) {
  const input = vector.input;
  const [id] = Object.keys(input.fullRecords);
  const full = input.fullRecords[id];
  const fixture = { ...input, id, full };
  await host.evaluate((original, fixture) => {
    const state = { pages: [], reads: [], updates: [] };
    window.operationFixture = state;
    const records = structuredClone(fixture.fullRecords);
    const browse = document.createElement(original.localName);
    browse.dataset.remoteOperations = '';
    const control = (property, label, readonly = false) => ({
      type: 'Control',
      scope: '#/properties/' + property,
      label,
      options: { readonly },
    });
    function openForm(title, data, save) {
      const dialog = document.createElement('dialog');
      dialog.setAttribute('aria-label', title);
      const form = document.createElement(original.localName);
      const controls = [
        ...(Object.hasOwn(data, 'id')
          ? [control('id', 'Record ID', true)]
          : []),
        control('name', 'Name'),
        ...(Object.hasOwn(data, 'notes') ? [control('notes', 'Notes')] : []),
      ];
      let draft = structuredClone(data);
      Object.assign(form, {
        schema: {
          type: 'object',
          properties: Object.fromEntries(
            Object.keys(data).map((key) => [key, { type: 'string' }]),
          ),
        },
        uischema: { type: 'VerticalLayout', elements: controls },
        data: draft,
      });
      form.addEventListener('change', (event) => {
        const detail = Array.isArray(event.detail) ? event.detail[0] : event.detail;
        draft = detail.data;
        dialog.dataset.draftName = draft.name;
      });
      const cancel = document.createElement('button');
      cancel.textContent = 'Cancel';
      cancel.onclick = () => dialog.close();
      dialog.append(form, cancel);
      if (save) {
        const submit = document.createElement('button');
        submit.textContent = 'Save';
        submit.onclick = () => {
          save(draft);
          dialog.close();
        };
        dialog.append(submit);
      }
      dialog.addEventListener('close', () => dialog.remove(), { once: true });
      document.body.append(dialog);
      dialog.showModal();
    }
    const provider = Object.assign(
      async ({ page }) => {
        state.pages.push(page);
        const result = fixture.pages[page];
        return {
          ...result,
          rows: result.rows.map(({ id, data }) => ({
            id,
            data: { ...data, name: records[id]?.name ?? data.name },
          })),
        };
      },
      {
        actions: {
          add: () => openForm('Create company', fixture.createData),
          edit: (id, refresh) => {
            state.reads.push(id);
            openForm('Edit company', records[id], (draft) => {
              state.updates.push({ id, draft });
              records[id] = draft;
              refresh();
            });
          },
        },
      },
    );
    Object.assign(browse, {
      schema: {
        type: 'array',
        items: {
          type: 'object',
          properties: { name: { type: 'string', title: 'Name' } },
        },
      },
      data: [],
      uischema: {
        type: 'Control',
        scope: '#',
        label: 'Companies',
        options: {
          dataSource: fixture.source,
          pagination: { pageSize: fixture.pageSize },
        },
      },
      collectionHost: { [fixture.source]: provider },
    });
    original.after(browse);
  }, fixture);
  const browse = page.locator('[data-remote-operations]');
  const listed = (name) =>
    browse
      .locator(`input[value=${JSON.stringify(name)}]`)
      .or(browse.getByRole('cell', { name, exact: true }))
      .first();
  const state = () => page.evaluate(() => window.operationFixture);
  try {
    await listed(input.pages[0].rows[0].data.name).waitFor();
    await browse.getByRole('button', { name: /^Add/ }).click();
    const create = page.getByRole('dialog', { name: 'Create company' });
    const createOmitsServerAssignedId =
      (await create
        .getByRole('textbox', { name: 'Name', exact: true })
        .inputValue()) === input.createData.name &&
      (await create.getByRole('textbox', { name: 'Record ID' }).count()) === 0;
    await create.getByRole('button', { name: 'Cancel' }).click();
    await browse.getByRole('button', { name: 'Next page' }).click();
    await listed(full.name).waitFor();
    const edit = page.getByRole('dialog', { name: 'Edit company' });
    const openEdit = () =>
      browse.getByRole('button', { name: 'Edit details' }).click();
    const note = edit.getByRole('textbox', { name: 'Notes', exact: true });
    const businessId = edit.getByRole('textbox', {
      name: 'Record ID',
      exact: true,
    });
    async function fillNewName() {
      await edit
        .getByRole('textbox', { name: 'Name', exact: true })
        .fill(input.replacementName);
      await edit
        .locator(
          `xpath=self::*[@data-draft-name=${JSON.stringify(input.replacementName)}]`,
        )
        .waitFor();
    }
    await openEdit();
    const editLoadsCompleteRecordByProviderId =
      (await note.inputValue()) === full.notes &&
      (await state()).reads[0] === id;
    const editCanShowReadOnlyId =
      (await businessId.inputValue()) === full.id &&
      !(await businessId.isEditable());
    await fillNewName();
    await edit.getByRole('button', { name: 'Cancel' }).click();
    await edit.waitFor({ state: 'hidden' });
    const canceled = await state();
    const cancelDoesNotWrite =
      canceled.updates.length === 0 &&
      canceled.pages.length === input.pages.length &&
      (await listed(full.name).isVisible());
    await openEdit();
    assert.equal(
      await edit
        .getByRole('textbox', { name: 'Name', exact: true })
        .inputValue(),
      full.name,
    );
    await fillNewName();
    await edit.getByRole('button', { name: 'Save' }).click();
    await listed(input.replacementName).waitFor();
    const saved = await state();
    assert.deepEqual(saved.updates, [
      { id, draft: { ...full, name: input.replacementName } },
    ]);
    assert.deepEqual(saved.pages, [0, 1, 1]);
    assert.deepEqual(saved.reads, [id, id]);
    const result = {
      createOmitsServerAssignedId,
      editLoadsCompleteRecordByProviderId,
      editCanShowReadOnlyId,
      cancelDoesNotWrite,
      saveTargetsOriginalIdAndRefreshesCollection: true,
    };
    assert.deepEqual(result, vector.expected);
    return result;
  } finally {
    await browse.evaluate((element) => element.remove());
  }
}
