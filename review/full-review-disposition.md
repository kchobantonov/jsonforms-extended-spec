# December 28 full repository review disposition

The [original review](full-repository-review-2026-12-28.md) records findings
against `498f853`. This disposition identifies the correction for each
finding. The maintainer expressly requested that both file chooser dismissal
and read cancellation preserve committed attachments. The remaining contract
choices below follow existing portable semantics where the project already
defines a precedence or fallback.

| Finding | Correction |
| --- | --- |
| H1 | Chooser dismissal and progress cancellation preserve saved attachments and size diagnostics. Explicit removal is independent. |
| H2 | Authored and overlaid read-only options use the same source precedence. Form-wide read-only state, applicable rules and a disabled ancestor retain authority. |
| H3 | The spec records core 3.9.0's raw mapper results and defines the adapter calculation for each presentation mode. The reference test exercises matching and nonmatching rules against installed core. |
| H4 | Whole URL substitutions retain URL structure. Embedded values are encoded in their destination position, including shared dynamic Link and ImageView templates. The resolved URL still passes policy. |
| H5 | Typed layout children require the explicit raw wrapper to bypass checks. |
| H6 | A selected branch's constants override previous discriminator values. Clearing an active discriminator preserves unrelated enclosing fields. |
| M1 | Group fallbacks distinguish local border and title placement, shared disclosure and indicator options, and component-specific collapsed defaults. |
| M2 | The portable Markdown profiles exclude images and raw HTML. Removed the misleading enabling keys from the recommended config. |
| M3 | Duplicate resolution requires a diagnostic. Template registry matches use the first entry and supplied slot content uses the last child. |
| M4 | Spacer size is the intrinsic main-axis fallback. An applicable explicit sizing mode takes precedence. |
| M5 | Invalid JSON drafts block validity separately from optional diagnostics. React and Svelte now retain the parse error with publication off. |
| M6 | A required error with no active field is surfaced at the owning object. |
| M7 | The shared `disableRemove` definition names the fixed-position Empty contents exception. |
| M8 | A missing temporal tuple position with no explicit default blocks dense prefix initialization. Existing dates and explicit defaults still work. |
| M9 | A sole text-parameter placeholder retains its result type. Interpolated text yields a string. |
| M10 | The contract and config schema identify standard confirmation catalog IDs. Custom IDs stay available under the existing authoring contract. |
| M11 | The object option rules and namespace exceptions specify the top-level config paths. |
| M12 | Authored Move Buttons and generated reorder actions share the composed-array `showSortButtons` requirement. |
| M13 | A failed condition reports a diagnostic and activates neither branch while preserving independently declared fields and stored data. |
| M14 | Extended and scoped authoring check the common structured-layout, recursive-tree and categorization settings. An inventory test checks that common control options remain declared. |
| M15 | ListWithDetail checks scope, pagination and data sources. The UI schemas type multiline rows, resizing and file accept filters. |
| M16 | Scoped validation follows direct and wrapped table cells, captions, headers and recursive-tree details. |
| M17 | The typed rule effect union includes READONLY and WRITABLE. |
| M18 | The scenario vocabulary is checked against its reference. Additional property paths have a separate assertion and adapter mapping from additional error paths. |
| M19 | Coverage merging fails and names any public package missing its LCOV report. |
| L1–L6 | Aligned tuple summary fallbacks, named the zero duration, clarified token replacement and atomic dynamic arrays, corrected required-message lookup, and constrained portable Link targets. |
| L7–L11 | Documented ImageView alternative text, Button disabling and color save formats. Completed the reserved-name and diagnostics rules, corrected stale references, and covered absent arrays in the empty slot. |
| L12–L14 | Nested editor warnings follow detail and choice positions, registry equality accepts JSON values, and the authoring types and package guides reflect the supported fields. |
| L15–L17 | Walkthrough instructions and validation tables match the assets and portable contract. Tests compare three reviewed tables with the published validation inventory. |

## Verification scope

The spec package check covers the Node and TypeScript suites, authoring
assets, rendered documentation and a packed consumer. The focused renderer
checks exercise the changed branch, tuple, draft and local file paths.
The portable vectors remain acceptance definitions for renderer paths that
have no matching executed adapter test. In particular, the JS core
read-only reference test does not certify read-only presentation or mutation
gating in every renderer registry. Physical OS file-dialog cancellation
and Kotlin targets outside JVM were not exercised.

The existing broader Vue attachment suite has a read-only table-cell filename
failure. The chooser and progress cancellation probes passed independently.
