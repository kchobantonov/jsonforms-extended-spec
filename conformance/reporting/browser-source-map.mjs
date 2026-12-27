import { createHash } from 'node:crypto';

/** Load the map referenced by an executed script from the browser test host. */
export async function readBrowserSourceMap(page, source, url) {
  const reference = source.match(/\/\/# sourceMappingURL=(\S+)/)?.[1];
  if (!reference) return undefined;
  const response = await page.request.get(new URL(reference, url).href);
  if (!response.ok()) throw new Error(`Missing integration coverage source map: ${response.url()}`);
  return response.json();
}

/** Read each script once per recording scope and store only maps with owned sources. */
export function createBrowserSourceCache({ acceptsSource, normalizeSource, writeSource }) {
  const recorded = new Map();
  return (page, source, url, scope = '') => {
    const key = createHash('sha256').update(scope).update(new URL(url).pathname).update(source).digest('hex');
    let saved = recorded.get(key);
    if (!saved) {
      saved = (async () => {
        const map = await readBrowserSourceMap(page, source, url);
        if (!map) return undefined;
        if (normalizeSource) map.sources = map.sources.map(normalizeSource);
        if (!map.sources.some(acceptsSource)) return undefined;
        const hash = createHash('sha256').update(source).update(JSON.stringify(map)).digest('hex');
        await writeSource({ scope, hash, source, map, url });
        return hash;
      })();
      recorded.set(key, saved);
    }
    return saved;
  };
}
