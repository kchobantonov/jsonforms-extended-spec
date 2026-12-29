# Evidence and minimum test plan

## Working snapshots and conformance claims

A numbered pilot identifies a pinned working snapshot used to test changes
across projects. One snapshot can exercise several features or renderer sets,
and a focused rerun can cover a single regression. There is no required number
of pilots. A conformance claim requires a complete, current evidence record for
the renderer set, platform and delivery mode in scope. Reuse prior results only
when the relevant inputs and execution boundary still match. Track exploratory
work such as the alternate validator separately from release evidence.
Scenario reports get their combined scenario and example fingerprint from
the current comparator. Run fresh evidence when that fingerprint changes.

## Establish the denominator before reporting a percentage

Identify all case IDs and applicable variants in the pinned revision. Expand
parameterized cases and record the corresponding test IDs from each target.
Fixture metadata, schemas and test source files help find omissions. Assign
test credit only after observing an applicable outcome. The optional inventory
script in the spec source checkout lists headings, fixture pointers and file
fingerprints to help maintain the mapping.

For each renderer set and platform, review every heading including the parent
text between subheadings. Classify context, proposals and duplicate references
with reasons. Split each applicable rule into independently observable outcomes.
Give each outcome a stable ID. For example §7.4 needs distinct rows for default
size, zero, axis, weighted participation, gaps and focus behavior. Map the same
outcome across multiple source references once. Inspect conditional options,
tables, exceptions, accessibility guidance and diagnostics as well as MUST text.
Use the [report template](conformance-report-template.md) for each outcome. Compare with
the schemas, examples, [configuration inventory](../conformance/config-consumption.json),
authoring, behavior, localization, dialect and review cases. Inspect all pitfalls,
including unnumbered entries. Add cases where no existing test exercises the rule.

## Feature scope

Start with every accepted feature in the working spec, including Appendix B,
and classify each against the role of the target. Use the [backlog](todo.md)
to identify proposals and experimental features such as the §11 overlay
profile. Evaluate accepted paths and resource prerequisites independently
of experimental features. Keep opt-in capabilities disabled until authorized.

| Finding | Evidence and consequence |
| --- | --- |
| Applicable | Include the feature and all related cases in the target inventory. Unimplemented or unverified work remains a gap. |
| Native equivalent | Map the portable behavior to the native interaction and pass the same applicable cases. Include accessibility, typed data, errors and cancellation. Identify any library-specific options the equivalent cannot honor. |
| Platform limitation | Document the platform and version, technical cause, reproduction, alternatives checked, user-visible fallback and tests. Narrow the claim and keep the limitation visible. No passing credit for the missing behavior. |
| Other role | Identify the responsible target and evidence. For example, test graphical authoring in the editor and actual selection in the renderer. |
| Experimental or proposed | Keep separate from the accepted denominator. If offered, test and report separately. |

A missing widget, an unimplemented integration or a delayed pilot does not
establish a platform limitation. For example, a native code editor can satisfy portable
editing requirements without claiming support for Monaco-specific settings.
A narrower interim claim never closes the remaining implementation work.

## Conformance execution

**Every applicable case must be exercised and pass.** The spec project checks
its own package and fixture integrity once per pinned snapshot. For every
renderer set, editor or host, exercise each applicable case through tests in
that project's language and framework, at the boundary described by the case,
including negative cases and every input within a parameterized case. Link
each ID or source pointer to evidence. Language-specific equivalents must
consume the same inputs and assert the same outcomes. A passing portable
scenario subset cannot stand in for the other spec tests.

List the entire inventory before scoping. Account for every entry, including
host, editor, schema and tooling checks. Assign cross-cutting checks to the
responsible project and reference its evidence. Separate proposals and genuinely
inapplicable capabilities with a reviewed rationale. Never drop a failing,
unsupported or unimplemented case to improve the percentage. A claimed profile
requires all its cases. A narrower claim must identify every omitted profile.
Failed, skipped, blocked, unverified or stale required cases prevent a claim.
An applicable test case requires a passing result from the target's test suite.
For remaining
visual and interaction requirements retain reproducible observations and
capture new portable tests for uncovered behavior.

