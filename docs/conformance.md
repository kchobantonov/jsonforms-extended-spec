# Running portable interaction cases

[Scenarios](../conformance/scenarios.json) define a **pilot**, with one stable requirement ID per case, its spec section, applicability profile, fixture and ordered observations. Each profile can run independently. The [authoring vectors](../conformance/authoring.json) test serialized contracts. The broader [behavior inventory](../conformance/behavior.json) still contains design checks without drivers. Passing the pilot covers only the recorded cases, never an entire renderer or all of §25.

## Driver contract v1

Pin the same spec commit or release for the driver, scenarios, example files and comparator. Validate inputs against the [scenario schema](../conformance/scenarios.schema.json). Implement a small driver in the target language. For example, Lit can query its component tree in a browser, Compose can use a semantics tree and Flutter can use widget tests. Keep framework locators in the driver.

1. Select all cases for one or more profiles. Use a fresh host and real registry per case, no network, English locale, UTC, light theme, normal font scale and 1024 logical units of available width unless changed. Load inline inputs verbatim or read the named example's JSON files via the [catalog](../examples/catalog.json). Mount once and dispose in a finally block. Reset mock services, authorization, caches and clocks between cases.
2. Execute actions in order. Use real user affordances, including the visible inspector for editor cases. Test instrumentation may locate a control and observe state. It must never supply a missing behavior. Resolve targets by exact RFC 6901 data pointer, authored unique name or semantic action within this fixture. Reject missing or ambiguous interaction targets. A visibility probe can report an absent editor as hidden. Re-resolve after each change.
3. Await UI and queued work settling after mount and each action, leaving deliberately held provider requests and confirmation prompts outstanding. Use observable transitions and a bounded event loop, with `timeoutMs` per step. Capture actual observations in assertion order, independently of expected values. A timeout, unknown operation, inaccessible action or driver exception fails the case. Never omit an assertion.
4. Compare JSON values recursively with exact strings, array order and key sets, ignoring object key order. Keep null, missing keys and empty containers distinct. Record the failing step, trace and screenshot in your CI artifacts, keyed by case ID. Avoid private data. Preserve original adapter tests for platform details and interactions beyond this pilot.

| Actions | Driver operation |
| --- | --- |
| activate, pressKey | Activate the named header, pager command or resource button, or focus the header and send the specified key. |
| edit, select | Replace and commit the field text, or choose the option with the specified typed value. |
| chooseFile, clearAll | Supply decoded bytes, name and media type through the real picker boundary, or activate Clear all. |
| updateConfig | Replace the host configuration on the same mounted form, without changing data or authored UI identity. |
| updateData, resize | Replace the host document or set the available width in logical units. |
| resolveMock, revoke | Deliver the sole outstanding provider completion even after cancellation, or revoke permission immediately. |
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
| confirmation | Is an actionable destructive-change confirmation pending? |
| fieldError, cellError, descendantNotice | Respectively check invalid state with readable associated field feedback below the editor, accessible compact cell feedback, or the collection's descendant-error notice. Use normal validation and reveal all errors, including untouched fields. |
| twoColumns | Measure the two allocated card slots in a real layout engine. Require positive equal widths, equal top positions, no overlap and containment in the row within one logical unit of rounding. |

The resources and resource-policy profiles use the [reviewer host contract](../examples/resource-reviewer/README.md) and an initially pending mock. The fixture flag `authorized` grants or denies the virtual source before mount. Do not register an independent hydration request. For inline resource fixtures register the reviewer choice contract, the `workflow.assignees` provider and, where used, the scoped refresh command. The fixture provider accepts no parameters and returns a JSON value. Keep the refresh button pending until the mock settles. Its array option accepts only lists of valid records. `snapshot` observes the five §32.2 fields of the authorized binding named users via a trusted test observer. Exclude optional paging metadata. `failMock` completes the sole pending query with the supplied safe provider error. `bindingRejected` checks that an author diagnostic identifies a denied mapping or invalid target, without requiring specific wording. `boundScope` reads the effective dispatch scope. Never derive these observations from the authored input alone. The composition profiles use [customer cards](../examples/composed-array/README.md). The editor profile requires the authoring integration and preview together. Profiles describe test coverage and do not introduce UI options.

The [pitfalls](implementation-pitfalls.md) supply regression targets. P08 separates row feedback from collection errors. P12 and [conditional fields](conditional-fields.md) require retained focus and drafts when an earlier binding disappears. P14 distinguishes existing false values, empty objects and meaningful content. P20 separates failed reads from accepted out-of-bounds attachments. Use the host's additional-error integration for file and code cases, and the [signature fixture](../examples/signature-capture/README.md) for capture sessions. A missing editor or drawing API should be reported explicitly for the relevant profile.

## CI evidence

