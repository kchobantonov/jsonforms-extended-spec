import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import Ajv from 'ajv';
import Ajv2020 from 'ajv/dist/2020.js';
import { readJson, validators } from '../scripts/validation.mjs';
import { suite } from '../conformance/check.mjs';

test('gallery states link to portable cases and actual drawing headings', async () => {
  const {document, references} = await readJson('conformance/visuals.json');
  const gallery = await readFile(document, 'utf8');
  const headings = gallery.split('\n').filter(line => line.startsWith('## '))
    .map(line => line.slice(3).toLowerCase().replaceAll(' ', '-'));
  assert.deepEqual(references.map(r => r.anchor), headings.filter(h => !h.startsWith('capturing-')));
  for (const ref of references) {
    assert.ok(ref.states.length && ref.cases.length);
    for (const id of ref.cases) assert.ok(suite.cases.some(c => c.id === id), id);
  }
});

test('review and locale inputs are distinct from execution reports', async () => {
  const review = await readJson('conformance/review.json');
  const {current, proposed} = await readJson('conformance/localization.json');
  const vectors = [...review, ...current, ...proposed];
  assert.equal(new Set(vectors.map(v => v.id)).size, vectors.length);
  for (const vector of vectors) {
    assert.ok(vector.input && Object.hasOwn(vector, 'expected'));
    assert.ok(!Object.hasOwn(vector, 'passed'));
  }
  // Formatter probe only. These cases remain outside renderer conformance.
  for (const {input, expected} of proposed.filter(v => v.input.numbers)) {
    const observed = input.numbers.map((number, index) => {
      const digits = input.fixedFractionDigits?.[index];
      return new Intl.PluralRules(input.locale, {
        type: input.type, minimumFractionDigits: digits, maximumFractionDigits: digits,
      }).select(number);
    });
    assert.deepEqual(observed, expected);
  }
});

test('2020-12 samples preserve standard expectations independently of validator gaps', async t => {
  const ajv = new Ajv2020({strictTuples:false, strictTypes:false});
  for (const {id, schema, samples} of await readJson('conformance/dialects.json')) {
    const validate = ajv.compile(schema);
    for (const sample of samples) {
      const result = validate(sample.data);
      if (id === 'dialect.contains-tail' && JSON.stringify(sample.data) === '[1,"label",2]') {
        assert.equal(sample.valid, false, 'Draft 2020-12 rejects the unevaluated index');
        if (result) {
          t.diagnostic('Deferred Ajv discrepancy (ajv-validator/ajv#2720): unevaluated tail accepted.');
          continue;
        }
      }
      assert.equal(result, sample.valid, id);
    }
  }
});

test('all inline resource fixtures and declaration fragments validate in the scoped profile', async () => {
  const validate = (await validators('.'))['jsonforms-scoped-uischema.schema.json'];
  for (const {fixture, id} of suite.cases) {
    if (fixture.uischema && fixture.authorized !== undefined) {
      assert.ok(validate(fixture.uischema), id + JSON.stringify(validate.errors));
    }
  }
  const spec = await readFile('docs/spec.md', 'utf8');
  for (const [, snippet] of spec.matchAll(/^```json\n([\s\S]*?)^```/gm)) {
    const value = JSON.parse(snippet);
    if (value?.$resources || value?.$resourceActions) {
      assert.ok(validate({type:'Control',scope:'#',...value}), JSON.stringify(validate.errors));
    }
  }
});

