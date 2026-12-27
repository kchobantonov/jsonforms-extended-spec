import assert from 'node:assert/strict';

export async function checkCustomRegistration(page, options) {
  await page.evaluate(({ tagName }) => {
    const form = document.createElement(tagName);
    Reflect.set(form, 'data', { name: 'Before upgrade' });
    document.body.append(form);
  }, options);
  await page.addScriptTag({
    type: 'module',
    content: `globalThis.registrationModule = await import(${JSON.stringify(options.url)});`,
  });
  await page.waitForFunction(() => Boolean(Reflect.get(window, 'registrationModule')));
  const registration = await page.evaluate(
    ({ registerName, tagName, defaultTag, authoredDefaults }) => {
      const module = Reflect.get(window, 'registrationModule');
      const isolated = [defaultTag, tagName].every((tag) => customElements.get(tag) === undefined);
      const service = new (class RegistrationService {})();
      const callback = () => undefined;
      const capability = Symbol('registration capability');
      Reflect.set(window, 'registrationProof', { service, callback, capability });
      const defaults = {
        ...authoredDefaults,
        data: { ...authoredDefaults.data },
        schema: { type: 'object', properties: { name: { type: 'string' } } },
        config: {
          jsonformsExtended: { dynamicValues: { enabled: true } },
          registrationProof: {
            service,
            callback,
            [capability]: true,
            mutable: { note: 'default' },
          },
        },
        uischema: {
          type: 'VerticalLayout',
          elements: [
            { type: 'Control', scope: '#/properties/name', i18n: 'person' },
            {
              type: 'Label',
              text: 'Formatting: {number(1234, 2)} | {percent(1)} | {dateTime(timestamp("2026-10-01T12:30:00Z"))}',
              options: { interpolate: true },
            },
          ],
        },
        translations: {
          en: { 'person.label': 'Name' },
          bg: { 'person.label': 'Име' },
        },
      };
      const first = module[registerName](tagName, { defaults });
      defaults.data.name = 'Mutated after registration';
      const second = module[registerName](`${tagName}-second`, {
        defaults: { ...defaults, locale: 'en', readonly: false },
      });
      return {
        isolated,
        independent: first !== second,
        idempotent: first === module[registerName](tagName, { defaults: { locale: 'de' } }),
      };
    },
    {
      ...options,
      authoredDefaults: options.defaults,
    },
  );
  assert.deepEqual(registration, {
    isolated: true,
    independent: true,
    idempotent: true,
  });
  const form = page.locator(options.tagName);
  const input = form.getByRole('textbox', { name: 'Име' });
  await input.waitFor();
  assert.equal(await input.inputValue(), 'Before upgrade');
  await page.evaluate(({ tagName, headerSlot }) => {
    document.querySelector(tagName)?.remove();
    const form = document.createElement(tagName);
    Reflect.set(form, 'readonly', false);
    if (headerSlot) {
      const header = document.createElement('span');
      header.slot = headerSlot;
      header.textContent = 'Registration header';
      form.append(header);
    }
    document.body.addEventListener('change', (event) => {
      if (event instanceof CustomEvent && event.detail?.data?.name === 'Grace') {
        document.documentElement.dataset.customChange = JSON.stringify({
          data: event.detail.data,
          bubbles: event.bubbles,
          composed: event.composed,
        });
      }
    });
    document.body.append(form);
  }, options);
  await input.waitFor();
  assert.equal(await input.inputValue(), options.defaults.data.name);
  await verifyDefaultIsolation(page, options.tagName, options.defaults.data.name);
  await input.waitFor();
  assert.equal(await input.inputValue(), options.defaults.data.name);
  const formatted = await page.evaluate(
    (locale) =>
      `Formatting: ${new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(1234)} | ${new Intl.NumberFormat(locale, { style: 'percent' }).format(1)} | ${new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date('2026-10-01T12:30:00Z'))}`,
    options.defaults.locale,
  );
  await form.getByText(formatted, { exact: true }).waitFor();

  assert.equal(await input.isDisabled(), false);
  if (options.headerSlot) {
    assert.equal(
      await form.evaluate((element, name) => {
        const slot = [...(element.shadowRoot?.querySelectorAll('slot') ?? [])]
          .find((slot) => slot.name === name);
        return slot?.assignedElements().some((child) => child.textContent === 'Registration header');
      }, options.headerSlot), true,
    );
  }
  await input.fill('Grace');
  await page.waitForFunction(() => Boolean(document.documentElement.dataset.customChange));
  assert.deepEqual(
    await page.evaluate(() => JSON.parse(document.documentElement.dataset.customChange ?? '{}')),
    {
      data: { name: 'Grace' },
      bubbles: true,
      composed: true,
    },
  );
  await page.evaluate(
    ({ tagName }) => document.querySelector(tagName)?.setAttribute('locale', 'en'),
    options,
  );
  await form.getByRole('textbox', { name: 'Name' }).waitFor();
  await page.evaluate(
    ({ tagName }) => document.querySelector(tagName)?.removeAttribute('locale'),
    options,
  );
  await input.waitFor();
  await page.evaluate(({ tagName }) => {
    const form = document.querySelector(tagName);
    if (form) Reflect.set(form, 'locale', 'en');
  }, options);
  await form.getByRole('textbox', { name: 'Name' }).waitFor();
  await page.evaluate(({ tagName }) => {
    const form = document.querySelector(tagName);
    if (form) Reflect.set(form, 'locale', undefined);
  }, options);
  await input.waitFor();
  await page.evaluate(({ tagName }) => {
    document.querySelector(tagName)?.remove();
    document.body.append(document.createElement(`${tagName}-second`));
  }, options);
  await page.locator(`${options.tagName}-second`).getByRole('textbox', { name: 'Name' }).waitFor();
  assert.equal(
    await page.evaluate(({ defaultTag }) => customElements.get(defaultTag) === undefined, options),
    true,
  );
}

