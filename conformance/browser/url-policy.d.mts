import type { Page } from 'playwright';

interface UrlPolicyObservation {
  href: string | null;
  src: string | null;
}

export interface UrlPolicyCase {
  input: {
    schema: object;
    linkLabel: string;
    imageLabel: string;
    variants: readonly { id: string; href: string; src: string; options: object }[];
  };
  expected: Record<string, UrlPolicyObservation>;
}

export function testWebComponentUrlPolicy(
  page: Page,
  tag: string,
  vector: UrlPolicyCase,
): Promise<Record<string, UrlPolicyObservation>>;
