# Web Component renderer registration

An application can give its workspace its own tag while using the renderer
family's existing layouts, labels, links, controls and translations.

The example uses the Svelte Shadcn `/define` entry. The Svelte, React, Vue and
Kotlin wrappers assign inputs to the app element's `rendererProps` property.
Lit sends its native custom-element renderer inputs, including `uischema`,
as individual properties.

```ts
import { registerJsonFormsShadcn } from '@chobantonov/jsonforms-svelte-shadcn-webcomponent/define';

class WorkspaceHeading extends HTMLElement {
  set rendererProps(props: { uischema: { label?: string } }) {
    const heading = document.createElement('h2');
    heading.textContent = props.uischema.label ?? '';
    this.replaceChildren(heading);
  }
}

customElements.define('acme-workspace-heading', WorkspaceHeading);

registerJsonFormsShadcn('acme-workspace-form', {
  defaults: { locale: 'bg' },
  configureRenderers: (builtIns) => [
    ...builtIns,
    {
      tester: (ui) => ui.type === 'AcmeHeading' ? 5 : -1,
      renderer: 'acme-workspace-heading',
    },
  ],
});
```

The app can now use `AcmeHeading` in the workspace UI schema. Its portable
`Label` and `Link` elements continue to use the form's locale and translations.
Filter the built-in list before adding entries when a particular tag should
exclude a renderer. For instance, the callback can return just the registry
entries an app supplies for a restricted surface.

## Acceptance case

1. Register a default tag and a customized tag with a different locale default.
2. Mount the same schema and workspace UI schema in both. Include an ordinary
   translated label and an application-specific heading.
3. Verify the customized tag resolves the heading and both tags resolve the
   standard label using their locale. The default tag uses its usual unknown
   element handling for the heading.
4. Register another tag whose registry contains only the app heading. Verify
   the standard label resolves only in the first two tags.
5. Re-register the customized tag with a different registry. Verify the
   original definition and both mounted forms still behave as before.

This is a platform-neutral acceptance scenario. The implementation's test
report identifies which browser or adapter executed it.