/** Verify the remaining manual-custom-element-registration default semantics on delivered elements. */
async function verifyDefaultIsolation(page, tagName, name) {
  const result = await page.evaluate(({ tagName, name }) => {
    const form = document.querySelector(tagName);
    const proof = Reflect.get(window, 'registrationProof');
    const original = Reflect.get(form, 'config');
    const defaults = original.registrationProof;
    const identities =
      defaults.service === proof.service &&
      defaults.callback === proof.callback &&
      defaults[proof.capability] === true;
    defaults.mutable.note = 'changed inside one instance';
    const data = Reflect.get(form, 'data');
    data.name = 'changed inside one instance';
    const other = document.createElement(tagName);
    const isolated =
      Reflect.get(other, 'config').registrationProof.mutable.note === 'default' &&
      Reflect.get(other, 'data').name === name;
    Reflect.set(form, 'data', null);
    const explicitNull = Reflect.get(form, 'data') === null;
    Reflect.set(form, 'data', undefined);
    const restoredData = Reflect.get(form, 'data').name === name;
    Reflect.set(form, 'config', { localOnly: { value: 1 } });
    const replacement = Reflect.get(form, 'config');
    const wholeProperty = Object.keys(replacement).join(',') === 'localOnly';
    Reflect.set(form, 'config', undefined);
    const restored = Reflect.get(form, 'config').registrationProof;
    const restoredConfig =
      restored.mutable.note === 'default' &&
      restored.service === proof.service &&
      restored.callback === proof.callback;
    return {
      identities,
      isolated,
      explicitNull,
      restoredData,
      wholeProperty,
      restoredConfig,
      rendererStyles: Boolean(
        form.shadowRoot?.querySelector('style,link[rel=stylesheet]') ||
        form.shadowRoot?.adoptedStyleSheets.length,
      ),
    };
  }, { tagName, name });
  assert.deepEqual(result, {
    identities: true,
    isolated: true,
    explicitNull: true,
    restoredData: true,
    wholeProperty: true,
    restoredConfig: true,
    rendererStyles: true,
  });
}