test('scoped resource syntax follows declared UI roots and leaves data opaque', async t => {
  const validate = (await validators('.'))['jsonforms-scoped-uischema.schema.json'];
  const control = options => ({ type: 'Control', scope: '#', options });
  const details = ['detail', 'object-detail', 'array-detail', 'string-detail', 'number-detail',
    'integer-detail', 'boolean-detail', 'null-detail'];
  const roots = [
    ...details.map(option => [option, child => control({ [option]: child })]),
    ['tuple details', child => control({ detail: { elements: [child] } })],
    ['list detail', child => ({ type: 'ListWithDetail', scope: '#', options: { detail: child } })],
    ['row detail', child => control({ rowDetail: { presentation: 'dialog', detail: child } })],
    ['nested cell detail', child => control({ cells: { outer: { cells: { inner: { detail: child } } } } })],
    ['cell summary', child => control({ cells: { column: { summary: child } } })],
    ...['content', 'selectedContent', 'detail'].map(option => [
      'choice ' + option, child => control({ choices: [{ value: true, [option]: child }] }),
    ]),
    ['template children', child => ({ type: 'Template', name: 'item', elements: [child] })],
    ['array shell', child => control({ layoutTemplate: child })],
    ['empty array detail', child => control({ emptyDetail: child })],
  ];
  const child = { type: 'Control', scope: '#' };
  for (const [name, wrap] of roots) {
    await t.test(name, () => {
      assert.ok(validate(wrap({
        ...child,
        $resources: { lookup: { source: 'directory' } },
        $resourceActions: { next: { resource: 'lookup', command: 'loadMore' } },
      })), JSON.stringify(validate.errors));
      for (const bad of [
        { $resources: { lookup: { source: '' } } },
        { $resourceActions: { next: { resource: 'lookup', command: 'DELETE' } } },
      ]) {
        assert.equal(validate(wrap({ ...child, ...bad })), false);
        assert.ok(validate.errors.some(error => error.instancePath.includes('/' + Object.keys(bad)[0])),
          JSON.stringify(validate.errors));
      }
    });
  }
  const data = { type: 'Control', scope: '#', $resources: { lookup: { source: '' } } };
  assert.ok(validate(control({ objectDetailVendorOption: data, choices: [{ value: data }] })),
    JSON.stringify(validate.errors));
  assert.ok(validate({ type: 'VendorPanel', options: { choices: [{ content: data }] } }),
    JSON.stringify(validate.errors));
  assert.ok(validate(control({ detail: 'GENERATE', cells: { value: { detail: 'DEFAULT' } } })),
    JSON.stringify(validate.errors));
});

test('portable interaction fixtures agree with their authoring shapes and data constraints', async () => {
  const vectors = new Map((await readJson('conformance/behavior.json')).map(row => [row.id, row]));
  const validateUi = (await validators('.'))['jsonforms-extended-uischema.schema.json'];
  const ids = [
    'choice-searchability-precedence', 'choice-search-labels-and-typed-values',
    'otp-string-masking-and-validation', 'cron-picker-commit-and-spelling',
    'cron-invalid-import-diagnostics', 'property-name-constraints-and-rename-draft',
    'stepper-visible-navigation-with-invalid-step', 'pre-touch-keeps-structured-errors',
    'file-size-error-follows-current-position', 'native-ime-host-replacement',
    'grid-reorder-while-sorted-or-filtered', 'duration-incomplete-draft-and-exact-quantity',
  ];
  for (const id of ids) {
    const {input} = vectors.get(id);
    assert.ok(validateUi(input.uischema), id + ': ' + JSON.stringify(validateUi.errors));
    assert.ok(input.actions.length > 0, id);
  }
  const ajv = new Ajv({strict:false});
  const {input: otp, expected: code} = vectors.get('otp-string-masking-and-validation');
  const validateOtp = ajv.compile(otp.schema);
  assert.equal(validateOtp(code.partialData), false);
  assert.ok(validateOtp.errors.some(error =>
    error.keyword === code.partialError.keyword && error.instancePath === code.partialError.instancePath));
  assert.equal(validateOtp(code.pastedData), code.pastedValid);
  assert.equal(code.pastedData.code, otp.pastedText);

  const {input: property, expected: rename} = vectors.get('property-name-constraints-and-rename-draft');
  const validateNames = ajv.compile(property.schema);
  assert.equal(validateNames(property.data), false);
  assert.ok(validateNames.errors.some(error =>
    error.keyword === rename.initialNameError.keyword && error.propertyName === rename.initialNameError.key));
  assert.deepEqual(rename.afterCancel.data, property.data);
  assert.equal(validateNames(rename.afterApply.data), true);

  const {input: file, expected: upload} = vectors.get('file-size-error-follows-current-position');
  assert.deepEqual(upload.acceptedData.attachments, file.files.map(entry => entry.base64));
  const {input: resource, expected: generation} = vectors.get('resource-repeat-input-generation');
  const example = await readJson('examples/' + resource.example + '/schema.json');
  const validateResourceData = ajv.compile(example);
  assert.ok(resource.teamValues.every(team => validateResourceData({...resource.data, team})));
  assert.deepEqual(generation.snapshotAfterLateCompletions.data, resource.completions[0].choices);
});

