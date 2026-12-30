# Renderer implementation guide

This guide is for new renderer implementations, including ports to other languages and UI libraries. The goal is comparable supported functionality, interactions and information placement. Internal architecture and exact pixels need not match.

## Read before implementing

1. [Specification](spec.md): portable data, UI schema and option semantics.
2. [Renderer and demo acceptance guide](renderer-and-demo.md): native component usage, presentation and demo requirements.
3. [Renderer selection](renderer-selection.md): selection and precedence.
4. [Implementation pitfalls](implementation-pitfalls.md): easily overlooked behavioral distinctions and acceptance cases.
5. [Web and TypeScript notes](implementation-web-typescript.md), where applicable.
6. [Behavior vectors](../conformance/behavior.json) and [examples](../examples/README.md).

The specification and renderer acceptance guide govern requirements. This guide explains how to preserve them; it does not turn gaps in an existing implementation into the contract. The [Draft-07 checklist](draft-07-visual-support.md) defines editing cases to verify, not a universal certification. If these documents conflict, identify and reconcile the conflict instead of silently copying a reference implementation.

## What a comparable implementation preserves

- Typed JSON values, literal keys, schema constraints and data paths.
- Renderer selection, option precedence and supported authoring capabilities.
- Field labels, descriptions, local errors, container errors and action placement.
- Confirmation, selection, editing, focus and keyboard behavior. Independent informational overlays must not acquire dismissal ownership over edit dialogs merely through native stack order.
- Translated built-in and authored text, including error overrides.
- Search and sorting based on displayed summaries where specified.
- Responsive containment, collection boundaries and pagination placement.

Use native components and theme tokens. A native error icon may differ in shape; the error must still identify the same field and be discoverable at the same logical location. Framework-specific implementation details are not required APIs.

Preserve an implementation's approved layout and visual presentation. An
explicit user request or approval of a before-and-after comparison is required
for an approved layout change. Use the same example, interaction state, theme
and viewport in both views. When a native component needs additional behavior,
prefer augmenting it within the existing layout.

## Data schema dialect selection

