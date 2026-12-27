# Portable conformance suites

The cases describe the setup, user actions and expected outcomes shared by
all applicable implementations. Each project translates them into tests in
its own language and framework, using the published fixture or equivalent
inputs. The target project owns its test runner, locators, commands and
reports. The [verification guide](../docs/conformance-verification.md)
describes the evidence required for a claim.

Load [suite.json](suite.json) to discover the fixture collections from the
source checkout, documentation site or npm package. Each collection names a
fixture file relative to the index and an RFC 6901 pointer within that file.
The empty pointer selects the whole document. Iterate the selected array, or
use the selected object as one case when `single` is true. Read the whole
fixture for shared setup such as locales, targets or viewport sizes.

Identify a case by its fixture file and `idField` value. For an entry without
an `idField`, use its JSON pointer in the pinned fixture. The `kind` selects
the case format described below. Treat a collection marked `proposed` and any
case whose own status is `proposed` as exploratory. The remaining entries
include opt-in profiles and multiple implementation roles. Review applicability
using the case and specification before counting results. Expand each case's
inputs and assert each expected outcome.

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

Web Component targets can reuse the reference browser probes for
[collection presentation](browser/remote-presentation.mjs) and
[host operation forms](browser/remote-operation-forms.mjs). Supply a browser
page, a mounted element from the target release, and the corresponding JSON
case. The target controls registration and can supply a family-specific
disclosure locator. The JSON cases also support adapters for other platforms.
Use the [font probe](browser/web-component-fonts.mjs) with a registered
element and the shared font case. The probe includes a subset font with its
license and exercises the glyphs Chromium actually draws.
The [URL policy probe](browser/url-policy.mjs) checks exposed link destinations
and image sources without navigating or requiring the image to decode.
The [manual registration probe](browser/custom-registration.mjs) checks
pre-upgrade inputs, per-instance defaults, capability identities, localization,
events and the header slot for a target that exposes one.

Projects that use LCOV can use the [coverage merger](reporting/coverage-merge.mjs)
to retain each source package's executable counters and add verified consumer
hits. Supply case-specific outcomes separately from coverage results.

For each claim, review the accepted rules and map them to cases. Cover all
applicable input variants in the target's tests at the boundary named by the
case. Add a portable case for an uncovered requirement and report which
requirements still lack executed evidence.
Each report records the expected outcomes and their observed results. Use
the [report template](../docs/conformance-report-template.md).
