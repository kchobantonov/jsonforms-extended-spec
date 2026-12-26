import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { groupExampleEntries } from '../examples/index.js';
const read = async name => JSON.parse(await readFile(new URL(`../examples/kitchen-sink/${name}.json`, import.meta.url), 'utf8'));
test('kitchen sink starts valid and exercises declared invalid paths', async () => {
  const ajv = new Ajv({ allErrors: true, strict: false });
  addFormats(ajv);
  // Presentation-only custom formats; do not pretend these validate content.
  for (const name of ['password', 'color', 'cron']) ajv.addFormat(name, true);
  const validate = ajv.compile(await read('schema'));
  assert.equal(validate(await read('data')), true, JSON.stringify(validate.errors));
  assert.equal(validate(await read('invalid-data')), false);
  assert.deepEqual(new Set(validate.errors.map(error => error.instancePath)), new Set([
    '/email', '/phone', '/otp', '/age', '/budget', '/startDate', '/address/city',
    '/team/4/email', '/gridTeam/4/phone', '/experience/0/company', '/reviewChannel'
  ]));
});
test('kitchen sink catalogs cover authored labels in both languages', async () => {
  const catalogs = await read('translations');
  assert.deepEqual(Object.keys(catalogs.en).sort(), Object.keys(catalogs.bg).sort());
  const visit = element => {
    if (!element || typeof element !== 'object') return;
    if (element?.i18n) {
      const key = `${element.i18n}.${element.type === 'Label' || element.kind === 'text' ? 'text' : 'label'}`;
      assert.ok(catalogs.en[key], key); assert.ok(catalogs.bg[key], key);
      if (element.type === 'Label' && element.options?.interpolate) {
        for (const locale of ['en', 'bg']) {
          for (const match of catalogs[locale][key].matchAll(/\{([A-Za-z_][A-Za-z0-9_]*)\}/g)) {
            assert.ok(Object.hasOwn(element.options.textParams ?? {}, match[1]), `${locale}: undeclared ${match[1]} in ${key}`);
          }
        }
      }
      if (element.tooltip) {
        assert.ok(catalogs.en[`${element.i18n}.tooltip`]);
        assert.ok(catalogs.bg[`${element.i18n}.tooltip`]);
      }
    }
    for (const value of Object.values(element)) {
      if (Array.isArray(value)) value.forEach(visit);
      else if (value && typeof value === 'object') visit(value);
    }
  };
  visit(await read('uischema'));
});

test('application location conditions validate original data without discarding inactive answers', async () => {
  const ajv = new Ajv({ allErrors: true, strict: false });
  addFormats(ajv);
  for (const name of ['password', 'color', 'cron']) ajv.addFormat(name, true);
  const validate = ajv.compile(await read('schema'));
  const data = await read('data');
  const before = structuredClone(data);
  assert.equal(validate(data), true);
  assert.deepEqual(data, before);
  const remote = { ...data, workMode: 'remote', active: false };
  delete remote.preferredOffice;
  delete remote.relocationCity;
  assert.equal(validate(remote), true, JSON.stringify(validate.errors));
  delete remote.homeOfficeLocation;
  assert.equal(validate(remote), false);
  assert.ok(validate.errors.some(e => e.keyword === 'required' && e.params.missingProperty === 'homeOfficeLocation'));
  const office = { ...remote, workMode: 'office', preferredOffice: 'Sofia' };
  assert.equal(validate(office), true, JSON.stringify(validate.errors));
  office.active = true;
  assert.equal(validate(office), false);
  assert.ok(validate.errors.some(e => e.keyword === 'required' && e.params.missingProperty === 'relocationCity'));
  office.relocationCity = 'London';
  assert.equal(validate(office), true);
  // These are validator/fixture assertions, not executed renderer filtering tests.
});

test('application selections preserve business values and enforce collection constraints', async () => {
  const ajv = new Ajv({ allErrors: true, strict: false });
  const { properties } = await read('schema');
  for (const [field, valid, invalid] of [
    ['employmentType', 'fixed-term', 'temporary-unknown'],
    ['languages', ['en', 'bg'], ['en', 'en']],
    ['learningTopics', ['mentoring'], ['unknown']],
    ['tags', ['Research', 'Writing'], ['Research', 'Research']]
  ]) {
    const validate = ajv.compile(properties[field]);
    assert.equal(validate(valid), true, field);
    assert.equal(validate(invalid), false, field);
  }
});

