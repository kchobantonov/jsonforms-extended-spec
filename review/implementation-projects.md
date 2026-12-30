# Implementation projects

Each project owns its plan, current status and tests. Reports are generated
locally or by CI. The spec supplies the
[portable case definitions](../docs/conformance.md), [verification criteria](../docs/conformance-verification.md)
and [evidence template](../docs/conformance-report-template.md).

| Project | Plan and status |
| --- | --- |
| React | [Status](../../jsonforms-react-renderers/docs/conformance/status.md) · [Plan](../../jsonforms-react-renderers/docs/conformance/implementation-plan.md) |
| Svelte | [Status](../../jsonforms-svelte/docs/conformance/status.md) · [Plan](../../jsonforms-svelte/docs/conformance/implementation-plan.md) |
| Vue | [Status](../../jsonforms-vue-renderers/docs/conformance/status.md) · [Plan](../../jsonforms-vue-renderers/docs/conformance/implementation-plan.md) |
| Kotlin | [Plan](../../jsonforms-kotlin/docs/conformance/implementation-plan.md) · [Status](../../jsonforms-kotlin/docs/conformance/status.md) |
| Lit | [Plan](../../jsonforms-lit/docs/conformance/implementation-plan.md) · [Status](../../jsonforms-lit/docs/conformance/status.md) |
| Editor | [Plan](../../jsonforms-editor/docs/conformance/implementation-plan.md) · [Status](../../jsonforms-editor/docs/conformance/status.md) |
| Shared TypeScript core | [Plan](../../jsonforms-extended-core/docs/conformance/implementation-plan.md) · [Status](../../jsonforms-extended-core/docs/conformance/status.md) |
| Camunda | [Status](../../camunda-jsonforms-plugin/docs/conformance/status.md) |

Target full support for the applicable spec in React, Svelte and Vue, including
the opt-in `$dynamic` profile. Track gaps until each renderer set verifies the
relevant behavior through its own registry. Kotlin and Lit follow this phase.
Track the [validator pilot](validator-pilot/README.md) separately.

## Active release preparation

- [x] Audit the spec, schemas, examples and tests for consistency with each
  other and with upstream standards. Package the framework-neutral
  [JSON suite index](../conformance/suite.json) and fixtures with the spec.
- [x] Measure duplication in one Fallow run across React and Svelte. Resolve
  duplicated implementation logic and shared type definitions in the
  TypeScript core, under the feature that owns each contract. Run each
  project's own Fallow checks as well.
- [x] Review source files in the 400–600 line range and above. Split files
  around distinct responsibilities where that improves readability. Review
  folder placement, file names, public exports and function names.
