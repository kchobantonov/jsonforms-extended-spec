# Web and TypeScript implementation notes

Companion to the [portable guide](implementation-guide.md). These are platform techniques, not required architecture for other languages.

See [the shared TypeScript assessment](typescript-reuse.md) for code ownership, first extraction candidates and measurement.

## AG Grid and other data grids

A visual cell renderer does not automatically define a filter value. Supply a value getter or appropriate filter-value hook derived from the authored summary. Resolve Label i18n and interpolation under the same policy as display, then use plain text for Markdown. For Control summaries resolve the bound display value, rather than passing the whole object. Preserve native column overrides according to documented precedence.

Keep row binding separate from visual summary text: editing Boston must update the contact city, not replace the contact object with “Boston”. Sorting/filtering must retain the underlying row identity for editing and deletion.

Cache resolved summaries with invalidation for data, row, locale, config and summary changes. Bound cache growth. Keep cell renderer identity stable so updates do not remount focused editors. Verify stale closures as well as excessive recomputation.

## JavaScript value and path semantics

Object.is and strict equality do not compare parsed JSON objects by content. Use JSON-value structural equality for choice selection; stringify is not sufficient if object key order varies. Do not conflate 0, false, empty string, null and undefined. JSON has a number type; explicit Integer/Number editor intent needs separate state.

Do not pass literal JSON property names blindly into dotted path utilities. Encode JSON Pointer segments correctly and respect the form library's own data-path conventions. Kotlin or another language needs equivalent semantics, not the same string utilities.

## UI component integration

Use the library's native invalid state and accessible feedback APIs. Checkbox/switch feedback often needs explicit placement. Toggling an input suffix or feedback wrapper can remount the input and lose focus. Keep DOM structure stable through validation transitions and test typing rather than only snapshots.

For flex/grid layouts check min-width: 0, minmax(0, 1fr), and explicit overflow containment where appropriate. Horizontal overflow settings can affect the other axis; verify tab bars in a real browser. Keyboard focus indicators must remain visible after clipping changes.

## Fonts in Web Components

Load bundled and supported custom fonts in the owning document so controls
inside a shadow root can use them across browsers. Document-level registrations
can be shared by multiple custom element instances. Treat explicit bundled
faces as document-lifetime resources and track custom faces by instance. Use
the element’s current `ownerDocument` when registering custom faces.

Direct `@font-face` declarations in `customStyle` are the portable path. Give
`customStyle` its own shadow stylesheet so an initial `@import` remains valid
even when the theme has ordinary rules. If discovering faces from imports,
copy only the face rules and resolve their URLs against the imported
stylesheet’s final URL. The stylesheet fetch is subject to CORS and CSP
`connect-src`. An inaccessible import should leave direct faces working.
The TypeScript ports discover first-level imports without a cascade layer
and preserve media and supports conditions. See the
[font-loading pitfall and acceptance check](implementation-pitfalls.md#shadow-dom-styles-can-hide-font-loading-failures).

The [runnable font example](../examples/web-component-fonts/README.md) uses
the same form fixture with the selected React, Svelte or Vue custom element.
It verifies that the remaining input still uses the face after another form
is removed. The fixture and acceptance steps also apply to canvas and native
hosts through their own font APIs.

### Run the font example locally

1. In the renderer workspace, run `pnpm build:libs`. In the spec workspace,
   run `node scripts/build-site.mjs`.
2. Under `site/examples/web-component-fonts/component/`, create a directory
   named after the chosen element tag. Copy the contents of the bundle
   directory below into that directory, including its chunks and assets.

   | Element tags | Bundle directory inside the corresponding `packages/<tag>-webcomponent/` |
   | --- | --- |
   | `jsonforms-react-antd`, `jsonforms-react-shadcn` | `dist/standalone/` |
   | `jsonforms-svelte-flowbite`, `jsonforms-svelte-skeleton`, `jsonforms-svelte-shadcn`, `jsonforms-svelte-shadcn-sketch` | `dist/` |
   | `jsonforms-vue-antdv`, `jsonforms-vue-shadcn`, `jsonforms-vue-vuetify` | `dist/` |

3. Serve `site/` over HTTP, open `/examples/web-component-fonts/index.html`,
   select the installed element, and run the check. You can link directly to a
   selection with `?renderer=<tag>`. Build the site before copying bundles
   because the site build recreates `site/`.

### Kotlin and other native or canvas renderers

Reuse the [JSON Schema](../examples/web-component-fonts/schema.json), [UI schema](../examples/web-component-fonts/uischema.json), and font file. In a Compose host,
package the font as an application resource, apply it through the form's Compose
typography or `FontFamily`, and run the [acceptance steps](../examples/web-component-fonts/README.md#acceptance-check) against the
rendered text.

Kotlin's browser custom element renders a Compose canvas. The DOM example's
`customStyle` and `@font-face` checks apply to HTML controls. Compose on the web
and native Compose require their own font resource and rendered-text checks.
The spec currently provides the shared fixture and procedure for Compose.

## Validation lifecycle

A memoized compiler is not free validation. Reuse a validator only under a compatible schema/validator identity; data edits can still invoke it. Validate active branches only and bypass compilation when validateActiveBranch is false. Nested branch feedback should not leak into host document validity. Reference compilation may require root context; do not advertise unsupported refs merely because errors are caught.

Keep local validation results immutable and avoid mutating shared validator error arrays. Verify validation modes, translated overrides, duplicate messages and cleanup. Benchmark representative scalar, large-object and nested cases before claiming negligible overhead.

## Porting to other platforms

Map logical placements to native components: field error below the editor, cell feedback associated with its cell, object errors at the object boundary. Document unavailable platform capabilities and the alternative experience. Browser-specific choices such as an AG Grid valueGetter, CSS overflow or React context are implementation details; their observable behavior is what a port must preserve.

## Example provenance

The job-application adaptation and source inspiration are recorded in the
[source audit](audit.md#job-application-example-provenance).
