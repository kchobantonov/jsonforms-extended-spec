interface BrowserSourceMap {
  version: number;
  sources: string[];
  mappings: string;
  sourcesContent?: (string | null)[];
}

interface BrowserPage {
  request: {
    get(url: string): Promise<{
      ok(): boolean;
      url(): string;
      json(): Promise<unknown>;
    }>;
  };
}

export function readBrowserSourceMap(
  page: BrowserPage,
  source: string,
  url: string,
): Promise<BrowserSourceMap | undefined>;

export function createBrowserSourceCache(options: {
  acceptsSource(filename: string): unknown;
  normalizeSource?(filename: string): string;
  writeSource(record: {
    scope: string;
    hash: string;
    source: string;
    map: BrowserSourceMap;
    url: string;
  }): Promise<void>;
}): (page: BrowserPage, source: string, url: string, scope?: string) => Promise<string | undefined>;
