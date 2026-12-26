import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const runtime = `const atPointer = (value, pointer) => {
  for (const segment of pointer.split('/').slice(1)) {
    const key = segment.replaceAll('~1', '/').replaceAll('~0', '~');
    if (value === null || typeof value !== 'object' || !Object.hasOwn(value, key)) return undefined;
    if (Array.isArray(value) && !/^(0|[1-9][0-9]*)$/.test(key)) return undefined;
    value = value[key];
  }
  return value;
};
const sameJson = (left, right) => {
  if (left === right) return true;
  if (!left || !right || typeof left !== 'object' || typeof right !== 'object') return false;
  if (Array.isArray(left) !== Array.isArray(right)) return false;
  const keys = Object.keys(left);
  return keys.length === Object.keys(right).length &&
    keys.every(key => Object.hasOwn(right, key) && sameJson(left[key], right[key]));
};
const testerForMatch = (match) => {
  if (!match) return () => -1;
  return (schema, schemaPath) => {
    if (match.schemaPath !== undefined && schemaPath !== match.schemaPath) return -1;
    if (match.notSchemaPath !== undefined && schemaPath === match.notSchemaPath) return -1;
    const value = atPointer(schema, match.schemaPointer);
    if (match.exists === true && value === undefined) return -1;
    if (Object.hasOwn(match, 'equals') && !sameJson(value, match.equals)) return -1;
    return match.rank;
  };
};`;

export async function exampleModule(root) {
  const catalog = JSON.parse(await readFile(join(root, 'examples/catalog.json'), 'utf8'));
  const entries = [];
  for (const entry of catalog) {
    const fixture = { id: entry.id, title: entry.title, hostRequirements: entry.hostRequirements ?? [] };
    if (entry.profiles) fixture.profiles = entry.profiles;
    for (const file of entry.files.filter((file) => file.endsWith('.json'))) {
      fixture[file.slice(0, -5)] = JSON.parse(await readFile(join(root, 'examples', entry.id, file), 'utf8'));
    }
    const encoded = JSON.stringify(JSON.stringify(fixture));
    if (fixture.uischemas) {
      entries.push(`(() => { const fixture = JSON.parse(${encoded}); return { ...fixture, uischemas: fixture.uischemas.map(entry => ({ ...entry, tester: testerForMatch(entry.match) })) }; })()`);
    } else {
      entries.push(`JSON.parse(${encoded})`);
    }
  }
  return `// Generated from examples/catalog.json and its JSON fixtures. Run pnpm generate:examples.\n${runtime}\nexport const examples = [\n${entries.join(',\n')}\n];\n${navigationRuntime}\n`;
}

const navigationRuntime = `export function groupExampleEntries(entries, getId) {
  const showcase = examples.find(example => example.id === 'kitchen-sink').showcase;
  const definitions = [{ title: 'Kitchen sink', examples: ['kitchen-sink'] }, ...showcase.groups];
  const byId = new Map();
  for (const entry of entries) {
    const id = getId(entry);
    if (!byId.has(id)) byId.set(id, []);
    byId.get(id).push(entry);
  }
  const result = definitions.map(definition => ({
    title: definition.title,
    entries: definition.examples.flatMap(id => byId.get(id) ?? []),
  })).filter(group => group.entries.length !== 0);
  const knownIds = new Set(definitions.flatMap(definition => definition.examples));
  const remaining = entries.filter(entry => !knownIds.has(getId(entry)));
  if (remaining.length) result.push({ title: 'Other examples', entries: remaining });
  return result;
}`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('../', import.meta.url));
  await writeFile(join(root, 'examples/index.js'), await exampleModule(root));
}