Report the applicable total, executed and passed counts. Both executed and
passed must equal the total. A zero denominator provides no evidence.
Count vectors inside a case separately where they exercise distinct inputs.
Inspect specification tests and remaining unmapped requirements when the
inventory changes. Passing a finite suite alone cannot establish completeness.
For `collection-draft-acknowledgement`, use the actual host adapter exposed by
the renderer set, including a custom element when offered. A direct renderer
mount may bypass the event and property forwarding that loses acknowledgement
provenance. Exercise both synchronous acknowledgement and independent equal
replacement with the same queued edit and command.
For `file-read-progress-settlement`, exercise the normal file adapter with a
deterministic asynchronous read. Exercise the accessible Cancel action in the
dialog or inline progress UI. Check for zero data writes, retained attachments,
settled pending validity and no late progress reopen or commit. Exercise chooser
dismissal separately, before a file read starts.
For the optional `server-control-association` behavior vector, server-render
the published repeated-scope forms and hydrate the same markup. Compare the
actual control and label identifiers and DOM element continuity, then edit one
form and verify the other form's data. A client-only mount cannot establish
server rendering or hydration support.

Use [production coverage instrumentation](conformance-coverage.md) when a
renderer project collects coverage. Keep implementation coverage separate from
the spec pass rate and report it independently for each renderer set.

## Independent registry evidence

Use the [portable scenarios](../conformance/scenarios.json) and
[behavior vectors](../conformance/behavior.json) from the same pinned spec.
Keep fixture IDs, inputs and expected results in the spec. Each implementation
exercises the described actions in its own language and test framework, and
links its observations to the matching case. Use helper assertions for logic
owned by a helper and mounted cases for actual renderer and editor outcomes.
Record partial evidence when a single test covers only some expected outcomes.
The target project chooses its test runner, platform APIs and report format.

For each set, load the same registration list, tester ranks, cells and host
options used by its shipped entry point. Record the exact package versions,
registration order and selected component for each relevant case. Start with
isolated state. Check that another set or a test override cannot supply the
winning renderer. Exercise real dispatch through nested detail and cells.
A direct component test can diagnose a failure but cannot prove selection.

Reuse fixture definitions across sets. Projects can share target-specific test
helpers where appropriate. Produce fresh results and instrumented production
coverage for each set. Keep distinct evidence for claimed platforms, base and
extended modes, and wrappers that change dispatch or interaction. Identify the
set, mode, platform and run in the target project's report. Verify that the
reported identity matches the intended target. Never copy another set’s result.

A family-wide claim requires every included set to satisfy both gates.
A failing set stays visible even when others pass. Record editor integrations
against the actual preview target separately from generic offline editing.
A shared-core pass carries no renderer credit.

## Visual and interaction checks

