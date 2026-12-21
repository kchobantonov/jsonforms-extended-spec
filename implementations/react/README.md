# React implementation plan

Target the working [specification](../../docs/spec.md) and [common process](../README.md). Start in the sibling `jsonforms-react-renderers` checkout. Read its AGENTS.md, the [guide](../../docs/implementation-guide.md), [pitfalls](../../docs/implementation-pitfalls.md), [selection rules](../../docs/renderer-selection.md) and [web notes](../../docs/implementation-web-typescript.md). Resolve changes in the [decision log](../../review/README.md) before modifying affected behavior. Keep active spec expectations until replaced. Do not commit or publish.

## Shared layout pilot (R2 A)

React and Svelte are the first consumers. Use the same [packed core](../jsonforms-extended-core/README.md)
and immutable fixtures in both. Compare the installed baseline and candidate
through mounted Groups and layouts. Use an eight-column grid, zero gap, repeated
bindings and a conditional earlier sibling. In the editor, drag a field, check
preview placement, undo, then compare the exported document and selection.
Record the preview renderer actually used. Check the React registry separately
if the editor previews through Svelte. Resolve any regression before adoption.

## Baseline and first checkpoint

Source inspection at clean `0397efcdabd52eb21c0d5c01b86251d6736b6c8d`. The workspace catalog pins spec 1.3.0. Both `docs/todo-spec-coverage.md` (0.3.0) and `docs/runtime-capabilities.md` (1.0.0) are historical. Diff the installed contract against this workspace, including changed example fields. Test against a pinned local build of the working spec, record its content digest including uncommitted changes and track the eventual package upgrade. Never identify a dirty spec with HEAD alone.

The prior [Ant Design pilot](../../docs/adapter-cross-check.md) passed seven of eight observed jsdom cases. `accordion.reopen` replayed Beta. Restore Gamma under R1 B and rerun after fixing the renderer. No full set has verified conformance. The following counts are tracked files ending in .test or .spec with js, ts, tsx or svelte extensions under each package. They describe starting material only.

| Package suffix under packages/jsonforms-react- | Files | First implementation and test anchors |
| --- | ---: | --- |
| renderer-common | 81 | src/layout/groupRegions.ts, src/dynamic/DynamicUiProvider.tsx, src/collections/collectionPagination.ts and test/layout/groupRegions.test.ts |
| extended-renderers | 42 | Audit framework-wide extended registration and policy before family dispatch. Test without either library to isolate common failures. |
| antd-renderers | 124 | src/layouts/ArrayLayout.tsx, src/controls/FileControl.tsx, test/layouts/categorizationAccordion.test.tsx and test/complex/ArrayControl.test.tsx |
| antd-extended-renderers | 49 | Extend test/renderers/tsxTemplateLayout.test.tsx with named template and nested owner cases. Compare ordinary and extended dispatch. |
| shadcn-renderers | 95 | src/complex/ArrayControlRenderer.tsx, src/layouts/CategorizationLayout.tsx, test/complex/arrayDeleteConfirmation.test.tsx and test/layouts/categorizationVariants.test.tsx |
| shadcn-extended-renderers | 44 | src/components/ShadcnArrayFrame.tsx, src/renderers/FileControlRenderer.tsx and test/integration/templateSlotsExample.test.tsx |
| antd-webcomponent, shadcn-webcomponent | 1 each | Mount each packed element in a browser. Verify parity inside its actual root, including popup placement, keyboard dismissal, style loading and disconnect. |

Searching package TS and TSX sources for `$resources`, `jsonformsExtended.resource.` and `jsonformsExtended.array.items` found no direct matches. Treat §§31–32 as unverified implementation work. Check for composed identifiers and host extensions before assigning unsupported status. Existing array panels, templates and dynamic overlays alone do not prove either profile.

## Execution sequence

