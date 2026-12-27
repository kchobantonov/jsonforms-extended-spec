# Maintainer review

Keep shared decisions, release checklists, and reproducible probes in Git.
Use `review/local/` for draft notes and one-off artifacts. Raw validator
reruns stay in local `*-results.json` files or CI artifacts. The npm package
excludes this directory.

See the [remote collections implementation handoff](remote-collections.md) for
the 17 feature decisions, project tasks, acceptance scenarios and open questions.
See the [model-driven workspace proposal](admin-workspace.md) for the pending
admin design and editor host integration.

**R1–R12 are resolved.** The remaining [human reviews](#human-review-when-evidence-is-available)
and [release decisions](#release-decisions) are open. Ask one question at a time,
mark the recommended answer and explain why. Wait for an explicit decision.
Record the answer, date and affected files below. Keep IDs stable.

Use the [behavior changes and example walkthrough](behavior-changes.md) to
review the visible changes against spec 1.3.0.

Recommendations describe a direction for review. They do not authorize a
release, a live integration or changes to another repository. This file is
a workspace checklist outside the published specification.

## Container validation details decision

Approved `showValidationDetails` on December 26, 2026. A local Boolean overrides
the namespaced form setting. The default is true. False uses a localized
notice and preserves direct validation messages and field feedback.
[Rule](../docs/spec.md#83-the-container-validation-indicator) ·
[Example](../examples/container-validation-indicator/README.md#combined-error-summary)

## Resolved design decisions

| ID | Question and consequence | Option A | Option B | Status |
| --- | --- | --- | --- | --- |
| R1 | Beta was initially open. The user chose Gamma. All headers stay visible as the host changes collapsed from false to true to false. Which panel reopens? | Alpha, the first visible panel. Keep §8.8 and the portable case. This matches the Svelte, Vue and Kotlin source review. | **Recommended.** Restore Gamma within the same form if still visible, otherwise the first visible panel. This preserves the user’s place and requires per-instance state. C replays Beta as React Ant Design did. D keeps all panels closed. | Selected B |
| R2 | Which consumers should pilot the shared TypeScript helpers first? | React and Svelte common packages, with an editor preview and undo check before adoption. They already share the most code. | Svelte and the editor first, then verify an independent renderer family before publishing. | Selected A |
| R3 | Which translation wins across locales? | Locale first. Within each locale the form overrides the renderer. Try the requested hierarchy, configured fallback (default English), then the documented default. | Exhaust all form translations before using renderer messages. | Selected A |
| R4 | How should catalogs support plurals? | Host-managed pilot | Mandatory ICU in every port | Selected C. Optional standardized ICU profile with CEL and host compatibility. |
| R5 | Which feature should be the first end-to-end optional profile pilot after shared layout work? | The Svelte reviewer dropdown with a mock directory. Preserve the saved ID through failed refreshes. Integrate the existing Camunda form only after authorization checks pass. | Composed arrays first, exercising editor placement, pagination and removal after a row changes. | Selected A |

R1 was resolved in favor of B. Reopening after a host setting changes is distinct from
hiding the entire accordion. The [W3C pattern](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/)
describes header interaction and accessibility. It leaves this choice open.
[GOV.UK](https://design-system.service.gov.uk/components/accordion/) provides
a precedent for remembering open sections. The selected memory lasts only
for the mounted instance.

### Resolved implementation decisions

Ask one at a time. Track answers in the log. The [project index](implementation-projects.md)
can proceed with evidence collection independently.

| ID | Topic | Decision |
| --- | --- | --- |
| R6 | Coverage | Decided. 100% of applicable spec tests must run and pass. Hybrid. Each available production coverage metric must independently reach 85% per set. Document genuine platform gaps. |
| R7 | Profile scope | Selected A. All applicable accepted features for every extended set, with verified equivalents or documented platform limits. Track experiments separately. |
| R8 | Certification | Selected A. Run the full applicable suite independently through each actual registry and measure its production coverage separately. |
| R9 | Presentation | Selected A. Prefer native styling and components. Require equivalent interactions and accessibility, with targeted adaptations where needed. |
| R10 | Core scope | Selected B. Extract proven framework-independent behavior one feature at a time after comparison in two consumers. |
| R11 | Editor | Selected A. One editor with generic offline editing, optional metadata and connected previews. Portable, Target-specific and Advanced filter the same document. |
| R12 | Progress | Originally selected central tracking. Superseded by project-owned plans, status and evidence, with a [link index](implementation-projects.md). |

### Evidence for the decisions

- **R1** — [Cross-port findings](../../jsonforms-extended-core/docs/conformance/renderer-source-cross-check.md), [§8.8](../docs/spec.md) and `accordion.reopen` in [portable cases](../conformance/scenarios.json). The local React Ant Design run had seven passes and one failure. The other ports were inspected in source only.
- **R2** — [Reuse and migration plan](../../jsonforms-extended-core/docs/conformance/reuse-assessment.md). In a sibling checkout see [core instructions](../../jsonforms-extended-core/README.md) and [the initial changeset](../../jsonforms-extended-core/.changeset/shared-layout.md). The packed consumer and source comparisons do not establish mounted renderer parity.
- **R3–R4** — [Localization review](../docs/localization-review.md) and [current and proposed cases](../conformance/localization.json). Look for partial regional bundles, an intentionally empty translation and an accessible count after a locale switch.
- **R5** — Compare the [reviewer walkthrough](../examples/resource-reviewer/README.md) with the [composed array](../examples/composed-array/README.md). Both profiles are optional.

## Human review when evidence is available

- **React pilot23 visual checkpoint.** Actual production demo captures are ready
  for the [Ant Design native reviewer](../../jsonforms-react-renderers/docs/implementation-evidence/pilot23/antd-reviewer-native.png),
  [Ant Design Web Component reviewer](../../jsonforms-react-renderers/docs/implementation-evidence/pilot23/antd-reviewer-webcomponent.png),
  [shadcn native numbered directory](../../jsonforms-react-renderers/docs/implementation-evidence/pilot23/shadcn-numbered-native.png),
  [shadcn Web Component numbered directory](../../jsonforms-react-renderers/docs/implementation-evidence/pilot23/shadcn-numbered-webcomponent.png),
  [shadcn native kitchen sink](../../jsonforms-react-renderers/docs/implementation-evidence/pilot23/shadcn-kitchen-native.png),
  and [shadcn Web Component kitchen sink](../../jsonforms-react-renderers/docs/implementation-evidence/pilot23/shadcn-kitchen-webcomponent.png).
  The production demo verified both edited names in the data editor and
  reviewer selection followed by previous-page navigation in all four combinations.

- [ ] **V1 · File interaction.** Review compact and narrow layouts against the [drawings](../docs/visual-references.md). Check whether individual removal, Clear all, long names, errors and keyboard focus are easy to find. Request screenshots or a live walkthrough from a real renderer first.
- **Editor pilot23 visual checkpoint.** Review the [native numbered resource preview](../../jsonforms-editor/docs/implementation-evidence/pilot23/native-numbered-preview.png), [Web Component numbered resource preview](../../jsonforms-editor/docs/implementation-evidence/pilot23/webcomponent-numbered-preview.png), [native schema inference](../../jsonforms-editor/docs/implementation-evidence/pilot23/native-inference-preview.png), [Web Component schema inference](../../jsonforms-editor/docs/implementation-evidence/pilot23/webcomponent-inference-preview.png), [generic property editing](../../jsonforms-editor/docs/implementation-evidence/pilot23/native-generic-properties.png) and [renderer perspectives](../../jsonforms-editor/docs/implementation-evidence/pilot23/native-perspectives.png). See [editor implementation evidence](../../jsonforms-editor/docs/implementation-evidence/pilot23/README.md).
- [ ] **V2 · Editor experience.** Review a form using upstream renderers without metadata. Confirm that a user can distinguish unknown support from unsupported options, identify the preview renderer and edit standard fields. Use the [editor checklist](../docs/renderer-metadata.md). Preserve the baseline ability to author offline.
- [ ] **V3 · Translation preview.** Compare before and after screenshots and the source of each fallback for R3. Review plural sentences with a speaker of the target language before promoting the pilot.

## Release decisions

See the [release readiness and file inventory](release-readiness.md) for the
spec version recommendation, core publishing prerequisites and commit scope.

- [x] **S1 · Specification version.** Approved 1.4.0 for the current scope on December 26, 2026. The spec is consumed by our own projects. The [migration notes](../docs/migrating.md) describe the changes those projects need to account for.
- [ ] **S2 · Shared core.** Review the proposed package name `@chobantonov/jsonforms-extended-core`, public exports and the planned 0.1.0 release after two consumer pilots. Confirm the GitHub destination, public npm scope and release workflow separately before publication. Keep credentials outside this file.

## Draft 2020-12 validator follow-up

The maintainer deferred work on Ajv issue 2720 on December 27, 2026. The
React and Svelte cleanup may proceed with this single known implementation
exception. Keep `dialect.contains-tail` in the suite. Its sample
`[1, "label", 2]` remains invalid under Draft 2020-12. Record an observed
acceptance as a deferred failure with the installed Ajv version. Run and
enforce the positive sample, the sibling case and every other applicable
case. Any release-readiness claim under this exception identifies the
failing sample and leaves full Draft 2020-12 validation unverified.
[JSON Schema Draft 2020-12 §11.2](https://json-schema.org/draft/2020-12/draft-bhutton-json-schema-01#section-11.2) ·
[Ajv issue 2720](https://github.com/ajv-validator/ajv/issues/2720)

- [x] **R14 · Keep the current renderer validator and run a separate pilot.**
  Ajv 8.20.0 accepted `[1, "label", 2]` in the
  `dialect.contains-tail` case. The standard and the portable fixture
  require rejection. The Svelte adapter reproduced that result, and
  `dialect.sibling` passed. The approved renderer path keeps Ajv and
  reports this capability gap. An independent pilot will evaluate a
  compliant option.
  The installed 8.20.0 source confirms the cause: `contains.ts` sets
  `it.items = true` before validating array items, and
  `unevaluatedItems.ts` exits immediately when that marker is true. Its
  remaining item representation is a starting index, which cannot represent
  arbitrary successful `contains` indices interleaved with other elements.
  A correct general fix needs per-index annotation tracking and combination
  across successful subschemas, including references and applicators.
  A candidate for an independently measured replacement profile is
  `@corvus-dotnet/json-schema`. The December 2026 Bowtie Draft 2020-12
  report lists Corvus JavaScript 0.1.2 with zero reported issues,
  Hyperjump 1.18.0 with seven and Ajv 8.20.0 with 265. These are the
  report's combined issue counts across its test configuration, which
  includes skipped and errored tests as well as failed assertions.
  Corvus documents synchronous compiled validators, detailed error locations,
  format registration and annotation collection. Hyperjump compiles
  asynchronously and provides synchronous instance validation after
  compilation, with detailed error formats in its experimental API.
  The [isolated Corvus pilot](validator-pilot/README.md) passed all four
  canonical dialect samples. Preliminary compilation and boolean validation
  were fast, while detailed diagnostic collection and bundle size were larger
  than the existing Ajv path. The Hyperjump host pilot passed all four
  canonical dialect inputs in the Svelte browser and preserved localized
  error ownership through edit in both React sets. A production candidate
  still needs to preserve the normal renderer validation lifecycle and
  registration isolation, cover required keywords, and measure per-edit
  latency and complete browser bundle size. Review the
  [validator pilot](validator-pilot/README.md), [Bowtie report](https://bowtie.report/),
  [Corvus JavaScript documentation](https://corvus-oss.org/Corvus.JsonSchema/docs/json-schema-for-javascript.html)
  and [Hyperjump API](https://github.com/hyperjump-io/json-schema).

- [ ] **Review a production Draft 2020-12 integration.** Keep the existing
  draft-07 path and caller-supplied validators. Prototype the dialect-specific
  path in the shared TypeScript package. Compile before enabling validation,
  retire pending compilation when the form's schema or registry changes and
  use the supplied schema registry for reference resolution. Verify the
  published React and Svelte artifacts preserve additional errors, translated
  messages, defaults and the supported renderer keywords. Measure per-edit
  latency and complete bundle size before deciding whether to enable the new
  path. The pilot's host-supplied diagnostics do not meet this gate.

## Engineering follow-up

These checks need execution before asking for sign-off. Record the build and results with each review request.

- R1 rerun confirmed React Ant Design replays Beta. Verify Gamma after implementation and rerun across sets.
- Check default Spacer allocation in both axes in mounted renderers. Verify focus, occurrence identity, drag and drop, undo and preview across the selected core pilots.
- Run the [generic editor cases](../conformance/metadata/generic.json) through full import, edit, undo and export. Initialization synthesized an empty schema for a UI-only import. Confirm whether export leaks it. The upstream MUI smoke check covered a command and rendered control only.
- Verify denied, revoked and stale resource responses with an authorized mock. Test pending confirmations against replacement occurrences. Track individual port coverage in the [conformance workflow](../docs/conformance.md).
- Before promotion revisit the [design backlog](../docs/todo.md), including newer JSON Schema behavior, timezone handling, reserved layout hints and content policies. Leave deferred work optional until a concrete use case warrants a decision.

## Review-ready working artifacts

The current implementation checkpoints are recorded in [project status pages](implementation-projects.md),
with exact revisions, test results and remaining gaps. Review the following
working-tree artifacts when convenient. Implementation and verification continue
while review is pending.

- The refreshed [kitchen sink](../examples/kitchen-sink/README.md) and its grouped
  56 companion examples. Svelte has mounted all 57 examples in all eight
  native and standalone configurations, including Sketch.
- The Svelte shadcn visual checkpoints for [grouped navigation](../../jsonforms-svelte/docs/implementation-evidence/choice-pilot/shadcn-showcase-navigation.png),
  [choice cards](../../jsonforms-svelte/docs/implementation-evidence/choice-pilot/shadcn-kitchen-sink-choice-cards.png),
  [composed array](../../jsonforms-svelte/docs/implementation-evidence/composition-pilot/shadcn-composed-array.png),
  [composed tuple](../../jsonforms-svelte/docs/implementation-evidence/collection-regions-pilot/shadcn-tuple.png),
  [directory search](../../jsonforms-svelte/docs/implementation-evidence/resource-interactions-pilot/shadcn-search.png)
  and [numbered resource paging](../../jsonforms-svelte/docs/implementation-evidence/resource-interactions-pilot/shadcn-numbered.png).
  These captures are from prior implementation checkpoints; current source
  and packaging gates are tracked in progress.
- The pilot23 normal build is ready for visual review, including
  [Flowbite numbered resource selection](../../jsonforms-svelte/docs/implementation-evidence/pilot23/screenshots/flowbite-numbered-resource.png),
  [Skeleton composed object regions](../../jsonforms-svelte/docs/implementation-evidence/pilot23/screenshots/skeleton-composed-regions.png),
  [shadcn composed array cards](../../jsonforms-svelte/docs/implementation-evidence/pilot23/screenshots/shadcn-composed-array.png),
  and [Sketch reviewer selection on a narrow phone](../../jsonforms-svelte/docs/implementation-evidence/pilot23/screenshots/sketch-reviewer-mobile.png).
  The two resource captures show the actual selected reviewer after acknowledgement.
  The full portable comparator passed 52/52 for each of these families.
- File renderer captures from the full Svelte browser checkpoint include
  [Flowbite narrow multiple files](../../jsonforms-svelte/docs/implementation-evidence/pilot18/screenshots/flowbite-en-light-390-form.png),
  [shadcn narrow multiple files](../../jsonforms-svelte/docs/implementation-evidence/pilot18/screenshots/shadcn-en-light-390-form.png),
  [shadcn dark table cells](../../jsonforms-svelte/docs/implementation-evidence/pilot18/screenshots/shadcn-en-dark-1440-cell.png)
  and [Skeleton Bulgarian grid](../../jsonforms-svelte/docs/implementation-evidence/pilot18/screenshots/skeleton-bg-light-1440-grid.png).
  The captures precede the final normal rebuild and provide reviewable examples
  of responsive renderer geometry and native controls.
- The editor's native and standalone structural fragment, generic renderer,
  resource preview and ICU catalog preview screenshots in the sibling repository
  `jsonforms-editor/docs/implementation-evidence/metadata-editor`.
- Kotlin Material and Cupertino captures in
  `jsonforms-kotlin/docs/scoped-pilot/pilot8/screenshots`.
- React, Vue and Lit per-family observations and source coverage in each
  implementation repository's `docs/implementation-evidence` folder.
- R14 records the approved validator approach. The canonical case stays in
  the suite and the built-in validator limitation stays visible. Renderer-host
  ICU verification remains open after the shared formatter and offline editor
  checks.

## Decision log

| ID | Date | Answer and reason | Follow-up and verification |
| --- | --- | --- | --- |
| R1 | 2026-12-21 | B. Restore the previous visible category to preserve the user’s place. | Updated §8.8, P25, categorization example, review vectors, portable scenario and port plans. Verify per renderer. |
| R2 | 2026-12-21 | A. Pilot React and Svelte first to compare independent frameworks. | Updated the reuse guide and implementation plans. Check editor preview and undo before adoption. |
| R3 | 2026-12-21 | A. Keep the UI in the requested locale where possible. | Updated §§9.8–9.9, locale cases and implementation checks. Compare partial catalogs in each port. |
| R4 | 2026-12-21 | C. Offer an optional ICU profile while retaining existing catalogs. | §9.10, portable ICU cases, editor and adapter checks. Verify interoperability before claiming support. |
| R5 | 2026-12-21 | A. Pilot the Svelte reviewer dropdown with a mock directory before customized arrays. | Updated shared sequence and Svelte plan. Live Camunda integration remains separate. |
| R6 | 2026-12-21 | Hybrid. Require 100% of applicable spec tests to run and pass, plus at least 85% for every available production coverage metric per renderer set. | Updated all plans, verification, coverage and report templates. Require evidence for unavailable metrics. |
| R7 | 2026-12-21 | A. Target all applicable accepted features for portability across our extended sets. | Updated implementation scope, target plans and reporting. Verify native equivalents and disclose any gaps. |
| R8 | 2026-12-21 | A. Verify each renderer set independently. | Added a per-set tracker and registry evidence requirements. Shared test definitions can be reused. |
| R9 | 2026-12-21 | A. Preserve native styling and require equivalent usability and accessibility. | Added per-set visual checks and evidence fields. V1–V3 still need actual captures and review. |
| R10 | 2026-12-21 | B. Progressively share proven TypeScript behavior. | Updated the core plan and reuse guide. Verify each extraction through two consumers and preserve rollback. |
| R11 | 2026-12-21 | A. Universal editor with three authoring perspectives. | Updated §20, renderer metadata, editor plan and portable cases. Verify history, selection and export through actual editor interaction. |
| R12 | 2026-12-21 | A. Keep a central status view and build-specific evidence alongside each implementation. | Superseded by the later project ownership decision. |
| Reporting ownership | 2026-12-26 | A. Each project owns its plans, status, drivers and evidence. Keep a short link index here. | Relocated the existing material and kept the portable suites and reporting rules with the spec. |
| R13 | 2026-12-21 | A. Default extra clear buttons off for checkboxes, toggles and choice cards. | Reuse config.clearable and local options.clearable. Added behavior vectors for precedence and invalid imported choices. |
| R14 | 2026-12-25 | A. Keep the canonical failure visible and pilot a compliant validator separately. | Keep Ajv in the renderer path. Verify the candidate against the official suite and the mounted form lifecycle before proposing adoption. |

### Camunda invoice reviewer visual checkpoint

The actual original invoice reviewer form was captured with a mocked engine.
Review its [saved ID while the directory loads](../../camunda-jsonforms-plugin/docs/implementation-evidence/pilot23/jfe-camunda-reviewer-saved.png),
[available choices](../../camunda-jsonforms-plugin/docs/implementation-evidence/pilot23/jfe-camunda-reviewer-options.png)
and [acknowledged selection](../../camunda-jsonforms-plugin/docs/implementation-evidence/pilot23/jfe-camunda-reviewer-selected.png).
The browser tests verify the submitted ID and the Maven tests exercise the
embedded engine. Live container deployment remains to be verified.

### Vue pilot23 visual checkpoint

The production Vue demos were exercised in both native and Web Component
modes, including a reviewer selected on the second directory page, navigation
back to the first page with the saved ID retained in the Data editor, and
edited kitchen-sink values. Review the native family presentations:

- Ant Design Vue: [numbered reviewer](../../jsonforms-vue-renderers/docs/implementation-evidence/pilot23/demo/jsonforms-vue-antdv-native-numbered-reviewer.png), [composed array](../../jsonforms-vue-renderers/docs/implementation-evidence/pilot23/demo/jsonforms-vue-antdv-webcomponent-composed-array.png)
- shadcn-vue: [numbered reviewer](../../jsonforms-vue-renderers/docs/implementation-evidence/pilot23/demo/jsonforms-vue-shadcn-native-numbered-reviewer.png), [composed array](../../jsonforms-vue-renderers/docs/implementation-evidence/pilot23/demo/jsonforms-vue-shadcn-webcomponent-composed-array.png)
- Vuetify: [numbered reviewer](../../jsonforms-vue-renderers/docs/implementation-evidence/pilot23/demo/jsonforms-vue-vuetify-native-numbered-reviewer.png), [composed array](../../jsonforms-vue-renderers/docs/implementation-evidence/pilot23/demo/jsonforms-vue-vuetify-webcomponent-composed-array.png)

The [complete capture directory](../../jsonforms-vue-renderers/docs/implementation-evidence/pilot23/demo)
includes the composed regions, basic resource reviewer and edited kitchen sink
for all six combinations. Final conformance and production coverage checks
remain in progress.

### Kotlin pilot23 native visual checkpoint

Actual mounted Material and Cupertino demo journeys selected the second-page
reviewer, retained its ID after returning to the previous page, edited the
kitchen-sink first name, and mounted the composed array and region examples.
Ten [native screenshots](../../jsonforms-kotlin/docs/scoped-pilot/pilot23/demo/)
are available for review:

- [Material numbered reviewer](../../jsonforms-kotlin/docs/scoped-pilot/pilot23/demo/material-numbered-reviewer-selected.png)
- [Cupertino numbered reviewer](../../jsonforms-kotlin/docs/scoped-pilot/pilot23/demo/cupertino-numbered-reviewer-selected.png)
- [Material kitchen sink](../../jsonforms-kotlin/docs/scoped-pilot/pilot23/demo/material-kitchen-sink.png)
- [Cupertino composed array](../../jsonforms-kotlin/docs/scoped-pilot/pilot23/demo/cupertino-composed-array.png)

The visual journeys passed on JVM Compose. The missing renderer found in the
Draft-07 metaschema fixture has been corrected. Pilot25 passed all 114 catalog
mounts (57 examples per family) and 67 internal navigation paths in each family,
including the current Group region bindings and the kitchen sink. The focused
catalog and navigation results are available in the [JVM evidence](../../jsonforms-kotlin/docs/scoped-pilot/pilot25/gallery-focus/matrix/).
Browser and device evidence is separate.

### Pilot27 visual review

- [Svelte shadcn kitchen sink](../../jsonforms-svelte/docs/implementation-evidence/pilot27/screenshots/shadcn-kitchen-sink.png) and the [running preview](http://127.0.0.1:4193/#/examples/spec-kitchen-sink).
- [Editor preview evidence](../../jsonforms-editor/docs/implementation-evidence/pilot27/README.md) includes native and Web Component screenshots of generic properties, renderer perspectives, composed arrays and resource selection. The [running editor demo](http://127.0.0.1:4194/) uses the verified local Svelte packages.
- [React Ant Design kitchen sink](../../jsonforms-react-renderers/docs/implementation-evidence/pilot27/antd-kitchen-native.png) and [React shadcn reviewer selection](../../jsonforms-react-renderers/docs/implementation-evidence/pilot27/shadcn-reviewer-native.png). The [field report](../../jsonforms-react-renderers/docs/implementation-evidence/pilot27/README.md) covers the ten new vectors across the registries and shared functions.

The [project index](implementation-projects.md) records the
current package, coverage and delivery checks.

The Sketch composed-array overflow is reproduced in the
[425 px before capture](../../jsonforms-svelte/docs/implementation-evidence/pilot27/screenshots/sketch-composed-array-before.png).
The [after capture](../../jsonforms-svelte/docs/implementation-evidence/pilot27/screenshots/sketch-composed-array-after.png)
shows the wrapped labels within the card outlines. The dedicated browser
check passed in native and Web Component mode.
