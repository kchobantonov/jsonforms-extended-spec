# Sharing TypeScript across renderer families

The local **jsonforms-extended-core** project now provides a TypeScript
pilot for Group region assignment and web layout sizing. Its root and
`@chobantonov/jsonforms-extended-core/layout` exports share one implementation.
Create a separate `createLayoutContext()` for each form or preview. The
editor can use the same sizing functions without requiring the target
renderer set to install anything. The package accepts structural inputs
and uses upstream JSON Forms core only in development tests.

React and Svelte common packages are the first pilot consumers (R2 A).
Check the editor preview, drag and undo against both baselines before adoption.
The pilot is unpublished. Existing adapters still use their own helpers.
Run `pnpm build` and `pnpm test:adapters` in that checkout to compare
trusted sibling sources. The React and Svelte helpers agreed with the
pilot on the selected Group and row sizing fixtures. Both returned Auto
for a size-less row Spacer where the pilot applies §7.4's fixed 32.
This compares helper results only. A component may supply its own size.
The [portable scenarios](conformance.md) remain the common contract for
other languages. File selection remains a candidate for later extraction.

## Source inventory

These are local source observations at the revisions below. Paths in the
next table are relative to the corresponding base. They describe candidates
for extraction, without asserting adapter conformance.

| Key | Repository and revision | Base |
| --- | --- | --- |
| R | jsonforms-react-renderers 0397efc | `packages/jsonforms-react-renderer-common/src` |
| S | jsonforms-svelte ce9957fb | `packages/jsonforms-svelte-renderer-common/src/lib` |
| V | jsonforms-vue-renderers 52bab7f3 | `packages/jsonforms-vue-renderer-common/src` |
| L | jsonforms-lit 83985fb | `packages/jsonforms-lit/src` |
| E | jsonforms-editor 8b4daaa | `packages/jsonforms-svelte-editor/src/lib/editor` |
| C | jsonforms e5ad5b4b | `packages/core/src` |

R and S have 29 matching relative paths among 92 and 110 TypeScript files
respectively (include `.ts`, exclude `.svelte.ts` and `.tsx`). Printing both
trees with the TypeScript compiler, omitting comments and collapsing whitespace,
gave matching text for `layout/layoutIdentity.ts` and `dynamic/dynamicRuntime.ts`.
This is a discovery heuristic. The first uses module-owned WeakMaps and the
second lazy-loads a sibling evaluator. Copying either across package boundaries
without deciding who owns state could break identity or trust isolation.

| Concern and sources | Share | Leave at the integration boundary |
| --- | --- | --- |
| R/S/V `layout/groupRegions.ts`, R/S `layout/layoutIdentity.ts` | First authored occurrence per region, retained source positions, body order and warnings | Adapter visibility, omitted template markers, rendering and component keys. Vue also consumes injected label and item context here. |
| R/S `layout/layoutSizing.ts`, V `layout/portableLayout.ts` | Defaults, explicit zero, allowed sizing modes, grid span and gap arithmetic, diagnostics | CSS feature detection, measuring containers, reactive splitter state and native sizing |
| E `dnd/DragZone.svelte`, `document/commands/index.ts`, `inspector/definition.ts` | Use one resolution of grid columns during drop, command validation and inspector display. The drop zone also imports gap, min-width and item sizing helpers. | Drag events, history, field definitions, source synchronization and palette |
| R/S `collections/collectionPagination.ts`, V `collections/collectionPages.ts` | Resolve whole local or scoped setting with a caller-supplied presentation default. Normalize page choices and preserve initial size. | React hooks, Svelte subscriptions, Vue watchers, committing pending edits, focus and asynchronous provider commands |
| R/S `objects/conditionalFields.ts`, V `layout/conditionalFields.ts` | Static candidate discovery and projection using supplied condition results | Core rule evaluation, form subscriptions and preservation of mounted editors |
| R/S `dynamic/dynamicUi.ts`, `dynamic/dynamicCel.ts`, V `label/celEnvironment.ts` | Descriptor resolution, literal parsing, safe path lookup and tested CEL helpers where policies agree | Separate Label and overlay access gates, trusted functions, evaluator loading, dependency invalidation and host policy |
| L `controller.ts`, `dispatch-renderer.ts` | Feed shared classifiers the mapped schema, options, root and config | Keep controller lifecycle and the actual ordered tester loop. It replaces the winner only on a higher score. Editor selection must use that same result. |
| C `util/resolvers.ts`, `util/runtime.ts`, `util/path.ts` | Reuse core schema resolution, visibility, enabled and readonly evaluation through public exports | Keep the original lossless path alongside core's public data path. A joined dotted string cannot recover arbitrary property names. |

