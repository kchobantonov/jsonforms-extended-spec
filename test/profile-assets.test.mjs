import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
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
      if (id === 'dialect.contains-tail' && !sample.valid && result) {
        t.diagnostic('Known validator gap: unevaluated tail accepted. No conformance credit.');
      } else assert.equal(result, sample.valid, id);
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
