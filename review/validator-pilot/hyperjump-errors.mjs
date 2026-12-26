// These are the keyword shapes evaluated in the isolated pilot.
export const diagnosticKeywords = new Set([
  'required',
  'minLength',
  'minimum',
  'anyOf',
  'additionalProperties',
  'unevaluatedProperties',
  'unevaluatedItems',
]);

function pointer(location) {
  return decodeURIComponent(location.slice(1));
}

function readPointer(root, path) {
  if (!path) return root;
  return path.slice(1).split('/').reduce((value, part) => {
    const key = part.replaceAll('~1', '/').replaceAll('~0', '~');
    return value && Object.hasOwn(value, key) ? value[key] : undefined;
  }, root);
}

function normalize(error, schema, data, sources) {
  const location = new URL(error.absoluteKeywordLocation);
  const sourcePath = pointer(location.hash);
  location.hash = '';
  const instancePath = pointer(error.instanceLocation);
  const ownerSchema = sources ? sources.get(location.href) : schema;
  const limit = readPointer(ownerSchema, sourcePath);
  const keyword = error.keyword.split('/').at(-1);
  if (keyword === 'validate' && limit === false) {
    const owner = sourcePath.split('/').at(-1);
    if (owner === 'unevaluatedItems') return [{ instancePath, keyword: owner, params: {} }];
    if (owner === 'additionalProperties' || owner === 'unevaluatedProperties') {
      const separator = instancePath.lastIndexOf('/');
      const key = instancePath.slice(separator + 1).replaceAll('~1', '/').replaceAll('~0', '~');
      const parameter = owner === 'additionalProperties' ? 'additionalProperty' : 'unevaluatedProperty';
      return [{ instancePath: instancePath.slice(0, separator), keyword: owner, params: { [parameter]: key } }];
    }
  }
  if (!diagnosticKeywords.has(keyword)) return [];
  const common = { instancePath, keyword };
  switch (keyword) {
    case 'required': {
      if (!Array.isArray(limit)) throw Error(`Missing required constraint at ${error.absoluteKeywordLocation}`);
      const object = readPointer(data, instancePath);
      return limit.filter(key => !Object.hasOwn(object, key))
        .map(missingProperty => ({ ...common, params: { missingProperty } }));
    }
    case 'minimum':
    case 'minLength': {
      if (typeof limit !== 'number') throw Error(`Missing numeric constraint at ${error.absoluteKeywordLocation}`);
      return [{ ...common, params: keyword === 'minimum' ? { comparison: '>=', limit } : { limit } }];
    }
    default: return [{ ...common, params: {} }];
  }
}


export function normalizeHyperjumpErrors(output, schema, data, sources) {
  return (output.errors ?? []).flatMap(error => normalize(error, schema, data, sources));
}
