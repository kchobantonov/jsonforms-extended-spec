import type { Locator, Page } from 'playwright';

export function testRemotePresentation(
  page: Page,
  host: Locator,
  vector: { input: unknown; expected: unknown },
  options?: { findDisclosure?: (form: Locator, recordName: string) => Locator },
): Promise<{
  flatDefault: string;
  nestedDefault: string;
  nestedExplicitTable: string;
  sameLocalAndRemotePresentation: boolean;
}>;
