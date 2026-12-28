import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import Ajv from 'ajv';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

// Use Ajv's bundled standard meta-schema; do not publish a fork.
const dataSchemaOptions = { allErrors: true, strict: false, validateFormats: false };
const draft07 = new Ajv(dataSchemaOptions);
const draft2020 = new Ajv2020(dataSchemaOptions);
const draft2020Uri = 'https://json-schema.org/draft/2020-12/schema';

export function dataSchemaValidator(schema, config) {
  if (schema?.$schema === '') throw new Error('The root $schema declaration is empty');
  const uri = schema?.$schema === undefined
    ? config?.jsonformsExtended?.defaultSchemaDialect
    : schema.$schema;
  const validator = uri === draft2020Uri || uri === draft2020Uri + '#' ? draft2020 : draft07;
  const valid = validator.validateSchema(schema);
  dataSchemaValidator.errors = validator.errors;
  return valid;
}

export function compileDataSchema(schema, config, { dataReferences = false } = {}) {
  const uri = schema?.$schema ?? config?.jsonformsExtended?.defaultSchemaDialect;
  const Validator = uri === draft2020Uri || uri === draft2020Uri + '#' ? Ajv2020 : Ajv;
  const ajv = addFormats(new Validator({
    allErrors: true,
    strict: false,
    addUsedSchema: false,
    $data: dataReferences,
    logger: false,
  }), { keywords: dataReferences });
  return ajv.compile(schema);
}

export function validateExampleData(schema, config, profile, data, expectedErrors = []) {
  const validate = compileDataSchema(schema, config, profile);
  validate(data);
  const errors = (validate.errors ?? []).map(({ instancePath, keyword }) => [instancePath, keyword]);
  const fingerprint = pairs => pairs.map(pair => JSON.stringify(pair)).sort().join('\n');
  return { matches: fingerprint(errors) === fingerprint(expectedErrors), errors };
}

