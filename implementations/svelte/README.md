# Svelte implementation plan

Start from [the common process](../README.md), [working spec](../../docs/spec.md), [guide](../../docs/implementation-guide.md), [pitfalls](../../docs/implementation-pitfalls.md), [web notes](../../docs/implementation-web-typescript.md) and [selection rules](../../docs/renderer-selection.md). Work from the sibling `jsonforms-svelte` root under its AGENTS.md. Read the [decision log](../../review/README.md) at each handoff. Keep pending questions open. No commits, publication or live directory calls.

## Pilot sequence (R5 A)

After the shared layout pilot, run the [Svelte reviewer dropdown](../../examples/resource-reviewer/README.md)
against a deterministic mock directory. Exercise both resource profiles,
including revocation and stale responses, and verify saved IDs in the editor
preview and submitted data. Record results before the customized array pilot.
Keep live Camunda integration separate. Both profiles remain in scope for planning.

## Shared layout pilot (R2 A)

React and Svelte are the first consumers. Use the same [packed core](../jsonforms-extended-core/README.md)
and immutable fixtures in both. Compare the installed baseline and candidate
through mounted Groups and layouts. Use an eight-column grid, zero gap, repeated
bindings and a conditional earlier sibling. In the editor, drag a field, check
preview placement, undo, then compare the exported document and selection.
Record the preview renderer actually used. Check the React registry separately
if the editor previews through Svelte. Resolve any regression before adoption.

## Source baseline

Clean checkout `ce9957fb4df6720d067f3ee63621eb6cb60c30e5`. The catalog selects spec 1.3.0. The 1.0.0 boundary notes in `docs/runtime-capabilities.md` and earlier TODO audits cannot establish coverage of the working contract. Reconcile `docs/renderer-source-inventory.md` and `docs/spec-example-evidence-map.md` with exported tester ranks, aliases and production browser tests. Counted tracked files ending in .spec or .test with ts, tsx, js or svelte extensions. These are leads for reuse. No Svelte registry was executed for this assessment.

| Package suffix under packages/jsonforms-svelte | Test files | Inspection and first verification |
| --- | ---: | --- |
| (base), -renderer-common, -extended | 2, 95, 58 | Trace base dispatch, common state and extended template execution. Test the supported host versions and both ordinary and extended registrations. |
| -flowbite, -flowbite-extended | 167, 65 | The accordion uses Flowbite AccordionItem and common focus handling. Verify native expansion and key navigation, popup boundaries and input adornments. |
| -skeleton, -skeleton-extended | 170, 65 | The Skeleton Accordion uses local categoryFocus.svelte. Verify focus restoration after removal and disabled trigger behavior with the native component. |
| -shadcn, -shadcn-extended | 170, 70 | Array controls use Bits UI mergeProps, shared rows and local toggles. Test event composition, single activation, dialog focus and compact cells. |
| -flowbite-webcomponent, -skeleton-webcomponent, -shadcn-webcomponent | 7, 7, 8 | Test both packed and standalone elements in a browser, including shadow-root styles, dialogs and cleanup after disconnect. |
| -shadcn-sketch-ui, -shadcn-sketch-webcomponent | 1, 1 | Trace which shadcn registrations are reused. Exercise the Sketch build independently, including sizing, theme contrast and keyboard focus. Document every unsupported substitution. |

The common package has layout ownership, dynamic evaluation and pagination helpers. Existing template tests cover earlier syntax. Direct searches for `$resources`, `jsonformsExtended.array.items` and `jsonformsExtended.resource.` in package TS and Svelte sources did not locate the new profile markers. Verify computed names and host extensions before classifying support. Track §§31–32 as unverified work. `docs/TODO.md` still treats remote choices as open design.

## Implementation sequence

1. **Pin the baseline.** Record a working spec digest covering uncommitted changes, examples and suite bytes. Compare with the installed package. Use a packed working spec in an isolated test workspace before the release upgrade. Update changed fixture field names and add the new examples to production browser tests. Record the catalog and lockfile version used. Build one [driver](../../docs/conformance.md) per registration combination using shared operations and family-specific locators. Read actual rendered values, dispatch real keyboard and pointer events and await Svelte updates. Keep deliberately delayed requests and confirmations pending across steps.
2. **Protect existing behavior.** In each family start at `src/lib/layouts/CategorizationAccordionRenderer.svelte`, `layouts/ArrayLayoutRenderer.svelte` and `complex/ArrayControlRenderer.svelte` under src/lib, plus their .entry.ts testers and corresponding tests. Check restoration of the previous visible panel under §8.8 with first-visible fallback, explicit false overriding true, retained drafts on unrelated updates and category replacement. Verify preliminary source observations with [cross-port cases](../../docs/adapter-cross-check.md). Test literal data keys through live bindings, JSON equality, local refs, multiple matching schemas, numeric and Unicode boundaries, read-only repair rules, stale dialogs and direct versus descendant errors. Exercise the [Draft-07 checklist](../../docs/draft-07-visual-support.md) across all three families.
3. **Coordinate layout with the editor.** In `packages/jsonforms-svelte-renderer-common/src/lib` audit `layout/groupRegions.ts`, `layout/layoutIdentity.ts` and `layout/layoutSizing.ts`. Compare against [the core pilot](../../docs/typescript-reuse.md) using immutable fixtures before switching. If adopted, preserve current editor imports through forwarding exports. Keep the Svelte vendor minimum in the adapter. Share one context per form across layout, filtered children, template omission and drag preview. Test editing, undo and redo with non-default columns, zero gap, hidden owners and repeated object references. Measure default 32, zero and weighted Spacer allocations on both axes in mounted layouts. Preserve focus across retained keyed children.
4. **Implement §31 ownership in common.** Trace `interaction/buttonActions.svelte.ts`, `interaction/deletionConfirmation.svelte.ts`, `collections/collectionAction.svelte.ts`, `collections/arrayPresentation.svelte.ts` and `collections/collectionPagination.ts`. Pass a trusted nearest owner through Svelte context. Preserve source occurrence on known moves. Bind keyed each blocks to occurrence identity rather than page index. Recheck authority and the live target after async work. Prevent fallback to outer or host commands, duplicate activation, removal after replacement and crossing source boundaries under sort/filter.
   - Select composed mode on explicit homogeneous arrays ahead of automatic modes. Preserve specialized file and tuple editors and diagnose conflicts. Bind one collection shell and dispatch each detail to the item, including primitives and nested arrays. Resolve named Templates before reserved Slots. Extend each extended package's `tests/TemplateSlotsSpec.svelte.spec.ts` with empty, invalid cardinality, cycle, misplaced Slot, no implicit actions, ordinary Slot preservation and two synchronized pagers.
   - Use [composed-array](../../examples/composed-array/README.md) in all demos. Expand the items sequence before layout. Check sibling geometry, slot override precedence, empty placement, source order after mutations, read-only restrictions and hidden commands. Evaluate property regions, rename collisions, tuple prefix isolation and trailing pagination separately under §31.4.
