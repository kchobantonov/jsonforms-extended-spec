# Portable conformance case reference

The [JSON suite index](../conformance/suite.json) lists all fixture collections.
The [suite catalog](../conformance/README.md) identifies shared test inputs,
expected outcomes and test boundaries. [Scenarios](../conformance/scenarios.json)
give each interaction a stable ID, spec section, applicability profile,
fixture and ordered observations. [Behavior vectors](../conformance/behavior.json)
describe setup, actions and expected outcomes.

Implement each applicable case in the target's language and test framework.
A native test can load the fixture or reproduce the same inputs and
expectations. Use the target's test tooling for setup, interactions,
assertions and reporting. The [verification guide](conformance-verification.md)
describes how to map requirements to evidence before a conformance claim.

## Interpreting the scenarios

Treat the action and assertion names as descriptions of interactions and
outcomes. For scenarios without explicit settings, the reference conditions
are an isolated form, no external network, English locale, UTC, light theme,
normal font scale and 1024 logical units of available width. Named examples
supply inputs through the [catalog](../examples/catalog.json).

An interaction targets the exact RFC 6901 data pointer, the unique authored
name or the named semantic action in the fixture. A missing editor may count
as hidden in a visibility assertion. An ambiguous target cannot establish
the intended result. When a case leaves a mock request or a confirmation
outstanding, its pending state is part of the observation.

