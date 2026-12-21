# Vue renderer implementation plan

Work in `jsonforms-vue-renderers`. Begin with the [shared process](../README.md),
[current spec](../../docs/spec.md), [guide](../../docs/implementation-guide.md),
[pitfalls](../../docs/implementation-pitfalls.md) and [decisions](../../review/README.md).
Use the exact working spec snapshot, including unpublished fixtures. At the
start of every run record both revisions, local diffs and inventory hashes.
Use a local packed spec or explicit test fixture path until a matching release
exists. The catalog pins core 3.9.0 and spec 1.3.0. A version match alone
cannot identify local changes.

## Starting point

Clean source snapshot `52bab7f37c04bfabb77edbc4855f26f74664e592`. Existing
implementations and tests provide a substantial base. No Vue adapter run
against the current portable suite was performed for this assessment.
Searches of package TS and Vue files for literal `$resources`, `$dynamic`
and `jsonformsExtended.array.items` found no matches. Treat these as likely
gaps and trace any external provider or resolver before replacing behavior.
`dynamicDefaults.ts`, DataProvider and ordinary template Slots do not
establish those capabilities. Check TODO.md against live results.

Paths below use `packages/jsonforms-vue-` as the package prefix. Treat
each row as independent in direct Vue and custom element modes. Check each
base-only registration separately for upstream compatibility.

| Family | Source evidence and first integration checks |
| --- | --- |
| Ant Design Vue | Combine `antdv-renderers` and `antdv-extended-renderers` in that order as in `antdv-webcomponent/src/web-components/JsonFormsAntdv.ce.vue`. Extend base `tests/layout/CategorizationRenderer.spec.ts`, `tests/group-parity.spec.ts` and `tests/array/ArrayRenderers.spec.ts`. Verify Collapse keyboard events, Select dropdown ownership in dialogs, Upload clear and ordered batch events, and table cell errors. |
| shadcn-vue | Match `JsonFormsShadcn.ce.vue` combining `shadcn-renderers` and `shadcn-extended-renderers`. Extend base `tests/complex/ArrayControlRenderer.spec.ts`, `tests/array/ArrayRenderers.spec.ts` and Group parity tests. Exercise controlled disclosure state, portal focus restoration, keyboard combobox and narrow file actions with `shadcn-ui`. |
| Vuetify | Mount `vuetifyRenderersWithExtensions` from `vuetify-extended-renderers/src/renderers/index.ts` as in `JsonFormsVuetify.ce.vue`. Audit excluded upstream mixed, mask and date/time entries and winning ranks. Extend `tests/group-parity.spec.ts`. Compare Vuetify native tables and AG Grid under sort, page, row removal, validation and read-only conditions. Keep a separate upstream-only control run for the editor. |

## Work sequence

1. **Baseline.** Capture current selected renderer and cell, effective options,
   native control, data emissions and validator feedback for each fixture.
   Add a parameterized driver beside `scripts/webcomponents.test.mjs` using
   those real registries. Await Vue updates and observable transitions.
   Drive actual inputs, including teleported popups. Preserve duplicate
   emissions as failures. Check missing registrations and tie ordering.
2. **Preserve existing behavior.** Audit `renderer-common/src/layout`
   (conditionalFields, groupRegions, collapseOptions, categorySelection,
   portableLayout) through each wrapper. Keep occurrence keys through
   filtering and use scoped injection for repeated detail editors. Check
   §8.8 by restoring the last visible selection on reopening, with first-visible fallback.
   Compare `extended-renderers/src/renderers/SpacerRenderer.vue` with parent
   allocation. Exercise table and grid paging in `extended-renderers/tests`
   and reference-aware `src/core/fileSchema.ts` in fields, arrays and cells.
   Before sharing helpers, compare outputs with the core pilot and migrate
   occurrence producers and consumers together.
3. **Close the static inventory.** Map every applicable rule in the shared
   inventory to a registry and test. Include masks, mixed types, choice cards,
   unions and branch replacement, recursion, JSON drafts, date/time,
   signatures, rich labels, Markdown, validation modes, translation fallback,
   template safety, buttons, splitter and pending edits. Use the
   [Draft-07 checklist](../../docs/draft-07-visual-support.md) with validator
   errors for unsupported evaluated-key discovery. Check mounted focus,
   IME composition, narrow layouts, RTL and locale switches. Test browser
   cost with static and deeply nested fixtures. Avoid repeated full schema
   walks, deep watches on unrelated data and duplicate validator passes.