5. **Implement §32 resources.** Integrate authorized bindings with `dynamic/dynamicTree.svelte.ts` and `dynamic/dynamicTree.ts`. Keep requests out of derived reads and server rendering. Subscribe on activation, release in effect cleanup and discard stale generations. Test disabled overlays, invisible/off-page owners and denied shadowing with zero transport calls. Require trusted source registration and independent permissions. Partition by authorization and context, compare input JSON structurally, and guard indirect access, projection aliases and aggregate replacement. Clear revoked data immediately. Test A→B→A and two independent forms.
   - Register a fixture-specific native picker by static scope in each family. Bind exact typed items/loading/error paths. Never change tester inputs, schema enums or saved values when results change. Run [the reviewer fixture](../../examples/resource-reviewer/README.md) with deterministic fake requests. Check all five snapshot fields, retained ID on failed refresh, empty versus null, sanitized failures and explicit selection. Verify remote search only if offered. Use the existing Camunda assign-reviewer form as a future integration after mock verification. Keep process variables, submission and server authorization in that host.
6. **Verify integration.** Test `src/lib/controls/FileControlRenderer.svelte` in each extended package and its file, cell and grid tests with multi-file order, failed reads, compact removal and scoped cancellation. Check signature, mixed JSON, conditional focus, validation, translated defaults, literal Markdown and provider content. Repeat changes with partial locale bundles, RTL, narrow widths, no theme overrides and native library defaults. Confirm no eager grid or evaluator load on static forms. Check subscriptions, request counts and validation passes across edits, page changes and remounts. Verify [editor discovery](../../docs/renderer-metadata.md) against actual registration, source preservation and preview with no live resources.

## Required evidence and handoff

Start with all applicable profiles in [the suite](../../conformance/scenarios.json), including composition, composition-layout, resources and resource-policy. Exercise editor cases through the connected editor. Expand [behavior vectors](../../conformance/behavior.json) and the family test matrix for unrepresented requirements. Each claimed registry needs independent observed results, including real browser layout, accessibility and interaction checks. Review [visual references](../../docs/visual-references.md) with native widgets. Retain raw evidence and run `node conformance/check.mjs evidence.json "$SPEC_REVISION" PROFILE...` from the spec root with the actual profile names and independently pinned revision. Record unsupported, blocked and missing checks. Do not infer parity from source counts.

Run applicable family checks during each phase. Run the full sequence before handoff.

```sh
pnpm install --frozen-lockfile
pnpm build:libs
pnpm check
pnpm test:flowbite
pnpm test:skeleton
pnpm test:shadcn
pnpm test
pnpm test:coverage
pnpm audit:renderer-inventory
pnpm audit:spec-examples
pnpm run lint
pnpm run check-format
pnpm exec fallow dead-code
pnpm exec fallow dupes
pnpm run fallow:report
```

When counts change, run `pnpm audit:renderer-inventory --write`, inspect the diff, repair links and rerun the audit. For packaging run `pnpm test:release`, `pnpm release:pack`, `pnpm test:packed` and `pnpm test:standalone`. Include a changeset for public package changes. After each phase, blocker or handoff report by family and wrapper with spec digest, build, driver, exact commands, pass/fail/gap IDs, coverage, artifacts and next action. Current checkpoint is source inventory only. Next establish the production browser baseline per family.

## Feature scope and verification gates

Apply the [full accepted scope](../verification.md#feature-scope-r7-a) to every extended set, including opt-in profiles. Record verified native equivalents and unresolved gaps separately.

Run [all applicable spec tests](../verification.md) to 100% passing. Measure
[production coverage](../coverage.md) independently with the listed tools.
Require at least 85% on every available metric independently per set.
Link raw reports and justify platform limitations. Missing measurements remain unverified.
