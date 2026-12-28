import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import Ajv from 'ajv';
import Ajv2020 from 'ajv/dist/2020.js';
import ajvPackage from 'ajv/package.json' with { type: 'json' };
import addFormats from 'ajv-formats';
import { defaultErrorTranslator } from '@jsonforms/core';
import { compileDataSchema, readJson, validators } from '../scripts/validation.mjs';
import { suite } from '../conformance/check.mjs';

test('the example catalog documents non-default validator requirements', async () => {
  const catalog = await readJson('examples/catalog.json');
  const compile = async (id, validator) =>
    validator.compile(await readJson(`examples/${id}/schema.json`));
  const formatValidator = options =>
    addFormats(new Ajv({ strict: false, ...options }), { keywords: true });
  for (const id of ['job-application', 'temporal-controls']) {
    await assert.rejects(compile(id, formatValidator()), /format(?:Maximum|Minimum)/);
    assert.equal(typeof await compile(id, formatValidator({ $data: true })), 'function');
    assert.match(catalog.find(entry => entry.id === id).hostRequirements.join(' '), /\$data/);
  }
  await assert.rejects(compile('draft-07-metaschema', new Ajv({ strict: false })), /already exists/);
  assert.equal(typeof await compile('draft-07-metaschema', new Ajv({ strict: false, addUsedSchema: false })), 'function');
  assert.match(catalog.find(entry => entry.id === 'draft-07-metaschema').hostRequirements.join(' '), /schema ID/);
  const id = 'default-schema-dialect';
  const config = await readJson(`examples/${id}/config.json`);
  assert.match(config.jsonformsExtended.defaultSchemaDialect, /2020-12/);
  assert.equal(typeof await compile(id, new Ajv2020({ strict: false })), 'function');
  assert.match(catalog.find(entry => entry.id === id).hostRequirements.join(' '), /2020-12/);
});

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
      const gap = sample.knownValidatorGap;
      if (gap) assert.notEqual(sample.valid, gap.observedValid, id);
      if (result !== sample.valid && gap?.validator === 'Ajv' && gap.version === ajvPackage.version) {
        assert.equal(result, gap.observedValid, id);
        t.diagnostic(`${id}: deferred discrepancy in Ajv ${gap.version} (${gap.issue})`);
        continue;
      }
      assert.equal(result, sample.valid, id);
    }
  }
});

function* layoutControls(ui) {
  if (!ui || typeof ui !== 'object') return;
  if (['Control', 'ListWithDetail'].includes(ui.type)) yield ui;
  for (const child of ui.elements ?? []) yield* layoutControls(child);
  if (ui.type !== 'TableLayout') return;
  yield* layoutControls(ui.caption);
  if (Array.isArray(ui.columns)) {
    for (const column of ui.columns) yield* layoutControls(column.header);
  }
  for (const row of ui.rows ?? []) {
    for (const cell of row) yield* layoutControls(cell?.element ?? cell);
  }
}

function scopeExists(schema, scope) {
  const pointerParts = pointer => pointer.split('/').slice(1)
    .map(part => part.replaceAll('~1', '/').replaceAll('~0', '~'));
  const segments = pointerParts(scope);
  function localReference(ref) {
    if (typeof ref !== 'string' || !ref.startsWith('#/')) return undefined;
    return pointerParts(ref).reduce((node, key) => node?.[key], schema);
  }
  function locate(node, position, ancestors = new Set()) {
    if (position === segments.length) return node !== undefined;
    if (!node || typeof node !== 'object' || ancestors.has(node)) return false;
    const key = segments[position];
    if (Object.hasOwn(node, key) && locate(node[key], position + 1)) return true;
    const branches = [
      localReference(node.$ref), node.then, node.else,
      ...['allOf', 'anyOf', 'oneOf'].flatMap(name => node[name] ?? []),
    ];
    const trail = new Set(ancestors).add(node);
    return branches.some(branch => locate(branch, position, trail));
  }
  return (scope === '#' || scope.startsWith('#/')) && locate(schema, 0);
}

test('scope checks preserve literal keys and inspect conditional branches', () => {
  const schema = {
    properties: {
      '': { then: { properties: { 'a/b~c': { type: 'string' } } } },
    },
  };
  assert.equal(scopeExists(schema, '#/properties//properties/a~1b~0c'), true);
  assert.equal(scopeExists(schema, '#/properties//properties/typo'), false);
});