- [x] Run the ordered suites, linked behavior checks, delivery rehearsals
  and production coverage gates for React and Svelte. The reports retain
  the [single deferred Ajv failure](README.md#draft-2020-12-validator-follow-up)
  and the physical OS IME evidence limit.
- [x] Run the same release gates for Vue Ant Design, shadcn and Vuetify.
- [ ] Prepare renderer changes for commits using the released spec and
  TypeScript core.

Run `node review/audit-renderer-duplication.mjs` from the spec checkout.
The script snapshots the current tracked and unignored source files from
both sibling projects, including uncommitted edits. It carries over their
existing clone exclusions, runs Fallow once on the combined tree, and writes
the full clone report and a source file list sorted by length to a temporary
directory. The combined scan measures source duplication. Use the original
projects with installed dependencies for dead-code, health and build checks.
Add `--check` to fail when the combined scan finds clone groups.

The combined baseline counted 145 clone groups, including 134 that
crossed the React and Svelte boundary. It measured 42 sources at 400 lines
or more and 12 at 600 lines or more. The strict release-candidate run
passed with zero clone groups and zero duplicate lines across 1,734 files.
The run used the existing clone exclusions from both projects. Its source
inventory counted 36 files at 400 lines or more and zero at 600 lines or more.

The core now owns policies and types used by both renderers, including
dynamic binding and projection, Monaco schema registration, font
registration, array choices, validation diagnostics and control
presentation. The React grid separates its frame, column binding and row
details. Svelte separates form initialization, dynamic readiness and
result publication, and delegates grid columns, cells and row navigation.
The file review also covered demo stylesheets, locale dictionaries and
public export lists.

The individual React and Svelte Fallow clone checks passed. React's
dead-code scan passed. Svelte's scan flags `RadioClearFrame`, which Flowbite,
Skeleton and shadcn render through the common package export. Both projects
have Fallow health advisories.

## Group border and title placement

The spec and authoring assets define the [Group presentation options](../docs/spec.md#81-group).
React Ant Design and shadcn have mounted tests for the legend and preserved
field identity and focus. Svelte Flowbite, Skeleton and shadcn and Vue Ant
Design, shadcn and Vuetify passed browser cases that change Group presentation
with the field focused. The Vue cases also measure the stroke in all four
combinations. Before the changes, the existing builds were audited with the Contact object in
**Additional errors**, with the server tab selected before submit, in light
mode on a plain page in Chromium. This audit measures the existing default.

| Existing standalone build | Observed Contact frame |
| --- | --- |
| React Ant Design and shadcn | Visible border with the title inside |
| Svelte Flowbite and Skeleton | Visible border with the title inside |
| Svelte shadcn | Title inside, card ring computes to no shadow and border width is zero |
| Svelte shadcn Sketch | Title inside, card border computes transparent and shadow computes to none |
| Vue Ant Design and Vuetify | Visible border with the title inside |
| Vue shadcn | Visible border with a native legend |

Material and Cupertino in Kotlin passed desktop pixel checks for the four
presentations, visible cover and header fallbacks, a footer with a legend,
an untitled Group, and the default generated Contact frame. Mounted
Chromium checks retained the open disclosure, the same accessible editor
and keyboard input across frame changes. Kotlin compared its 1280 px
captures with the nine web galleries. Android and iOS device rendering and
Lit execution remain unverified. Verify the Sketch stroke and generated
Contact object through packaged standalone builds.

## Responsive HorizontalLayout in Kotlin

Material and Cupertino passed desktop checks for resizing a form container
while the Delivery editor is focused, switching sizing modes, and warning
on an unknown breakpoint. Both Web Component families passed mounted
Chromium resize and keyboard checks at a fixed viewport. The native
420 px and 1280 px captures match the nine web variants' stacked and
8:4 layouts in the initial English example. These checks cover the
[responsive layout cases](../conformance/behavior.json). The Kotlin
[status](../../jsonforms-kotlin/docs/conformance/status.md) records the target limits.

## Container validation feedback in Kotlin

The Material and Cupertino desktop and Web Component adapters exercise the
validation marker separately from the Group or category trigger. Desktop
cases cover local and inherited notice settings, malformed local options,
optional counts and preservation of array and field errors. The initial
English captures at 420 px and 1280 px were compared with the nine web
variants. The Emergency contact validation marker precedes the data marker
in both Kotlin families. See the
[Kotlin conformance status](../../jsonforms-kotlin/docs/conformance/status.md).

The refreshed Kotlin captures also show the authored Full name help text.
The demo now applies a session setting only after an explicit change.

The `composite-cell-validation-detail-translation` behavior case checks
closed table cell editors. React's shared cell path resolves authored detail
paths and formats messages through the form summary context. Svelte and Vue
also select errors by detail path, with cell-level translation in their
Label summary paths. Reproduce the portable case in these families to check
whether their detail-specific field translation survives summary formatting.

## Collection row validation notices in Kotlin

Kotlin expandable items, ListWithDetail entries, and table rows with
whole-row detail honor the collection's validation-details setting for
their own badges. A short notice still leaves the field message available
inside the row editor, including an isolated dialog.

React's shared item indicator uses its resolved validation-details option.
Svelte passes a notice policy to ListWithDetail, while its expandable item
renderer passes the raw error list to the row badge. Vue ListWithDetail
uses a passive badge and a separate detail summary. These web comparisons
describe the current source paths.

[Material row dialog with its host error](local/examples-audit/states/kotlin-collection-item-validation/material-row-dialog.png) ·
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#collection-item-validation-notices)

## Browser field errors in Kotlin

The 960 px Material and Cupertino row-dialog captures match before and
after the accessibility change. Chromium now exposes the visible error
as the textbox description, including when the host updates or removes it.
The textbox retains its field label as its name.

React Ant Design and shadcn, the shared Svelte text input, and Vue Ant
Design and shadcn also use referenced feedback descriptions on their text
inputs. This comparison is based on source inspection for those web ports.

[Kotlin before-and-after captures](local/examples-audit/states/kotlin-row-dialog-accessibility/) ·
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#browser-text-field-validation-accessibility)

In compact Kotlin table cells, Chromium also verifies that text and numeric
editors use their resolved column name and expose the error for their own
row. The matching captures are byte-identical in both Kotlin families.
Mounted Compose JVM tests verify the separate name and error semantics
with the standard cell registry and with ordinary renderer fallback.
The nine Array controls gallery captures show the default table state.
React shadcn's compact text and numeric inputs currently use a data path as
their accessible name and set invalid state. This comparison is based on
source inspection and the gallery does not exercise live errors.
[Kotlin before-and-after captures](local/examples-audit/states/kotlin-compact-cell-a11y/) ·
[Web gallery references](local/examples-audit/1280/array-controls/en/) ·
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#compact-table-field-validation-accessibility)

## Choice groups in Kotlin

The initial English **Choice controls** capture shows Standard, Express and
Overnight in order across the nine 1280 px web galleries. The current
Skeleton capture shows Express as a readable selected segment. The Kotlin
Material and Cupertino captures show all three labels and the selected Express radio.
The light-theme captures are pixel-identical before and after the accessibility
fix in each Kotlin family. Chromium now exposes a named radio group with the
displayed orientation and correct checked choice. It also exposes a named
array checkbox group and the name and checked state of each checkbox.
[Web gallery captures](local/examples-audit/1280/choice-controls/en/)
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#choice-group-accessibility)

## Kotlin compact choice activation

The nine Array controls galleries show the Track choice in the Sessions table.
The matching Kotlin captures show the same column, saved values and
trailing picker indicators. The pointer regression uses an imported invalid
value and two choices with the same display label.

The Vue Ant Design, shadcn and Vuetify choice cells use a table column label
in their accessible name. React shadcn's enum cell uses the data path. The
Svelte choice cells delegate to their ordinary choice controls inside the
cell frame. This source inspection and the resting captures leave first
activation after pointer-down recomposition unverified in the web families.

[Array controls web galleries](local/examples-audit/1280/array-controls/en/) ·
[Kotlin Sessions captures](local/examples-audit/states/kotlin-table-sizing/)

## Choice-card branch details in Kotlin

Material and Cupertino resolve an explicit card detail before the registry
can select the branch layout. The mounted Kotlin tests exercise generation,
inline, registered and fallback details in the same nested Email and Postal
mail example state. The registered editor resolves a schema reference from
the document root and writes to the selected contact field.

The nine Choice controls gallery images open on Horizontal radio. For the
Card detail modes interaction, source inspection confirmed that React,
Svelte and Vue also pass the authored card detail to their layout resolver
before it consults the registry.

[Web gallery references](local/examples-audit/1280/choice-controls/en/) ·
[Kotlin test evidence](../../jsonforms-kotlin/docs/conformance/status.md#choice-card-branch-details)

## Draft-07 metaschema tree in Kotlin

The nine 1280 px web references show the selected schema document's
Id, Schema, Title and Description editors in the detail pane, including the
three Vue variants. The current React Ant Design capture shows the
**Schema document** root name. Kotlin Material and Cupertino both show that
tree row and the **Inventory item** title in the detail pane. Their initial
light-theme captures match pixel for pixel before and after the Kotlin tree
change.

The Kotlin checks also exercised named disclosure, full-path search and
restoration of the collapsed branch after clearing the search. The selected
editor remains open throughout and these navigation actions make no data
writes.
[Web gallery captures](local/examples-audit/1280/draft-07-metaschema/en/)
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#draft-07-metaschema-tree)

## Current portable scenarios in Kotlin

Material and Cupertino each passed all 56 renderer scenarios from the
working spec on Compose JVM. The editor-only scenario remains outside
this run. The composed Items rule was the difference from the first run.
The Kotlin adapters now hide both the item region and its navigation,
keep Add available, and restore the previous page when the rule clears.
The [Kotlin status](../../jsonforms-kotlin/docs/conformance/status.md)
records the suite digest and replay command.

## Readonly combinator delegation

The Combinators example was mounted from the nine packaged web renderers in
Chromium at 1280 px. Each of the three scoped Controls had `options.readonly`
set to `true`, with `separateReadonlyFromDisabled: true` on the form. The
keyboard probe focused Contact name, pressed End, and typed `x`. All three Vue
variants preserved both the displayed and stored name. React Ant Design and
shadcn changed the displayed name while preserving the stored value during the
observation. All four Svelte variants changed the stored value. The React and
Svelte results require their own fixes and adapter tests. Check enclosing
fields and branch fields in the three presentations in both readonly modes.
[Captures and JSON observations](local/examples-audit/states/combinator-readonly/1280/combinators/en/)

## Readonly object fields

The nine packaged web renderers were also checked with the Object controls
example's **Static and dynamic fields** object, adding the literal key
`gate.note` and enabling separate readonly mode. All three Vue variants kept
the declared, ordinary additional, and literal-key values inspectable and
unchanged. React Ant Design and shadcn accepted visible edits to Reference
and department while preserving the stored values during the observation.
Both preserved the literal-key value. All four Svelte variants committed
the Reference edit and disabled the additional fields. The React and Svelte
results need adapter fixes and regression checks for both readonly modes.
[Kotlin and web captures with keyboard observations](local/examples-audit/states/object-readonly/1280/object-control/en/index.html)

## Readonly table cells

The Normal table in the AG Grid example was mounted in all nine packaged web
renderers in Chromium at 1280 px. The table used `options.readonly: true` and
the form used `separateReadonlyFromDisabled: true`. A keyboard probe attempted
to append `x` to the first applicant's name. All three Vue variants presented
a readonly input and preserved both the displayed and stored name. React
Ant Design and all four Svelte variants displayed the edit while the stored
value remained unchanged during the observation. React shadcn preserved both
values with a disabled input. Those React and Svelte cases need separate
readonly-mode checks in their adapters.
[Captures and JSON observations](local/examples-audit/states/table-readonly/1280/ag-grid/en/)

## Readonly color text

The English Brand primary color from the gallery was mounted with a readonly
rule on its enclosing layout and `separateReadonlyFromDisabled: true` in all
nine packaged web renderers. Chromium at 1280 px attempted to append `x`.
Vue Ant Design, shadcn, and Vuetify preserved both the displayed and stored
text and exposed a readonly editor. Both React and all four Svelte variants
accepted the displayed edit while preserving the stored value during the
observation. Those adapters need checks for inherited readonly on the text
editor as well as on the picker action.
[Captures and JSON observations](local/examples-audit/states/color-readonly/1280/color-control/en/)

## Readonly category content

Chromium mounted the full English Categorization example at 1280 px with a
readonly rule on the Contact Category inside the Tabs presentation and
`separateReadonlyFromDisabled: true`. All three Vue variants exposed a
readonly name editor and preserved both the displayed and stored value.
React Ant Design, React shadcn, and all four Svelte variants displayed the
attempted keystroke while the stored value stayed unchanged during the
observation. Those adapters need Category permission checks through their
own mounted navigation paths.
The first Kotlin captures exposed an unresolved `{limit}` and missing
Cupertino marker glyphs. The updated Material and Cupertino captures show
the minimum of three in English and Bulgarian, matching the nine web
references. The Cupertino markers show validation before data presence.
The data-presence dot takes the selected header's foreground color.
With the Contact editor still mounted, Chromium switched to Bulgarian and
opened the translated summary by clicking the visible validation dot in
both Kotlin families. The summary showed the minimum of three and closing
it preserved the selected section and data. The Cupertino summary now
uses the form's text color. Chromium sampled readable foreground and
surface pixels in light and dark modes.
[Kotlin and web captures with JSON observations](local/examples-audit/states/category-readonly/1280/categorization/en/)

## Readonly mixed values

The Scalar types example was captured in English and Bulgarian at 1280 pixels
with a readonly rule on the enclosing layout and
`separateReadonlyFromDisabled: true`. In all three Vue renderers, the value
editor was readonly and preserved the displayed and stored text. In both React
and all four Svelte renderers the editor accepted a keystroke in the displayed
text while the stored value remained `Priority handling` during the check.
Kotlin Material and Cupertino also show a single label above the selector
and editor, with translated type names and the unchanged text. Chromium
verified that both selectors were disabled while each value editor stayed
enabled and readonly through the change to Bulgarian.
[Kotlin and web captures with observations](local/examples-audit/states/mixed-readonly/1280/mixed-control/)

## Recursive tree row actions in Kotlin

The Tree editor fixture adds a minimum of one child to each folder. The
1280-pixel comparison covers all nine web renderers and both Kotlin families
in English and Bulgarian. Kotlin keeps Archive's only child visible for
inspection and omits its delete action. The packaged browser tests exercise
deletion before and after an equal-valued document replacement. The JVM
adapter also exercises literal child keys, readonly propagation, and rename
validation. Sidebar labels align to their depth as row actions appear or
disappear. The Bulgarian branch selector shows Папка, matching the nine
web captures. The initial Kotlin capture used generated branch detail. The
updated capture uses the fixture's registered branch detail for the web
comparison. The web sidebars start with Archive collapsed. Kotlin now uses
the same initial disclosure state. Opening Archive reveals its child, while
closing it preserves the selected detail. The narrow Kotlin layout puts
the editor below the tree so the actions and labels remain usable.
The Vue Vuetify capture mounts Tree editor as its initial tab.
[Kotlin disclosure captures](local/examples-audit/states/recursive-disclosure/)
and [earlier Kotlin and web reference captures](local/examples-audit/states/recursive-policy/1280/recursive-tree/).

## Recursive tree validation notices in Kotlin

Material and Cupertino use an independent validation badge beside the
node label. The tree Control and form-level settings determine whether
it opens a short notice or the detailed errors. At 1280 px the matching
before-and-after captures are byte-identical in both Kotlin families.
Pointer activation opens feedback without selecting the file.

React's recursive tree uses the shared validation-details setting for
node badges. Vue renders a passive row badge and applies the setting to
the selected-node summary. Svelte's shared recursive tree currently
forwards the unfiltered error summary to its row badge. That finding
comes from source inspection.

[Kotlin before-and-after captures](local/examples-audit/states/kotlin-recursive-validation/) ·
[Web gallery references](local/examples-audit/1280/recursive-tree/en/) ·
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#recursive-tree-validation-notices)

## Recursive tree detail modes in Kotlin

The registered-detail comparison selects `readme.txt` in the Recursive tree
example. The host supplies a layout bound to the selected file's
`#/properties/content` field. Both Kotlin families show the registered
heading and the stored text. The prior Kotlin build presented the default
branch editor for this request.

The four Svelte captures show the heading and `Welcome` in both languages,
with an extra Content combobox. React shadcn shows the heading and an empty
combobox. The three Vue captures show only the heading. React Ant Design
reports a renderer exception. These findings remain open in the web
renderer projects.
[Registered-detail captures and browser reports](local/examples-audit/states/recursive-detail/1280/recursive-tree/)

## Nested array command ownership in Kotlin

The comparison opens an ordinary table's row detail inside a composed array.
Both Kotlin families and all nine web references disable the authored Nested
remove and Nested next buttons. The old Kotlin bundle enabled both buttons
because the table inherited the enclosing array's commands. The fixed Kotlin
component reports the unavailable action at the inner row. Its outer pager
still advances, and the blocked buttons emit zero data writes or host actions.
[Kotlin before and after](local/examples-audit/states/nested-array-boundary/1280/en/)
and [nine web references](local/examples-audit/states/nested-array-boundary-web/1280/composed-array/en/).

## Mixed structured layouts in Kotlin

The Structured values tab now renders nested fields, a tree, and a native
multiline JSON editor in the Kotlin Material and Cupertino galleries. The
two property editors share the same payload. The unconstrained Anything
tree uses the mixed collapse default. Chromium kept a malformed draft active
through a Bulgarian locale switch, displayed the translated parse error,
and then committed explicit JSON null.

The comparison used the same fixture in English and Bulgarian across the
nine web renderers. Vuetify needed Structured values mounted first for its
panel capture. Vue Ant Design displayed a renderer diagnostic for the
unconstrained field in the captured state.
[Kotlin and web captures](local/examples-audit/states/mixed-structured/1280/mixed-control/)

In the Tree navigation control, the paired light-theme captures use the same
keyboard-focused milestones row in each Kotlin family. Rename and Delete
now appear on that row and stay visible while keyboard focus remains inside
it. Cupertino's icons fill their intended space inside the existing buttons.
The nine earlier web captures provide the Structured values layout
reference. Their initial expansion states vary. The new keyboard observations
come from the Kotlin adapters.
[Kotlin focus captures](local/examples-audit/states/mixed-tree-keyboard-actions/1280/mixed-control/en/)
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#mixed-tree-keyboard-actions)

The same Kotlin before-and-after capture includes the inline Rename state.
The input now has a caret after opening from the keyboard. Escape returns
focus to milestones and reopening shows its saved name.
[Rename focus evidence](../../jsonforms-kotlin/docs/conformance/status.md#mixed-tree-rename-focus)

The rejected-Rename captures use the same Tree navigation example with a
property-name pattern added to the payload schema. The Kotlin detail pane
keeps the original value. The left tree now retains the rejected draft and
shows the explanation under its name input.
[Rejected Rename evidence](../../jsonforms-kotlin/docs/conformance/status.md#mixed-tree-name-validation)

### Mixed-tree Rename after a sibling deletion

The Kotlin Material and Cupertino comparison uses the Tree navigation layout
with two object members. Deleting the earlier member used to close the later
member's Rename editor. The retained row now keeps the typed name when it moves
up, and confirming the rename preserves the already committed deletion.

The nine web Structured values captures show the surrounding layout. They do
not include sibling deletion during Rename. Source inspection shows React
keeps Rename state at the tree level, Svelte tracks the target node and its
schema owner, and Vue resolves pending edits before the sibling Delete.

[Kotlin before-and-after captures](local/examples-audit/states/kotlin-mixed-rename-sibling/),
[web Structured values captures](local/examples-audit/states/mixed-structured/1280/mixed-control/)
and [Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#mixed-tree-rename-after-sibling-deletion).

## Structured JSON source in Kotlin

At 1280 pixels in English, the Structured document tab in the Code editor
example renders a single Deployment settings source editor in the nine web
variants. In Vuetify the tab click left Script active, so the audit also
mounted Structured document first to capture the intended panel. Before the
Kotlin change, Material and Cupertino displayed individual object fields.
Both now use one multiline source editor. The Chromium check edited the
actual example in both Kotlin families and distinguished parse errors, schema
errors, and malformed source stored as a string.
[Kotlin and web captures](local/examples-audit/states/code-structured/1280/code-editor/en/)

In the same English gallery at 1280 px, both Kotlin families now show the
schema error beneath the source when Replicas is zero. Chromium verifies
that the error replaces the parse feedback on the textbox. The accessible
name stays Deployment settings. The valid and malformed-source captures
match their earlier renders. The web reference captures show the initial
valid document.
[Kotlin validation captures](local/examples-audit/states/kotlin-structured-source-accessibility/) ·
[Kotlin test evidence](../../jsonforms-kotlin/docs/conformance/status.md#structured-source-validation-feedback)

The Kotlin pre-touch probe uses a 620 px source field with nested schema
and host errors. Before blur, the fixed Material and Cupertino captures
show only the error whose keyword is outside the filter. After blur,
both captures match the previous builds. The default web Code editor
captures use valid data and cover the source editor layout.
[Kotlin pre-touch captures](local/examples-audit/states/kotlin-structured-source-before-touch/) ·
[Kotlin test evidence](../../jsonforms-kotlin/docs/conformance/status.md#structured-source-pre-touch-validation)

### Complete JSON source validation in Kotlin

The nine Structured document captures show a valid source value. React, Svelte
and Vue use `JSON.parse` for conversion, which rejects malformed tokens even if
a later member repeats the key. The mounted Kotlin probe enters the same
invalid source in Material and Cupertino. Before the fix it committed the
later value. The current editor retains the entire draft, shows its syntax
error, and preserves the saved object until the source is corrected.

[Matched Kotlin captures](local/examples-audit/states/kotlin-strict-source/),
[Structured document references](local/examples-audit/states/code-structured/1280/code-editor/en/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#complete-structured-json-source-validation).

## Numeric step precision in Kotlin

The nine standard Numeric controls gallery captures exercise authored
integer, number, and slider controls. They use ordinary numeric steps.
The paired Kotlin captures use the same field, input value and viewport
before and after the precision fix. Exact-step captures match in both
families. An inexact authored step now shows the localized configuration
error and disables both step actions.

Source inspection found that the React, Vue and Svelte numeric adapters
read the step from parsed UI schema objects. Ordinary JavaScript JSON
parsing loses the original text for the two precision cases. Those
gallery captures provide layout evidence for ordinary steps.
[Nine web gallery references](local/examples-audit/1280/numeric-controls/en/) ·
[Kotlin precision captures](local/examples-audit/states/kotlin-numeric-step-precision/) ·
[Kotlin test evidence](../../jsonforms-kotlin/docs/conformance/status.md#numeric-step-precision)

The Kotlin result-boundary probe also checks each direction independently.
An exact result such as `1e-24` plus `1e-24` is now available in both
families. A result lost to rounding or overflow leaves the respective
action disabled. The standard web gallery uses ordinary stock quantities.
[Kotlin result-boundary captures](local/examples-audit/states/kotlin-numeric-step-results/) ·
[Kotlin test evidence](../../jsonforms-kotlin/docs/conformance/status.md#numeric-step-result-boundaries)

The Kotlin slider probe uses an authored minimum just above 2. Both fixed
families disable the track and show the precision diagnostic. With the
minimum restored to 1, both captures match the previous builds. Chromium
verified the right edge at 8 with a maximum of 9, and then the keyboard
sequence 2, 4, 6 and 8. The web gallery records the default tab rather
than this altered schema.
[Kotlin slider captures](local/examples-audit/states/kotlin-slider-source-precision/) ·
[Kotlin test evidence](../../jsonforms-kotlin/docs/conformance/status.md#slider-authored-precision-and-grid)

## Null control in Kotlin

The 420 px and 1280 px English captures were compared with all nine web
variants. The current Kotlin Material and Cupertino forms use the field
label next to the checkbox, with help and validation below. Both render an
indeterminate mark for the imported invalid value. The web capture metadata
reports checked, unchecked, and mixed for all nine variants. The mounted
Kotlin Chromium case also verifies keyboard activation and the resulting
document changes. See `null-checkbox-presentation` in the
[behavior suite](../conformance/behavior.json).

### Null checkbox validation associations

The Kotlin captures compare the English Explicit null tab and record its
Bulgarian and repaired states. The initial English screenshot in each family
matches its baseline pixel for pixel. The change attaches the existing
messages to the two affected checkboxes. Chromium also checks both compact
Null cells, a locale switch without writes, and the required message
returning when its checkbox is cleared.

The nine web galleries provide the initial visual comparison. The React
gallery snapshots show the messages beside the controls without an invalid
state on either checkbox. Current React source renders those errors in
the wrappers. Verify the message associations on rebuilt web bundles
before drawing a cross-family conformance conclusion.

[Kotlin captures](local/examples-audit/states/kotlin-null-checkbox-feedback/),
[web references](local/examples-audit/1280/null-control/en/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#null-checkbox-validation-associations).

## Conditional template slots in Kotlin

The nine web captures show Customer type followed by Notes in the English
Personal state. Their label positions and control padding vary. The Kotlin
gallery uses native registered Template and Slot layouts for the same schema,
translation catalog and data. Both Kotlin families now place Notes with
normal field spacing where the VAT row would begin. Switching to Business
restores VAT above Notes and shows both required markers. Returning to
Personal restores the original spacing and retains both stored values.
The 1280 px light captures include the original unavailable-engine state,
the extra gap in the initial native layout, and the corrected Personal and
Business layouts.

[Web references](local/examples-audit/1280/conditional-template-slots/en/),
[Kotlin captures](local/examples-audit/states/native-conditional-slots/1280/conditional-template-slots/en/),
and [Kotlin test evidence](../../jsonforms-kotlin/docs/conformance/status.md#conditional-template-slot-spacing).

## Booking property-name label in Kotlin

The nine web references show a Property name label and an adjacent Add action
inside References at 420 and 1280 px. Both Kotlin families omit the redundant
Additional Properties heading for the default booking. Material already
showed a floating label while editing. Cupertino now keeps its separate label
visible once the draft contains text and aligns Add beside the input. The
paired desktop tests also submit a duplicate, retain the draft and show its
feedback before correcting the name and adding it once.

[420 px web references](local/examples-audit/420/property-pagination/en/),
[1280 px web references](local/examples-audit/1280/property-pagination/en/),
and [Kotlin captures](local/examples-audit/states/booking-name-label/).

## Saved property row actions in Kotlin

The booking and Profile references comparisons use the nine web galleries at
420 and 1280 px. Cupertino previously placed the row actions beside the
combined label and editor, which left the field narrower and put the buttons
below the label’s center. Its stock text-input rows now give the value editor
the row width and put Rename and Delete beside the name. The existing
tuple-tail row places Delete in the same position for the corresponding item.
Material continues to present integrated input labels.

[Booking references](local/examples-audit/1280/property-pagination/en/),
[Composed-region references](local/examples-audit/1280/composed-regions/en/),
[Kotlin before and after](local/examples-audit/states/property-row-actions/),
and [Kotlin test evidence](../../jsonforms-kotlin/docs/conformance/status.md#saved-property-row-actions).

## Input adornment spacing in Kotlin

The 1280 px English gallery comparison covers Material, Cupertino and all nine
web variants. In the earlier Kotlin captures some prefixes ran into the value,
including ID and Choice. The updated captures show a visible gap inside the
field. The native labels, buttons and picker slots provide the field context.
Compact and right-to-left spacing have separate renderer tests.

[Web references](local/examples-audit/1280/input-adornments/en/),
[Kotlin captures and measurements](local/examples-audit/states/kotlin-input-adornments/),
and [Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#input-adornment-spacing).

## Temporal picker cancellation in Kotlin

The 1280 px English Temporal controls comparison covers both Kotlin families
and all nine web galleries. The date trigger remains within the field in the
Kotlin gallery. The separate 420 px light captures show the staged Date picker
and its reopened state with the original month selected. A cancelled opening’s
queued actions can no longer update or dismiss the new picker, and advancing
from Date to Time retires the Date callbacks.

[Nine web references](local/examples-audit/1280/temporal-controls/en/),
[Kotlin gallery and matched picker captures](local/examples-audit/states/temporal-picker-reopen/),
and [Kotlin test evidence](../../jsonforms-kotlin/docs/conformance/status.md#temporal-picker-cancellation-and-reopening).

## Cron and Duration picker cancellation in Kotlin

The comparison uses both Kotlin families and the nine matching web references
for Cron control and Temporal controls at 1280 px in English light mode.
The measured Kotlin input and picker trigger bounds match before and after
the fix. The separate 420 px captures show staged changes and the saved
values after reopening. The retired action regressions run in the mounted
JVM adapters, where tests can retain callbacks across an opening.

[Cron web references](local/examples-audit/1280/cron-control/en/),
[Temporal web references](local/examples-audit/1280/temporal-controls/en/),
[Kotlin screenshots and geometry](local/examples-audit/states/extended-picker-cancel/),
and [Kotlin test evidence](../../jsonforms-kotlin/docs/conformance/status.md#cron-and-duration-picker-cancellation).

## Color picker ownership in Kotlin

The nine 1280 px English Color control galleries place the swatch before the
value. The Kotlin Material gallery does the same and Cupertino places the
swatch after the value. Both keep all four swatches within their field bounds.
The matched before-and-after screenshots are identical for the 1280 px fields
and 420 px open pickers. The mounted Kotlin tests exercise stale actions that
may arrive after a picker closes or the form stops allowing edits.

[Nine web references](local/examples-audit/1280/color-control/en/),
[Kotlin screenshots and measurements](local/examples-audit/states/kotlin-color-picker/),
and [Kotlin test evidence](../../jsonforms-kotlin/docs/conformance/status.md#color-picker-opening-ownership).

## Boolean switch feedback in Kotlin

The nine archived 1280 px English Boolean controls galleries and both Kotlin
captures show the unchecked handbook checkbox with its localized validation
message. In the matched Kotlin Invalid values captures, the imported-null
switch now shows one localized type error. Its previous “Not set” text
occupied a second visible position beside the switch. The archived web
captures show the default tab. A fresh pass for the imported-null state needs
rebuilt web bundles.

[Nine default web references](local/examples-audit/1280/boolean-controls/en/),
[Kotlin screenshots and accessibility snapshots](local/examples-audit/states/boolean-imported-null/),
and [Kotlin test evidence](../../jsonforms-kotlin/docs/conformance/status.md#boolean-switch-feedback-for-imported-null).

## Composed array pagination in Kotlin

The nine archived English desktop galleries start with Alex and Bea on the
first page and expose Previous and Next. The matched Kotlin captures use the
same default fixture. A second comparison extends that fixture to nine rows
and changes page size from four to two. The original Kotlin pager showed
Customer 3 after the change. Both fixed renderers keep Customer 5 visible.
Separate mounted tests cover a draft that blocks the standard pager, size
selector, and authored Next action.

[Nine default web references](local/examples-audit/1280/composed-array/en/),
[Kotlin screenshots and accessibility snapshots](local/examples-audit/states/kotlin-composed-paging/),
and [Kotlin test evidence](../../jsonforms-kotlin/docs/conformance/status.md#composed-pager-page-size-and-drafts).

## Composed array item actions in Kotlin

The nine default Composed array captures show an authored Remove customer
button for each editable item. The default example has no sort buttons.
The separate Kotlin fixture enables sorting and exercises both generated
actions and an authored item-actions Slot. At 320 px and 840 px, Material
and Cupertino give Move up, Move down, Delete item and the editor separate
bounds. Chromium verifies that pointer, keyboard and accessibility
activation each reorder once and retain every item on a fresh form.

[Nine web gallery references](local/examples-audit/1280/composed-array/en/) ·
[Kotlin action captures](local/examples-audit/states/kotlin-composed-action-targets/) ·
[Kotlin test evidence](../../jsonforms-kotlin/docs/conformance/status.md#composed-array-item-action-targets)

## Kotlin Move actions after replacement

The Sessions table gallery shows adjacent Move actions in the rightmost
column. The archived Kotlin captures use the same arrangement. A queued
action after host replacement is a separate interaction from the resting
gallery state. The React Ant Design expandable and shadcn table paths and
the Svelte extended grid pass row indices to their Move handlers. Vue's
shared array item helper captures row identity on entry to the handler and
locates that row again after settling pending work. Delivery of a callback
retained before replacement remains unverified in those web paths.

For a held pointer gesture, Kotlin reproduced a replacement-row move in
ListWithDetail before its row identity fix. React Ant Design and Vue Ant
Design and shadcn have position-keyed list rows. Svelte Flowbite uses the
binding's row keys, and Skeleton and shadcn key rows by item value. Those
source observations leave pointer release after replacement unverified in
the web galleries. The local browser comparison could not load the nine
web distribution entry points, which were absent from the sibling builds.

[Array controls web galleries](local/examples-audit/1280/array-controls/en/) ·
[Kotlin Sessions table captures](local/examples-audit/states/kotlin-table-sizing/)

## Expandable array pagination in Kotlin

The Kotlin comparison uses the Expandable tab of the shipped Array controls
demo. The default view still shows both speaker cards. An opt-in page size of
one shows Rosa on page one and Tomas on page two. The nine archived web
Collection pagination views provide a footer reference. The Array controls
archive shows the Table tab, so it does not provide a matched expandable
state.

[Kotlin screenshots](local/examples-audit/states/kotlin-expandable-paging/),
[Nine web pager references](local/examples-audit/1280/collection-pagination/en/),
and [Kotlin test evidence](../../jsonforms-kotlin/docs/conformance/status.md#expandable-array-local-pagination).

## Raw localized UI-schema import in Kotlin

The Material and Cupertino Web Components render the original Array controls
UI schema with the introduction, selected Table tab, and Sessions fields.
The 1280 px English captures are pixel-identical to their previous builds
with literal fallbacks supplied, and the accessibility snapshots also match
within each family. The nine archived web variants open the same Table
state. Both Kotlin families passed a mounted language switch after removing
the Expandable category's fallback label, with no form data writes.

The 1280 px Kotlin screenshots also show clipped Session title values and a
two-row pager. React Ant Design and Svelte shadcn fit the full titles and
show the pager on one row. Vue Vuetify also clips the titles at this viewport.
Keep this comparison for the table sizing and pager audit.

[Web galleries](local/examples-audit/1280/array-controls/en/),
[Kotlin captures](local/examples-audit/states/kotlin-raw-label-import/),
and [Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#raw-localized-ui-schema-import).

## Kotlin category tab accessibility

Material and Cupertino retain their existing 1280 px Array controls layouts.
Each Kotlin screenshot is pixel-identical to its capture before the
accessibility change. Ordinary category headers now expose selection and
the current panel relationship in Chromium. Exercises cover left-to-right,
right-to-left, and vertical navigation with a hidden middle category and a
readonly form. Source inspection found dedicated tab widgets in the three
web renderer projects. Their current gallery images alone do not establish
browser keyboard behavior.

Entering the form from the host page still lands on the Compose canvas.
A subsequent Tab and arrow key reach the visible category through Compose
focus navigation. Starting from the browser accessibility tab, Tab focuses
a text-only panel and then the next host-page control. When a nested tab
list leads the panel, focus moves directly to its active tab. These paths
were exercised in Chromium for Material and Cupertino.

[Kotlin screenshots and accessibility snapshots](local/examples-audit/states/kotlin-category-tabs/),
[web gallery references](local/examples-audit/1280/array-controls/en/),
and [Kotlin test evidence](../../jsonforms-kotlin/docs/conformance/status.md#category-tab-accessibility).

## Kotlin table Label summaries

The native Material and Cupertino tables use the ordinary table as the AG
Grid example fallback. Label summaries omit composite type badges even when
the form or column requests them. Users can select and copy the rendered text
and open the detail with its separate Edit action.

The nine English Table row details gallery captures show the default
presentation. They do not exercise enabled type indicators. Source inspection
found that React Ant Design and shadcn, the shared Svelte cell, and the shared
Vue cell all render a requested type indicator before checking whether the
summary is a Label. These web findings still need renderer execution.

[Web gallery references](local/examples-audit/1280/table-row-details/en/) ·
[Kotlin test evidence](../../jsonforms-kotlin/docs/conformance/status.md#selectable-table-label-summaries)

## Kotlin Sessions table and pager

The Array controls comparison uses the selected Table tab in English and
light theme at 1280 px. Eight web references show both Session titles in
full. Vuetify clips them in its narrower Title column. All nine place the
page-size picker and navigation on one footer row. The updated Material and
Cupertino captures show both titles in full and place the pager controls
on one line. The Title header and its editors share the same column.
Authored widths remain fixed, and resizing one column preserves the measured
widths of its neighbors.

The 200 px form captures keep the pager inside the collection footer and
wrap its size picker above the navigation controls. The body still scrolls
horizontally. At this width the Sessions toolbar squeezes its heading onto
several short lines.

[Kotlin screenshots](local/examples-audit/states/kotlin-table-sizing/),
[nine web references](local/examples-audit/1280/array-controls/en/),
and [Kotlin verification](../../jsonforms-kotlin/docs/conformance/status.md#sessions-column-sizing-and-pager-layout).

## Kotlin collection headers at narrow widths

At a 248 px browser viewport with 24 px host padding, the 200 px Sessions
header keeps its complete title above Collapse, Delete, and Add. The pager
still wraps within the footer. Chromium verified that a checked row survives
the width change and the Collapse and Expand actions.

At 1280 px, the Table, Expandable, and List with detail captures are
pixel-identical before and after for both Kotlin families. The nine
desktop references remain available. A fresh 320 px comparison requires
the missing standalone web builds.

[Kotlin before and after captures](local/examples-audit/states/kotlin-collection-header/),
[nine desktop references](local/examples-audit/1280/array-controls/en/),
and [Kotlin verification](../../jsonforms-kotlin/docs/conformance/status.md#collection-header-reflow).

## Kotlin slider thumb accessibility

The Material and Cupertino captures use the same English Stock slider with
stored value 4 at a 660 px viewport. Each family's before and after images
are byte-identical. Chromium's accessible name changes from empty to Stock.
A mounted test also verifies the unset state, the Bulgarian label and value
text, and the column heading for a compact table slider. The nine archived
web references open the Integers tab, so they provide no slider-specific
visual or accessibility evidence.

Source inspection found thumb name and value bindings in React shadcn,
the Svelte adapters, and Vue's shared SliderField. React Ant Design sets
value text through its handle API. Verify the accessible name on its
mounted handle when a current standalone build is available.

[Kotlin captures and accessibility snapshots](local/examples-audit/states/kotlin-slider-name/),
[nine web references](local/examples-audit/1280/numeric-controls/en/),
and [Kotlin verification](../../jsonforms-kotlin/docs/conformance/status.md#slider-thumb-accessibility).

## Kotlin empty file chooser results

Both Kotlin families now treat an empty picker result without a rejection as
dismissal even when a host returns an empty batch. The held attachment and
previous read warning remain visible. An all-rejected batch shows the new
size warning. The React, Svelte and Vue shared file handlers return on an
empty native selection before updating selection feedback. That comparison
is from source inspection. The existing gallery images show committed
attachments in the idle state.

[Nine web references](local/examples-audit/1280/file-control/en/) and
[Kotlin verification](../../jsonforms-kotlin/docs/conformance/status.md#empty-chooser-results).

## Kotlin file URI encoding

The mounted Chromium adapters use native File objects and FileReader to
check the File control's URI encoding in Material and Cupertino. The
checks cover the schema-derived chooser hint, an empty override, the
selected media type, the fallback media type, and zero-byte files. The
standalone Kotlin/JS and Kotlin/Wasm demos exercise Supplier logo on
Single-file encodings and verify the committed data after selection and
dismissal. The nine web gallery captures show the initial Multiple files
tab.

[File control galleries](local/examples-audit/1280/file-control/en/) and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#media-type-in-saved-data-uris).

## Kotlin composed file-cell limits

The mounted Material and Cupertino table adapters use a referenced URI
item schema and a locally referenced attachment cap in an `allOf` branch.
They keep the allowed files in chooser order, report the rejected file
beside Clear, and name each removal action for its attachment. The
restricted picker protects the attachment required by `contains`.
Validation-only mode saves the excess file and reports a schema error.
The Vue browser sources exercise the same composed count and removal
interaction. The archived galleries show the initial File control tab.

[File control galleries](local/examples-audit/1280/file-control/en/) and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#composed-file-cell-limits).

## Kotlin accepted file-size errors

Material and Cupertino publish accepted file-size errors in scalar fields,
array fields and compact table cells. The mounted cases cover explicit
`propagateErrors: false`, chooser dismissal, array attachment removal,
and host errors that stay owned separately during table reordering.

The React, Svelte and Vue shared file sources publish accepted size issues
independently of that option. Lit's shared field displays a size message
computed from the encoded value; the source audit found no corresponding
publication to combined validity. These are source findings for the
web renderer families.

[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#accepted-file-size-errors).

## Kotlin composed attachment uniqueness

The mounted table cell fixture checks a locally referenced
`uniqueItems: true` alongside a mandatory branch with `uniqueItems: false`.
Material and Cupertino skip duplicate encoded values already attached or
encountered in the same selection. Files with the same name and different
encoded values are saved together. A duplicate-only selection leaves the
saved data and schema validity intact.

Vue derives uniqueness from mandatory schema fragments. The React and
Svelte file array paths read uniqueness from the schema supplied to the
control. Their mounted behavior for this reference fixture is unverified.

[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#composed-attachment-uniqueness) ·
[Vue constraints](../../jsonforms-vue-renderers/packages/jsonforms-vue-renderer-common/src/collections/arrayItemConstraints.ts) ·
[React file array](../../jsonforms-react-renderers/packages/jsonforms-react-renderer-common/src/controls/FileArrayInput.tsx) ·
[Svelte file control](../../jsonforms-svelte/packages/jsonforms-svelte-extended/src/lib/file/fileControl.svelte.ts).

## Kotlin independent attachment matching constraints

The File control and its native table cell exercise two mandatory
`contains` clauses with only one satisfied. Material and Cupertino keep
the required match and allow removal of an unrelated attachment. The
existing missing-match error remains visible to the host. A companion
case removes an attachment that matches only an `anyOf` alternative,
preserves the mandatory match, and reports the new schema error.
Vue's shared guard tests cover both conjunctions and alternatives. The
archived File control screenshots show the authored initial fixture.

[File control galleries](local/examples-audit/1280/file-control/en/) and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#independent-attachment-matching-constraints).

## Kotlin attachment field overflow

The archived File control galleries show one stored attachment per field.
The Kotlin overflow fixture uses 20 named attachments in the same ordinary
picker and checks the next field's position, both forms of cancellation,
and removal at the bottom of the list. The resting layout still uses the
existing framed picker and filename chips.

The React, Svelte, Vue and Lit file source inspections found bounded
attachment regions. The archived gallery states do not exercise overflow
or show the in-progress Cancel action.

[File control galleries](local/examples-audit/1280/file-control/en/) and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#ordinary-attachment-field-overflow).

## Kotlin compact file picker accessibility

The 760 px Material and Cupertino captures use two rows with matching stored
attachments and host errors in the first row. Each family's before and after
images are byte-identical. Chromium now reports the picker action with the
column name and associates each error with its own button. Moving the errors
to the other row changes only the validation description and invalid state.

The nine archived web references use the ordinary Multiple files tab. Source
inspection found accessible chooser labels in the Vue file controls and
field-description bindings in Svelte. The React common array picker uses a
generic chooser label. The mounted web table cells remain unverified.

[Kotlin captures and accessibility snapshots](local/examples-audit/states/kotlin-file-cell-accessibility/),
[nine web references](local/examples-audit/1280/file-control/en/),
and [Kotlin verification](../../jsonforms-kotlin/docs/conformance/status.md#compact-file-picker-accessibility).

## Kotlin parent renderer selection from dynamic children

The Dynamic playground references show the built-in layout transitions.
The Kotlin regression registers a separate parent renderer whose tester
matches only after an effective child changes type. It checks selection and
the editor lifecycle independently from the layout shown in the gallery.

Svelte's dispatch source resolves structural children before testing. Vue
has a mounted test for parent selection and the scope of reusable details.
The Kotlin browser test exercises the same selection rule through an app
renderer registered at the Web Component boundary.

At 704 px, the authored-state screenshots are byte-identical before and after
for both Kotlin families. The replacement capture shows the custom renderer
selected after the host changes the child to HorizontalLayout.

[Kotlin captures](local/examples-audit/states/kotlin-dynamic-parent-ranking/),
[nine web references](local/examples-audit/1280/dynamic-playground/en/), and
[Kotlin verification](../../jsonforms-kotlin/docs/conformance/status.md#parent-tester-selection).

## Kotlin dynamic table Label summaries

At 680 px, the plain Material and Cupertino Label summaries previously showed
the interpolated template's placeholders after a host overlay. They now show
each row's own name and city. The table framing and controls keep their
positions. Chromium also exercised the extended Label renderer and verified
the independent interpolation gate.

[Kotlin captures](local/examples-audit/states/kotlin-dynamic-table-summary/),
[nine web references](local/examples-audit/1280/table-row-details/en/), and
[Kotlin verification](../../jsonforms-kotlin/docs/conformance/status.md#dynamic-table-label-summary-interpolation).

## Kotlin malformed dynamic Control scope

The Dynamic playground captures show valid scope transitions. The malformed
host value is covered by a separate mounted test in Kotlin's Material and
Cupertino families on JVM and Chromium. It verifies that an earlier rule's
binding survives, the independent readonly setting applies, and a later edit
writes to the recovered scope.

React, Svelte, and Vue share the TypeScript overlay resolver. Its tests confirm
the same target-level fallback. This case has no mounted evidence from those
web renderer families.

[Dynamic playground references](local/examples-audit/1280/dynamic-playground/en/)
and [Kotlin verification](../../jsonforms-kotlin/docs/conformance/status.md#malformed-dynamic-control-scope).

## Kotlin dialog expressions after unrelated document updates

All nine English Table row details captures show the table before a dialog
opens. The mounted Kotlin regressions stage a row edit and change an unrelated
document field while retaining the table. Material and Cupertino show the new
document value beside the private draft value. Cancel discards the edit, and
Apply writes only the staged row while retaining the new sibling value.

The shared React and Svelte dialog code and Vue's tuple-detail draft initialize
their document from a copy. Mounted behavior for the live sibling update
remains unverified in those renderers.

[Table row details reference captures](local/examples-audit/1280/table-row-details/en/)
and [Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#live-document-context-in-detail-dialogs).

## Kotlin file errors during replacement

The nine English File control references show saved attachments while the
chooser is closed. The mounted Kotlin cases hold the chooser or reader open
after committing a size-invalid attachment. Material and Cupertino keep the
saved file's validation error and still report pending work. Cancellation
retains the saved attachment and error.

The shared React and Vue implementations derive this error from the committed
attachment while a candidate is pending. Svelte publishes the committed size
result and pending flag through the same owner, with separate store
notifications when starting a generation. No mounted conclusion about the
transition is recorded for those web families.

[File control references](local/examples-audit/1280/file-control/en/)
and [Kotlin verification](../../jsonforms-kotlin/docs/conformance/status.md#file-errors-during-a-pending-replacement).

## Kotlin pending file reads during sibling updates

The nine File control references show idle attachments. The mounted Kotlin
cases keep a read pending across a sibling host update that retains the
attachment array. The completed read appends once to the current document
and preserves the revised sibling field.

The React, Svelte, and Vue shared selection code checks the active field
binding and data when a read completes. The sibling-update sequence remains
unverified in their mounted renderers. Kotlin's Web Component treats an
independent assignment of its complete data as document replacement. It
tests that distinct path in Chromium with an equal encoded attachment.

[File control references](local/examples-audit/1280/file-control/en/)
and [Kotlin verification](../../jsonforms-kotlin/docs/conformance/status.md#pending-file-reads-and-sibling-host-updates).

## Kotlin narrow verification-code caret

At a 132 px field width, the earlier Kotlin Material and Cupertino builds
kept the first boxes on screen after the caret moved to the end. The new
builds scroll to show the last digit and return to the first when the caret
moves back. Reveal and Clear stay below the strip in the same positions.
Chromium verified the visible bounds and zero form writes in both themes.

All nine Password control galleries at 420 and 1280 px open on the ordinary
Password tab. Their archived images do not show the scrolling verification
code. The Kotlin before and after captures use the same six-character code,
viewport, allocated field width, locale, and keyboard action.

[Web gallery references](local/examples-audit/420/password-control/en/),
[Kotlin before and after captures](local/examples-audit/states/kotlin-otp-caret/),
and [Kotlin verification](../../jsonforms-kotlin/docs/conformance/status.md#keyboard-scrolling-in-narrow-verification-codes).

## Kotlin verification-code accessible value

The matched 132 px Kotlin captures are byte-identical in the initial
masked state and in the revealed state with the caret at the last digit.
Chromium previously identified the editor as a list. The field now has
its own textbox role and reports the entire revealed code, including the
leading zero outside the scrolled strip. Hide masks the code again, and
moving the caret or toggling visibility makes no form writes.

[Matched Kotlin captures](local/examples-audit/states/kotlin-otp-accessible/),
[Password control galleries](local/examples-audit/420/password-control/en/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#segmented-verification-code-accessibility).

## Kotlin password masking after document replacement

The nine Password control galleries show a masked field when it first opens.
The matched Kotlin captures show the field after a host replaces an already
revealed document with equal data. In the old Material and Cupertino builds
the ordinary and segmented inputs stay revealed. The current builds restore
masking and show the reveal action at the same field edge.

The React, Svelte, and Vue source uses local reveal state. Their gallery
captures do not exercise an explicit document replacement.

[Web gallery references](local/examples-audit/420/password-control/en/),
[Kotlin captures](local/examples-audit/states/kotlin-password-owner/),
and [Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#password-reveal-ownership).

## Kotlin password keyboard actions and accessible value

All nine narrow Password control galleries show the eye inside the field.
The Kotlin captures use the same example at 420 px. The masked before and
after captures match in both families. The revealed captures differ only
in the eye button's animated focus highlight. Chromium verifies the change
in the accessibility tree. Reveal exposes the value, Hide obscures it
again, and neither action writes data. Clear remains the next keyboard
action and returns focus to the same text editor.

[Matched Kotlin captures](local/examples-audit/states/kotlin-password-keyboard/),
[narrow web references](local/examples-audit/420/password-control/en/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#password-keyboard-actions-and-accessible-value).

## Kotlin rapid table column resize

In the JVM harness, the Material and Cupertino separators previously stopped
at 175 px after a burst of pointer events that reached 262 px in one movement.
Both paths now reach the same width and leave neighboring columns and form data
unchanged. The Chromium replay reached roughly 310 px in both old and new builds
for a title column starting at 200 px. The matched browser captures are identical.

The nine web galleries show Sessions before a resize. The shared React,
Svelte and Vue table handles calculate pointer displacement from the start of
the drag. This audit inspected those handlers. It did not replay the drag in
their mounted renderers.

[Kotlin captures](local/examples-audit/states/kotlin-column-drag/),
[nine web references](local/examples-audit/1280/array-controls/en/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#rapid-table-column-resize).

## Kotlin narrow numeric table cells

All nine web Sessions galleries render the idle Minutes values `45` and `30`
legibly. Their widths reflect each renderer's default table layout. At a fixed
110 px in Kotlin, the step buttons and space reserved for Clear previously
clipped those digits. The compact Material and Cupertino cells use narrower
action slots in the same row. The mounted JVM tests verify that the value fits
before and after focus and that Increase, Decrease and Clear still work.
The matched Chromium captures show both digits in each idle cell at the same
width, with step controls alongside the value.

[Kotlin before and after captures](local/examples-audit/states/kotlin-narrow-minutes/),
[Web galleries](local/examples-audit/1280/array-controls/en/) and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#narrow-numeric-table-cells).

## Kotlin translation-only Category and Label

All nine Categorization gallery variants name Contact in English and
Контакт in Bulgarian. Those snapshots exercise authored example translations.
The React, Svelte and Vue catalog helpers accept a caller-supplied fallback
locale. The archived captures do not exercise a custom fallback.

The Kotlin comparison uses the portable Category and Label with no authored
fallback strings. Previously both standalone variants rendered the English
catalog entry when French was requested with French as the desired fallback.
The mounted form now uses the configured French fallback, leaving both strings
empty and retaining the category. The English and Bulgarian captures are
byte-identical before and after the fix.

[Kotlin captures](local/examples-audit/states/kotlin-localized-ui-import/),
[English galleries](local/examples-audit/1280/categorization/en/),
[Bulgarian galleries](local/examples-audit/1280/categorization/bg/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#translation-only-ui-import-and-host-fallback).

## Independent remote providers in Kotlin

The nine Companies gallery references show one provider. The matched Kotlin
comparison adds a second source and revokes it while its first read is pending.
Both old standalone builds restarted Companies at page one. With an unchanged
Companies registration, the current builds keep its second page. The revoked
request aborts, and its late result stays out of the renderer and the form data.

The shared React, Svelte and Vue hosts resolve the active provider by source
name. This audit inspected those bindings. The gallery captures do not exercise
multi-source revocation on those hosts.

[Kotlin captures](local/examples-audit/states/kotlin-remote-source-revocation/),
[web Companies galleries](local/examples-audit/1280/remote-collection/en/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#independent-remote-registrations).

## Kotlin authored table recovery and branch remount

The nine web TableLayout galleries show the authored table with valid cells.
The malformed-table comparison removes a cell and keeps the same recovered
fields, invalid value, and theme in each Kotlin before-and-after capture.
Both Kotlin variants previously drew the diagnostic in black. The diagnostic
now uses the active renderer's normal text color in both themes.

The React, Svelte, and Vue families each share a TableLayout recovery
component. Its alert inherits text color from the form. The archived galleries
show the valid table, leaving malformed-table contrast unmeasured on those
families. The Kotlin Combinators capture shows the form after switching to
post and mounting a new element with the value emitted on the switch.

[Kotlin interaction captures](local/examples-audit/states/kotlin-current-vector-evidence/),
[TableLayout galleries](local/examples-audit/1280/table-layout/en/),
[TableLayout span galleries](local/examples-audit/1280/table-layout-spans/en/),
[Combinators galleries](local/examples-audit/1280/combinators/en/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#current-portable-table-choice-and-directory-checks).

## Kotlin directory append cancellation

The nine Resource interactions gallery captures show the initial directory
state. The React, Svelte, and Vue bindings use the TypeScript resource
session, which recognizes browser transport cancellation. The gallery
captures do not show a cancelled append.

The matched Material captures show the same saved reviewer after a
page-two cancellation. The previous build stays busy with Load more
disabled. The current build restores the first page and re-enables Load
more, as does Cupertino. The packaged Kotlin browser checks also exercise
a failed append, Retry and a subsequent search.

[Kotlin captures](local/examples-audit/states/kotlin-directory-append-cancellation/),
[Resource interactions galleries](local/examples-audit/1280/resource-interactions/en/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#browser-directory-append-cancellation).

## Kotlin file chooser launch failure

The matched Material and Cupertino captures show a saved attachment after
the browser host reports that the chooser failed to open. The previous
picker stays pending. The updated picker shows local feedback, removes the
pending Cancel action, and leaves Choose file available for a retry. The
regression also delivers a late event from a failed read while a retry is
active and verifies that only the retry commits.

The nine File control galleries show the normal attachment presentation.
React, Svelte, and Vue use native browser file inputs. The archived images
do not exercise launch exceptions, so they supply presentation references
for this comparison. The Kotlin checks inject the exception through a
browser file input.

[Kotlin before-and-after captures](local/examples-audit/states/kotlin-file-chooser-launch-failure/),
[File control galleries](local/examples-audit/1280/file-control/en/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#browser-file-chooser-launch-failure).

## Kotlin property-name error descriptions

The Booking galleries for all nine web renderers show the Property name
entry under References. They capture the normal form before a duplicate
name is submitted. The matched Kotlin captures show the rejected
`guest-01` draft at 420 px. The warning is visible beside the name in both
builds. The updated browser accessibility tree also reports it on the
name editor, then drops it when the user corrects the draft.

[Kotlin duplicate-name captures](local/examples-audit/states/kotlin-property-name-feedback/),
[Booking galleries](local/examples-audit/1280/property-pagination/en/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#property-name-draft-feedback).

## Kotlin localized Sessions pager

The nine Bulgarian Array controls galleries show the default page summary
at desktop width. The Svelte pager frame can wrap individual controls,
while some React and Vue variants use compact counts or library pagination.
The galleries do not exercise a longer host translation at 200 px.

The matched Kotlin captures use the same Bulgarian Sessions table, one
session per page, and a longer translated summary. Before the fix, Next
measured zero pixels in both Material and Cupertino at 200 px. The updated
footer measures both buttons before fitting the summary and wraps the
controls in their original order. The desktop pager still fits on one line.

[Kotlin pager captures](local/examples-audit/states/kotlin-localized-sessions-pager/),
[Bulgarian galleries](local/examples-audit/1280/array-controls/bg/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#localized-collection-pager-reflow).

## Kotlin keyboard focus in wide array tables

The nine desktop Array controls galleries show the starting layout. The
Kotlin captures exercise a separate interaction at 260 px. Before the
change, Tab could focus the Minutes editor while it was clipped beyond the
table viewport. After the change, both Kotlin families reveal the editor and
its heading together. Shift+Tab returns to Title without scrolling the
surrounding page horizontally or changing the stored sessions.

[Kotlin keyboard captures](local/examples-audit/states/kotlin-sessions-keyboard-column-reveal/),
[Array controls galleries](local/examples-audit/1280/array-controls/en/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#keyboard-focus-in-wide-array-tables).

## Kotlin multiline Markdown labels

The nine Label interpolation galleries show the default Interpolation tab.
The matched Kotlin captures exercise an extended-profile label with a blank
line in the substituted account name. Before the change, the heading stopped
at the first line and the visible bold delimiters surrounded separate text.
Both updated renderers keep the full name in the heading and the full sentence
in bold. The authored Help link remains visible. This interaction is outside
the archived web gallery state.

[Kotlin Markdown captures](local/examples-audit/states/kotlin-markdown-multiline-label/),
[Label interpolation galleries](local/examples-audit/1280/label-interpolation/en/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#multiline-markdown-label-substitution).

## Kotlin Markdown reference destinations

The mounted Kotlin fixtures exercise direct URLs and embedded components in
reference definitions whose destinations start on the next line. Both
Material and Cupertino apply the host URL policy to the resolved destination.
The archived Label interpolation images show the default tab.

React, Vue and Lit consult parsed links when handling interpolated URL
slots. Svelte's shared substitution code recognizes inline-link destinations
and does not track reference definitions. The source audit and the
archived images do not establish mounted results for those adapters.

[Label interpolation galleries](local/examples-audit/1280/label-interpolation/en/) and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#markdown-reference-destinations).

## Kotlin Markdown reference scope

The Kotlin fixtures use a reference before its first definition, which
appears inside a list or extended-profile quote. A duplicate at the root
has a different destination. The tests check the selected destination and
that a URL policy change leaves the visible label while refusing the link.

A standalone probe of the installed React, Svelte, Vue and Lit Markdown
parsers selected the first destination with static values. That probe
does not exercise interpolation or the mounted web renderer adapters.

[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#markdown-reference-document-scope).

## Kotlin quoted Markdown reference destinations

The extended-profile fixtures cover destinations on continuation lines in
a plain quote, a nested quote and a quote inside a list. The Kotlin tests
check the destination and URL policy while preserving ordinary prose and
code. The installed React, Svelte and Vue parsers selected the expected
destinations in a standalone probe with substituted values supplied
directly. The probe did not mount those adapters. Lit uses basic Markdown
without blockquotes.

[Label interpolation galleries](local/examples-audit/1280/label-interpolation/en/) and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#quoted-markdown-reference-destinations).

## Kotlin file feedback in a clipped table cell

The nine File control galleries show the default Multiple files tab.
The matched Kotlin captures use a populated file table cell narrowed to
300 px during a pending read. Before the change, Material left the failure
icon and Clear all outside the table viewport. Cupertino already revealed
them in this case. Both families now bring the adjacent actions into view
together and keep the previously saved attachment until explicit Clear all.
The archived web images do not exercise a failed read in a table cell.

[Kotlin compact file captures](local/examples-audit/states/kotlin-compact-file-feedback-reveal/),
[File control galleries](local/examples-audit/1280/file-control/en/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#compact-file-feedback-in-a-clipped-table).

## Kotlin attachment removal after replacement

The File control galleries show saved attachments and their ordinary
controls. The Kotlin regression holds a removal button through host
replacement, then releases it over the current button. The same action is
exercised in the ordinary field and a table cell.

The React file chooser controls expose explicit Clear handlers. The
shared Svelte and Vue attachment lists key entries by index. Source
inspection leaves the held-pointer replacement behavior in those web
adapters unverified.

[Web file galleries](local/examples-audit/1280/file-control/en/) ·
[Kotlin compact file gallery](local/examples-audit/states/kotlin-compact-file-feedback-reveal/)

## Kotlin file actions during a read-only transition

Material and Cupertino recheck the host permission before launching a
queued picker or applying its result. A queued Clear also leaves the
saved attachment intact. The mounted Kotlin tests deliver those actions
before Compose redraws the field. The nine File control galleries show
the editable initial state. Source inspection found permission checks
on selection in the React, Svelte, and Vue implementations. The queued
activation at the transition remains unverified in those ports.

[File control galleries](local/examples-audit/1280/file-control/en/) ·
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#file-actions-during-a-read-only-transition)

## Kotlin recursive tree child removal

The fixture adds a mandatory `contains` rule in the active folder branch.
It compares deletion in the sidebar and in the selected folder's child
editor, using the sole matching file and a removable sibling folder. The
existing Tree editor galleries provide the initial layout reference.

Vue's shared recursive tree applies its collection match guard in both
places. The inspected React and Svelte sidebar code checks the child count
and read-only state. This is a source comparison, with no new mounted
evidence for those adapters.

[Recursive tree galleries](local/examples-audit/states/recursive-policy/1280/recursive-tree/) and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#recursive-tree-required-child-matches).

## Kotlin recursive tree Rename focus

The Kotlin fixture opens Rename on `readme.txt` while Archive remains
selected. The same dialog receives keyboard focus when it opens.
Escape discards the draft, and Cancel or Apply returns focus to
the originating Rename action. The existing Tree editor galleries
provide the resting layout for comparison.

Source inspection found autofocus on the React rename inputs and
an explicit input selection step in Vue. The Svelte row handles Escape
and Enter from its inline editor. Focus restoration for the same
interaction remains unverified in those web adapters.

[Recursive tree galleries](local/examples-audit/states/recursive-policy/1280/recursive-tree/) and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#recursive-tree-rename-focus).

## Kotlin recursive tree focus after deletion

The nine Recursive tree gallery captures establish the example layout.
The matched Kotlin captures use the Tree editor after removing
`notes.txt` from Archive. Each family's before and after captures are
pixel-identical. Desktop keyboard checks and the Chromium accessibility
tree verify the behavioral change. Cancel returns focus to the same Delete
action and keeps the file selected. Confirm selects Archive and focuses its
sidebar button. The archived web gallery state does not exercise that focus
transition.

[Kotlin tree captures](local/examples-audit/states/kotlin-recursive-tree-delete-focus/),
[Recursive tree galleries](local/examples-audit/1280/recursive-tree/en/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#recursive-tree-focus-after-delete).

## Kotlin recursive tree current node

Material and Cupertino expose the node shown in the detail pane as selected
on desktop and current on the existing browser button. Opening a row's
validation notice retains the current node. Selecting the file transfers
the state without a data write. The same Archive selection after deletion
produced byte-identical captures before and after the change in each family.

The nine archived Tree editor captures show Documents selected with the
Folder minimum set to one. The archived accessibility output identifies
Documents as selected in React Ant Design, Svelte Flowbite and Skeleton,
and all three Vue variants. React shadcn marks its Documents button
pressed. Svelte shadcn and Sketch highlight the row, and their archived
button lacks a current or selected state. These captures establish
the opening state for those web renderers.

[Kotlin matched captures](local/examples-audit/states/kotlin-recursive-current/),
[archived web Tree editor captures](local/examples-audit/states/recursive-policy/1280/recursive-tree/en/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#recursive-tree-current-node).

## Kotlin AG Grid fallback row-dialog focus

The nine AG Grid gallery captures show the initial Normal table tab. The
matched Kotlin captures use AG Grid's portable options through the native
table on page two. With the second applicant open, Cancel discards the
Notes draft and Apply publishes only the Notes edit. Both outcomes return
focus to that applicant's Edit details button. The before and after Cancel
captures match pixel for pixel. The Chromium accessibility tree verifies
the focus change.

[Kotlin row-dialog captures](local/examples-audit/states/kotlin-ag-grid-row-dialog-focus/),
[AG Grid galleries](local/examples-audit/1280/ag-grid/en/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#ag-grid-fallback-row-dialog-focus).

## Kotlin AG Grid fallback Contact dialog focus

The matched Kotlin captures use Edit Contact on page two of the portable
AG Grid example. Cancel keeps the saved city. Apply updates the city in the
same cell. Both close paths return focus to that cell's Edit Contact button.
The Chromium accessibility tree identifies the focused button among the
other Edit Contact buttons. The nine desktop gallery captures show the
initial Normal table tab.

[Kotlin Contact dialog captures](local/examples-audit/states/kotlin-ag-grid-cell-dialog-focus/),
[AG Grid galleries](local/examples-audit/1280/ag-grid/en/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#ag-grid-fallback-cell-dialog-focus).

## Kotlin composite cell Clear after replacement

Both Kotlin families previously cleared the replacement Contact after a
pointer press began on the original cell. A direct Clear now belongs to
the table snapshot that supplied it. The same wide and narrow table states
produced identical screenshots, and Chromium verified release, confirmation
and a fresh clear in both families.

The nine Table row details galleries show the resting table. The React,
Svelte and Vue sources authorize composite removal when the click starts
the removal request. Those sources and screenshots leave the held-pointer
transition unverified in the web renderer sets.

[Kotlin matched captures](local/examples-audit/states/kotlin-composite-clear-held/),
[Table row details galleries](local/examples-audit/1280/table-row-details/en/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#composite-cell-clear-after-replacement).

## Kotlin diagnostics for referenced forbidden tuple tails

Kotlin Material and Cupertino display an imported trailing value and its
validation issue when a local reference closes the tuple. The fixed item's
issue remains visible after the trailing item is removed. The existing
Additional Items pagination galleries show the layout with a populated,
allowed tail.

React, Svelte, and Vue source inspection found checks for a literal false
tail or its keyword. The referenced error state still needs a mounted
comparison in those renderer families.

[Additional Items pagination galleries](local/examples-audit/1280/additional-items-pagination/en/) ·
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#diagnostics-for-referenced-forbidden-tuple-tails)

## Kotlin initial values for new tuple-tail items

Source inspection found that React, Svelte and Vue start unconstrained
tail items as empty strings and report an ambiguous tail without a
default beside Add. Kotlin Material and Cupertino follow those behaviors,
including a mixed editor for an unconstrained reference. Kotlin retains
explicit `null` defaults and the ordinary temporal Add initialization.
React and Svelte source currently reuse a prefix helper for temporal Add.
Interaction for that distinction remains unverified in those ports.

The nine Additional Items pagination galleries supply the populated
layout reference. The Kotlin regressions exercise Add on a typed union,
an unconstrained reference and an explicit null default.

[Additional Items pagination galleries](local/examples-audit/1280/additional-items-pagination/en/) ·
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#initial-values-for-new-tuple-tail-items)

## Kotlin tuple-tail Add with missing positions

The React, Svelte and Vue tuple renderers fill a missing fixed prefix when
Add runs. Kotlin Material and Cupertino now follow that interaction in
the Additional Items section. Both retain the saved prefix, copy authored
defaults, and append a new trailing item in the same write. A missing date
without a default is reported beside the operation. The final length is
checked before any write when restriction is enabled.

The nine Additional Items pagination galleries supply the layout reference
for a populated tuple. The mounted Kotlin cases exercise a partial or
absent tuple and the missing-date case.

[Additional Items pagination galleries](local/examples-audit/1280/additional-items-pagination/en/) ·
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#tuple-tail-add-with-missing-positions)

## Kotlin tuple-tail Add after replacement

The Kotlin adapters deliver a queued Add after the host replaces the
document while reusing the tuple. They also exercise a readonly change and
a pending edit. An accepted Add reveals the new trailing item on its page.
The Additional Items pagination galleries show Add beside the section
heading. The Kotlin change preserves that placement. Source inspection
found a host revision check in Svelte's shared action, a path and permission
check after pending work in Vue, and a permission check in React. The
queued activation after replacement remains unverified in those web ports.

[Additional Items pagination galleries](local/examples-audit/1280/additional-items-pagination/en/) ·
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#tuple-tail-add-after-replacement)

## Kotlin tuple-tail confirmation after replacement

The mounted Material and Cupertino fixtures keep the Additional Items
confirmation open when an unrelated field changes. Replacing the document
or an equal-valued tuple retires the dialog. Only a fresh confirmation
removes the trailing item. Fresh Kotlin captures and geometry checks at
420 and 1280 px place Delete beside the row label and above the full-width
editor. The nine archived Additional Items pagination galleries provide
the web comparison. The Vuetify capture places Delete beside the editor.
Source inspection found tuple-tail deletion delegated to collection
confirmation in React and Svelte, and a path and
array reference check in Vue. The mounted replacement case remains
unverified in those ports.

[Additional Items pagination galleries](local/examples-audit/1280/additional-items-pagination/en/) ·
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#tuple-tail-confirmation-after-replacement)

## Kotlin table Add branch chooser after replacement

Material and Cupertino now retire an open Add branch chooser when the host
replaces its document, even when the document reuses the array. A fresh
chooser adds the selected branch with its defaults. The matched captures
keep the chooser and table in the same positions. The Material captures
are byte-identical.

The nine Array controls galleries show the resting collection layouts.
The inspected React, Svelte and Vue table Add implementations initialize
a default item directly. The Kotlin branch chooser was exercised using
a discriminated object-array fixture.

[Kotlin chooser captures](local/examples-audit/states/kotlin-table-add-branch/),
[Array controls galleries](local/examples-audit/1280/array-controls/en/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#table-add-branch-chooser-after-replacement).

## Kotlin code fallback notice contrast

The nine Code editor galleries show the initial Script tab. The matched
Kotlin captures isolate that tab's Startup script field with the multiline
fallback. Both dark themes previously painted the notice black. Material
and Cupertino now use their theme foreground, and switching themes keeps
the exact source without emitting a form write.

[Kotlin notice captures](local/examples-audit/states/kotlin-code-fallback-notice/),
[Code editor galleries](local/examples-audit/1280/code-editor/en/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#code-fallback-notice-contrast).

## Kotlin structured source during read-only changes

The nine web Structured document captures establish the valid editor layout.
The 1280 px Kotlin captures use the same tab with a malformed draft and
show the syntax error with the field editable and read-only. The mounted
Chromium checks exercise both transitions and verify that the saved object
and form writes stay unchanged while the source remains invalid.
React, Svelte and Vue pass read-only changes as editor options in their
Monaco integrations. The archived web galleries do not show this transition.

[Kotlin read-only captures](local/examples-audit/states/kotlin-structured-source-readonly/),
[Structured document references](local/examples-audit/states/code-structured/1280/code-editor/en/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#structured-source-draft-across-read-only-changes).

## Kotlin Booking Clear on page two

The nine desktop focused references show Clear inside the first property
field. The Kotlin captures exercise the corresponding row on page two at
1280 and 420 px. Material and Cupertino keep Clear centered inside the
value field. It writes an empty string, keeps the property on the current
page and returns focus to the same editor. Typing updates that row and
preserves the other references.

The original 970 px page-two checks fit all five rows and the pager. The
follow-up exercises a 520 px canvas in both families. Wheel scrolling now
brings the pager into view without scrolling the surrounding page. Next
page works, and Clear still preserves the property and its focused editor
after scrolling back.

[Kotlin captures](local/examples-audit/states/kotlin-booking-clear/),
[Short viewport captures](local/examples-audit/states/kotlin-booking-viewport/),
[desktop web references](local/examples-audit/1280/property-pagination/en/),
[narrow web references](local/examples-audit/420/property-pagination/en/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#booking-clear-on-page-two).

## Kotlin validation summary keyboard focus

The nine desktop Container validation indicator galleries show the collapsed
Emergency contact header. The matched Kotlin captures keep the validation
marker before the data marker and show the Phone number summary and the
header after dismissal. Chromium verifies the actual focused action. Close
returns focus to the error marker, Enter reopens the summary, and Escape
dismisses it and returns focus again. The section remains collapsed and the
document receives no writes.

[Kotlin keyboard captures](local/examples-audit/states/kotlin-container-validation-focus/),
[desktop web references](local/examples-audit/1280/container-validation-indicator/en/), and
[Kotlin evidence](../../jsonforms-kotlin/docs/conformance/status.md#container-validation-summary-keyboard-focus).
