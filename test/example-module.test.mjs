import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { examples } from '../examples/index.js';
import { exampleModule } from '../scripts/generate-examples.mjs';

test('the checked-in browser example module matches generation', async () => {
  const { fileURLToPath } = await import('node:url');
  const root = fileURLToPath(new URL('../', import.meta.url));
  const current = await readFile(join(root, 'examples/index.js'), 'utf8');
  assert.ok(current === await exampleModule(root), 'Run pnpm generate:examples');
});

test('the browser example module includes the catalog and canonical data', async () => {
  const catalog = JSON.parse(await readFile(new URL('../examples/catalog.json', import.meta.url)));
  assert.deepEqual(examples.map(e => e.id), catalog.map(e => e.id));
  for (const entry of catalog) {
    const actual = examples.find(e => e.id === entry.id);
    for (const file of entry.files.filter(file => file.endsWith('.json'))) {
      const expected = JSON.parse(await readFile(new URL(`../examples/${entry.id}/${file}`, import.meta.url)));
      if (file === 'uischemas.json') {
        assert.deepEqual(actual.uischemas.map(({ tester: _tester, ...registered }) => registered), expected);
        assert.ok(actual.uischemas.every(registered => registered.tester() === -1));
      } else {
        assert.deepEqual(actual[file.slice(0, -5)], expected);
      }
    }
  }
  assert.equal(typeof examples.find(e => e.id === 'object-control').uischemas[0].tester, 'function');
});

test('a new catalog entry needs no consumer registration and preserves literal keys', async () => {
  const root = await mkdtemp(join(tmpdir(), 'spec-catalog-'));
  try {
    await mkdir(join(root, 'examples/new-feature'), { recursive: true });
    await writeFile(join(root, 'examples/catalog.json'), JSON.stringify([{ id: 'new-feature', title: 'New feature', files: ['data.json'] }]));
    await writeFile(join(root, 'examples/new-feature/data.json'), '{"__proto__":{"value":1},"text":"new"}');
    const module = await import('data:text/javascript;base64,' + Buffer.from(await exampleModule(root)).toString('base64'));
    assert.equal(module.examples[0].id, 'new-feature');
    assert.equal(module.examples[0].title, 'New feature');
    assert.equal(Object.hasOwn(module.examples[0].data, '__proto__'), true);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('the index and packaged catalog cover every example and JSON asset', async () => {
  const { readdir } = await import('node:fs/promises');
  const base = new URL('../examples/', import.meta.url);
  const index = await readFile(new URL('README.md', base), 'utf8');
  const entries = JSON.parse(await readFile(new URL('catalog.json', base), 'utf8'));
  for (const entry of entries) {
    const files = await readdir(new URL(entry.id + '/', base));
    assert.deepEqual(entry.files.toSorted(), files.filter(f => f.endsWith('.json')).sort(), entry.id);
    assert.ok(index.includes('](' + entry.id + '/README.md)'), entry.id);
    assert.deepEqual(examples.find(e => e.id === entry.id).profiles, entry.profiles);
  }
});

test('portable testers compare exact JSON and address only own pointer members', async t => {
  const root = await mkdtemp(join(tmpdir(), 'registry-'));
  t.after(() => rm(root, { recursive:true, force:true }));
  await mkdir(join(root, 'examples/sample'), { recursive:true });
  const entries = [
    ['/constructor', {exists:true}], ['/nested/a~1b~0', {equals:{b:[false,0],a:null}}],
    ['/names/length', {exists:true}], ['/names/0', {equals:null}],
    ['/name/0', {exists:true}], ['', {equals:false}], ['/', {exists:true}]
  ].map(([schemaPointer, predicate]) => ({
    match: { rank:4, schemaPointer, ...predicate }, uischema:{type:'Control',scope:'#'},
  }));
  await writeFile(join(root,'examples/catalog.json'), JSON.stringify([{id:'sample',files:['uischemas.json']}]));
  await writeFile(join(root,'examples/sample/uischemas.json'), JSON.stringify(entries));
  const generated = await exampleModule(root);
  const module = await import('data:text/javascript;base64,' + Buffer.from(generated).toString('base64'));
  const rank = (i, candidate) => module.examples[0].uischemas[i].tester(candidate);
  assert.equal(rank(0, {}), -1);
  assert.equal(rank(0, {constructor:false}), 4);
  assert.equal(rank(1, {nested:{'a/b~':{a:null,b:[false,0]}}}), 4);
  assert.equal(rank(1, {nested:{'a/b~':{a:null,b:[0,false]}}}), -1);
  assert.equal(rank(2, {names:[]}), -1);
  assert.equal(rank(3, {names:[]}), -1);
  assert.equal(rank(3, {names:[null]}), 4);
  assert.equal(rank(4, {name:'Alex'}), -1);
  assert.equal(rank(5, false), 4);
  assert.equal(rank(6, {'':null}), 4);
});
