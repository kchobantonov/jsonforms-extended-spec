import cases from '../behavior.json' with { type: 'json' };

function behavior(id) {
  const fixture = cases.find((entry) => entry.id === id);
  if (!fixture) throw new Error('Missing renderer fixture ' + id);
  return fixture;
}

export const readonlyAlias = behavior('core-readonly-compatibility-alias');
export const conditionalDiscovery = cases
  .filter(({ id }) => id.startsWith('conditional-layout-discovery-'))
  .map(({ id, input, expected }) => ({
    id,
    schema: input.schema,
    uischema: input.uischema,
    business: input.data,
    personal: { ...input.data, kind: 'personal' },
    expected,
  }));

const groupTemplate = behavior('group-template-slot-lookup');
export const conditionalTemplateLookup = {
  schema: groupTemplate.input.schema,
  layout: groupTemplate.input.uischema,
  expected: groupTemplate.expected,
  registry: groupTemplate.input.registeredTemplates.map((uischema) => ({
    tester: () => -1,
    uischema,
  })),
};

export function conditionalTemplateFields(named) {
  return groupTemplate.input.editorFields.map(({ name, ...element }) =>
    named ? { ...element, name } : element,
  );
}

export function conditionalTemplateData(kind) {
  return { ...groupTemplate.input.data, kind };
}

export function conditionalTemplateVariants(languages) {
  return languages.flatMap((lang) =>
    (lang === 'component' ? [true] : [false, true]).flatMap((named) =>
      [false, true].map((detail) => ({ lang, named, detail })),
    ),
  );
}

export function conditionalTemplateSource(lang, named) {
  const [vat, notes] = named ? ['vatNumber', 'notes'] : ['0', '1'];
  if (lang === 'ractive')
    return `<section data-template><div data-vat>{{>${vat}}}</div><div data-notes>{{>${notes}}}</div></section>`;
  if (lang === 'component')
    return '<section data-template><div data-vat><elements.vatNumber /></div><div data-notes><elements.notes /></div></section>';
  return `<section data-template><div data-vat>{elements["${vat}"]}</div><div data-notes>{elements["${notes}"]}</div></section>`;
}

export const groupHeadingLocaleChange = behavior('group-header-accessible-name').input.localeChangeVariant;