export const readJson = async (path) => JSON.parse(await readFile(path, 'utf8'));
export async function validators(root) {
  const ajv = new Ajv({ allErrors: true, strict: false, $data: true, validateFormats: false });
  addFormats(ajv);
  const names = (await readdir(join(root, 'schemas'))).filter(n => n.endsWith('.json'));
  const documents = await Promise.all(names.map(n => readJson(join(root, 'schemas', n))));
  for (const schema of documents) {
    if (!ajv.validateSchema(schema)) throw new Error(`${schema.$id}: ${ajv.errorsText()}`);
    ajv.addSchema(schema);
  }
  const result = {};
  for (let i = 0; i < names.length; i++) result[names[i]] = ajv.getSchema(documents[i].$id);
  return result;
}
export function walk(value, visit, pointer = '') {
  if (value && typeof value === 'object') {
    visit(value, pointer);
    for (const [k, v] of Object.entries(value)) walk(v, visit, `${pointer}/${k.replaceAll('~', '~0').replaceAll('/', '~1')}`);
  }
}
export function atPointer(value, pointer) {
  return pointer.split('/').slice(1).reduce((v,k) => v[k.replaceAll('~1','/').replaceAll('~0','~')], value);
}
export function replacePointer(value, pointer, replacement) {
  const segments = pointer.split('/').slice(1).map(k => k.replaceAll('~1','/').replaceAll('~0','~'));
  const key = segments.pop();
  const parent = segments.reduce((v,k) => v[k], value);
  if (replacement === undefined) delete parent[key]; else parent[key] = replacement;
}
export async function validateProject(root) {
  const checks = await validators(root);
  const catalog = await readJson(join(root, 'examples/catalog.json'));
  const invalid = await readJson(join(root, 'conformance/expected-invalid.json'));
  const dataExpectations = new Map(
    (await readJson(join(root, 'conformance/expected-example-data-errors.json')))
      .map(({ file, errors }) => [file, errors]),
  );
  const uncheckedExpectations = new Set(dataExpectations.keys());
  const failures = [];
  let checked = 0;
  for (const entry of catalog) {
    if (checks['example.schema.json'] && !checks['example.schema.json'](entry)) failures.push(`${entry.id}: invalid catalog entry`);
    const config = entry.files.includes('config.json')
      ? await readJson(join(root, 'examples', entry.id, 'config.json'))
      : undefined;
    const schema = entry.files.includes('schema.json')
      ? await readJson(join(root, 'examples', entry.id, 'schema.json'))
      : undefined;
    const exampleValidators = {
      'schema.json': dataSchemaValidator,
      'uischema.json': checks['jsonforms-extended-uischema.schema.json'],
      'dynamic-uischema.json': checks['jsonforms-dynamic-uischema.schema.json'],
      'config.json': checks['jsonforms-extended-config.schema.json'],
    };
    for (const file of entry.files) {
      const data = file === 'config.json' ? config
        : file === 'schema.json' ? schema
        : await readJson(join(root, 'examples', entry.id, file));
      if (schema !== undefined && (file === 'data.json' || file.endsWith('-data.json'))) {
        const key = `${entry.id}/${file}`;
        const expected = dataExpectations.get(key) ?? [];
        uncheckedExpectations.delete(key);
        try {
          const result = validateExampleData(schema, config, entry.dataValidation, data, expected);
          if (!result.matches) {
            failures.push(`${key}: expected validation errors ${JSON.stringify(expected)}, received ${JSON.stringify(result.errors)}`);
          }
        } catch (error) {
          failures.push(`${key}: could not validate example data: ${error.message}`);
        }
        checked++;
      }
      if (Object.hasOwn(exampleValidators, file)) {
        const validate = exampleValidators[file];
        const validateDocument = () => file === 'schema.json' ? validate(data, config) : validate(data);
        const exceptions = invalid.filter(x => x.example === entry.id && x.file === file);
        if (exceptions.length) {
          validateDocument();
          const errors = structuredClone(validate.errors ?? []);
          for (const item of exceptions) {
            if (!errors.some(e => e.instancePath === item.pointer || e.instancePath.startsWith(item.pointer + '/'))) failures.push(`${entry.id}/${file}${item.pointer}: expected rejection absent`);
            replacePointer(data, item.pointer, item.replacement);
          }
        }
        if (file === 'uischema.json' && entry.profiles?.includes('scoped')) {
          const scoped = checks['jsonforms-scoped-uischema.schema.json'];
          if (!scoped(data)) failures.push(`${entry.id}: ${JSON.stringify(scoped.errors)}`);
        }
        if (!validateDocument()) failures.push(`${entry.id}/${file}: ${JSON.stringify(validate.errors)}`);
        checked++;
      }
      if (file === 'uischemas.json') {
        const registry = checks['example-registry.schema.json'];
        if (!registry(data)) failures.push(`${entry.id}/${file}: ${JSON.stringify(registry.errors)}`);
        if (entry.profiles?.includes('scoped') && Array.isArray(data)) {
          const scoped = checks['jsonforms-scoped-uischema.schema.json'];
          for (const item of data) {
            if (!scoped(item?.uischema)) failures.push(`${entry.id}/${file}: ${JSON.stringify(scoped.errors)}`);
          }
        }
        checked++;
      }
      if (file === 'translations.json') {
        if (!data.en || !data.bg || JSON.stringify(Object.keys(data.en).sort()) !== JSON.stringify(Object.keys(data.bg).sort())) failures.push(`${entry.id}: English/Bulgarian translation keys differ`);
        checked++;
      }
    }
    try { await readFile(join(root, 'examples', entry.id, 'README.md')); } catch { failures.push(`${entry.id}: missing walkthrough`); }
  }
  for (const key of uncheckedExpectations) failures.push(`${key}: unused example data expectation`);
  if (failures.length) throw new Error(failures.join('\n'));
  return { examples: catalog.length, documents: checked, schemas: Object.keys(checks).length };
}