Write [evidence JSON](../conformance/evidence.schema.json) and retain the raw file. Pin renderer and driver versions, platform, runtime and UI library versions, viewport, input modality and timestamp. Use an RFC 3339 timestamp with T separator, explicit offset or Z and seconds from 00 to 59. The digest is SHA-256 of the exact scenario file bytes. Pin example contents through the spec revision. Example synthetic record for the accordion case only, with placeholders for run metadata:

```text
{
  "protocol": 1,
  "specRevision": "<release or commit>",
  "suiteSha256": "<64 lowercase hex digits>",
  "renderer": "<family@revision>",
  "driver": "<driver@version>",
  "platform": "<OS and runtime>",
  "environment": "<library, viewport, input>",
  "timestamp": "<RFC 3339 time>",
  "results": [
    {"id":"accordion.closure","observations":[["Alpha"],["Beta"],[],{"Alpha":"saved"}]}
  ]
}
```

Use the optional Node 22 comparator from the pinned package, or implement equivalent checks locally.

```sh
node conformance/check.mjs --digest
node conformance/check.mjs evidence.json "$SPEC_REVISION" accordion > report.json
```

Supply the expected revision from CI independently of the input. Omit profile arguments to require every scenario, including optional integrations. A record can instead provide `id`, a status of `failed`, `unsupported`, `blocked` or `not-applicable`, and a nonempty reason. Missing cases remain unverified. Any gap in the selected scope fails the command. Duplicate, unknown, out-of-scope, stale or self-declared passing records are rejected. A report checks observations, and cannot authenticate how a driver obtained them. Publish the driver revision, exact command, raw evidence, report and associated artifacts together. Maintain a separate issue with owner and review date for each known gap.

## Where the pilot came from

Source inspection informed these cases. No source test is claimed as an executed adapter run.

| Source revision and path | Observation extracted |
| --- | --- |
| jsonforms-react-renderers 0397efc, packages/jsonforms-react-antd-renderers/test/controls/FileControl.test.tsx | “stores a complete data URI validated against the original URI schema” checks encoding. The portable case also requires registry selection. |
| jsonforms-svelte ce9957fb, packages/jsonforms-svelte-shadcn-extended/tests/controls/FileControlRenderer.svelte.spec.ts | “selects a URI upload using UI format file and keeps the full data URL” and the raw Base64 tests distinguish presentation from storage. |
| Same React revision, packages/jsonforms-react-antd-renderers/test/layouts/categorizationAccordion.test.tsx | “is operable from the keyboard” and “never opens two at once” informed the closure sequence. |
| Same React revision, packages/jsonforms-react-renderer-common/test/support/groupSlots.tsx | The Shadcn groupSlots test delegates first-slot ownership through visibility changes to this shared contract. |
| Same React revision, packages/jsonforms-react-extended-renderers/test/util/markdown.test.tsx | “makes a substituted link render as its own characters” and “keeps the text and drops the link of a refused target” require semantic rich-text checks. |
| jsonforms-editor 8b4daaa, packages/jsonforms-svelte-editor/tests/inspector.test.ts | “inspector exposes only implemented element/type properties” checks multi applicability. The pilot extends this to preview, unknown data and undo. |

For a new port, start with one profile and a deliberately failing observation to verify the harness. Add profiles as the registry grows. Run affected profiles per change and all claimed profiles for release. Record uncovered requirements, resolve discrepancies against the pinned spec, and add minimal regressions with stable IDs. Never recycle an ID for changed semantics. Keep screenshots and native accessibility checks alongside this evidence.

## Executable web example

The [React Ant Design driver](../conformance/react-antd-driver.mjs) consumes
the file, file-array, group, accordion and accordion-settings profiles using the built package's own dependency tree.
Point it at a trusted local build with React 18.3, jsdom, Ant Design and
JSON Forms installed. No additional dependency is needed by this spec.
Use a pinned spec checkout and pass its exact revision.

```sh
SPEC_REVISION=$(git rev-parse HEAD)
TZ=UTC node conformance/react-antd-driver.mjs \
  ../jsonforms-react-renderers/packages/jsonforms-react-antd-renderers \
  "$SPEC_REVISION" > evidence.json
node conformance/check.mjs evidence.json "$SPEC_REVISION" file file-array accordion accordion-settings group
```

This example exercises a real registry with synthetic DOM events. Its file
input boundary simulates file selection and its keyboard test observes
expanded state. The DOM checks use the unique picker and clear button in these fixtures. The negative file-picker probe only establishes absence of a file input. Clear-button checks observe basic visibility and disabled state. This driver cannot establish real browser layout, assistive technology
output, keyboard reachability of the clear action, operating-system file dialog behavior or results for other builds.
Use a browser or native runner for the [visual checks](visual-references.md).
