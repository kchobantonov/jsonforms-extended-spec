import { mkdtemp, readFile, readdir, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { validateProject } from './validation.mjs';
const root = fileURLToPath(new URL('../', import.meta.url));
const temp = await mkdtemp(join(tmpdir(), 'jsonforms-spec-pack-'));
const testing = process.argv.includes('--test');
try {
  execFileSync('pnpm', ['pack', '--pack-destination', temp], {cwd:root, stdio:'pipe'});
  const archive = (await readdir(temp)).find(n=>n.endsWith('.tgz'));
  assert.ok(archive, 'pnpm pack must produce a tarball');
  if (!testing) { console.log(join(temp,archive)); }
  else {
    execFileSync('tar', ['-xzf',join(temp,archive),'-C',temp]);
    const packed = join(temp,'package');
    const report = await validateProject(packed);
    const manifest = JSON.parse(await readFile(join(packed,'package.json'),'utf8'));
    assert.equal(manifest.name, '@chobantonov/jsonforms-extended-spec');
    assert.equal(manifest.private, undefined);
    for (const group of ['dependencies','optionalDependencies','peerDependencies']) for (const version of Object.values(manifest[group] ?? {})) assert.ok(!/^(workspace:|link:|file:)/.test(version));
    for (const file of ['docs/spec.md','docs/renderer-and-demo.md','docs/renderer-selection.md','docs/todo.md','docs/conformance.md','docs/renderer-metadata.md','conformance/scenarios.json','conformance/check.mjs','schemas/jsonforms-scoped-uischema.schema.json','README.md','LICENSE','provenance.json','conformance/authoring.json']) await readFile(join(packed,file));
    for (const name of ['audit.md', 'review.md', 'localization-review.md']) {
      await assert.rejects(readFile(join(packed, 'docs', name)), { code: 'ENOENT' });
    }
    for (const file of [
      'conformance/README.md', 'conformance/scenarios.schema.json', 'conformance/evidence.schema.json',
      'conformance/behavior.json', 'conformance/metadata/generic-selection.json',
      'docs/conformance-verification.md', 'docs/conformance-coverage.md', 'docs/conformance-report-template.md',
    ]) await readFile(join(packed, file));
    const entries = await readdir(packed, {recursive:true});
    for (const entry of entries) {
      assert.doesNotMatch(entry, /^(?:implementations|review)(?:[/\\]|$)/);
      assert.doesNotMatch(entry, /^conformance[/\\](?:react-antd-driver\.mjs$|metadata[/\\]upstream-)/);
    }
    // Resolve public subpaths as an external consumer with no workspace imports.
    const consumer = join(temp,'consumer');
    await mkdir(join(consumer,'node_modules/@chobantonov'),{recursive:true});
    const { symlink } = await import('node:fs/promises');
    await symlink(packed,join(consumer,'node_modules/@chobantonov/jsonforms-extended-spec'));
    execFileSync(process.execPath,['--input-type=module','-e', `
      import { readFileSync } from 'node:fs';
      import assert from 'node:assert/strict';
      const resolve = name => import.meta.resolve('@chobantonov/jsonforms-extended-spec/' + name);
      const catalog = JSON.parse(readFileSync(new URL(resolve('examples/catalog.json'))));
      if (catalog.length !== ${report.examples}) throw new Error('Catalog missing');
      const schema = JSON.parse(readFileSync(new URL(resolve('schemas/jsonforms-extended-uischema.schema.json'))));
      if (!schema.$id) throw new Error('Schema missing');
      const editorSchemas = await import('@chobantonov/jsonforms-extended-spec/editor-schemas');
      assert.ok(editorSchemas.uiSchemaEditorSchema.definitions['jsonforms-extended-uischema.schema.json'].$defs.tableLayout);
      assert.ok(editorSchemas.uiSchemaRegistryEditorSchema.items.properties.uischema.$ref);
      JSON.parse(readFileSync(new URL(resolve('examples/object-control/uischemas.json'))));
      const celHelpers = JSON.parse(readFileSync(new URL(resolve('conformance/cel-helpers.json'))));
      assert.ok(celHelpers.cases.some(entry => entry.id === 'reserved-delimiters'), 'Portable CEL cases missing');
      const suite = JSON.parse(readFileSync(new URL(resolve('conformance/suite.json'))));
      for (const file of new Set(suite.collections.map(collection => collection.file))) {
        JSON.parse(readFileSync(new URL(resolve('conformance/' + file))));
      }
      for (const [module, exportName] of [
        ['remote-presentation', 'testRemotePresentation'],
        ['remote-operation-forms', 'testRemoteOperationForms'],
        ['web-component-fonts', 'testWebComponentFonts'],
        ['url-policy', 'testWebComponentUrlPolicy'],
        ['custom-registration', 'checkCustomRegistration'],
      ]) {
        const file = 'conformance/browser/' + module;
        const adapter = await import(resolve(file + '.mjs'));
        assert.equal(typeof adapter[exportName], 'function');
        readFileSync(new URL(resolve(file + '.d.mts')));
      }
      readFileSync(new URL(resolve('conformance/browser/fixtures/PatrickHand-OFL.txt')));
      const { mergeIntegrationLineHits } = await import(resolve('conformance/reporting/coverage-merge.mjs'));
      assert.equal(typeof mergeIntegrationLineHits, 'function');
      const { conditionalDiscovery, conditionalTemplateLookup, readonlyAlias } = await import(resolve('conformance/fixtures/renderer-cases.mjs'));
      assert.ok(conditionalDiscovery.some(entry => entry.id === 'conditional-layout-discovery-nullable'));
      assert.ok(conditionalTemplateLookup.registry.some(entry => entry.uischema.name === 'header'));
      assert.ok(readonlyAlias.input.cases.some(entry => entry.config.readOnly === true));
      readFileSync(new URL(resolve('conformance/fixtures/renderer-cases.d.mts')));
      const { examples } = await import(resolve('examples'));
      assert.deepEqual(examples.map(e => e.id), catalog.map(e => e.id), 'Example catalog mismatch');
      for (const entry of catalog) {
        const example = examples.find(e => e.id === entry.id);
        // Inference fixtures deliberately omit schema and data. Compare the
        // packaged module with its catalog instead of requiring those values.
        for (const file of entry.files.filter(file => file.endsWith('.json'))) {
          const key = file.slice(0, -5);
          const expected = JSON.parse(readFileSync(new URL(resolve('examples/' + entry.id + '/' + file))));
          assert.deepEqual(key === 'uischemas' ? example[key].map(({ tester: _tester, ...registered }) => registered) : example[key], expected, entry.id + ': ' + file);
        }
        for (const key of ['schema', 'data', 'uischema']) {
          assert.equal(Object.hasOwn(example, key), entry.files.includes(key + '.json'), entry.id + ': ' + key + ' presence');
        }
      }
      if (typeof examples.find(e => e.id === 'tuple-control').uischemas[0].tester !== 'function') throw new Error('Registry hook missing');
      const { forSchema } = await import(resolve('typescript'));
      if (forSchema({type:'object',properties:{name:{type:'string'}}}).scope('name') !== '#/properties/name') throw new Error('Authoring export missing');
    `],{cwd:consumer,stdio:'pipe'});
    console.log(`Packed consumer verified: ${report.examples} examples, ${report.schemas} offline schemas.`);
  }
} finally { if (testing) await rm(temp,{recursive:true,force:true}); }
