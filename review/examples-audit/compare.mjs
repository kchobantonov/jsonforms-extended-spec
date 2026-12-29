import { readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { examples } from '../../examples/index.js';

const output = fileURLToPath(new URL('../local/examples-audit/', import.meta.url));
const width = process.argv[2] ?? '1280';
if (!/^\d+$/.test(width)) throw new Error('Pass a capture width in pixels.');
const directory = resolve(output, width);
const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const list = (path) => readdir(path).catch((error) => {
  if (error.code === 'ENOENT') return [];
  throw error;
});
const relevant = new Set([
  'button', 'checkbox', 'columnheader', 'combobox', 'heading', 'link', 'radio',
  'slider', 'spinbutton', 'switch', 'tab', 'textbox', 'treeitem',
]);
const reports = [];
const sections = [];
const candidates = [];
const localeCandidates = [];

function visibleEntries(snapshot) {
  const counts = new Map();
  for (const line of snapshot?.split('\n') ?? []) {
    const match = /^\s*- (\w+) "((?:[^"\\]|\\.)+)"/u.exec(line);
    if (!match || !relevant.has(match[1])) continue;
    const label = match[2].replaceAll('\\\"', '"').trim();
    if (label) {
      const key = `${match[1]} · ${label}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return counts;
}

function localeEntries({ aria, geometry }) {
  const names = new Set(visibleEntries(aria).keys());
  for (const { type, text } of geometry ?? []) {
    if (['label', 'legend'].includes(type) && text) names.add(`${type} · ${text}`);
  }
  for (const line of aria?.split('\n') ?? []) {
    const region = /^\s*- region "([^"]+)"/u.exec(line)?.[1];
    const text = /^\s*- (?:text|strong): (.+)$/u.exec(line)?.[1];
    if (region) names.add(`region · ${region}`);
    if (text) names.add(`text · ${text.replace(/^"|"$/g, '')}`);
  }
  return names;
}

for (const { id, title } of examples) {
  const english = new Map();
  for (const locale of ['en', 'bg']) {
    const folder = resolve(directory, id, locale);
    const files = await list(folder);
    const runs = await Promise.all(files.filter((file) => file.endsWith('.json')).map(async (file) => {
      const report = JSON.parse(await readFile(resolve(folder, file), 'utf8'));
      report.image = files.includes(report.variant + '.png');
      reports.push(report);
      return report;
    }));
    if (!runs.length) continue;
    const entryRuns = runs.filter(({ aria, errors }) => aria && !errors.length);
    const retained = new Map();
    for (const run of entryRuns) {
      const labels = localeEntries(run);
      if (locale === 'en') {
        english.set(run.variant, labels);
        continue;
      }
      for (const label of labels) {
        const value = label.slice(label.indexOf(' · ') + 3);
        if (!english.get(run.variant)?.has(label) ||
            !/[A-Za-z]{2}/u.test(value) || /\p{Script=Cyrillic}/u.test(value)) continue;
        if (!retained.has(label)) retained.set(label, []);
        retained.get(label).push(run.variant);
      }
    }
    const languageDifferences = [...retained].sort(([left], [right]) => left.localeCompare(right));
    for (const [label, renderers] of languageDifferences) {
      localeCandidates.push({ id, label, renderers });
    }
    const sets = entryRuns.map(({ aria }) => visibleEntries(aria));
    const names = [...new Set(sets.flatMap((set) => [...set.keys()]))].sort((a, b) => a.localeCompare(b));
    const differences = names.map((name) => ({
      name, counts: sets.map((set, index) => [entryRuns[index].variant, set.get(name) ?? 0]),
    })).filter(({ counts }) => new Set(counts.map(([, count]) => count)).size > 1);
    for (const difference of differences) candidates.push({ id, locale, ...difference });
    const beforeFolder = {
      'input-adornments': 'adornment-before',
      'job-application': 'job-stepper-archived',
      'kitchen-sink': 'kitchen-clear-archived',
      'mixed-control': 'mixed-type-labels-before',
      'null-control': 'null-control-before',
      'password-control': 'password-inline-before',
      'property-pagination': 'reference-clear-before',
    }[id];
    const beforeFiles = beforeFolder ? await list(resolve(output, beforeFolder, width, id, locale)) : [];
    const cards = runs.map((report) => {
      const path = [width, id, locale, report.variant].map(encodeURIComponent).join('/');
      const error = report.errors.length ? '<p class="failure">' + escape(report.errors.join(' · ')) + '</p>' : '';
      const picture = report.image ?
        `<a class="image" href="${path}.png"><img loading="lazy" alt="${escape(title)} in ${report.variant}" src="${path}.png"></a>` :
        '<p>Screenshot unavailable.</p>';
      const lessons = files.includes(report.variant + '-lessons.png') ?
        `<p><a href="${path}-lessons.png">${locale === 'bg' ? 'Уроци на курса' : 'Course lessons'}</a>${report.composedTupleSetup ? ' · ' + escape(report.composedTupleSetup) : ''}</p>` : '';
      const fileHover = id === 'file-control' && files.includes(report.variant + '-hovered.png') ?
        `<p><a href="${path}-hovered.png">${locale === 'bg' ? 'Поле с видимо изчистване' : 'File field with Clear visible'}</a></p>` : '';
      const firstNameHover = id === 'kitchen-sink' && files.includes(report.variant + '-hovered.png') ?
        `<p><a href="${path}-hovered.png">${locale === 'bg' ? 'Име с видимо изчистване' : 'First name with Clear visible'}</a></p>` : '';
      const mixedOptions = id === 'mixed-control' && files.includes(report.variant + '-options.png') ?
        `<p><a href="${path}-options.png">${locale === 'bg' ? 'Опции за тип' : 'Type options'}</a></p>` : '';
      const passwordFocus = id === 'password-control' && files.includes(report.variant + '-focused.png') ?
        `<p><a href="${path}-focused.png">${locale === 'bg' ? 'Парола с видимо изчистване' : 'Password with Clear visible'}</a></p>` : '';
      const referenceFocus = id === 'property-pagination' && files.includes(report.variant + '-focused.png') ?
        `<p><a href="${path}-focused.png">${locale === 'bg' ? 'Референция с видимо изчистване' : 'Reference with Clear visible'}</a></p>` : '';
      const referenceWithHeading = id === 'property-pagination' &&
        ['react-antd', 'vue-antdv', 'vue-shadcn', 'vue-vuetify'].includes(report.variant)
        ? `<p><a href="property-heading-before/${path}.png">${locale === 'bg' ? 'Преди промяната на заглавието' : 'Before the heading change'}</a></p>` : '';
      const before = beforeFiles.includes(report.variant + '.png')
        ? `<p><a href="${beforeFolder}/${path}.png">${locale === 'bg' ? 'Преди корекциите' : 'Before the fixes'}</a></p>` : '';
      return `<article><h3>${report.variant}</h3>${error}${picture}${lessons}${fileHover}${firstNameHover}${mixedOptions}${passwordFocus}${referenceFocus}${referenceWithHeading}${before}<a href="${path}.json">Roles, positions and diagnostics</a>
        <details><summary>Accessibility tree</summary><pre>${escape(report.aria ?? '')}</pre></details></article>`;
    }).join('');
    const sample = differences.map(({ name, counts }) =>
      '<li>' + escape(name) + ' · ' + counts.map(([variant, count]) => escape(variant) + ' ' + count).join(', ') + '</li>',
    ).join('');
    sections.push({ id: id + '-' + locale, title, locale, differences: differences.length,
      html: `<section id="${id}-${locale}"><h2>${escape(title)} <small>${locale}</small></h2>
      <details><summary>${differences.length} named role and count differences to review</summary><ul>${sample}</ul></details>
      ${languageDifferences.length ? `<details><summary>${languageDifferences.length} possible English fallbacks</summary><ul>${
        languageDifferences.map(([label, renderers]) =>
          `<li>${escape(label)} · ${renderers.map(escape).join(', ')}</li>`).join('')
      }</ul></details>` : ''}
      <div class="cards">${cards}</div></section>`,
    });
  }
}

const nav = sections.map(({ id, title, locale }) => `<li><a href="#${id}">${escape(title)} (${locale})</a></li>`).join('');
const failures = reports.filter(({ errors }) => errors.length).length;
const count = reports.filter(({ image }) => image).length;
await writeFile(resolve(output, 'index-' + width + '.html'), `<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Spec example visual review</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f2f4f7;color:#1d2734;font:15px/1.5 system-ui,sans-serif}
main{max-width:1900px;margin:auto;padding:24px}a{color:#0756ad}p{max-width:86ch}
nav ol{columns:3;column-width:250px}section{border-top:1px solid #acaeba;margin-top:32px;padding-top:12px}
small{font-size:.65em;color:#4b5867}.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(312px,1fr));gap:12px;margin:12px 0}
article{background:#fff;border:1px solid #c8ced7;padding:10px;min-width:0}article h3{margin:0 0 8px;font-size:14px}
.image{display:block;max-height:510px;overflow:auto;border:1px solid #d6dce4;background:white}
img{width:100%;height:auto;display:block}pre{padding:8px;white-space:pre-wrap;overflow-wrap:anywhere}
.failure{color:#941c19}summary{cursor:pointer}
</style><main><h1>Spec example visual review</h1><p>${width}px Chromium viewport · ${count} images · ${failures} cases with browser or capture errors.
Click an image to open the original. Each card includes the browser accessibility tree, positioned controls and emitted UI diagnostics.
Role and count differences are candidates for manual review. Similar controls can expose different native roles across libraries.</p>
<p><a href="locale-candidates-${width}.json">Possible English fallbacks</a> include text shared by the English and Bulgarian captures, such as product names or sample values.</p>
<nav aria-label="Examples"><ol>${nav}</ol></nav>${sections.map(({ html }) => html).join('')}</main>`);
await writeFile(resolve(output, 'candidates-' + width + '.json'), JSON.stringify(candidates, null, 2) + '\n');
await writeFile(resolve(output, 'locale-candidates-' + width + '.json'), JSON.stringify(localeCandidates, null, 2) + '\n');
console.log(`${count} images · ${sections.length} example/locale groups · ${failures} cases with errors · ${candidates.length} candidate differences · ${localeCandidates.length} possible English fallbacks`);
