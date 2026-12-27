import type { Browser, Page } from 'playwright';

export function testWebComponentFonts(
  page: Page,
  tag: string,
  attributeName: string,
): Promise<void>;
export function testWebComponentFontImports(
  browser: Browser,
  concurrentImports: readonly string[],
  moduleSource: string,
): Promise<{ expanded: boolean; requests: string[] }>;