Use [the visual catalog](../conformance/visuals.json) for state names, fixtures
and widths. Review each applicable state at 320 and 1024 CSS pixels or
document equivalent native viewport sizes. Follow the [capture procedure](visual-references.md#capturing-implementation-evidence).
Use the actual renderer registry and synthetic data. Compare screenshots
against a baseline from the same set, theme and environment. Across sets,
check what users can see and do. Differences in icons, typography and
spacing are acceptable when the contract and usability remain intact.

- **Files.** With long names and multiple files, verify compact containment,
  discoverable full names, individual removal, Clear all and feedback beside
  the action. Reject a file and confirm the previous selection survives.
  If the standard upload widget hides essential controls, adapt its presentation
  while retaining the platform picker and accessible actions.
- **Validation and navigation.** Follow a field error into a table or collapsed
  panel. Check its association, keyboard access, focus visibility and recovery
  after correction. Verify the same behavior with long translated labels.
- **Customized arrays and resources.** Check that pagers stay reachable,
  repeated controls identify their row, focus survives edits and pending,
  failed, empty and revoked states remain distinguishable. A stale response
  cannot replace a choice or restore a revoked action.
- **Editor.** Identify the selected source and preview target. Change a field,
  use undo and verify the preview, selection and exported document. Check
  that narrow panels retain keyboard access to inspector actions.

Exercise keyboard, touch and accessibility semantics where supported. Record
focus order, names, roles, state and observed action results alongside the
capture. A screenshot alone cannot demonstrate these. For a custom component,
record the native limitation and regression case that justifies the change.

## Minimum checks for a renderer claim

Apply every relevant row to each actual set. Add the target plan's cases and
all applicable requirements from the inventory. These smoke checks alone
cannot certify the entire spec.

| Area | Required observations for the feature |
| --- | --- |
| Dispatch and data (§§1–5, 19, 23, 28–29) | Check actual tester winner and fallback with competing registrations, refs, typed choices, unknown options, literal path segments, invalid and absent values. Compare exact JSON before and after edits. Check validation, display and authoring separately. |
| Layout and navigation (§§6–8, Appendix B) | Test explicit zero and false, hidden children and gaps, Spacer on both axes, mixed sizing, splitter limits, first authored region ownership, header accessibility, manual closure, restoring the prior panel on host re-expansion, first-visible fallback, reordering, visibility, retained drafts and conditional replacement. |
| Text and trust (§§9–14, 17, 25–26) | Test missing and empty translations, locale switch, inert placeholders and Markdown literals, unsafe URLs, denied actions and script gating, unsafe property paths and context projection. Exercise disabled features with no side effects. Distinguish path, template, CEL and experimental overlays. |
| Controls (§§15–19, Appendix B) | Exercise every shipped format and variant through registry and applicable cells. Check read-only and restricted changes, required/clear, invalid drafts, focus, file feedback, temporal round trips, mixed JSON, combinators, recursion limits and local versus container errors. |
| Collections (§18 and Appendix B) | Check initial values, tuple constraints, sorted and filtered edits, pagination, repeated equal values, cancellation, stale confirmation, row detail, validation and preserved focus. Verify the exact source occurrence changed. |
| Authoring and runtime (§§20–24, 27–30) | Test unknown-field preservation, effective versus authored values, diagnostics without private values, state isolation, host integration, real demos, keyboard, accessible names and feedback. Use [visual references](visual-references.md) at narrow and wide sizes. |
| Composition (§31) | Run both composition profiles and the [composed example](../examples/composed-array/README.md). Exercise nested owners, custom templates, repeated and missing slots, shared pagination, read-only actions, stale callbacks, focus after removal, specialized file arrays and ordinary fallback. Verify object and tuple support separately. |
| Remote collections (§33) | Check the host compatibility boundary with unsupported and unknown registries, then check provider registration separately with a supported registry. Use the [remote example](../examples/remote-collection/README.md#check-renderer-compatibility) and report both observations. |
| Resources (§32) | Run both resource profiles and the [reviewer example](../examples/resource-reviewer/README.md). Check zero calls when inactive or denied, loading with saved ID, valid empty results, invalid shape, retry, dependency changes, late responses, revocation, tenant isolation, unmount and no provider secrets in data or diagnostics. Use controlled mock providers. |

Test each relevant profile in [scenarios.json](../conformance/scenarios.json).
The inventory lists the exact IDs. Capture observations independently of the
expected values. Compare typed JSON and side effects. Pin locale, time zone,
input method and platform where relevant. Keep reports for every declared
scope and preserve failures that can serve as regression evidence.

A scoped claim needs a reviewed mapping of every applicable obligation to
fresh passing evidence. Document manual steps and captures for observations
outside automated coverage. List unsupported features and untested platforms
outside the claim. Distinguish evidence for authoring, host, helper and renderer
behavior.

### Locale precedence

Run the current [localization cases](../conformance/localization.json) per set.
Verify all seven sources in `locale.source-order`, a configured fallback,
partial bundles, script subtags and locale switches. Test the actual translator
and a bundle-only mount. In the editor preview show the winning source without
persisting inherited messages. Keep plural pilots separate from accepted cases.

### Optional ICU catalogs

For a §9.10 claim, execute [ICU cases](../conformance/icu.json), including
rejections, through the selected formatter and the rendered host. Check
plain and CEL catalogs in the same session. Verify a closed Group's accessible
count, zero reviewer results and language switching. Test grammar and numeric
formatting separately when the matched and requested locales differ.