test('identity fields are strings and contact branches describe their own editors', async () => {
  const { properties } = await read('schema');
  for (const key of ['firstName', 'lastName', 'email', 'phone', 'password', 'otp'])
    assert.equal(properties[key].type, 'string');
  for (const [key, keyword] of [['preferredContact', 'oneOf'], ['availableContacts', 'anyOf'], ['billing', 'allOf']])
    for (const branch of properties[key][keyword]) {
      assert.equal(branch.type, 'object');
      assert.ok(Object.keys(branch.properties).length > 0);
    }
});

test('kitchen sink showcase groups every focused example exactly once', async () => {
  const catalog = JSON.parse(await readFile(new URL('../examples/catalog.json', import.meta.url), 'utf8'));
  const {groups} = await read('showcase');
  const ids = groups.flatMap(group => {
    assert.ok(group.title && group.examples.length);
    return group.examples;
  });
  assert.equal(new Set(groups.map(group => group.title)).size, groups.length);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(ids.sort(), catalog.filter(entry => entry.id !== 'kitchen-sink').map(entry => entry.id).sort());
});

test('navigation groups filtered entries in showcase order and retains host examples', () => {
  const entries = ['numeric-controls', 'custom', 'kitchen-sink', 'boolean-controls'].map(id => ({id}));
  const groups = groupExampleEntries(entries, entry => entry.id);
  assert.deepEqual(groups.map(group => [group.title, group.entries.map(entry => entry.id)]), [
    ['Kitchen sink', ['kitchen-sink']],
    ['Field editors', ['boolean-controls', 'numeric-controls']],
    ['Other examples', ['custom']]
  ]);
  assert.equal(groups[0].entries[0], entries[2]);
  assert.deepEqual(groupExampleEntries([], entry => entry.id), []);
});

test('kitchen sink demonstrates clear-action defaults and explicit overrides', async () => {
  const ui = await read('uischema');
  const controls = [];
  const visit = element => {
    if (element.type === 'Control') controls.push(element);
    for (const child of element.elements ?? []) visit(child);
  };
  visit(ui);
  const hasControl = (field, predicate) => controls.some(control =>
    control.scope === `#/properties/${field}` && predicate(control.options ?? {}));
  assert.ok(hasControl('employmentType', options => options.format === 'cards' && options.clearable === true));
  assert.ok(hasControl('learningTopics', options => options.clearable === true));
  assert.ok(hasControl('notifyReviewer', options => options.toggle === true && options.clearable === undefined));
  assert.ok(hasControl('allowFollowUp', options => options.toggle === true && options.clearable === true));
  assert.ok(hasControl('reviewChannel', options => options.clearable === false));
});

test('kitchen sink ICU catalogs retain the same count key as the ordinary translations', async () => {
  const catalogs = await read('icu-catalog');
  const ordinary = await read('translations');
  assert.deepEqual(catalogs.map(entry => entry.locale).sort(), Object.keys(ordinary).sort());
  for (const entry of catalogs) {
    assert.equal(entry.profile, 'icu-messageformat-1');
    assert.ok(entry.messages['referenceCount.text'].includes('other {'));
    assert.ok(ordinary[entry.locale]['referenceCount.text']);
  }
});

test('kitchen sink demonstrates the composed item actions and collection empty detail', async () => {
  const ui = await read('uischema');
  const find = element => element.scope === '#/properties/referenceContacts'
    ? element
    : (element.elements ?? []).map(find).find(Boolean);
  const reference = find(ui);
  assert.equal(reference.options.variant, 'composed');
  assert.equal(reference.options.showSortButtons, true);
  assert.ok(reference.options.detail.elements.some(element =>
    element.type === 'Slot' && element.name === 'jsonformsExtended.array.itemActions'));
  assert.equal(reference.options.emptyDetail.type, 'Label');
  const catalogs = await read('translations');
  assert.ok(catalogs.en['referenceContacts.empty.text']);
  assert.ok(catalogs.bg['referenceContacts.empty.text']);
});
