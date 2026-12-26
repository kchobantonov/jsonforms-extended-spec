import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const dialect = 'https://json-schema.org/draft/2020-12/schema';

export async function loadHyperjump(directory) {
  const require = createRequire(resolve(directory, 'package.json'));
  const load = name => import(pathToFileURL(require.resolve(name)).href);
  const { registerSchema, unregisterSchema, validate } = await load('@hyperjump/json-schema/draft-2020-12');
  const { BASIC, DETAILED, getSchema } = await load('@hyperjump/json-schema/experimental');
  const { addUriSchemePlugin } = await load('@hyperjump/browser');
  const blockedRetrievals = [];
  for (const scheme of ['file', 'http', 'https']) {
    addUriSchemePlugin(scheme, {
      retrieve(uri) {
        blockedRetrievals.push(uri);
        throw Error('Schema is not in the isolated validator registry.');
      },
    });
  }

  let index = 0;
  async function prepare(schema, external, collectSources) {
    const base = `https://fixture.invalid/schema/${index++}`;
    const uri = new URL(schema?.$id ?? '', base).href;
    const registered = [];
    try {
      for (const [id, document] of [...Object.entries(external), [uri, schema]]) {
        registerSchema(document, id, dialect);
        registered.push(id);
      }
      const check = await validate(uri);
      if (!collectSources) return { check };
      const sources = new Map();
      for (const id of registered) {
        const { document } = await getSchema(id);
        for (const [resourceUri, resource] of Object.entries(document.embedded)) {
          sources.set(resourceUri, resource.root);
        }
      }
      return { check, sources };
    } finally {
      for (const id of registered) unregisterSchema(id);
    }
  }

  async function compile(schema, external = {}) {
    return (await prepare(schema, external, false)).check;
  }

  function compileWithSources(schema, external = {}) {
    return prepare(schema, external, true);
  }

  const manifest = JSON.parse(readFileSync(resolve(directory, 'node_modules/@hyperjump/json-schema/package.json'), 'utf8'));
  return { version: manifest.version, compile, compileWithSources, BASIC, DETAILED, blockedRetrievals };
}
