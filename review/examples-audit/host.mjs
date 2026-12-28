import { examples } from '/examples/index.js';
import {
  authorizeReviewerDirectory, interactionDirectoryPolicy, reviewerScopes,
} from '/examples/resource-interactions/mock-host.mjs';

const main = document.querySelector('main');
let records = [];
const detailOf = ({ detail }) => Array.isArray(detail) ? detail[0] : detail;
const frame = () => new Promise(requestAnimationFrame);
const countries = [
  { name: 'Northwind Research', country: 'Bulgaria' },
  { name: 'Contoso Services', country: 'Germany' },
  { name: 'Fabrikam Studio', country: 'France' },
  { name: 'Adventure Works', country: 'Canada' },
];

const choiceTargets = [
  { path: ['options', 'items'], validate: (value) => Array.isArray(value) &&
      value.every((choice) => typeof choice?.value === 'string' && typeof choice.label === 'string') &&
      new Set(value.map((choice) => choice.value)).size === value.length },
  ...['loading', 'hasMore', 'isLoadingMore'].map((key) =>
    ({ path: ['options', key], validate: (value) => typeof value === 'boolean' })),
  { path: ['options', 'error'], validate: (value) => value === null || typeof value?.message === 'string' },
  { path: ['options', 'total'], validate: (value) => value === null || Number.isInteger(value) && value >= 0 },
];

function registerDirectory(form, tag) {
  const targets = form.resourceChoiceTargets?.length ? form.resourceChoiceTargets : choiceTargets;
  form.resourceHost = {
    authorize: authorizeReviewerDirectory,
    interactionPolicy: interactionDirectoryPolicy,
    allowCommand: (command) => ['users', 'pageUsers'].includes(command.alias),
    rendererTargets: () => targets,
    allowTargets: (_renderer, ui) => reviewerScopes.includes(ui.scope) ? targets : [],
  };
  form.resourceChoiceScopes = reviewerScopes;
  if (tag.startsWith('jsonforms-vue-')) {
    form.extendedHost = {
      authorize: authorizeReviewerDirectory,
      interactionPolicy: interactionDirectoryPolicy,
      allowDataParam: (source, key, field) =>
        ['directory.search', 'directory.pages'].includes(source) && key === 'team' && field === 'team',
      allowCommand: (id) => /^jsonformsExtended\.(?:pagination|resource)\./.test(id),
      choiceScopes: reviewerScopes,
      choiceTargets,
    };
  }
}

function addForm(tag, label, props, onChange, prepare) {
  const section = document.createElement('section');
  if (label) {
    const heading = document.createElement('h2');
    heading.className = 'audit-heading';
    heading.textContent = label;
    section.append(heading);
  }
  const form = Object.assign(document.createElement(tag), props);
  form.setAttribute('data-form', '');
  form.addEventListener('ui-diagnostic', (event) => {
    const detail = detailOf(event);
    records.push({ code: detail?.code, message: detail?.message });
  });
  form.addEventListener('change', (event) => {
    const { data } = detailOf(event) ?? {};
    if (data !== undefined && JSON.stringify(form.data) !== JSON.stringify(data)) {
      form.data = data;
      onChange?.(data);
    }
  });
  prepare?.(form);
  section.append(form);
  main.append(section);
  return form;
}

export async function mount({ tag, id, locale, overrides }) {
  main.replaceChildren();
  records = [];
  document.documentElement.lang = locale;
  window.scrollTo(0, 0);
  const example = examples.find((item) => item.id === id);
  const {
    schema, uischema, data, uischemas, translations, config,
  } = example;
  const props = { schema, uischema, data, uischemas, translations, config, locale, dark: false, ...overrides };
  const setup = [];
  const forms = [];
  if (id === 'dynamic-playground') {
    const { configuration } = example;
    const preview = addForm(tag, locale === 'bg' ? 'Преглед' : 'Preview', {
      ...props, uischema: example['dynamic-uischema'], external: { settings: configuration.data },
    });
    forms.push(addForm(tag, locale === 'bg' ? 'Настройки' : 'Configuration', {
      ...configuration, locale, translations, dark: false,
    }, (settings) => { preview.external = { settings }; }), preview);
    main.prepend(main.lastElementChild);
    // The baseline uses the authored preview fixture and the two linked forms.
    setup.push('Linked configuration and dynamic preview. The external JSON editor is outside this capture.');
  } else if (id === 'web-component-fonts') {
    const customStyle = `
      @font-face { font-family:"Example Patrick Hand"; src:url("/examples/web-component-fonts/PatrickHand-Regular.ttf") format("truetype"); }
      label,input { font-family:"Example Patrick Hand",cursive!important; }`;
    for (const initial of schema.examples.slice(0, 2)) forms.push(addForm(tag, undefined, { ...props, data: initial, customStyle }));
    await Promise.all(forms.map((form) => waitForPresentation(form)));
    await document.fonts.load('16px "Example Patrick Hand"');
    forms[0].parentElement.remove();
    forms.shift();
    setup.push('Remaining form after its peer was removed.');
  } else {
    if (id === 'remote-collection') {
      props.collectionHost = {
        companies: async ({ page, pageSize }) => ({
          rows: countries.slice(page * pageSize, (page + 1) * pageSize)
            .map((row, index) => ({ id: String(page * pageSize + index), data: row })),
          hasNext: (page + 1) * pageSize < countries.length,
        }),
      };
      setup.push('Deterministic, read-only local company provider.');
    }
    const directory = id === 'resource-reviewer' || id === 'resource-interactions';
    if (id === 'json-inference') {
      props.data = {
        name: 'Sample', active: true, count: 2, tags: ['one', 'two'],
        address: { city: 'Portland' }, note: null,
      };
      setup.push('Applied the README JSON to the data property while leaving the schema absent.');
    }
    forms.push(addForm(tag, undefined, props, undefined, directory ? (form) => registerDirectory(form, tag) : undefined));
    if (directory) setup.push('Shared reviewer directory attached through the trusted element properties.');

  }
  await Promise.all(forms.map(waitForPresentation));
  // Leave asynchronous mock directory work and font registration time to settle.
  if (id.startsWith('resource-') || id === 'dynamic-playground') {
    await new Promise((done) => setTimeout(done, 550));
  }
  await frame();
  await frame();
  return {
    setup,
    forms: forms.map((form) => ({ shadowRoot: Boolean(form.shadowRoot), height: form.offsetHeight })),
  };
}

async function waitForPresentation(form) {
  const limit = performance.now() + 5000;
  while (performance.now() < limit) {
    if (form.shadowRoot && form.getBoundingClientRect().height > 0) return;
    await frame();
  }
}

export const diagnostics = () => records;