### A concrete divergence to resolve

Compare the following paths relative to each repository's `packages/`.

* S `jsonforms-svelte-extended/src/lib/file/fileOptions.ts` handles explicit
  file format, byte, binary and raw Base64 and documents filename parsing
  adapted from React. Its accept filter can be explicitly empty.
* R `jsonforms-react-extended-renderers/src/util/editorControls.ts` and
  `jsonforms-react-renderer-common/src/controls/FileArrayInput.tsx` split
  tester logic and the array component.
* V `jsonforms-vue-extended-renderers/src/core/fileSchema.ts` resolves an
  item reference against the root, excludes positional arrays and accounts
  for cell dispatch already carrying the value schema.
* L `jsonforms-lit-shadcn-extended/src/controls/FileControlRenderer.entry.ts`
  tests binary, Base64 and string-valued content media type. That predicate
  alone misses a URI picked through UI format file and accepts media type
  alone. Check the actual winner against competing testers before reporting
  the effect on a form.

Compute once per resolved schema and applicable options whether a picker
applies, whether selection is multiple and how values are stored. Expose
filename extraction separately so sorting never decodes the file body.
Feed these decisions into control, cell and array testers, adornment checks
and filter text. Keep picker widgets, FileReader, drag events, accessible
clear actions and cancellation local. A common predicate cannot prove that
a library widget exposes all actions.

## Incremental delivery and migration

Extract one proven decision at a time. For each candidate compare two
consumers, test the packed result through their real integration paths and
record the rollback path. Keep differences local when semantics diverge.
The initial React and Svelte pilot establishes this process. Vue, Lit and
editor adoption each require their own evidence.

1. Publish a separately versioned, framework-independent ESM library only
   after two consumers pass a pilot. Keep the spec's
   [TypeScript authoring helpers](../typescript/README.md) usable without
   importing runtime logic. Use narrow exports such as layout, files and
   collections. Accept plain immutable inputs, return decisions and diagnostics,
   and require explicit per-form state for caches. An optional core bridge can
   accept a resolver and current root. Keep the host's core instance as a peer.
   Check compatibility against the actual installed versions. The Lit workspace
   declares a ^3.8.0 range while the other audited workspace catalogs list 3.9.0.
2. Run the existing implementations and the candidate on the same immutable
   fixtures. Start with R `test/layout/groupRegions.test.ts` and S
   `tests/layout/groupRegions.spec.ts` relative to their common package roots,
   then S `tests/layout/layoutSizing.spec.ts`. Resolve disagreements against
   the spec and add a portable regression before switching callers. Keep the
   original imports available through forwarding exports for a migration cycle.
   Move producers and consumers of occurrence metadata together.
3. Verify actual renderers through [the driver protocol](conformance.md).
   Run `group.first-owner` plus a conditional earlier sibling disappearing
   while a retained editor has a draft. Compare editor drop, undo and preview
   with a non-default grid and zero gap. Run `file.uri`, `file.raw`,
   `file.ordinary-uri`, `file.restricted` and `file.clear`, then repeat with
   a referenced array item and table cells. Run `composed.paging` only on
   a target claiming that capability. Record missing or failing cases per
   library. Remove duplicate logic only after reviewing that evidence.
4. Keep optional CEL, Markdown, grid and code editor dependencies out of the
   static import graph. Never import a registration barrel that defines custom
   elements from a pure helper. Inspect a packed consumer's production chunks
   for duplicate core or framework copies, unexpected CSS and eager optional
   loads. Compare compressed bytes, clean and incremental build times, cold
   mount, validation passes and typing latency on the same fixtures and
   hardware before and after migration. Verify a narrow layout import in a
   DOM-free process. Test concurrent forms with different locales and policies,
   bounded caches, unmount and cancellation before sharing any async service.

Use the host's existing validation results. Keep schema traversal bounded,
cache only stable discovery inputs and re-evaluate current conditions.
A shared helper must not add a second validator pass to every edit or
attempt to infer evaluated properties by walking every branch.
