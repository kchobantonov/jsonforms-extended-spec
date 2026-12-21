# Kotlin Multiplatform and Compose implementation plan

Start with the [shared process](../README.md), [working spec](../../docs/spec.md), [guide](../../docs/implementation-guide.md), [pitfalls](../../docs/implementation-pitfalls.md) and [decision log](../../review/README.md). Run commands in the sibling `jsonforms-kotlin`. Preserve existing local edits. This is a source assessment. No Gradle tests or device sessions were run for this plan.

## Baseline and evidence quality

HEAD `ce30aef87c4128746fa25c87530cf31d591f3d5f` had **128 working-tree entries** including modified ledgers, import scripts, demos and local Group adaptations. The snapshot cannot be reconstructed from HEAD alone. Capture status, diff hashes and untracked fixture hashes before proceeding.

- `package.json` pins spec 1.3.0. `docs/renderer-capabilities.md` still cites 0.2.0. The working `docs/spec-requirement-ledger.json` references `0fae6ad` and 30 numbered sections. Its 486 extracted rows list 430 partial, 38 unverified, 13 unsupported, three excluded and two supported. These are historical self-assessments on a partial inventory. They cannot measure current conformance.
- Shared core, Compose dispatch and family registrations exist. Inspect `docs/renderer-registration.md`, `docs/renderer-registry-inventory.json` and `docs/renderer-behavior-catalog.md` against runtime selection. Base and extended registries have distinct scope. The optional browser-only AG Grid, Monaco and executable TemplateLayout implementations are declared unsupported. Test their diagnostic and accessible fallback separately.
- `core/models/UiSchemaJson.kt` still consumes Group-level region arrays. Verify authored first-child placement from actual JSON before trusting older Group tests. A Kotlin source search for the literal dynamic overlay, resource and runtime array-items markers found no matches. Treat these capabilities as unverified until traced through dispatch.
- Below, source paths start under each module's `src/commonMain/kotlin/com/chobantonov/jsonfroms/` (existing spelling). Test names refer to matching test source sets. The bulk of shared mounted examples live in `examples-compose/src/commonTest`.

## Work in order

1. **Reconcile contract inputs.** Read `docs/extended-spec-plan.md`, `docs/test-task-manifest.md` and the `scripts/check-spec-*.mjs` checks. Preserve a baseline for the installed package. Compare the working spec, scoped schema, catalog, cases and unchanged originals against the pinned import in a scratch copy. Reconcile `examples/spec-adaptations` before any sync. Extend inventory, candidate extraction and ledger through §§31–32 and nonnumbered requirements. Track §20 runtime capability information separately from editor operations. Recheck every historical exclusion and update the stale capability declaration. Never equate imported example counts with test coverage.
2. **Repair shared model and dispatch.** In core parse direct-child `slot`, preserve unknown keys and distinguish absent, null and false. Retired Group fields cannot own regions. Retain occurrence and literal path segments before filtering. Trace `GroupRegionsTraversalTest`, `GroupExpansion.kt`, Compose `GroupHeaderLabel.kt` and both family Group layouts. Test hidden first assignment, duplicate body, repeated bindings and conditional draft/focus retention through fresh JSON imports. Restore the previous visible category on reopening per §8.8, keyed to the mounted occurrence. Verify column and row Spacer defaults, grid spans, wrap, zero gap and unbounded Compose constraints. Validate reference roots, conditional projections, literal dotted and empty keys, boolean schemas, object repair, tuple tails and Draft-07 visual behavior against [the checklist](../../docs/draft-07-visual-support.md). Declare validator dialect and format policy per target. Avoid reconstructing evaluated properties.
3. **Exercise controls and collections.** Audit every tester, option and compact cell against [selection](../../docs/renderer-selection.md). Split read-only, disabled, restrict and repair. Test translator defaults, locale changes with pending input, time and numeric precision, validation placement, help, accessible focus, keyboard, IME cancellation, signature drafts and atomic file commits. Verify localized Markdown literal text after parsing and CEL helpers by runtime where offered. Use real catalog examples including invalid kitchen-sink data. Record family-specific gaps even for shared logic.
4. **Implement [composed arrays](../../examples/composed-array/README.md) for each extended set.** Build ownership and permission decisions in shared code and pass explicit occurrence contexts through Compose dispatch. Extend `ExtendedRenderers.kt`, `ExtendedLayoutRenderers.kt`, the family Array layout paths and `CollectionPagination.kt`. Reserve §31 action names before generic host handlers. Nearest disabled owners block commands. Recheck live targets after asynchronous confirmation. Key composition by stable occurrence through moves and dispose on ambiguous replacement. Test primitive detail at #, referenced items, nested arrays, sorted moves disabled, ordinary arrays, file arrays, tuple exclusion and conflicting table requests. Expand named templates then runtime Slots before measuring. Emit siblings without a wrapper, apply Slot sizing precedence, reject cycles and restore one default shell on invalid placement. Test empty versus invalid data, custom item actions, shared top/bottom pager, page-size changes, readonly navigation and retained absolute error paths. Track object and tuple regions separately with key collisions and fixed-prefix protection.
5. **Implement [directory resources](../../examples/resource-reviewer/README.md).** Establish §11 safe path projection and independent gates first. Define a host-owned provider interface with cancellable observations. Scope jobs to form, declaring occurrence and authorized query. Dispose on removal and ignore stale generations even after equal parameters recur. Use atomic five-field snapshots and deterministic fake providers across targets. Verify alias shadowing, denied projection, refresh with previous authorized data, immediate revocation, sanitized errors and no data write on hydration. Register a static choice tester in both families. Validate target shapes before applying bindings and preserve the saved ID. Keep transport and credentials outside authored forms. Test optional retry/refresh commands separately if exposed.
6. **Publish evidence locally.** Refresh registration and capability records with versioned targets, limitations, diagnostics, localizations and editor metadata where available. Inspect web component `src/jsMain/.../webcomponent/Main.kt` for host configuration, event and registration parity. Treat provider bridging, mounted identity and teardown as independent tests. No release or commit is authorized.

