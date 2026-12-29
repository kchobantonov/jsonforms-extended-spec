import common from '../schemas/jsonforms-uischema.schema.json' with { type: 'json' };
import extended from '../schemas/jsonforms-extended-uischema.schema.json' with { type: 'json' };
import dynamic from '../schemas/jsonforms-dynamic-uischema.schema.json' with { type: 'json' };
import rule from '../schemas/jsonforms-rule.schema.json' with { type: 'json' };
import scoped from '../schemas/jsonforms-scoped-uischema.schema.json' with { type: 'json' };
import commonConfig from '../schemas/jsonforms-config.schema.json' with { type: 'json' };
import extendedConfig from '../schemas/jsonforms-extended-config.schema.json' with { type: 'json' };
export { uiSchemaWarnings } from './diagnostics.js';

const sources = {
  'jsonforms-uischema.schema.json': common,
  'jsonforms-extended-uischema.schema.json': extended,
  'jsonforms-dynamic-uischema.schema.json': dynamic,
  'jsonforms-rule.schema.json': rule,
  'jsonforms-scoped-uischema.schema.json': scoped,
  'jsonforms-config.schema.json': commonConfig,
  'jsonforms-extended-config.schema.json': extendedConfig,
};

function bundleReference(reference, owner) {
  const [file, fragment] = reference.split('#');
  if (file && !Object.hasOwn(sources, file)) return reference;
  return '#/definitions/' + (file || owner) + (fragment ?? '');
}

function relocate(value, owner) {
  if (Array.isArray(value)) return value.map((child) => relocate(child, owner));
  if (value === null || typeof value !== 'object') return value;

  return Object.fromEntries(
    Object.entries(value).map(([key, child]) => [
      key,
      key === '$ref' ? bundleReference(child, owner) : relocate(child, owner),
    ]),
  );
}

const definitions = Object.fromEntries(
  Object.entries(sources).map(([filename, { $id, $schema, ...schema }]) => [
    filename,
    relocate(schema, filename),
  ]),
);

// The portable discriminator stays open to application extensions. Examples
// give the language service completion candidates without closing the vocabulary.
const { element, byType } = definitions['jsonforms-extended-uischema.schema.json'].$defs;
element.properties.type.examples = byType.allOf.flatMap(({ if: condition }) => {
  const type = condition?.properties?.type;
  return type?.enum ?? (type?.const === undefined ? [] : [type.const]);
});

const draft = 'http://json-schema.org/draft-07/schema#';
const elementReference = '#/definitions/jsonforms-scoped-uischema.schema.json';

export const uiSchemaEditorSchema = {
  $schema: draft,
  title: extended.title,
  definitions,
  allOf: [{ $ref: elementReference }],
};

export const configEditorSchema = {
  $schema: draft,
  title: extendedConfig.title,
  definitions,
  allOf: [{ $ref: '#/definitions/jsonforms-extended-config.schema.json' }],
};

export const uiSchemaRegistryEditorSchema = {
  $schema: draft,
  title: 'JSON Forms UI schema registry',
  definitions,
  type: 'array',
  items: {
    type: 'object',
    required: ['uischema'],
    properties: {
      name: { type: 'string' },
      tester: { type: 'string', description: 'JavaScript UI schema tester source.' },
      match: {
        type: 'object',
        required: ['rank'],
        properties: {
          rank: { type: 'integer', minimum: 0, maximum: Number.MAX_SAFE_INTEGER },
          schemaPointer: { type: 'string', pattern: '^(?:/(?:[^~]|~[01])*)?$' },
          equals: { description: 'JSON value matched by structural equality.' },
          exists: { type: 'boolean' },
          schemaPath: { type: 'string' },
          notSchemaPath: { type: 'string' },
        },
      },
      uischema: { $ref: elementReference },
    },
  },
};
