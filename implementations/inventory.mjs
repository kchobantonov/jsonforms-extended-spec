// Run from a source checkout after pnpm install. JSON on stdout is portable.
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import MarkdownIt from 'markdown-it';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const hash = input => createHash('sha256').update(input).digest('hex');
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
const suite = read('conformance/scenarios.json');
const vectors = read('conformance/behavior.json');
const cases = JSON.parse(suite).cases.map(({id, section, profile}) =>
  ({ id, section, profile, status: 'unverified' }));
const behavior = JSON.parse(vectors).map(({id, section}) => ({id, section}));
// Pin all case sources, including new files that have no dedicated runner yet.
// These are inventory rows. A runner must report the actual subtests and inputs.
const files = [];
for (const directory of ['conformance', 'test', 'typescript/test']) {
  const names = readdirSync(new URL('../' + directory + '/', import.meta.url),
    { recursive: true, withFileTypes: true });
  for (const entry of names.filter(item => item.isFile())) {
    const folder = relative(fileURLToPath(new URL('../', import.meta.url)), entry.parentPath);
    const path = folder.replaceAll('\\', '/') + '/' + entry.name;
    const bytes = readFileSync(new URL('../' + path, import.meta.url));
    const row = {path, sha256:hash(bytes), disposition:'unreviewed'};
    if (path.endsWith('.json') && !path.endsWith('.schema.json')) {
      const document = JSON.parse(bytes);
      const groups = Array.isArray(document) ? [['',document]] : Object.entries(document);
      row.entries = groups.flatMap(([key, values]) => {
        if (!Array.isArray(values)) return [];
        const prefix = key ? '/' + key.replaceAll('~','~0').replaceAll('/','~1') : '';
        return values.map((item, i) => ({
          pointer: prefix + '/' + i, id: item?.id, status:'unverified'
        }));
      });
    }
    files.push(row);
  }
}
files.sort((a,b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
console.log(JSON.stringify({digests, suiteSha256:hash(suite), behaviorSha256:hash(vectors),
  sections, cases, behavior, files}, null, 2));
