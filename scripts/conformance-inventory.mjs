// Run from a source checkout after pnpm install. JSON on stdout is portable.
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import assert from 'node:assert/strict';
import MarkdownIt from 'markdown-it';
import { atPointer } from './validation.mjs';
import { suite, suiteSha256 } from '../conformance/check.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const hash = input => createHash('sha256').update(input).digest('hex');
const behaviorPath = 'conformance/behavior.json';

function indexBehavior(text, source) {
  const cases = JSON.parse(text);
  assert.ok(Array.isArray(cases), `Expected behavior vectors from ${source}`);
  const indexed = new Map();
  for (const vector of cases) {
    assert.ok(typeof vector?.id === 'string' && !indexed.has(vector.id),
      `Missing or duplicate behavior vector ID from ${source}`);
    indexed.set(vector.id, vector);
  }
  return indexed;
}

function compareBehavior(baselinePath) {
  const baseline = readBaseline(baselinePath);
  const current = read(behaviorPath);
  const previousCases = indexBehavior(baseline, baselinePath);
  const currentCases = indexBehavior(current, behaviorPath);
  const added = [];
  const changed = [];
  let unchanged = 0;
  for (const [id, vector] of currentCases) {
    const previous = previousCases.get(id);
    if (!previous) {
      added.push(id);
      continue;
    }
    const fields = [...new Set([...Object.keys(previous), ...Object.keys(vector)])]
      .filter(key => !isDeepStrictEqual(previous[key], vector[key]))
      .sort();
    if (fields.length) changed.push({ id, fields });
    else unchanged++;
  }
  const removed = [...previousCases.keys()].filter(id => !currentCases.has(id));
  return {
    baseline: { count: previousCases.size, sha256: hash(baseline) },
    current: { count: currentCases.size, sha256: hash(current) },
    unchanged, added, changed, removed,
  };
}

function readBaseline(path) {
  return path.endsWith('.tgz')
    ? execFileSync('tar', ['-xOzf', resolve(path), 'package/' + behaviorPath], { encoding: 'utf8' })
    : readFileSync(path, 'utf8');
}

if (process.argv[2] === '--compare-behavior') {
  assert.equal(process.argv.length, 4, 'Usage: inventory.mjs --compare-behavior ARCHIVE_OR_JSON');
  console.log(JSON.stringify(compareBehavior(process.argv[3]), null, 2));
  process.exit(0);
}

const md = new MarkdownIt();
const sections = [];
const digests = {};
for (const path of ['docs/spec.md', 'docs/implementation-pitfalls.md',
  'docs/renderer-and-demo.md', 'docs/renderer-selection.md', 'docs/draft-07-visual-support.md']) {
  const text = read(path);
  digests[path] = hash(text);
  const lines = text.split('\n');
  const tokens = md.parse(text, {});
  const stack = [];
  for (const [index, token] of tokens.entries()) {
    if (token.type !== 'heading_open') continue;
    const level = Number(token.tag.slice(1));
    stack.length = level - 1;
    stack.push(tokens[index + 1].content);
    const start = token.map[0];
    const next = tokens.slice(index + 1).find(item => item.type === 'heading_open');
    const end = next?.map[0] ?? lines.length;
    sections.push({
      source: path, line: start + 1, headings: stack.filter(Boolean),
      // Hash the direct text of each heading. Children get separate rows.
      sha256: hash(lines.slice(start, end).join('\n')), disposition: 'unreviewed'
    });
  }
}
const vectors = read(behaviorPath);
const cases = suite.cases.map(({ id, section, profile, fixture }) =>
  ({ id, section, profile, example: fixture.example, status: 'unverified' }));
const behavior = JSON.parse(vectors).map(({ id, section, input }) =>
  ({ id, section, example: input.example }));
const sectionNumber = /^d+(?:.d+[a-z]?)*(?=[.s]|$)/;
const specSections = sections.filter(row => row.source === 'docs/spec.md');
const sectionIds = new Set(specSections.flatMap(row => row.headings.at(-1).match(sectionNumber)?.[0] ?? []));
const coverage = [...sectionIds].map(section => ({
  section,
  scenarios: cases.filter(row => row.section === section).map(row => row.id),
  behaviorVectors: behavior.filter(row => row.section === section).map(row => row.id),
}));
const unresolvedSectionReferences = [...cases, ...behavior]
  .filter(row => !sectionIds.has(row.section))
  .map(({ id, section }) => ({ id, section }));
const citedExamples = new Set([...cases, ...behavior].map(row => row.example).filter(Boolean));
const examplesWithoutDirectCase = JSON.parse(read('examples/catalog.json'))
  .map(entry => entry.id)
  .filter(id => !citedExamples.has(id));
// Pin all case sources, including new files that have no dedicated runner yet.
// These are inventory rows. A runner must report the actual subtests and inputs.
const files = [];
const { collections } = JSON.parse(read('conformance/suite.json'));
for (const directory of ['conformance', 'test', 'typescript/test']) {
  const names = readdirSync(new URL('../' + directory + '/', import.meta.url),
    { recursive: true, withFileTypes: true });
  for (const entry of names.filter(item => item.isFile())) {
    const folder = relative(fileURLToPath(new URL('../', import.meta.url)), entry.parentPath);
    const path = folder.replaceAll('\\', '/') + '/' + entry.name;
    const bytes = readFileSync(new URL('../' + path, import.meta.url));
    const row = {path, sha256:hash(bytes), disposition:'unreviewed'};
    const groups = collections.filter(collection => path === 'conformance/' + collection.file);
    if (groups.length) {
      const document = JSON.parse(bytes);
      row.entries = groups.flatMap(({ pointer, idField, kind, single, proposed }) => {
        const value = atPointer(document, pointer);
        const cases = single ? [value] : value;
        return cases.map((item, index) => ({
          pointer: single ? pointer : pointer + '/' + index,
          id: idField === undefined ? undefined : item[idField],
          kind,
          proposed: proposed === true || item.status === 'proposed',
          status: 'unverified',
        }));
      });
    }
    files.push(row);
  }
}
files.sort((a,b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
console.log(JSON.stringify({
  digests, suiteSha256, behaviorSha256: hash(vectors),
  sections, cases, behavior, files, coverage, unresolvedSectionReferences, examplesWithoutDirectCase,
}, null, 2));
