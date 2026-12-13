const renderers = new Map([
  ['jsonforms-react-antd', 'React Ant Design'],
  ['jsonforms-react-shadcn', 'React Shadcn'],
  ['jsonforms-svelte-flowbite', 'Svelte Flowbite'],
  ['jsonforms-svelte-skeleton', 'Svelte Skeleton'],
  ['jsonforms-svelte-shadcn', 'Svelte Shadcn'],
  ['jsonforms-svelte-shadcn-sketch', 'Svelte Shadcn Sketch'],
  ['jsonforms-vue-antdv', 'Vue Ant Design Vue'],
  ['jsonforms-vue-shadcn', 'Vue Shadcn'],
  ['jsonforms-vue-vuetify', 'Vue Vuetify'],
]);

const family = 'Example Patrick Hand';
const fontUrl = new URL('./PatrickHand-Regular.ttf', import.meta.url).href;
const fontFaces = () => [...document.fonts].filter((face) => face.family.replaceAll('"', '') === family);
const customStyle = `
  @font-face {
    font-family: "${family}";
    src: url("${fontUrl}") format("truetype");
    font-weight: 400;
    font-style: normal;
    font-display: swap;
  }
  label, input { font-family: "${family}", cursive !important; }
`;

const renderer = document.getElementById('renderer');
const status = document.getElementById('status');
for (const [tag, label] of renderers) renderer.add(new Option(label, tag));

function mountForm(tag, schema, uischema, data) {
  const form = document.createElement(tag);
  Object.assign(form, { schema, uischema, data, customStyle });
  document.getElementById('demo-forms').append(form);
  return form;
}

async function verifyFont(form) {
  const deadline = performance.now() + 10000;
  while (performance.now() < deadline) {
    const input = form.shadowRoot?.querySelector('input:not([type="hidden"])');
    if (input && fontFaces().length) {
      const matching = await document.fonts.load(`16px "${family}"`, input.value);
      const appliedFamily = getComputedStyle(input).fontFamily.split(',')[0].trim().replaceAll('"', '');
      if (matching.length !== 1 || matching[0].status !== 'loaded' || appliedFamily !== family) {
        throw new Error('The input did not use a single shared Patrick Hand face.');
      }
      return;
    }
    await new Promise(requestAnimationFrame);
  }
  throw new Error('The form or its font did not become available.');
}

async function run(tag) {
  renderer.value = tag;
  status.textContent = `Loading ${renderers.get(tag)}…`;
  const entry = tag.startsWith('jsonforms-react-') ? 'index.js' : `${tag}.js`;
  // Only the built-in renderer tags may select a locally installed module.
  await import(`./component/${tag}/${entry}`);
  if (!customElements.get(tag)) throw new Error(`The bundle did not register <${tag}>.`);
  if (fontFaces().length) throw new Error('The host already registered the example font.');

  const [schema, uischema] = await Promise.all(
    ['schema.json', 'uischema.json'].map(async (file) => {
      const response = await fetch(new URL(file, import.meta.url));
      if (!response.ok) throw new Error(`The shared fixture could not load ${file}.`);
      return response.json();
    }),
  );
  const [first, second] = schema.examples.slice(0, 2).map((data) =>
    mountForm(tag, structuredClone(schema), structuredClone(uischema), data),
  );
  await Promise.all([verifyFont(first), verifyFont(second)]);
  first.remove();
  await new Promise(requestAnimationFrame);
  await verifyFont(second);
  status.textContent = 'Patrick Hand is still applied after removing the other form.';
}

const tag = new URLSearchParams(location.search).get('renderer');
if (renderers.has(tag)) {
  run(tag).catch((error) => {
    status.textContent = `Font example failed for ${renderers.get(tag)}. ${error.message}`;
    console.error(error);
  });
} else if (tag) {
  status.textContent = 'Choose a supported browser renderer.';
}
