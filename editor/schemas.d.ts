import type { JsonSchema } from '@jsonforms/core';

export const uiSchemaEditorSchema: JsonSchema;
export const uiSchemaRegistryEditorSchema: JsonSchema;
export const configEditorSchema: JsonSchema;

export interface UISchemaWarning {
  code: string;
  path: string;
  severity: 'warning';
  message: string;
  details?: Record<string, unknown>;
}

export interface UISchemaWarningMetadata {
  /** Return undefined when the selected custom renderer's support is unknown. */
  acceptsSequence?(parent: Record<string, unknown>, slot: Record<string, unknown>): boolean | undefined;
  /** Check the matched renderer's declared options. Paths are relative to options. */
  optionWarnings?(element: Record<string, unknown>): Omit<UISchemaWarning, 'severity'>[];
}

export function uiSchemaWarnings(uischema: unknown, metadata?: UISchemaWarningMetadata): UISchemaWarning[];