For built-in validation, resolve the root `$schema` first and use
`config.jsonformsExtended.defaultSchemaDialect` only when it is absent.
Retain host-supplied validators, cache by effective dialect, and revalidate
when that dialect changes. Check the configured Draft 2020-12 default, an
explicit Draft-07 declaration and a change of config on the mounted form.
See [§29](spec.md#default-data-schema-dialect).

## Presentation acceptance checklist

| Element | Expected relationship |
| --- | --- |
| Ordinary control | One field label associated with the editor; description/help follows the control's documented visibility policy. Errors take precedence over ordinary help. |
| Color with text entry | Keep the swatch trigger inside the themed text field. Verify the trigger and text stay distinct and usable in a narrow field. |
| Dynamic-property name entry | Keep “Property name” visible while the user types or corrects a draft. Place Add beside the input. Render a section heading for a nonempty authored title or Additional Properties rejection feedback. |
| Saved dynamic property | With a separate label, put Rename and Delete on its row and keep the full input width. Keep saved-name feedback beside the label and return focus to the value editor after Rename. |
| Input adornment | Apply to supported input-like variants, including time, duration, cron and password where they expose a coherent text-entry surface. By default, start sits before native leading icons and end after native trailing icons. When actions share the trailing edge, keep persistent actions next to the input and any space for conditional Clear after them. Keep visible separation between adornments and the value using layout spacing. Translated content stays accessible without entering the value or obscuring built-in actions. |
| Temporal picker | Give each Date, Time, Date-time, Cron, and Duration picker opening its own draft lifetime. Date-time steps also retire their previous actions. Use live permissions and document ownership when an action is delivered. |
| Color picker | Bind picker actions to the current opening and document occurrence. Commit accepted edits immediately, including consecutive slider updates, and discard unfinished channel text on dismissal. |
| Verification code | Test the allocated field width with all boxes and actions present. Let the boxes compact before scrolling. For the Kitchen Sink example, all six boxes fit in the 220 px field when Clear appears. |
| Invalid ordinary control | Native invalid styling, accessible state and the applicable error indicator; readable error text below the control. Tooltip-only feedback is insufficient. |
| Group frame | Default to a themed outer border with the title inside. Honor `showBorder: false` and `labelPlacement: "legend"`, preserving the accessible name, content, disclosure and indicators. |
| Table cell | Column header supplies the label. In ordinary array tables, inline fields fill the space inside the cell padding and show their themed field boundary. Leave space beside them for visible feedback and actions. The error text is available through the accessible indicator without expanding the row. |
| Authored TableLayout cell | Dispatch the authored element with its original schema and data path. Retain the cell when its content is empty or hidden. |
| Malformed TableLayout | Show the layout diagnostic and recover valid authored children as a vertical sequence. Check row order, editable bindings and ordinary visibility and validation. |
| Boolean table cell | Keep the widget at the same position in valid and invalid rows. Position the error and clear actions independently and check they remain distinct targets. |
| Table validation | Keep the error indicator beside the table title and place the descendant notice after the rows, before pagination. Give the jump icon a localized tooltip and accessible name. Hover previews details. Keyboard and touch users can also reveal them. Only an explicit navigation action jumps to the first error. |
| Editable array table | Keep row checkboxes and the page checkbox visible in the table. Put Collapse or Expand before Delete and Add, and Delete before Add, in the toolbar and tab order. Give the whole-row edit icon a localized tooltip and accessible name. Keep cell editors visually identifiable using the host theme. |
| Expandable array item | When Delete and the item disclosure icon share the trailing edge, put Delete before the disclosure icon. A native leading disclosure icon keeps its own position. |
| Container | Direct errors stay at the container boundary; descendant summaries follow the container-specific contract and do not replace field-level feedback. Object direct-error feedback excludes a child-error notice. |
| Group or Category header | Put the localized data-presence marker after the validation marker when both are visible. Show data presence independently of validation. |
| Dynamic property | One property-name label. Name error indicator stays beside it, with edit/delete actions aligned separately. |
| Object | The resolved Group identifies the object boundary. Do not replace it with a VerticalLayout merely because the title is absent. Omit empty static sections and redundant internal frames. |
| Collection | Pagination remains inside the collection boundary, below its content. |
| Composition | A sole applicable branch needs no branch navigation; several alternatives retain the relevant selector. |

These are semantic locations, not fixed coordinates. Follow the detailed feature rules for exceptions, such as boolean labels or explicitly hidden labels.

Use the host theme for TableLayout colors and typography. On the web, the
current renderers expose `table[data-table-layout]` for host styling and
read `--jsonforms-table-layout-cell-padding`,
`--jsonforms-table-layout-divider`, and `--jsonforms-table-layout-gap`.
The last property controls spacing in headerless tables. The table structure,
cell contents and spans are authored in the UI schema.
Normalize a numeric column count as headerless columns. Read a direct
body child's `options.layout.colSpan` and `options.layout.rowSpan` before
conditional omission can remove the child. A cell descriptor retains ownership
of its own span geometry.

Canvas-based web hosts can project the authored geometry into the browser's
native table accessibility markup. Keep the live editor's accessibility node
under its cell in the browser accessibility tree. Use real caption, row and
header elements, keep spans when their children are hidden, and remove the
table markup during malformed-layout recovery. Verify focus and editing
through the rendered host.

Observe the responsive horizontal layout's own content-box inline size.
Use sizing overrides only on the existing child wrappers. Pass the
original children and data paths through renderer dispatch so resizing
preserves focus, validation and local drafts.

Browser demo toolbars expose **Import form** and **Export form**. The embedded
`.form.json` document uses the editor keys `schema`, `uischema`, `uischemas`,
`data`, `config` and `i18n`. Check a round trip with edited data and an authored
translation. Import opens a separate example and leaves the built-in catalog
available. Stored values and the distinction between missing data and JSON
`null` survive the round trip.

Initialize demo option controls from the effective authored configuration
and renderer defaults. Apply a session override only after an explicit
setting change. In particular, an untouched switch must preserve authored
`true`, while switching it off must apply an explicit `false`. Use the same
effective configuration when changing the demo's rendering runtime.

When a Boolean property has a Boolean `const`, keep its default checkbox or
requested switch and let schema validation report a constraint failure.
For an invalid Boolean, use the validation feedback for the visible error.
Keep a supplemental state description out of the visual layout and associate it
with the control when supplied.

## Acceptance process for a new port

Maintain a capability table with **supported**, **partial**, **unsupported**, and **not verified** states. For each departure, state the platform reason, affected scenarios and accessible alternative. Do not silently substitute a text box for a structured editor and call the feature supported.

For each feature test: initial mount, editing, external data replacement, missing/invalid data, disabled/read-only behavior, translation, keyboard operation and narrow layouts. Test through the real renderer registry as well as unit helpers. Use the examples' invalid data deliberately; rendering without exceptions does not prove that all valid values are reachable.

Use the behavior vectors as test case definitions. Write the tests in the target's framework and record their case IDs and results. Include browser or native UI checks where the outcome depends on user interaction. For schema transformations compare validation before and after transformation, then separately check that the UI exposes the intended editors.

Measure expensive paths: compilation reuse, active versus inactive branch work, large collections, nested compositions and typing responsiveness. Bound schema traversal and distinguish reference cycles from legitimate recursive child editing. Do not claim arbitrary recursive-schema support from a mount-only test.

## Recording future lessons

When work reveals an ambiguity or a commonly overlooked behavior:

1. Decide whether it changes the portable contract. If so, clarify the relevant specification section.
2. Add or update a pitfalls entry: expected behavior, tempting mistake, consequence and acceptance case.
3. Add a framework-neutral behavior vector or worked example when practical, then an implementation-specific regression test.
4. Record platform limits explicitly. Keep normative requirements separate from optimization advice and implementation certification.
5. Link the new material from the relevant example or guide.

Do not catalogue every typo, missing import or accidental regression. Record lessons another competent implementer could reasonably miss when reading the schema/specification. Describe the final behavior rather than a chronological bug history. The [pitfalls](implementation-pitfalls.md) collect these lessons; they are not an exhaustive audit of all historical changes.

## Authoring mixed values as JSON code

Use the [mixed code contract](spec.md#authoring-mixed-values-as-json-code) for
configuration and parsing/error semantics. Verify independent model registrations,
local-reference context, additional-error ownership and submission gating through
the actual host integration. An invalid draft must remain editable without
replacing the last parsed value.

For a [JSON string field](spec.md#json-stored-as-a-string), apply its content
annotations after the UI Schema selects code editing. Verify the JSON mode and
model-specific `contentSchema` registration through a real editor. Check that
the same data schema still works with an explicitly selected file picker or
an ordinary text control, and that JSON diagnostics leave the stored text intact.

## Recursive node tree presentation

The [recursive node tree contract](spec.md#recursive-node-tree-presentation)
distinguishes node-label renaming from mixed-tree object-key renaming. Exercise
child creation, ancestor permissions, confirmation after target replacement,
root deletion prevention and parent selection after removal. Use the
[recursive-tree example](../examples/recursive-tree/README.md); publish executed
adapter results separately from the example's acceptance instructions.

Open Rename from the keyboard on a row other than the selected row. Check
focus on the name input, dismiss the draft with Escape and reopen it.
Cancel and Apply should return focus to that row's Rename action without
selecting the row or moving focus after an unrelated host replacement.

Repeat the delete check at the parent array's minimum count. Verify the
tree row and the selected-node collection under the same restriction. Put
a mandatory `contains` constraint in the active folder branch, then check
both removal actions for the sole matching child and for a different child.
With restriction off, the matching child's removal produces a validation
error. Keep a confirmation open while the host supplies a new equal-valued document.
The original confirmation must expire and a fresh request must target the
new occurrence.

Cancel a confirmation from the keyboard and check focus on the same Delete
action. Confirm a fresh deletion and check that the surviving parent's
sidebar control has focus and the detail pane shows that parent if the
deleted node was selected.

Open and close a nested folder in the tree, including from the keyboard.
Check that its descendants enter and leave sidebar navigation while the detail
pane keeps its current selection. Follow a child link from that folder's
detail to reveal the child and select it. Repeat in a read-only form and
verify that disclosure and navigation emit zero data changes.
Inspect the sidebar's accessible selected or current state as selection moves
from the root to the child. Opening validation feedback or hiding the selected
child under a collapsed folder should leave the detail selection intact.

Set `recursiveTree.detail` to `REGISTERED` and register a layout for a
specific child path. Select that child and verify its layout. Switch to
`GENERATE` and check that the generated fallback bypasses the registry for
the selected editor and its branch. An inline layout containing the file's
`#/properties/content` field must edit the selected file, including when the
field exists only on the active branch.

## Remote collection browsing

Use the [paged browsing profile](spec.md#331-paged-browsing-profile) for
registered sources. Check the selected registry before mounting a form that
requires remote collections. Exercise this with a registry that would otherwise
render the same declaration as an editable local array. Verify that no editor
mounts, no provider is queried, and no form update is emitted. Check late
resolved details before dispatch. Report the registry compatibility check
separately from a supported registry's provider registration and access checks.

Keep request state at the collection occurrence. Republish an equivalent
schema and UI schema while on page two and check that the pager retains focus
without restarting the query. Exercise a collection under an isolated editor's
own form context. Verify
that adding `options.dataSource` preserves the selected presentation for both
flat and nested arrays, including when no presentation option is authored.
Compare the same visible rows in local read-only and remote browsing modes.
Verify that navigating pages or recovering from a failed request leaves the form
document and its validation unchanged. The [Companies walkthrough](../examples/remote-collection/README.md)
can run with a host provider that serves static JSON pages.

When the host registers Add and Edit, check the purpose-specific form and
initial data. Add can omit a server-assigned ID. Edit can display that ID
read-only, loads the complete record, and targets the original provider ID.
Verify that a successful save refreshes the list and that Cancel leaves it
untouched.

## Array detail resolution

Follow [§18.6](spec.md#186-shared-detail-ui-schema-selection) and the
[array mode table](spec.md#array-detail-resolution). Verify registry bypass for
`GENERATE`, registry-first handling for `GENERATED`, and normal nested selection
with `DEFAULT` through the real registry. The
[array-detail-modes example](../examples/array-detail-modes/README.md) provides
matching, fallback and inline cases.

Hold the pointer down on a composite table cell's direct Clear action,
replace the document, and release over the replacement action. Verify zero
writes and no confirmation. Repeat with equal-valued replacement data and
check that a fresh activation still applies the configured clear policy.
Repeat with the row and composite-cell Edit actions. The held release must
leave the editor closed. A fresh click opens the replacement's saved value.

If a table lets the user choose a branch when adding an item, open that chooser
and replace the document while reusing the array. Deliver the old choice before
the renderer redraws. Check that nothing is added and that a fresh chooser
initializes the selected branch once.

With Move actions enabled, retain a test reference to a row's Move down
action, replace its collection through the host, then invoke the old action.
Expect zero writes. Invoke the replacement row's current action and verify
one adjacent swap. Repeat for the table, expandable layout and ListWithDetail.
Also hold the pointer down on Move, replace the rows, and release after the
replacement action is visible at the same coordinates. That release must
leave the replacement rows in order. A fresh click should perform one swap.

## Editor detail modes and mixed type overrides

Use the [editor detail contract](spec.md#editor-detail-modes-and-mixed-type-overrides)
and [editor-details example](../examples/editor-details/README.md). Check that
registry-bypass intent survives fallback dispatch, inline scopes remain relative
to the edited value, and mixed root-specific details do not leak to descendants.
Keep tuple position layouts distinct from item editor layouts.
For a pending tuple-tail deletion, check that unrelated data changes preserve
the confirmation when the tuple remains in place. Replace the tuple with an
equal-valued array or replace the document while retaining the original array.
The previous dialog must close and only a fresh confirmation can delete the row.
For tuple-tail Add, deliver a queued activation after document replacement
with the same array. Also deliver it while editing permission is revoked or
another local edit is pending. Verify zero data writes and no pagination
change. A fresh activation appends once and reveals the new item.
Try Add with part of the fixed prefix missing. Expect one dense update
that preserves existing positions and includes the last item. Check the
length after filling the prefix against `maxItems`. When a missing prefix
position is a date without a default, expect a message naming that position
and zero writes until the user supplies its value and clicks Add again.
For the new trailing item, check an unconstrained reference, an ambiguous
type array and the same type array with an explicit `null` default. Expect
an empty string with a type selector, a localized refusal with zero writes,
and a committed JSON null, respectively. Check that a new temporal tail
receives its temporal initial value independently of the fixed-prefix rule.
Replace a tuple's forbidden tail schema with a local reference to `false`.
Import a bad prefix value and an extra item. Check that both diagnostics
remain discoverable, Add stays unavailable, and removing the extra item
clears only the tail error. Repeat with a literal property name containing
punctuation to verify ownership of the tuple's envelope.

## Composed array visibility

Validate the resolved authored shell before visibility filtering. When the
items Slot or its ancestor is hidden, keep the authored shell and suppress
item editors, collection pagers and paging Buttons. Reject paging commands
for that collection while hidden. Apply the authored rules to other content,
and retain the page when the item region returns if that page still exists.
Use [the composed-array example](../examples/composed-array/README.md#hide-and-restore-the-item-region)
to verify the hidden region separately from whole-array visibility and
malformed-shell recovery.

For scoped command ownership, open an ordinary table nested inside a
composed item. Put reserved Remove and Next commands in the inner row
detail. Check that the inner actions are disabled, that
`action.scopedUnavailable` points to that row, and that the outer collection's
own commands still work. Clicking either blocked action must emit zero data
writes and zero host action events.

## Named templates are separate from ranked detail lookup

Follow [Template and Slot lookup](spec.md#134-template-and-slot) independently
of ranked detail selection. Preserve schema, path and enabled state through
both dispatches. Named-only registry entries should return -1 from testers so
ordinary detail selection does not accidentally choose them. See the
[lookup ownership pitfall](implementation-pitfalls.md#template-lookup-policies-have-different-ownership-boundaries)
for duplicate names and recursion boundaries.

The template-slots example covers supplied content, fallback, empty slots and
nested overrides. Implementations should also check missing-name diagnostics,
duplicate-name diagnostics and cycle protection against the normative requirements.

## Conditional fields

See [conditional field presentation and graphical authoring](conditional-fields.md).
Use `options.conditionalFields: true` on an object Control or an object-context
layout entry (VerticalLayout, HorizontalLayout, Group, Categorization, TableLayout, TemplateLayout, Template or Slot), or use
`config.jsonformsExtended.conditionalFields` as the default. Local false opts out.
The entry owns the projection for descendant layouts and Categories at that
object boundary; their local options are ignored in either direction. Traverse every Group child through `elements`; partition direct-child `slot`
assignments for placement before filtering. Indicator traversal visits bound Controls
across all `elements`, regardless of slot; presentation-only children do not count. Filter
Group regions as well as bodies, and retain empty authored containers and
existing layout slots. Whole-value editors retain the original schema; object
field editors may reuse the projection. Nested object and array-item boundaries
resolve independently. Reset inherited state at every independent host form,
even when its data path matches the enclosing form.
Explicit layouts preserve placement and update conditional required indicators
without generating extra controls. See the conditional-fields contract for
ownership, validation, examples and platform support limits.


Preserve retained editors' focus, drafts and pending writes when an earlier
conditional binding disappears, including Group regions and splitter panes. Keep
occurrence identity separate from filtered indices and data-binding scope. Cache
immutable discovery and reuse unchanged projections without caching away current
condition evaluation. See [editor continuity](implementation-pitfalls.md#conditional-filtering-must-preserve-retained-editing-sessions)
and [bounded static work](implementation-pitfalls.md#conditional-presentation-needs-a-bounded-static-path).

When an active category becomes hidden, detect focus on its header, on its
panel, or inside the panel before those elements disappear. After the update,
focus the selected fallback header if the removed category owned focus.
Leave focus on an external control when it already owns focus.

## Dynamic presentation in dispatcher registries

Install the [§11 overlay profile](spec.md#116-integration-and-reactivity) before
renderer and cell selection. The Vue resolved form host installs an aspect in
both registries. It resolves structural children before conditional projection
and preserves the authored identities for subsequent template and category
lookups. When a registered detail is reused, resolve it in its actual dispatch
context. Verify real registry selection, bound cell values, focus handoff and
draft cancellation through the supported hosts before counting overlay coverage.
Verify custom parent testers as well as built-in renderers. Change a child's
effective type while the parent has no overlay and check which renderer wins.
If a host serializes tester input across a runtime boundary, inspect the
effective children passed through that boundary.
For table Label summaries, resolve the overlay in the current row before
translation and interpolation. Check the authored fallback and the
independent data interpolation gate.

## Choice-card branch details

Apply the [choice-card detail contract](spec.md#choice-cards) before dispatching
the branch editor. Check registry bypass even after a registered detail was
selected, then verify nested scope and reference-root preservation through the
actual renderer. Value-choice cards do not use branch editors.

The choice-controls Card detail modes example covers generation with a matching
registry, registry selection and fallback, inline layouts, and editing a nested
value. Check the example in English and Bulgarian, including registry fallback
for Postal mail.


## Comparable renderer contract tests

Maintain matching behavioral cases for each supported renderer family. Shared
helper tests establish the helper policy, while renderer integration tests must
also verify that the real registry supplies the context, options, validator and
callbacks required to apply it. Use the same input data, option-precedence cases,
expected committed values and cancellation outcomes across families. Adapt widget
selectors and host wrappers to each UI library.

Exercise non-default states as well as initial rendering. Include clearing by
button and by deleting text, literal dynamic keys, referenced isolated schemas,
confirmation accept/cancel and policy overrides, locale changes, external data
replacement, focus retention, array reorder/deletion, and temporal serialization
and bounds. Rendering an example establishes only the assertions executed by that
test. Record missing renderer or browser interaction coverage explicitly.


## Verify native adapter policy boundaries

After testing shared logic, execute the same operation through each native registry.
Check script permission and pending action behavior, batch deletion confirmation,
and accessible unset/invalid primitive status. A rendering slot does not imply its
operation policy is connected. See [adapter boundaries](implementation-pitfalls.md#adapter-boundaries-must-retain-operation-semantics)
and the proposed `adapter-operation-policy` and `primitive-presence-presentation`
vectors. Record actual host test results separately from proposed vectors.


## Host styling hooks depend on the rendering platform

Implement the contracts in [§5.7](spec.md#57-host-styling-markers) and
[§9.4a](spec.md#94a-styling-named-substitutions) at the layout-slot and Label
text boundaries. Keep host CSS separate from the form definition. A DOM host
needs access to the relevant styling boundary; document Shadow Root limits.
A native or canvas renderer may expose equivalent names or document a no-op.
Do not infer support from the implementation language or report a no-op as
implemented CSS hooks.

Compare marker-enabled and marker-disabled Markdown output after unwrapping
only generated spans. Preserve parsing and URL decisions, and use unmarked
output if equivalence is uncertain. Resolve the Label's own `options.textParamSpans`
before the host default and then false; explicit false must survive option
merging. Ignore unchecked non-boolean local values as omitted. Derive marker
eligibility only from declared parameter keys. Text has no implicit locale:
expose it through a parameter such as `"language": "{locale}"`; a parameter
named `locale` is also valid. The host default is not a permission gate, and layout options do not
cascade. Skip tracking and additional parsing when the effective value is false. See the [pitfall](implementation-pitfalls.md#host-styling-markers-must-not-change-content)
and the acceptance cases in the [Label example](../examples/label-interpolation/README.md).
Renderer support remains unverified until an adapter executes the cases.

In extended Markdown, put a reference destination on a second quoted line
and verify the resolved link and its policy response. Also test a definition
inside a quote nested in a list. Keep quoted prose and fenced code literal
where they are outside the reference definition.

### Conditional discovery and object eligibility

Use the original reference root during both conditional discovery and projection.
Include supported referenced branches and ordinary allOf field contributions;
cache only completed searches by schema and reference-root identity. Object-context
layout eligibility includes type arrays containing object. Preserve null values
and original document validation. See the conditional discovery pitfall and the
conditional-layout-discovery-* behavior vectors for adapter acceptance cases.


### Templates inside conditional projections

TemplateLayout, Template and Slot participate in object-boundary projection.
Keep known inactive child slots addressable as empty content.
Determine which native slot fields participate in the layout before allocating
rows, columns or inter-field gaps. Preserve spacing authored by the template. Preserve authored
numeric addresses and iteration, not just explicit name maps; dense-array fallback
can otherwise reintroduce aliases. Distinguish known inactive slots from unknown
names, retain genuine diagnostics, and forward the projection through registered
layouts. Execute conditional-template-* acceptance vectors and see the associated
pitfall for focus/selection and DOM staging requirements.

## No-op commits still complete their pending lifetime

A delivered edit matching the current model may produce no data change. Settle
its pending contribution and notify validity consumers without waiting for a
model echo. Preserve newer queued drafts and independent validation. Verify
both timer and explicit-flush delivery, including edits after a model update.
See [pending validity](implementation-pitfalls.md#pending-validity-is-observable-without-a-data-change).

## Optional manual custom element registration

Hosts may provide an explicit registration entry alongside their automatic
browser entry. Importing the manual entry must leave the default tag undefined;
only calling its registration function defines the requested tag. Give every
alias a distinct constructor, including when multiple tags use the same renderer.
Keep both entry points in the browser/package acceptance checks: shared chunks
must not pull automatic registration into the manual import.

When registration accepts property defaults, snapshot mutable records and arrays
at definition and isolate them between instances. Preserve callback, capability
symbol, and opaque service identities. Instance inputs override defaults;
attribute removal and an `undefined` property restore the configured fallback.
Explicit `false`, `null`, and empty strings retain their normal property meaning.
Defaults apply to whole properties, without silently merging nested configuration.
Preserve properties assigned before upgrade, attributes, events, slots, and
renderer styles. Do not write host attributes or children in the custom element
constructor; apply defaults through internal state or property accessors.

Document repeated-definition behavior. An idempotent API can return the existing
constructor with its original defaults; it must not silently replace the existing
tag's definition or modify instances registered earlier. The optional
`manual-custom-element-registration` vector describes these acceptance checks;
it does not require every host to expose a registration API or standardize its
JavaScript function name.

## CEL helpers in browser and native hosts

Register the portable helper signatures in the text-expression environment;
JavaScript's globals are not automatically CEL functions. Keep component encoding
locale-independent, preserve UTF-8 and literal percent semantics, and let malformed
UTF-16 use the existing expression-error path. Continue escaping substituted
values before Markdown parsing and applying URL policy to resolved link targets.
Test punctuation that component encoding intentionally leaves unchanged, including
parentheses and apostrophes. Compare date-time output with a controlled viewer time
zone and the active form locale; equal offset-bearing instants must agree.
Use the `cel-helpers.json` cases and behavior vectors as inputs and expected
outcomes for tests in the implementation's own framework.

For a case carrying `utf16CodeUnits`, construct `scope.value` from those code
units before evaluating its CEL expression. This represents malformed UTF-16
without requiring a JSON loader to accept an unpaired surrogate escape. The
spec package exports this artifact at
`@chobantonov/jsonforms-extended-spec/conformance/cel-helpers.json`.

## Reuse CEL registration without merging evaluator policies

Register numeric formatters for both `int` and `double`: integer literals and
`size()` results are not the same CEL type as JSON data numbers. Retain integer
precision through formatting. A host `Date` is classified as a CEL timestamp;
accepting it in a parser is insufficient without registering that overload.
Use one temporal registration table so the string and timestamp variants follow
the same locale and viewer-zone behavior.

A fresh environment factory may accept host-owned evaluator options and limits.
Keep caller caches and per-form translator bindings isolated. If sharing such a
factory between common and optional extended evaluators, place the implementation
below both packages; do not introduce a common-to-extended dependency. Localized
helpers in a dependency-tracked evaluator also require locale-aware cache and
invalidation rules. A display serializer is not a replacement for the dynamic
UI's typed JSON-result policy. Structured JSON joining and epoch-millisecond
interpretation remain separate capabilities, without implicit adoption here.


## Literal template child names

Use own-key lookup and preserve arbitrary authored names through registration,
engine caches and generated placeholder markup. A safe input dictionary alone
does not establish safe third-party engine behavior. Verify static, dynamic and
iterated references, missing-name fallback, literal template delimiters in names,
editor continuity and host-engine isolation. See the
[registry-boundary pitfall](implementation-pitfalls.md#template-child-names-must-remain-literal-through-engine-registries)
and proposed `template-literal-child-names` behavior vector; report executed
adapter tests separately.


## File picker selection without encoding constraints

Use [§18.18.4](spec.md#18184-file-control) and the
[file-picker encoding pitfall](implementation-pitfalls.md#file-picker-selection-and-content-encoding-are-independent).
Exercise UI `options.format: "file"` with a URI string through each real registry;
keep schema-driven storage independent of presentation. The file-control example
uses this path for its logo. Behavior vectors describe proposed acceptance;
executed renderer tests must be recorded separately.

For browser ports, exercise the native file reader even when the test
supplies the chooser result. Check the saved URI for known and unknown
media types and for an allowed zero-byte file. An empty file has a
selection and a media header. A dismissed chooser has no selection.

Verify explicit file selection through array mode, cell dispatch, adornment
capability and grid filename filtering, not just scalar tester ranking. See the
[adapter-boundary pitfall](implementation-pitfalls.md#file-presentation-options-must-reach-every-adapter-boundary).
Inspect the focusable picker in two rows with the same column heading. Move
a file error to the other row and verify that the accessible name stays the
same while the error description moves. Include an error on one attachment
inside a multiple-file cell. With `restrict: false` and
`propagateErrors: false`, commit an oversized file and verify that the
combined validity includes its owned size error.

Test chooser dismissal with an existing scalar attachment and with a populated
array. Exercise native cancellation and an empty selection result. Verify
that no file is read or written and that attachment feedback and validity are
preserved. Repeat with a previous read error visible and compare an empty
selection with an all-rejected selection. Hold a replacement read open and
cancel it through the progress UI.
Check that the saved attachment's error and the form's additional error
count remain present while the replacement is pending and after Cancel.
Verify that a late completion cannot publish data. Exercise explicit Clear separately. See [P20](implementation-pitfalls.md#p20--file-operation-feedback-follows-committed-data).

Switch the host form to read-only while a replacement read is pending.
Deliver its result and previously captured Clear and Choose file actions
before the control redraws. Check the saved attachment, zero writes, settled
pending status and that the chooser stays closed.

For Clear, Clear all and an attachment's Remove button, hold the pointer
down while the host replaces the document. Release after the replacement
has rendered. Check that the replacement attachments survive and that a
fresh click still works. Include an explicit replacement that supplies the
same encoded attachments.

Pass cancellation through to the file reader. For a native reader that can
only check cancellation between chunks, hold one chunk open, cancel, and
release that chunk. Check that the stream closes, the reader skips subsequent
chunks and files, and a retry owns a separate read. Report any platform calls
that can remain blocked until the provider returns.

## Remote collection registry compatibility

Resolve the projected collection Control and match it using the registry's
normal ranking and tie order before starting the provider. Verify that the
winning entry declares support for the requested remote presentation. Keep
the registry and active form revision coherent when the host replaces either.
Exercise late-resolved details and verify that an incompatible registry
reports the unavailable state without a local editor, requests, or writes.
Provider registration remains a separate check. See [§33](spec.md#33-remote-collections).

## Signature capture sessions

Follow the [signature contract](spec.md#18188-signature-capture) and exercise
both the blank and saved fields in the
[signature example](../examples/signature-capture/README.md). Treat the preview
as a read path. An adapter that loads drawing code on demand should verify that
preview-only forms do not load it and that cancelled loading or export cannot
mutate data. Check resize and focus through the real input surface. Record
platform limits separately from the portable behavior.

Test the shared image URL policy with a saved PNG and a newly accepted draft.
When the host blocks data URLs, verify accessible preview feedback and keep
the committed PNG string. Enable previews and verify the same value displays
without a write.

Exercise the idle activation button, the highlighted drawing area, and the
saved preview with its re-sign action. Switch between light and dark while a
draft is open and again after accepting it. Verify visible ink and unchanged
draft and saved values. Draw near the edge and check the stroke stays in place
after Accept. Check that the transparent preview follows the theme after a
reload as well. Use the styled signature to check the configured ink,
thickness and paper in the PNG. Resize its splitter pane with a draft open
and compare the full-width required field with the 640 CSS pixel limit on
the imported field. Check that the signing frame keeps its height across
widths and that the draft and accepted preview fit with the same proportions.
Check that read-only shows only the preview
and that an unsupported value gets readable feedback and stays available to
repair.

## Compact choice activation

Mount a table choice with the current value outside the option set. Check
that assistive technology can identify the column and read the current value
and feedback. From an unfocused field, press and release the pointer with a
render between them. The menu should open without writing data. Select one
option with the same display label as a different typed value and check
that exactly one write commits the selected type.

## Slider stepping and committing

Exercise native pointer and keyboard input for [slider controls](spec.md#slider-control).
Use a fractional lower bound without `multipleOf`, a short open interval,
a grid whose interior loses precision, and an unset or invalid value when only
one position is available. Verify the precision diagnostic on a disabled slider.
Inspect the focusable thumb in the accessibility tree. Verify the field label
or compact cell's column heading, the unset state, and the actual numeric value
after a host update and a locale switch.
When an adapter uses the numeric editor, verify that it keeps the original
field binding, schema validation, and readonly state.

## A practical first port

Start with [the conformance cases](conformance.md), [visual gallery](visual-references.md)
and [authoring profile](renderer-metadata.md). Keep a per-capability list of
the spec sections, positive and negative case IDs, platform limits and actual
results. Build one vertical slice from registry through editing, validation
and external replacement before adding variants. Run only affected profiles
during development, then all claimed profiles against the pinned release.
Include negative cases that catch incorrect output.
A missing observer is a coverage gap.

For an implementation task, supply the pinned revision, target family, example,
relevant pitfalls, case IDs, native component and verification command. Where
two ports disagree, isolate the smallest input and compare to the spec before
copying either. Ask the owner only about materially different outcomes the
contract leaves open, with a recommended choice and its compatibility cost.
Record the decision once in the spec, pitfalls and shared regression suite.

See the [optional ICU catalog profile](spec.md#910-optional-icu-messageformat-catalog-profile)
before selecting a message engine.