1. **Capture the baseline.** Inventory each exported tester, cell, provider, config switch and local override through the built registries. Reconcile `docs/renderer-features.md`, `docs/renderer-test-parity.md` and the actual demos. Add separate ordinary and extended registry drivers for Ant Design and shadcn. Start from the [Ant Design driver](../../conformance/react-antd-driver.mjs). Keep input locators library-specific. Match by role and accessible name, including portals. Compare observations independently of expected values.
2. **Repair the shared path.** Reproduce accordion closure, controlled collapse and reopen, visibility replacement and unrelated rerender in both families. Check explicit false over a true default. Preserve editing sessions across retained occurrences. Trace literal keys through core callbacks and immutable updates, including dots, slashes, tildes and empty segments. Verify labels, requiredness, branch validation, readonly guards, table feedback, drafts, errors, cancellation and root replacement. Run all [Draft-07 cases](../../docs/draft-07-visual-support.md) with imported invalid data as well as valid data. Record unsupported dialects separately.
3. **Trial shared layout independently.** Follow [the reuse plan](../../docs/typescript-reuse.md) if adopted. Allocate one layout context per form, stable across renders. Migrate occurrence producers and consumers together. Compare default 32, zero and weighted Spacer allocation along both axes in a browser. Test first Group ownership after filtering, duplicate object references, gap zero, hidden children and retained focus under React StrictMode. Avoid side effects during render or abandoned concurrent work.
4. **Build scoped dispatch and customized arrays (§31).** Start from common collection state and `src/interaction/createDeleteConfirmation.ts`. Carry logical owner and occurrence through React context and portals. Resolve the nearest collection or pager, including disabled owners. Never route reserved actions to host fallback. Check target, permissions, bounds and pending state at invocation and completion. Test nested owners, equal items, moves, replacement during confirmation and double activation. Disable movement under filtering or view sorting.
   - Register composed mode for homogeneous arrays before automatic choice/table selection. Keep specialized files, tuples and conflicting explicit variants on their normal paths with diagnostics. Exercise primitive scope `#`, nested arrays, registered details and named shells with [the composed fixture](../../examples/composed-array/README.md).
   - Bind the shell once to the collection. Bind each keyed detail to its source occurrence. Expand `array.items` to siblings before layout, apply Slot overrides without mutating details, and render no extra controls in an explicit shell. Test empty feedback, item actions, synchronized multiple pagers, disabled paging, malformed placement, cycles and fallback. Check ordinary Template Slots remain independent. Test §31.4 property rename collisions and tuple prefix isolation separately if offered.
   - For Ant Design inspect Form.Item margins, Collapse lifecycle, modal focus and native Select behavior. For shadcn check controlled disclosure, portalled dialogs, focus restoration and responsive grid wrapping. Compare measured row widths with the fixture. Preserve native components and compact file actions.
5. **Bind external resources (§32).** Extend the common dynamic provider and scope with authorized snapshots. Register the [reviewer fixture](../../examples/resource-reviewer/README.md) through static selection before applying typed allowlisted overlays. Keep ordinary enum controls unchanged. Use a host provider with explicit permissions and deterministic mock responses. Never fetch during render. Subscribe and release with effect cleanup, tolerate StrictMode remounts, and invalidate stale generations even if cancellation fails.
   - Require both gates for overlay consumption. Check zero calls when disabled, hidden or off-page. Test denied shadowing, immutable params, equal input reuse, A→B→A, principal change, revocation and safe errors. Reject indirect selection writes, ancestor replacement of declarations and resource-dependent parameters. Verify all five snapshot members per transition. Preserve the saved ID through empty, null, refresh failure and absent options. Submit only the selected ID. Test semantic events separately when advertised.
6. **Close integration gaps.** Check [literal Markdown](../../docs/review.md), translated defaults and partial locale bundles, CEL boundaries, sensitive context projections and inert resource strings. Cover file arrays, signature, temporal, mixed JSON, grid and cell editors through real dispatch. Validate editor metadata against actual ranks and option paths, including unsupported states and ordinary offline editing. Verify per-library previews with the [editor cases](../../docs/renderer-metadata.md). Exercise two simultaneous forms with independent locale, authorization and caches.

## Minimum evidence and progress

Run [portable scenarios](../../conformance/scenarios.json) for each applicable profile per registry. Begin with the five profiles below. Add paths, markdown, validation, table-errors, conditional, conditional-code, properties, file-feedback, signature, mixed-code, composition, composition-layout, resources and resource-policy. Run editor through the connected editor host. Expand [behavior vectors](../../conformance/behavior.json) into tests for uncovered requirements. A pilot pass cannot certify the set. Include real browser keyboard, responsive, focus, theme, RTL, file picker and measured geometry checks, plus repeated edits with render and validation counters. Compare [visual relationships](../../docs/visual-references.md). Keep unsupported and missing results visible.

From the spec root, set SPEC_REVISION to the exact snapshot identifier. Use a fresh artifact directory per build.

```sh
TZ=UTC node conformance/react-antd-driver.mjs ../jsonforms-react-renderers/packages/jsonforms-react-antd-renderers "$SPEC_REVISION" > evidence.json
node conformance/check.mjs evidence.json "$SPEC_REVISION" file file-array accordion accordion-settings group > report.json
```

From the React root run relevant family tests at each change and the complete checks before handoff.

```sh
pnpm install --frozen-lockfile
pnpm build:libs
pnpm test:antd
pnpm test:shadcn
pnpm test
pnpm test-cov
pnpm run lint
pnpm run check-format
pnpm exec fallow dead-code
pnpm exec fallow dupes
```

Run `pnpm test:release`, `pnpm release:pack`, `pnpm test:packed` and `pnpm test:standalone` for packaging and Web Component changes. Include the appropriate pending changeset for public package changes. Report per registry after each phase, blocker or handoff with spec digest, target and driver revisions, command, passed/failed/blocked/unsupported/unverified IDs, remaining requirements, artifacts and next reproducible action. Current checkpoint is source inventory with one historical pilot. Next run the baseline on both built families.

## Feature scope and verification gates

Apply the [full accepted scope](../verification.md#feature-scope-r7-a) to every extended set, including opt-in profiles. Record verified native equivalents and unresolved gaps separately.

Run [all applicable spec tests](../verification.md) to 100% passing. Measure
[production coverage](../coverage.md) independently with the listed tools.
Require at least 85% on every available metric independently per set.
Link raw reports and justify platform limitations. Missing measurements remain unverified.