test('inline behavior documents conform to their authoring schemas', async () => {
  const checks = await validators('.');
  const vectors = await readJson('conformance/behavior.json');
  for (const { id, input } of vectors) {
    for (const field of ['uischema', 'config']) {
      if (!Object.hasOwn(input, field)) continue;
      const validate = checks[`jsonforms-extended-${field}.schema.json`];
      assert.ok(validate(input[field]), `${id}/${field}: ${JSON.stringify(validate.errors)}`);
    }
    if (!Object.hasOwn(input, 'schema')) continue;
    const schemas = id === 'conditional-discovery-reference-context'
      ? input.roots.map(root => ({ ...root, allOf: [input.schema] }))
      : [input.schema];
    for (const schema of schemas) {
      assert.doesNotThrow(() => compileDataSchema(schema, input.config), `${id}/schema`);
    }
    for (const control of layoutControls(input.uischema)) {
      assert.ok(scopeExists(input.schema, control.scope), `${id} has an unresolved scope ${control.scope}`);
    }
  }
});

test('malformed table fixtures preserve valid authoring shapes and scope order', async () => {
  const vectors = await readJson('conformance/behavior.json');
  const { input, expected } = vectors.find(({ id }) => id === 'table-layout-malformed-recovery');
  const checks = await validators('.');
  const validateUi = checks['jsonforms-extended-uischema.schema.json'];
  const validateData = new Ajv().compile(input.schema);
  assert.equal(validateData(input.data), false);
  assert.deepEqual(validateData.errors.map(error => error.instancePath), [expected.initialFieldError]);
  assert.equal(validateData(expected.dataAfterEditing), true);

  for (const { kind, rows } of input.cases) {
    const ui = { type: 'TableLayout', columns: input.columns, rows };
    assert.ok(validateUi(ui), `${kind}: ${JSON.stringify(validateUi.errors)}`);
    const authoredChildren = [
      ...input.columns.map(column => column.header).filter(Boolean),
      ...rows.flat().filter(Boolean).map(cell => cell.element ?? cell),
    ];
    assert.deepEqual(authoredChildren.map(child => child.scope), expected.recoveredScopesInOrder, kind);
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
  assert.equal(view.options.variant, undefined);
  assert.equal((await readJson('examples/remote-collection/schema.json')).type, 'array');
  assert.ok(validate({ ...view, options: { variant: 'table' } }));
});

test('remote compatibility fixture uses one source across presentations and supports the local comparison', async () => {
  const vectors = await readJson('conformance/behavior.json');
  const { input } = vectors.find(({ id }) => id === 'remote-collection-requires-host-capability-check');
  const catalog = await readJson('examples/catalog.json');
  const example = await readJson(`examples/${input.example}/uischema.json`);
  const validate = (await validators('.'))['jsonforms-extended-uischema.schema.json'];
  assert.match(catalog.find(({ id }) => id === input.example).hostRequirements.join(' '), /registry that supports/);
  for (const view of example.elements.flatMap(category => category.elements)) {
    assert.equal(view.options.dataSource, input.trustedSourceRegistration);
    const options = { ...view.options };
    delete options.dataSource;
    assert.ok(validate({ ...view, options }), JSON.stringify(validate.errors));
  }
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

test('the collection pagination catalog covers the table and all authored columns', async () => {
  const schema = await readJson('examples/collection-pagination/schema.json');
  const catalogs = await readJson('examples/collection-pagination/translations.json');
  const collection = schema.properties.applicants;
  const fields = [collection, ...Object.values(collection.items.properties)];
  for (const field of fields) {
    assert.equal(typeof field.i18n, 'string', 'Set an explicit catalog prefix for the table or column');
    for (const catalog of Object.values(catalogs)) {
      assert.equal(typeof catalog[field.i18n + '.label'], 'string', field.i18n);
    }
  }
});

test('Additional errors binds the server-tab copy in the standalone fixture', async () => {
  const [{properties}, ui, {en, bg}] = await Promise.all(
    ['schema', 'uischema', 'translations'].map(file => readJson(`examples/additional-errors/${file}.json`)),
  );
  const [submit, clear] = ui.elements[1].elements[0].elements[1].elements;
  const contact = properties.contact;
  const labels = [
    [submit, 'Submit (rejected)', 'Изпрати (отхвърлено)'],
    [clear, 'Clear them', 'Изчисти грешките'],
    [contact, 'Contact', 'Контакт'],
    [contact.properties.email, 'Email', 'Имейл'],
    [contact.properties.phone, 'Phone', 'Телефон'],
  ];
  for (const [node, english, bulgarian] of labels) {
    assert.equal(en[node.i18n + '.label'], english);
    assert.equal(bg[node.i18n + '.label'], bulgarian);
  }
  const messages = ['Този адрес вече е регистриран.', 'Не успяхме да се свържем с този номер.'];
  for (const [index, error] of submit.params.errors.entries()) {
    assert.equal(defaultErrorTranslator(error, (key, fallback) => en[key] ?? fallback), error.message);
    assert.equal(defaultErrorTranslator(error, (key, fallback) => bg[key] ?? fallback), messages[index]);
  }
});
