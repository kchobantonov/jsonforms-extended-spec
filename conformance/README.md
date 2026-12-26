# Portable conformance suites

The cases describe the setup, user actions and expected outcomes shared by
all applicable implementations. Each project translates them into tests in
its own language and framework, using the published fixture or equivalent
inputs. The target project owns its test runner, locators, commands and
reports. The [verification guide](../docs/conformance-verification.md)
describes the evidence required for a claim.

For example, a React test and a Kotlin test may stage the same saved choice,
revoke permission and check that the stored value survives. Each test uses
its own renderer integration, assertions and reporting. The shared case
defines the initial state, the action and the expected result.

| Suite | Behavior to test | Evidence to retain |
| --- | --- | --- |
| [Scenarios](scenarios.json) | Exercise the described sequence in the real renderer registry or editor. | Exact observations, failed step and environment. |
| [Behavior](behavior.json) | Exercise every input variant for each applicable case. Translate descriptive actions into the target's normal user operations. | Each expected field, the observation that proves it and the input variant. |
| [Authoring](authoring.json), [review](review.json), and [configuration](config-consumption.json) | Verify document structure, accepted and rejected authoring, and resolved options. | Actual document and diagnostics. For runtime precedence also mount the affected registry. |
| [Generic editor](metadata/generic.json), [selection](metadata/generic-selection.json), and [perspectives](metadata/perspectives.json) | Import and edit through an actual editor. Exercise selection, undo, saving, reopening and preview while keeping unknown metadata distinct from unsupported behavior. | Committed document, UI state, exact writes and the preview target. |
| [Localizations](localization.json), [ICU](icu.json), and [CEL](cel-helpers.json) | Use the declared translator or evaluator, then exercise the applicable user-facing behavior. | Matched locale and source, displayed output or diagnostic, and data integrity. |
| [Dialects](dialects.json) and [invalid documents](expected-invalid.json) | Validate under the named profile. Observe editing and display separately where requested. | Validity, locations and keywords, plus real renderer results for visual behavior. |
| [Visual states](visuals.json) | Mount the described state at the required widths with the target's theme. | Bounds, roles, accessible names, keyboard and pointer results, and representative captures. |

For a new case, include a stable ID and contract reference, inputs that can
be loaded without external services, initial state, actions in order and
independent expected observations. Name exact JSON values and paths. State
which writes, requests, diagnostics or UI transitions must be absent when
that absence is meaningful. Use [examples](../examples/catalog.json) when
they provide the same reproducible input. Supply all setup needed for an
independent test, including permissions, locale, asynchronous outcomes
and input mode when they affect the result.

For each claim, review the accepted rules and map them to cases. Cover all
applicable input variants in the target's tests at the boundary named by the
case. Add a portable case for an uncovered requirement and report which
requirements still lack executed evidence.
Each report records the expected outcomes and their observed results. Use
the [report template](../docs/conformance-report-template.md).
