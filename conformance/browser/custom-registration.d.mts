import type { Page } from 'playwright';

export interface RegistrationProbeOptions {
  url: string;
  registerName: string;
  tagName: string;
  defaultTag: string;
  defaults: { locale: string; readonly: boolean; data: { name: string } };
  headerSlot?: string;
}

export function checkCustomRegistration(page: Page, options: RegistrationProbeOptions): Promise<void>;
