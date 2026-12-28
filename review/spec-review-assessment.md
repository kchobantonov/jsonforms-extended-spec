# Assessment of the December 27 spec review

This assessment retains all 36 findings from the maintainer's December 27 spec review.
Renderer observations refer to the local Vue, React and Svelte workspaces.
Tests that exercise a shared helper establish its behavior. Tests that mount a
renderer are identified separately below.

## Renderer findings

| Finding | Assessment and action |
| --- | --- |
| 1. Nested array commands | **Fixed in Vue and React.** The new mounted row-detail case found an enabled outer remove command in Vue Ant Design, shadcn and Vuetify and in React Ant Design and shadcn. The corrected cases require a disabled command, a diagnostic, the original data and zero writes. Svelte already stops inherited array commands at its array binding. The new case passes on Flowbite, Skeleton and shadcn. §31.1 and the portable case now state the ownership boundary. |
| 2. Hidden `array.items` restores the shell | **Implemented and verified.** The core validates placement before visibility. The mounted visibility scenario passed in React Ant Design and shadcn, Svelte Flowbite, Skeleton and shadcn, and the Vue Ant Design, shadcn and Vuetify scoped suites. The scenario checks the authored action, hidden pager, preserved data and restored page. [Decision](README.md#composed-array-visibility-decision) |
| 3. Remote profile and opt-in | **Implemented and verified.** Registry compatibility and provider registration are independent. React, Svelte and Vue check the tester that wins for the projected schema before calling the provider. The shared tests cover unavailable specialized presentations and tester ties. The mounted tests exercise incompatible registries and the production React browser matrix covers native and Web Component hosts. [Decision](remote-collections.md#host-compatibility-decision) |
| 4. Malformed table suppresses its editors | **Implemented and verified.** The core covers four malformed geometries and projection. The ordered short-row recovery scenario passed across two React, three Svelte and three Vue registries. It edits the recovered control and verifies the document and validation. [Decision](table-layout.md#tl3--recover-children-from-invalid-table-geometry) |
| 5. Responsive overrides cannot clear a higher-priority mode | **Implemented and verified.** An explicit breakpoint mode replaces the inherited width, span or weight and keeps min/max constraints. Nine standalone React, Svelte and Vue registries passed width → span → weight → width with the same editor, focus, selection and draft. [Rule](../docs/spec.md#67-container-breakpoints) |
| 6. Unknown breakpoint names | **Authoring check implemented.** The portable warning includes the unknown name and path and is wired into the visual editor's source panel. Rendering continues to use base sizing and valid overrides, and equal thresholds use named ordering. [Rule](../docs/spec.md#67-container-breakpoints) |
| 7. Semantic table used as a dashboard | **Decision recorded.** Keep TableLayout semantic and defer a layout-only mode until there is a concrete non-tabular spanning use case. The approved numeric column count and child spans simplify authoring without changing semantics. Screen-reader announcements were not measured in this review. [Decision](table-layout.md#tl4--column-counts-and-direct-child-spans) |
| 8. Table caption, row headers, widths and `header: null` | **Shared core and web adapters updated.** Add `caption` on TableLayout and `rowHeader`, `width` and logical `align` on column definitions. The release readiness example exercises all four. Mounted React, Svelte and Vue tests verify the column features and omit the native caption when its rule hides it. A null header remains an internal projection marker. |
| 9. Explicit composed item actions | **Clarified.** Existing adapter behavior distinguishes explicit item details from default shells. §31.2 now states that explicit shells get item actions only where the detail supplies an `array.itemActions` slot or an explicit Button. |
| 10. Sequence-capable parents | **Decision recorded and spec updated.** Ordinary VerticalLayout and HorizontalLayout, Group body and Category body accept item sequences. Splitters and single-child Group regions are ineligible. Custom owners can explicitly declare support. [Rule](../docs/spec.md#313-runtime-slots) |
| 11. Silent refused composed variant | **Migration and dispatch changes implemented.** Use `options.variant` as the single table or expandable selector. Mounted Svelte Flowbite, Skeleton and shadcn suites cover default, explicit, and legacy cases. The Vue Vuetify registry suite covers explicit modes and ignores the legacy aliases. The Kotlin JVM registry suite and Lit helper suite pass their targeted selector checks. Remaining variant diagnostics and full port verification are open. |
| 12. Reserved prefix gated by profile | **Implemented and verified.** Reserve the prefix in every profile, including when optional capabilities are disabled. Mounted React, Svelte and Vue cases verify that reserved Slots suppress ordinary fallback and unavailable reserved actions cannot reach the application handler. [Migration](../docs/migrating.md) |
| 13. Signature option location | **Clarified.** The public config schema and adapter option handling use top-level signature keys. §18.18.8 now names them. |
| 14. Signature preview blocked by default | **Resolved.** The maintainer chose A. Imported and newly accepted PNGs use the shared host image URL policy. A blocked preview shows accessible feedback and preserves the stored value. React mounted tests cover a PNG commit with the default policy and preview after enabling permission. Signature suites also passed in the three Svelte and three Vue registries. The spec, walkthrough and behavior vector describe the same policy. |
| 15. Numeric URI input | **Resolved.** The maintainer approved the string-only overload and explicit conversion for numeric IDs. The shared fixtures cover both direct numeric rejection and successful explicit conversion. |
| 16. Conditional pruning beside a dynamic editor | **Covered in all three families.** React and Svelte already combined pruning and a dynamic table heading. New tests put `$dynamic` on the editor with the pending draft. Vue lacked overlay integration at the review baseline. The three Vue Web Components now verify that the active overlay label and editor draft survive pruning. The [Vue conformance status](../../jsonforms-vue-renderers/docs/conformance/status.md) records the overlay tests and remaining coverage. |
| 17. Required diagnostics with no standard code | **Code catalog and implementation updated.** §21 names portable codes and reporting boundaries. Malformed tables, invalid composed shells and unavailable Slots have targeted tests. Mounted React, Svelte and all three Vue registries report `dialect.unsupported` for unsupported declarations. Cross-port variant diagnostics remain open. |
| 34. English-only malformed-table alert | **Fixed in all three families.** The existing malformed-table tests failed after adding a form translator and expecting its Bulgarian alert. They passed after routing the visible message through the translator. The native table, alert location and invalid-layout recovery remain under the existing contract. |
| 35. Clear focus in a Web Component | **Fixed in React and Svelte.** React's checkbox test and Svelte's separate radio, checkbox and card browser cases reproduced missing focus return. React and Vue passed the new standalone Web Component cases for all three presentations. Vue also passed its case that replaces the radio options during Clear. §18.28 and the portable cases now include shadow-host focus. |

## Spec tooling, fixtures and documentation

| Finding | Assessment and action |
| --- | --- |
| 18. Pending and proposed labels | **Corrected.** The config inventory identifies `resources` as a container and records consumption of `resources.enabled` and `markup.textParamSpans`. The composed-array walkthrough describes acceptance steps for an accepted optional feature. The inventory already says its reference status is historical context. Current implementation evidence belongs with the adapters. |
| 19. Ajv sample expected to fail | **Known, reproduced and documented at the sample.** The pre-existing test reproduced the discrepancy on Ajv 8.20.0. The validator-specific note is now machine-readable beside the sample. The case keeps the standard invalid expectation, and the test limits the exception to the recorded validator and version. The maintainer's validator-pilot decision still governs. |
| 20. Behavior-vector validation is shallow | **Validation extended.** Check embedded UI schemas and configuration objects, compile embedded data schemas in context, and verify direct layout Control scopes across literal keys, local references and conditional branches. Typed scenarios define exact observations. Prose expectations and scoped detail bindings outside the direct layout keep their case-specific acceptance checks. |
| 21. Prose-only behavior vectors | **Decision recorded.** Use executable scenarios for the high-risk interactions first. Retain remaining behavior vectors as documented acceptance cases and report execution independently. The suite includes stale confirmation, retained draft, composed visibility, and malformed-table recovery scenarios. |
| 22. Coverage by section | **Inventory updated.** List typed scenarios and behavior vectors separately by exact numbered heading, identify unresolved section references and examples without a direct case, and keep these counts independent of renderer execution. |
| 23. Evidence digest misses example changes | **Decision recorded and comparator updated.** Use the current scenario and referenced fixture fingerprint for current evidence. Use Git or the original CI run for historical reports. Cross-project evidence writers must use the current comparator's digest. |
| 24. Example data does not go through its schema | **Implemented in the spec checks.** Validate catalog data with its dialect and declared cross-field comparison settings. Require valid data by default and exact path/keyword expectations for intentionally invalid fixtures. Runtime normalization and custom messages have separate host coverage. |
| 25. Stale generated index is silently rewritten | **Fixed.** With altered example data, the existing generated-index test failed before generation and passed after regeneration. `pnpm test` now leaves generation to the explicit generator and build. An exact generator-output assertion and CI diff enforce the checked-in index. |
| 26. Independence check misses the catalog | **Fixed for catalog entries.** The check now scans the catalog as well as the spec and example walkthroughs, including the Ant Design spelling. Removed the catalog's component-library requirement and two implementation-specific examples from normative prose. The remaining `createFormsAjv` references describe reference implementations. The catalog now states the capabilities a portable host needs. |
| 27. Examples need a non-default validator | **Reproduced and documented.** Plain Ajv with format comparison keywords rejects the two `$data` fixtures. Ajv can also encounter the duplicate Draft-07 meta-schema ID. The catalog now states these requirements and the 2020-12 default for its dialect example. The new catalog test failed before the update and verifies compilation with the required settings. A capability ID for automatic demo filtering is a separate catalog extension. |
| 28. Translation checking is uneven | **Published example coverage added.** All 62 examples ship English and Bulgarian catalogs. The tests resolve authored labels, descriptions, choice text and captions. Groups named by their authored header content do not require a second label. Intentional equal strings such as proper names remain valid. |
| 29. Permissive authoring schemas | **Contextual warnings implemented.** Keep open schema extension points. The shared authoring layer reports contextual breakpoint, table geometry and composed placement warnings. The editor source panel validates declared options when the selected target has a single candidate registration for the type. Unknown or ambiguous extensions retain generic editing. |
| 30. No bundled offline config editor schema | **Spec export and editor adoption implemented.** The self-contained config schema resolves shared options offline and is registered for the visual editor's config and model source panels. |
| 31. Minor release includes behavior changes | **Decision recorded.** The maintainer reaffirmed 1.4.0 for the combined review changes, including removal of the Boolean table selectors, with migration notes. This decision does not change the normal release classification rule. No publication was performed by this review. |
| 32. Working notes and coverage policy ship as docs | **Decision recorded and packaging updated.** Historical notes and the renderer projects' 85% gate live in the maintainer review area. Published coverage guidance describes instrumentation without a project-specific threshold. |
| 33. Core compatibility versions | **Clarified.** Normative prose now points to the manifest peer range. Literal path support in earlier versions, the supported range and the version in the test setup answer different questions. Preserve the last two in package metadata and verification notes. |
| 36. Editorial issues | **Corrected.** The shared pagination table covers local, composed and remote presentations, the validation-count wording names the two operations, the mixed-frame paragraph sits with mixed editors, and §18.29 has a proper heading break. The migration guide calls out strict Boolean flags. The package version follows the approved Changesets release workflow. |

## Review closeout

The design decisions for these 36 findings are recorded in the maintainer
queue. Findings 7 and 19 have approved follow-ups for layout-only spanning
and the validator discrepancy.

- [x] Verify the remote collection guard with incompatible registries in
  React, Svelte and Vue and with unsupported specialized presentations.
- [x] Verify responsive sizing mode changes in the applicable mounted
  registries with the [standalone probe](probe-responsive-mode.cjs).
- [x] Verify unsupported schema dialect diagnostics in React, Svelte and Vue.
- [x] Verify reserved actions and Slots in mounted React, Svelte and Vue.
- [ ] Complete `variant.inapplicable` and `variant.unsupported` diagnostics
  and verify fallback for rejected local composed-array presentations. All
  three ports cover the tuple boundary and unavailable remote presentations.

Record the remaining implementation and verification work here. Renderer
release gates and publication are tracked in the renderer projects and the
release checklist.

## Reproducible checks

- **Spec.** `pnpm check` passed the script tests, TypeScript tests, authoring
  validation, documentation build and package check. The isolated fixture
  mutations described above do not alter the working examples.
- **Vue.** `node tests/browser/webcomponents/runner.ts` with
  `--nested-array-command-only`, `--choice-clear-shadow-only`, `--radio-clear-focus-only`,
  `--conditional-dynamic-draft-only`, `--signature-only`, or
  `--remote-collections-only` exercises the local Web Component builds.
  `pnpm exec vp test run table-layout.spec.ts scoped-profiles.spec.ts label-interpolation.spec.ts`
  covers mounted table dispatch and the scoped and CEL policies.
- **React.** `pnpm test:composed-command-boundary` mounts Ant Design and shadcn
  using source registries. `pnpm exec vp test run booleanClearFrame.test.tsx tableLayout.test.tsx conditionalFields.test.tsx signatureField.test.tsx celHelpers.test.tsx`
  exercises focus, table diagnostics, pending edits, signature policy and CEL.
  `pnpm test:remote-collection` checks both production demo modes. The
  standalone Web Component runner's `--choice-clear-shadow-only` mode checks
  automatic and manual element registration.
- **Svelte.** In the relevant renderer packages, run the
  `ComposedArrayConformance`, `RadioGroupControlRenderer` and
  `ProjectionBoundaries` tests. The extended package owns the mounted
  `TableLayoutRenderer` and `RemoteArray` tests and the CEL helper tests.
  The checkbox, radio and card suites passed 203 tests across Flowbite,
  Skeleton and shadcn. The shadcn sketch registry also passed the focused
  shadow-host and nested-command checks.

Vue's complete production build, React's library and Web Component builds,
and the affected Svelte package type checks passed. Repository-wide Svelte
lint and formatting still report findings in untouched files. React and
Svelte dead-code scans still report findings outside the changed behavior.
Ajv's deferred Draft 2020-12 discrepancy remains in the spec test output.

This verification targets the review findings. It does not constitute a
complete release-gate or conformance run for any renderer project.