test('locale precedence fixtures cover every source in order and a custom fallback', async () => {
  const {current} = await readJson('conformance/localization.json');
  // Check the fixture oracle for these simple language-region tags only.
  for (const id of ['locale.source-order', 'locale.configured-fallback']) {
    const {input, expected} = current.find(vector => vector.id === id);
    const {locale, fallback = 'en', forms, bundles, defaults} = input;
    const tags = [...new Set([locale, locale.split('-')[0], fallback, fallback.split('-')[0]])];
    const entries = tags.flatMap(tag => [
      ['form/' + tag, forms[tag]], ['renderer/' + tag, bundles[tag]]
    ]);
    entries.push(['default', defaults]);
    const hits = input.keys.map(key => {
      const [source, catalog] = entries.find(([, values]) => values && Object.hasOwn(values, key));
      return {source, message:catalog[key]};
    });
    assert.deepEqual(hits.map(hit => hit.source), expected.sources);
    assert.deepEqual(hits.map(hit => hit.message), expected.messages);
    assert.equal(expected.formattingLocale, locale);
  }
});

test('currency fixture precision is independent of the formatting locale', async () => {
  const {numericCases} = await readJson('conformance/cel-helpers.json');
  const cases = numericCases.filter(entry => Object.hasOwn(entry, 'expectedFractionDigits'));
  assert.deepEqual(cases.map(entry => entry.expectedFractionDigits), [0, 3]);
  for (const entry of cases) {
    const value = entry.numericType === 'int' ? BigInt(entry.referenceValue) : Number(entry.referenceValue);
    for (const locale of ['en', 'bg']) {
      const formatter = new Intl.NumberFormat(locale, {style:'currency', currency:entry.currency});
      const fraction = formatter.formatToParts(value).find(part => part.type === 'fraction');
      assert.equal(fraction?.value.length ?? 0, entry.expectedFractionDigits, entry.id);
    }
  }
});

test('optional ICU inputs pair typed arguments with expected plain text and rejection policy', async () => {
  const {profile, cases, reject, onRejection} = await readJson('conformance/icu.json');
  assert.equal(profile, 'icu-messageformat-1');
  const ids = [...cases, ...reject].map(entry => entry.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const {id, locale, pattern, inputs, expected} of cases) {
    assert.ok(locale && pattern && inputs.length, id);
    assert.equal(inputs.length, expected.length, id);
    assert.ok(expected.every(item => typeof item === 'string'), id);
    for (const args of inputs) {
      if (Object.hasOwn(args, 'count')) {
        assert.ok(Number.isSafeInteger(args.count) && args.count >= 0, id);
      }
    }
  }
  assert.deepEqual(onRejection, {
    diagnostic:true, continueLocaleLookup:true, evaluateAsCEL:false, writes:0
  });
  assert.ok(reject.every(entry => entry.pattern && entry.args));
});

test('a remote array Control accepts a named source and rejects transport configuration', async () => {
  const validate = (await validators('.'))['jsonforms-extended-uischema.schema.json'];
  const example = await readJson('examples/remote-collection/uischema.json');
  assert.ok(validate(example));
  const [view] = example.elements[0].elements;
  assert.ok(validate(view));
  const withSource = dataSource => ({ ...view, options: { ...view.options, dataSource } });
  assert.ok(validate(withSource({ source: 'companies' })));
  for (const dataSource of ['', {}, { source: 'companies', url: '/records' }]) {
    assert.equal(validate(withSource(dataSource)), false);
  }
  assert.equal(view.type, 'Control');
  assert.equal(view.scope, '#');
  assert.equal(view.options.table, undefined);
  assert.equal((await readJson('examples/remote-collection/schema.json')).type, 'array');
  assert.ok(validate({ ...view, options: { table: true } }));
});

test('default schema dialect example and config encode the standard dialect URIs', async () => {
  const root = 'examples/default-schema-dialect/';
  const schema = await readJson(root + 'schema.json');
  const data = await readJson(root + 'data.json');
  const config = await readJson(root + 'config.json');
  const validateConfig = (await validators('.'))['jsonforms-extended-config.schema.json'];
  assert.ok(validateConfig(config));
  for (const value of [true, '2020-12', 'https://example.org/dialect']) {
    assert.equal(validateConfig({jsonformsExtended: {defaultSchemaDialect: value}}), false);
  }
  assert.equal(Object.hasOwn(schema, '$schema'), false);
  assert.equal(new Ajv({strict:false}).validate(schema, data), true);
  const validator = new Ajv2020();
  assert.equal(validator.validate(schema, data), false);
  assert.equal(validator.errors[0].keyword, 'dependentRequired');
  assert.equal(validator.validate(schema, {...data, backupEmail: 'backup@example.org'}), true);
});