4. **Introduce scoped resolution.** Extend the dispatch boundary and parent
   readers before tester selection, layout, details and cell mapping.
   Resolve §11 only with opt-in. Use immutable authored nodes, current
   restricted projections and ordered fallback per evaluation. Avoid exposing
   Vue proxies or host methods. Separate template slots from Group placement
   and reserved runtime regions. Keep registration and script trust explicit.
5. **Build both profiles below.** Exercise the first implementation through
   one full registry and immediately repeat through the other two. Keep
   native controls and library-specific dialog, overlay and focus handling.
6. **Editor and delivery.** Describe actual tester constraints, native
   options, cell capabilities and resource target allowlists using
   [§20 guidance](../../docs/renderer-metadata.md). Verify a real multiline
   edit, undo and lossless export with the editor. Test direct imports,
   packed wrappers, independent forms, host replacement, shadow styling,
   localized errors, worker loading and cleanup after unmount.

## Required profile work for this plan

- **§31.** Start from `renderer-common/src/collections` including
  arrayItemIdentity, arrayItemPath, collectionPages and useArrayRowRemoval.
  Add composed selection above automatic array modes with conflict,
  tuple and file exclusions. Reuse ordinary detail resolution plus one
  collection shell. Expand reserved Slots after named templates in
  `extended-renderers/src/renderers` (SharedTemplateRenderer, SharedSlotRenderer,
  SharedVueTemplateLayout and SharedRactiveTemplateLayout). Emit keyed Vue
  siblings before sizing. Test Slot sizing precedence, primitive and nested
  details, default shell recovery, empty and invalid data, shared pagers,
  hidden required placement and explicit action placement. Inject nearest
  scoped command owners independent of DOM ancestry. Block outer fallback
  through disabled owners, reject stale confirmations, prevent sorted moves
  and keep absolute item paths. Track §31.4 object and tuple regions separately,
  preserving literal keys, schema matches and fixed tuple positions.
- **§32.** Mount a provider registry per form. Connect scoped subscriptions
  to Vue scope disposal, changes in input and authorization, cancel and
  invalidate old generations even across identical re-queries. Integrate
  the [reviewer fixture](../../examples/resource-reviewer/README.md) through
  native selects with a trusted static tester. Verify both gates for overlay
  consumers, blocked aliases, no unauthorized calls, sanitized atomic snapshots,
  empty versus null, refresh failure, late delivery and revocation. Never
  write an ID on refresh. Guard typed targets including indirect conditions,
  whole replacements and changes to selection. Test optional actions separately.

## Minimum evidence and handoff

For each extended set run all applicable [scenario IDs](../../conformance/scenarios.json)
through the [driver protocol](../../docs/conformance.md). Start with
`group.first-owner`, both accordion cases, `path.siblings`,
`conditional.retained-draft`, `validation.table`, `file.uri` and
`file.ordinary-uri`. Then run all file, confirmation, conditional, validation,
signature, draft, Markdown, composed and resource cases, including
`composed.geometry` in a measured browser. Pair `editor.multiline` with the
editor. Add the profile negatives above and `spacer-parent-default` from
[behavior vectors](../../conformance/behavior.json). Run the kitchen sink with
invalid data. A deliberately incorrect expected observation must fail in
a separate comparator self-test.

Run from the Vue root after installing the repository's pinned browser
prerequisites. Review scripts for changes before executing.

```sh
pnpm install --frozen-lockfile
pnpm run build
pnpm run check
pnpm run test:coverage
pnpm run test:standalone
pnpm run test:demos
pnpm run test:coverage:browser
pnpm run test:release
pnpm run release:pack
pnpm run test:consumer
pnpm run test:packed
pnpm exec fallow dead-code
pnpm exec fallow dupes
```

After each phase record revision, family, host, commands, requirement IDs,
automated and manual observations, failures, exclusions, blockers and next
reproduction. Keep code coverage separate from requirement coverage.
Any missing observation remains unverified. Do not certify on test-file
counts or shared test success. No commit or publication without approval.

## Feature scope and verification gates

Apply the [full accepted scope](../verification.md#feature-scope-r7-a) to every extended set, including opt-in profiles. Record verified native equivalents and unresolved gaps separately.

Run [all applicable spec tests](../verification.md) to 100% passing. Measure
[production coverage](../coverage.md) independently with the listed tools.
Require at least 85% on every available metric independently per set.
Link raw reports and justify platform limitations. Missing measurements remain unverified.
