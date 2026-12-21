# JSON Forms editor implementation plan

Use the [shared process](../README.md), [working spec](../../docs/spec.md) especially §§20, 31 and 32, [metadata contract](../../docs/renderer-metadata.md), [guide](../../docs/implementation-guide.md), [pitfalls P25–P30](../../docs/implementation-pitfalls.md) and [decision log](../../review/README.md). Read the sibling `jsonforms-editor/AGENTS.md` and `docs/form-editor/` first. Keep generic editing functional with zero manifests, zero network access and no installed target renderer.

## Shared layout pilot (R2 A)

React and Svelte are the first consumers. Use the same [packed core](../jsonforms-extended-core/README.md)
and immutable fixtures in both. Compare the installed baseline and candidate
through mounted Groups and layouts. Use an eight-column grid, zero gap, repeated
bindings and a conditional earlier sibling. In the editor, drag a field, check
preview placement, undo, then compare the exported document and selection.
Record the preview renderer actually used. Check the React registry separately
if the editor previews through Svelte. Resolve any regression before adoption.

## Baseline

The sibling was clean at `8b4daaae55ff8405c3e7ebcf8819d8ce2d6d333d`. The workspace catalog declares core 3.9.0, Svelte renderer packages 2.2.0 and spec 1.3.0. Compare those installed packages to the working spec before changing dependencies. All paths below are relative to that repository. In the steps, editor modules are under `packages/jsonforms-svelte-editor/src/lib/editor/`.

- Existing commands, history, inspector, canvas, schema editing, rules, translations, Monaco and browser tests provide a starting point. The older status table in `docs/form-editor/testing-strategy.md` needs reconciliation with current tests. Test file presence supplies no execution evidence.
- `document/commands/index.ts` initializes a schema for input missing both schema and data, uses numeric `elements` paths in `at`, and enumerates five standard containers. A UI-only import can acquire an unwanted saved part. Full export requires verification. Unknown child structures, template fragments and collection shells need lossless addressing outside this traversal.
- A previous [local smoke test](../../conformance/metadata/upstream-smoke.mjs) exercised built inspector and command code with upstream React Material UI in jsdom. Multiline switched the input while retaining text and an opaque option. Visible editor interaction, full undo/export, Angular and Vue remain unverified. A source search found no literal runtime array-items or resource profile markers in the editor packages. Trace actual registrations before assigning status.

## Universal editor (R11 A)