Compare typed JSON including exact strings and array order. Object key order
is immaterial. Missing keys, null and empty containers are distinct. Compare
JSON numbers by their value, including signed representations of zero.
[JSON Schema Core §4.2.2](https://json-schema.org/draft/2020-12/json-schema-core#section-4.2.2)

| Fixture actions | Interaction being tested |
| --- | --- |
| activate, pressKey | Activate the named header, pager command or resource button, or focus the header and send the specified key. |
| edit, select | Replace and commit the field text, or choose the option with the specified typed value. |
| chooseFile, clearAll | Supply decoded bytes, name and media type through the real picker boundary, or activate Clear all. |
| cancelFileChooser | Open and dismiss the picker without supplying a file. Exercise both native cancellation and an empty result where the adapter exposes both. Observe zero committed writes and zero new reads. |
| updateConfig | Replace the host configuration on the same mounted form, without changing data or authored UI identity. |
| updateData, resize | Replace the host document or set the available width in logical units. |
| resolveMock, resolveObsoleteMock, revoke | Complete the current provider request, deliver the retired request's response, or revoke permission. For numbered pages, the current request is the live page request, distinct from obsolete operations. |
| search, loadMore | Submit the search text to the resource-backed chooser or invoke its load-more action. |
| enterPropertyName, renameProperty | Fill the new-property name editor or rename the targeted additional property using the authored interaction. |
| focus, blur, inputText | Focus the editor, move focus outside the form, or replace its text in one paste while keeping focus. Do not force a commit or bypass parsing. |
| patchData | Use the host's single-field update to replace the value at the pointer without moving focus or remounting the form. |
| failFileRead | Choose the supplied file and fail its asynchronous byte read through a mock platform reader. |
| removeItem, deleteProperty | Invoke removal for this source item or exact additional key through its own affordance. |
| confirm, cancelConfirmation, confirmIfOpen | Accept or cancel the active prompt. Only confirmIfOpen allows automatic dismissal on stale target replacement. |
| beginSignature, stroke, clearDrawing, cancelSignature, acceptSignature | Start signing or re-signing, drag across the pad from (20%,40%) through (50%,70%) to (80%,20%), clear the draft, cancel, or accept. |
| setOption, undo | Select the matching authored control, change one option in the inspector and commit, or undo the last transaction. |

| Assertions | Observation |
| --- | --- |
| data, valid, uischema | Whole committed JSON document, validity against the unchanged data schema with URI checking, or whole authored UI schema. |
| filePicker, multiline, canClearAll | Presence of a picker, multiline editing surface or reachable enabled clear-all action at the target. |
| expanded, regions | Open category names in authored order from accessible disclosure state, or visible child names per requested Group region in display order. |
| richText | Semantic content of the single paragraph. Merge adjacent literal runs, encode bold as `{"strong":"text"}` and retain every other construct as a distinct node. Flattening links or lists to text would hide an injection. |
| requests, choices | Cumulative retrieval attempts at the mock transport, or selectable directory IDs in order excluding a retained unavailable selection. |
| visibleItems | Source pointers of visible item roots in reading order. |
| originalData | Compare current committed data against an independent copy from before mount, including byte-for-byte equality of saved image strings. |
| canAccept, committedPng | Is Accept actionable? After acceptance check exactly one committed change at the target with a decodable PNG data URL containing visible ink. |
| localFeedback | Local operation message severity (warning, error, none). Exclude feedback about accepted invalid values. |
| additionalPaths, submittable | Sorted JSON pointers of additional errors, retaining duplicates. Separately probe submission eligibility including schema validity, additional errors and pending work. |
| visible, required, focused, editorText | Per field observe visibility, required indication, keyboard focus ownership including nested hosts, or current edit buffer. |
| additionalPropertyPaths | Visible additional-property JSON Pointers in rendered order for the object-region fixture. |
| actionEnabled, regionPlacement | Observe whether the target action is operable, or measure the rendered section, fixed fields and independent pager against the fixture's layout assertions. |
| actionVisible | Observe whether the named action is presented to the user. A visible disabled action still counts as visible. |
| confirmation | Is an actionable destructive-change confirmation pending? |
| fieldError, cellError, descendantNotice | Respectively check invalid state with readable associated field feedback below the editor, accessible compact cell feedback, or the collection's descendant-error notice. Use normal validation and reveal all errors, including untouched fields. |
| twoColumns | Measure the two allocated card slots in a real layout engine. Require positive equal widths, equal top positions, no overlap and containment in the row within one logical unit of rounding. |

The resources and resource-policy profiles use the [reviewer host contract](../examples/resource-reviewer/README.md) and an initially pending mock. The fixture flag `authorized` grants or denies the virtual source before mount. Do not register an independent hydration request. For inline resource fixtures register the reviewer choice contract, the `workflow.assignees` provider and, where used, the scoped refresh command. The fixture provider accepts no parameters and returns a JSON value. Keep the refresh button pending until the mock settles. Its array option accepts only lists of valid records. `snapshot` observes the five §32.2 fields of the authorized binding named users via a trusted test observer. Include `hasMore` and `total` when the resource-interactions scenario expects them. The `resource-interactions` profile uses live search accumulation and numbered-page requests, including cancellation and stale completion. `failMock` completes the sole pending query with the supplied safe provider error. `bindingRejected` checks that an author diagnostic identifies a denied mapping or invalid target, without requiring specific wording. `boundScope` reads the effective dispatch scope. Never derive these observations from the authored input alone. The composition profiles use [customer cards](../examples/composed-array/README.md). The editor profile requires the authoring integration and preview together. Profiles describe test coverage and do not introduce UI options.

The [pitfalls](implementation-pitfalls.md) supply regression targets. P08 separates row feedback from collection errors. P12 and [conditional fields](conditional-fields.md) require retained focus and drafts when an earlier binding disappears. P14 distinguishes existing false values, empty objects and meaningful content. P20 separates failed reads from accepted out-of-bounds attachments. Use the host's additional-error integration for file and code cases, and the [signature fixture](../examples/signature-capture/README.md) for capture sessions. A missing editor or drawing API should be reported explicitly for the relevant profile.

## Evidence

Retain the applicable case IDs, exact spec revision, platform and toolchain,
failed assertions and the test report. Link each case to the exact tests that
prove its outcomes. Record the mapping alongside the report from the target's
own test tools.

Use `suiteSha256` from `conformance/check.mjs` when writing scenario evidence.
It fingerprints the scenario document, referenced example catalog entries,
and their JSON assets. A change to a referenced example invalidates the old
fingerprint even when no scenario step changes.
