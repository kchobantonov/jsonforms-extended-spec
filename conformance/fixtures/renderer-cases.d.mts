type Values = Record<string, unknown>;
interface Layout {
  type: string;
  options?: Values;
  elements?: Layout[];
  label?: string;
  scope?: string;
  name?: string;
  slot?: string;
}
export const readonlyAlias: {
  id: string;
  input: {
    schema: Values;
    uischema: Layout;
    data: string;
    cases: { config: Values; options: Values; readonly: boolean }[];
  };
};
type DiscoveryData = { kind: string; name: string; vat: string; nickname: string };
export const conditionalDiscovery: {
  id: string;
  schema: Values;
  uischema: Layout;
  business: DiscoveryData;
  personal: DiscoveryData;
  expected: {
    businessVisibleFields: string[];
    businessRequiredFields: string[];
    personalVisibleFields: string[];
    personalRequiredFields: string[];
    nullRemainsNull?: boolean;
  };
}[];
export const conditionalTemplateLookup: {
  schema: Values;
  layout: Layout;
  expected: { groupName: string; headerText: string; bodyText: string; editableControlCount: number };
  registry: { tester(): number; uischema: Layout }[];
};
export function conditionalTemplateFields(named: boolean): Layout[];
export function conditionalTemplateData(kind: string): { kind: string; notes: string; vatNumber: string };
export function conditionalTemplateVariants<Language extends string>(languages: readonly Language[]): {
  lang: Language;
  named: boolean;
  detail: boolean;
}[];
export function conditionalTemplateSource(lang: string, named: boolean): string;

export const groupHeadingLocaleChange: {
  schema: { type: 'object'; properties: { notes: { type: 'string' } } };
  data: { notes: string };
  uischema: Layout;
  key: string;
  catalogs: Record<'en' | 'bg', string>;
  expected: { initialAccessibleName: string; translatedAccessibleName: string; retainedInputIdentity: true };
};