## Minimum evidence per configuration

| Configuration | Required starting checks |
| --- | --- |
| Material base and cells | `MaterialRenderers.kt`, `MaterialGroupLayout.kt`, `MaterialArrayLayoutRenderer.kt`. Run `RendererRegistrationUiTest`, `GroupRegionsAndAdornmentsUiTest`, `ArrayDetailRegistryPathUiTest` and `ArrayTablePaginationUiTest`. Inspect semantics and pointer actions. |
| Cupertino base and cells | Repeat with `CupertinoRenderers.kt`, `CupertinoGroupLayout.kt` and `CupertinoArrayLayoutRenderer.kt`. Verify shared tester ranks, native action sheets, focus return, compact validation and accessible labels independently. |
| Material extended and Cupertino extended | Run each with its own registry and matching cells. Repeat base regression cases and exercise `FileControlFixtureUiTest`, `FormattedCellRegistryUiTest`, `TemplateSlotUiTest` and `UnsupportedTemplateLayoutTest`. Verify denial and unsupported-engine diagnostics before enabling profiles. |
| Desktop JVM, Android, iOS | Run each claimed family on each host. Check keyboard versus touch, screen-reader labels, file cancellation and background/resume with active observations. Record device, OS and runtime. Simulator compilation alone cannot demonstrate interactions. |
| JS, Wasm and JS web component | Run supported combinations independently. Check browser focus, picker permissions, locale data, host events and remount without duplicate observation. Separate web component evidence from Compose canvas evidence. |

Implement a Kotlin reader for [portable cases](../../conformance/scenarios.json) using JSON values, deterministic scheduling and Compose semantics. Export [driver evidence](../../docs/conformance.md). Run at least `group.first-owner`, both accordion cases, `path.siblings`, all conditional, validation, confirmation and file cases plus `draft.json`, signature and Markdown cases for the applicable claims. Include **every** composed and resource case for the new profiles. Use [behavior vectors](../../conformance/behavior.json) including `spacer-parent-default`, [CEL](../../conformance/cel-helpers.json) and [locale cases](../../conformance/localization.json). Map remaining applicable clauses to additional tests and explicit manual observations. Do not infer a pass for a family that the fixture never mounts.

## Verification and resumption

Run in a prepared checkout after recording the local state. Resolve inventory differences before updating snapshots.

```sh
git status --short
npm run spec:check
node scripts/check-renderer-registry.mjs
export GRADLE_USER_HOME="$PWD/.gradle-user-home"
./gradlew :core:jvmTest :compose:jvmTest :material-renderers:jvmTest :cupertino-renderers:jvmTest :extended-renderers:jvmTest :examples:jvmTest :examples-compose:jvmTest
npm run code:duplicates:check
npm run code:health:check
```

Follow the full task manifest for JS browser, Wasm, simulator, web component production and device tests. Record unavailable toolchains as blockers. At each phase and handoff, report spec hash, Kotlin HEAD and working changes, family × target, ledger IDs reconciled, commands, observed passes/failures, missing evidence, regression links and next runnable test. **Starting point** is phase 1, contract drift reconciliation. No current conformance claim.

## Feature scope and verification gates

Apply the [full accepted scope](../verification.md#feature-scope-r7-a) to every extended set, including opt-in profiles. Record verified native equivalents and unresolved gaps separately.

Run [all applicable spec tests](../verification.md) to 100% passing. Measure
[production coverage](../coverage.md) independently with the listed tools.
Require at least 85% on every available metric independently per set.
Link raw reports and justify platform limitations. Missing measurements remain unverified.