Use a single command store, history and document identity map. Keep the
selected target set, active preview and perspective in editor state.
Implement [the three views](../../docs/renderer-metadata.md#authoring-perspectives)
as filters over the palette and inspector. Recompute support when the target
version or registration changes. Preserve pending source edits even if the
new inspector lacks the corresponding widget. No preview is required to edit.

Replay [the portable perspective cases](../../conformance/metadata/perspectives.json)
through visible controls. Start with a real edit, then undo so redo is available.
Switch perspectives and targets, assert the event and request counters remain
unchanged, redo and export. Repeat with an invalid draft. Verify every document
part against the original plus the intentional edit. Repeat offline with upstream
targets, then with a metadata-backed target and a connected preview. Capture
which renderer actually ran. Keep generic editing usable if a target disconnects.

## Delivery phases

1. **Establish document invariants.** Start with `document/commands/index.ts`, `document/history-store.svelte.ts`, `document/identity.ts` and `document/schema-edit.ts`. Track original part presence through initialization, edit, history, host events and export. Keep generated layouts, effective defaults, current renderer selection and sample data outside authored patches. Preserve unknown keys, ordering of arrays, literal dots, empty keys, escaped slash/tilde, booleans, null and custom types. Represent a document part plus exact pointer independently of preview occurrence. Undo or redo an atomic multi-part change in one step with selection restored. Prevent stale drafts overwriting intervening changes. Preserve malformed source drafts and last valid preview.
2. **Deliver baseline editing before requiring metadata.** Extend `registrations/control-definitions.ts`, `registrations/element-presentation.ts`, `inspector/definition.ts` and `inspector/fields.ts`. Offer ordinary bindings, layouts, rules, labels, descriptions and multiline controls. Do not inject an extended namespace. Preserve unsupported options on renderer change and expose unknown structures through safe source editing. Use [Draft-07 visual checks](../../docs/draft-07-visual-support.md) for schema constraints, composition, branch selection, requiredness and references. Preserve newer keywords even where no visual control exists. Surface validator results without guessing evaluated properties. Exercise array detail strings, inline and ranked registrations, named templates, conditional projections and repeated bindings. Keep inspector changes separate from data mutations.
3. **Add opt-in metadata.** Validate [manifest v1](../../schemas/renderer-manifest.schema.json) and the [pilot](../../conformance/metadata/pilot.json) offline. Reject duplicate keys before lossy parsing. Pin set, version, target and exact registration key. Distinguish candidate, declared, conditional, unsupported, unknown and observed selection. Never infer support from schema openness or title. Resolve option schemas with reference bases, constraints and conflicts intact. Use exact support pointers. Show inherited, local and effective values separately. Reset removes only the local override. In connected previews compare real tester ranks, order, cell context and active instance. Label a substitute preview. Invalid metadata leaves generic editing available and reports the problem.
4. **Implement [scoped composition](../../examples/composed-array/README.md).** Extend `dnd/DragZone.svelte`, `dnd/drop-handler.ts`, command validation and source mapping together. Offer composed variant only for compatible homogeneous arrays. Preserve imported conflicts for correction. Expose `options.layoutTemplate`, `detail`, `emptyDetail`, action Buttons and shared pagination. Provide a default-shell preview and templates. Distinguish ordinary `slot`, ordinary named Slot and reserved runtime region. Validate nearest owner, reserved action scope, allowed parent, cycles, visible cardinality and slot sizing. Allow one items sequence per explicit shell, optional empty and per-item actions, and multiple linked pagers. Show a repeated selection's source and sample occurrence. Editing a shared detail updates its source once. Sample reordering cannot rewrite authored UI. Test zero, one and many items, nested and primitive items, invalid data, sorted move denial, late confirmation, hidden required slot recovery and page-size changes. Treat additional-property and tuple-tail sections as separate capabilities. Keep fixed positions and literal property names intact.
5. **Implement [resource authoring](../../examples/resource-reviewer/README.md).** Add a scoped schema association alongside the ordinary and experimental schemas in Monaco. Expose virtual source, alias, typed parameters, dependencies, static fallback, snapshot and diagnostics. Use a trusted host catalog. Detect alias shadowing, unsafe dependencies and illegal replacement of ancestors. Intersect exact `dynamicTargets`, `resourceBindingTargets`, runtime restrictions and host policy. For a compatible reviewer choice allow the specific items/loading/error targets only. Block resource-driven scope, tester selection, structural, permission and command changes even through indirect data. Preserve invalid imports for repair. Palette inspection, import and simulated preview must trigger zero live calls. Use deterministic fixture snapshots covering pending, stale, null, empty, refresh failure and revocation. Live preview requires independent activation and permission. Cancel on disposal and reject late results. Never serialize credentials, runtime handles or results. Keep the selected ID through failed refresh.
6. **Round-trip and verify integrations.** Trace `EditorShell.svelte`, `preview-config.ts`, `inspector/translations.ts`, `i18n/form-languages.ts` and the host adapters. Test complete locale changes, empty translation versus deletion, literal dotted keys, RTL navigation, error focus, contrast, narrow panels, drag alternatives and source recovery. Check grid sizing and drop geometry with zero gap and eight columns before any shared-core migration. Compare keyboard focus and scroll after edits, remount and Undo. Bound updates to affected branches and measure large-document edit latency and preview remount counts.

## Minimum executable checks

Run [all generic cases](../../conformance/metadata/generic.json) through import, inspector change, exact patch, undo, redo, export and reopen. Compare complete JSON parts including omitted members. Add negative cases for stale metadata, unknown options, invalid scope and unauthorized provider access. Drive `editor.multiline` using [the scenario protocol](../../docs/conformance.md). Keep renderer runtime results separate from authoring checks. For each connected extended target, run all applicable `composed.*` and `resource.*` cases against exported forms and check the authoring document remains unchanged.

| Target | Required evidence |
| --- | --- |
| Native Svelte editor | Extend `packages/jsonforms-svelte-editor/tests/{document,inspector,array-items,schema-edit,translations,horizontal}.test.ts`. Run production demo flows in `apps/jsonforms-svelte-editor-demo/tests/` including inspector, drag-palette, monaco, horizontal-sizing, workspace and source-selection. |
| Web component | Repeat the native workflows through `packages/jsonforms-svelte-editor-webcomponent/src/{EditorElement.svelte,register.ts,types.ts}`. Check event payloads, per-instance isolation, shadow focus, overlays, remount and worker loading. Use synchronization tools for owned UI components. |
| VS Code | Follow `apps/jsonforms-svelte-editor-vscode/src/{project,extension}.ts` through split-document load, edits, save, external change, undo and reopen. Verify untrusted workspace isolation and missing file preservation with `tests/project.test.ts` and `tests/integration.ts`. |
| Upstream MUI, Angular Material and Vue Vuetify | Author the same fixture offline with an empty registry. Export and mount each separately using its own real registry. Verify single-line → multiline → undo with preserved text. Expect different tester identities across targets. Unsupported custom options must survive the round trip. |
| Extended previews | For every available set record exact registration and build. Use static checks when disconnected. A working Svelte preview cannot certify React, Lit, Kotlin or Vue. |

## Commands and handoff

Run in `jsonforms-editor` with the repository's Node, pnpm and browser prerequisites. Reconfirm script names after any upgrade.

```sh
git status --short
pnpm install --frozen-lockfile
pnpm run lint
pnpm run check-format
pnpm run typecheck
pnpm run test-cov
pnpm run build:test
pnpm run test:browser
pnpm run test:packed
pnpm run vscode:test
pnpm exec fallow dead-code
pnpm exec fallow dupes
```

For the optional MUI smoke check build the trusted editor and upstream packages, then run `node --test --test-force-exit conformance/metadata/upstream-smoke.mjs` from this spec root with Node 22.15+. Record actual browser and extension host results separately. At each phase, report revision hashes, surface × target × connection mode, mapped requirements, commands, exact failures, observed patches, missing environments and next test. Include anonymized screenshots for visual review. Start at **phase 1** with the UI-only import/export regression. No repository changes outside this plan are authorized by the checklist.

## Optional ICU authoring (R4 C)

For §9.10 load an explicit catalog profile outside the UI schema. Keep the
existing CEL editor for unmarked messages. Validate named arguments, integer
counts, selectors and other branches. Preview the [ICU fixtures](../../conformance/icu.json)
with sample arguments and show the source of fallback text. Test undo, redo,
unknown profiles, invalid drafts, offline export and no execution of rendered
text. Verify both the closed Group count and reviewer dropdown accessible text.

## Feature scope and verification gates

Apply [R7](../verification.md#feature-scope-r7-a) to authoring and preview of accepted features. Keep offline editing and lossless export available for upstream sets with unknown capabilities.

Run [all applicable spec tests](../verification.md) to 100% passing. Measure
[production coverage](../coverage.md) independently with the listed tools.
Require at least 85% on every available metric independently per set.
Link raw reports and justify platform limitations. Missing measurements remain unverified.
