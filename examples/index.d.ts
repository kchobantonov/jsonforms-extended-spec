import type { JsonSchema, UISchemaElement, JsonFormsUISchemaRegistryEntry } from '@jsonforms/core';
export interface SpecExample {
  id: string;
  title: string;
  schema?: JsonSchema;
  uischema?: UISchemaElement;
  data?: unknown;
  'invalid-data'?: unknown;
  config?: Record<string, unknown>;
  /** Explicit optional ICU catalog records, separate from CEL translations. */
  'icu-catalog'?: {locale: string; profile: 'icu-messageformat-1'; messages: Record<string, string>}[];
  translations?: Record<string, Record<string, string>>;
  uischemas?: JsonFormsUISchemaRegistryEntry[];
  /** Optional companion form assets; the example host wires its changes to the preview. */
  configuration?: { schema: JsonSchema; data: unknown; uischema: UISchemaElement };
  /** Optional $dynamic preview UI schema for adapters supporting dynamic overlays. */
  'dynamic-uischema'?: UISchemaElement;
  /** Grouped independent companion previews for the kitchen-sink host. */
  showcase?: { groups: { title: string; examples: string[] }[] };
  profiles?: 'scoped'[];
  hostRequirements: string[];
}
export declare const examples: SpecExample[];
/** Organize a filtered host catalog with the shared showcase order. */
export declare function groupExampleEntries<T>(entries: readonly T[], getId: (entry: T) => string | undefined): { title: string; entries: T[] }[];
