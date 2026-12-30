# Renderer implementation pitfalls

Companion to the [implementation guide](implementation-guide.md). These entries describe portable behavior and acceptance checks, not instructions to reproduce a particular codebase. Consult [spec.md](spec.md) for option definitions and [renderer-and-demo.md](renderer-and-demo.md) for detailed presentation requirements.

## Running the regression cases

Use the [portable case definitions](conformance.md) to test the real registry
in the target framework. Use the scenario profiles to identify relevant cases
for a focused run. [Scenario catalog](../conformance/scenarios.json)

When registering additional Web Component renderers, keep the registry on the
tag definition. A global append or filter affects unrelated elements. Include
the custom renderer in a build with the same framework runtime if it uses
lifecycle hooks or form context. Exercise both the customized and default tag
against the same UI schema.

Import the original Array controls example with its translation catalogs.
Several Labels provide only an i18n key. Treat omitted fallback text as empty,
then resolve the active locale through the ordinary Label translation path.
A Category may likewise provide an i18n key without a fallback label. Check
that switching locale updates the displayed strings without writing form data.

| Earlier correction | Cases |
| --- | --- |
| File storage, removal and feedback (P20) | `file.uri`, `file.raw`, `file.ordinary-uri`, `file.restricted`, `file.clear`, `file.reject`, `file.accept`, `file.read-error` |
| Invalid drafts and stable editor identity | `draft.json`, `conditional.retained-draft`, `conditional.VerticalLayout`, `conditional.Group`, `conditional.HorizontalLayout` |
| Discard policy and identity after replacement | `confirmation.always`, `confirmation.complex.empty`, `confirmation.complex`, `confirmation.never`, `confirmation.stale` |
| Local field versus cell feedback | `validation.field`, `validation.table` |
| Signature capture versus saved image | `signature.cancel`, `signature.accept` |
| Literal Markdown and link policy | `markdown.link`, `markdown.lines`, `markdown.code`, `markdown.entity`, `markdown.recursive`, `markdown.refused` |

The [behavior inventory](../conformance/behavior.json) also contains descriptive
cases with expected outcomes. Record a pass only after a target test verifies
those outcomes.

## P01 — Values are compared by JSON content

**Trap:** Compare enum/const object or array choices by runtime reference identity, or serialize every choice into the stored value.

**Behavior:** Reloaded structurally equal values remain selected; choosing them preserves their JSON types. Object member order is immaterial; array order matters. Missing, null, false, zero and empty string remain distinct.

**UI-library adaptation:** If a native select/radio accepts only scalar values, use unique internal option IDs and map them back to the original JSON values on selection. Do not use stringified objects as React keys: different objects become `[object Object]`. Internal IDs must not enter form data; translated labels must not determine identity.

**Check:** Parse data separately from the schema and reload it. Object/array dropdowns, radios, cards and cells retain selection. See [choice controls](../examples/choice-controls/README.md).

For orientation, resolve checkbox layout from the authored control before
merging host defaults. Give the checkbox group an accessible name and preserve
the individual choice order. Reserve the orientation announcement for roles
that support it, such as radio groups. The `choice-orientation-precedence`
vector distinguishes the observed layout from the accessible group state.

A checked segmented radio can still disappear visually if its foreground
expects a selected background and the library cannot measure its selection
indicator. Resolve library lookups in the mounted Shadow DOM and keep a
visible highlight on the selected item if indicator geometry is unavailable.
Check the initially selected item and keyboard selection with horizontal
and vertical layouts. The Choice controls example starts with Express
selected in Processing speed.

## P02 — Property keys are literal data

**Trap:** Interpret dots, slashes, brackets or an empty key as navigation syntax; trim imported names; read inherited members such as `constructor` from a schema property map.

**Behavior:** Address exact keys with the platform's correct path encoding and require own members when reading data or schema property maps. Separate display labels from binding paths. Renaming/deleting affects only the intended key and preserves values.

When resolving an authored scope, skip applicator steps such as
`then` and `oneOf/0` only at schema-keyword positions. After
`properties`, a token such as `then` is the member name.

**Check:** Edit `legacy.key`, `notes/1`, `items[0]`, `""` and whitespace-bearing keys independently. A recursive-tree label named `constructor` remains visible, but Rename is unavailable when that field has no own schema property. A literal dotted `childrenProperty` keeps selected child and grandchild detail edits and child-link navigation on those exact members. See [additional properties](../examples/additional-properties/README.md).
Include a nested property named `[0]` and a separate top-level property
named `profile[0]`. Editing `profile` → `[0]` must leave the latter intact.

For an isolated object editor under a literal key, deliver edits to two
siblings before the parent refreshes. Both edits must reach the parent.
Check that a retained callback from an earlier document cannot overwrite
the same key in an explicit replacement.

### Property-name feedback follows the key

Some validators report a constraint on the name using the same instance path
as the property's value. Use the schema keyword path to place that feedback
beside the name and keep the value editor's own errors independent. Distinguish
a `propertyNames` keyword from a literal property named `propertyNames`.
Opening Rename on an already invalid key should immediately show its name
feedback and disable Apply. Test Cancel and a valid rename with the original
value intact. See `property-name-constraints-and-rename-draft` in the
[behavior cases](../conformance/behavior.json).

For an Add or Rename draft, a visible warning beside the name input does not
guarantee that assistive technology reports it on that input. Associate the
message and invalid state with the draft editor, and remove that association
when the user corrects the name. Verify that the saved value editor keeps its
own validation state.

**Error ownership:** The empty JSON Pointer is the root; `/` is the property
with the empty name. Preserve consecutive separators and escaped segments:
`//a~1b~0c` identifies the `a/b~c` child of the empty-name property. Resolve
schema-authored messages for their own error owners, including nested empty
keys and literal dependency names. Never trim separators or interpolate an
unescaped property name through a regular-expression replacement. The
[empty-key-error-message-ownership](../conformance/behavior.json) acceptance
case checks distinct root, empty and escaped property messages when the
validator supports schema-authored messages.
When a validator also supplies a legacy path field, check its syntax. A JSON
Pointer in that field still needs pointer decoding and must retain its literal
dots and empty segments.

Renderer-owned errors use the same literal pointers. When an accepted file
violates a size limit, its additional error belongs to the file's exact field.
For example, a file field named `""` inside `"profile.attachments"` owns
`/profile.attachments/`. Clearing it removes its own size error and preserves
host errors. See `file-size-literal-error-owner` in the
[behavior vectors](../conformance/behavior.json).

An isolated literal-value editor can validate its own value yet drop host
diagnostics from the parent form. Scope and rebase the host diagnostics to the
child's value, preserving the outer error list. Apply the same rule when an
Additional properties control creates its own value editor. Match descendants
at a pointer segment boundary, so `/labels/a.b` does not capture diagnostics
from `/labels/a.bc`. Use
`isolated-literal-host-error-owner` to check localized field messages, correction
at one value and preservation of errors on its sibling and another control.
For a generated file field under `legacy.key`, check that the containing
form becomes pending while the read runs. Cancel must settle pending without
a write. If an oversized file is accepted, the containing form receives one
owned size error at the literal field pointer. Clear removes that error and
preserves the dynamic key and unrelated host errors.

**Composition summaries:** If a validator adapter synthesizes a missing
`anyOf` summary, give it the instance path of the value evaluated by the
`anyOf`. Keep the branch errors at their own paths. A failed row whose `code`
and `count` fields fail different branches gets one row summary plus the two
field errors. Another failed row gets its own summary, and a sibling that
matches a branch gets none. Preserve literal and empty path segments when
finding the owner. See `anyof-error-owner` in the
[behavior vectors](../conformance/behavior.json).

**Staged dialogs:** Use the same literal path encoding for opening, clearing and
applying a row, composite cell or positional editor as for ordinary controls.
A column `field: "profile.card"` selects the row's literal property. Applying
its dialog must not modify `profile.card` as nested navigation, nor write to a
similarly named nested parent of `"team.members"`. A tuple Clear inside a staged
fixed-position dialog must preserve the original data until Apply and retain
the position. See `literal-dialog-apply` in the
[behavior vectors](../conformance/behavior.json).

**Relative temporal bounds:** Do not split an encoded data path on dots or drop
empty segments when locating a sibling for a `$data` format-bound reference.
In a date control under `"a.b"` or `""`, `1/start` refers to the sibling in that
object, even when the form root also contains a field named `start`. The
restricted picker and validation must use the same owner and react to a host
update of the bound. A normal day calendar can disable individual days while
retaining the imported selection as its draft. Disable confirmation for that
draft until it satisfies the current bounds. Keep the picker open when only the
sibling bound changes and let Cancel preserve the host replacement. See
`temporal-bound-literal-owner` in the
[behavior vectors](../conformance/behavior.json).

## P03 — Pattern constraints intersect

**Trap:** Use the first matching patternProperties schema, or treat patterns as alternatives.

**Behavior:** Every applicable pattern constrains the property. Declared properties can also match patterns. Additional-properties applicability is not a first-match fallback.

**Check:** Two matching patterns contribute different object fields; expose both and validate both. See [Draft-07 audit](draft-07-visual-support.md).

## P04 — Selecting a type does not discard composition

**Trap:** Delete allOf/anyOf/oneOf to avoid redispatch, or infer a type from minimum/maxLength alone.

**Behavior:** Preserve the conjunction with the selected type. Exclude alternatives only when incompatibility is established. An impossible allOf branch stays a contradiction. Do not deduplicate oneOf alternatives or confuse an incomplete value with an impossible editing branch. Number and integer overlap; child schemas have independent types.

**Check:** String/integer alternatives expose the matching editor; untyped alternatives and overlapping oneOf still validate correctly. Test termination separately. Reference/conditional support must be declared honestly. See [mixed control](../examples/mixed-control/README.md).

## P05 — Numeric editor intent is not encoded in JSON

**Trap:** Recompute Integer selection from every whole-number value, undoing the user's Number selection; reset or round data when switching numeric editors.

**Behavior:** Preserve explicit numeric editor intent during editing. Integer selected for 2.5 produces a local error without rounding existing data; Number selected for 2 remains selected. A fresh mount may infer again because JSON stores no editor choice.

**Check:** Switch 2 to Number, enter 2.5, switch to Integer, then correct it. Verify both form and cell editing paths. See [mixed control](../examples/mixed-control/README.md).

## P06 — Document validity and displayed-branch feedback differ

**Trap:** Assume absence of document errors proves that the displayed branch is valid, or publish local branch errors as document errors.

**Behavior:** validateActiveBranch defaults true; the control option overrides global config. Local feedback explains why a displayed branch rejects data even when another branch accepts it. False skips extra compilation and validation while retaining document validation. Only active branches do this work; respect validation visibility.

**Check:** A long string is document-valid via Long text while Short text is displayed. Compare enabled/disabled feedback and verify unchanged host validity. Check compilation reuse and nested validation cost. See [mixed control](../examples/mixed-control/README.md).

Exercise a live opt-out together with a host data replacement. The transition
must skip obsolete displayed-branch validation, including work scheduled before
the updated configuration takes effect. Observe validator calls across the
transition itself.

Branch selection can still need its own validation when feedback is off.
Keep branch-fit work keyed to the schema and data it actually reads. Switching
the feedback option with both inputs unchanged should repeat neither branch
fitting nor displayed-branch validation. Exercise each renderer family with
separate navigation code.

**Check literal ownership:** In `active-branch-literal-error-ownership`, run
the short and long branches for a literal `a.b/~` property and repeat with an
empty property name. The nested `a` → `b/~` sibling stays clear in both cases.
For renderers that use a single editor for validation-only scalar
alternatives, use `active-object-branch-literal-error-ownership` to exercise
distinct branch forms. Preserve the original segments when mapping
branch-relative errors to field pointers.

### Bound reactive feedback across nested branches

Keeping document and displayed-branch errors separate also requires bounded
subscriptions. A derived branch error list that reads its parent's error list and
the same root data can create many dependency paths through nested compositions.
A host replacement may then spend more time traversing the reactive graph than
validating the document. Reuse equivalent error snapshots at each branch boundary,
or use the platform's equivalent subscription boundary. Preserve current local
feedback and independent document validity when errors appear and disappear.

Structural layout adapters also need stable child presentation snapshots.
Children without an effective visibility rule need no document-data lookup
for visibility. When a ruled or dynamic child retains the same occurrence,
visibility and sizing, retain its equivalent presentation snapshot instead of
replaying an unchanged child list. Exercise a nested address edit in the
kitchen-sink invalid dataset and then change a real visibility or sizing rule
to verify both responsive editing and correct presentation updates.

Paginated editors may also read their current bindings during widget cleanup.
In Svelte, a raw snapshot at the control boundary keeps that cleanup from
walking the full derivation graph. Exercise host replacement and page changes
in a form with nested compositions and editable table cells. Verify that
validation, page selection and subsequent edits settle through the actual
renderer widgets.

Render snapshots and action authority have different lifetimes. A retained
picker button can receive an event after a peer edit changes permission and
before the next render. Recheck the live enabled, visible and readonly state
at commit time. Run the retained-Apply and valid-Apply variants through each
temporal picker family.

Adapter acceptance case: render five nested object/array composition levels, edit
the deepest name, import a sixth level rejected by the final array's maxItems,
and restore the original data. Verify both the descendant error and its removal,
retained depth limits, and responsive replacement with browser coverage enabled
where supported. This is proposed cross-platform acceptance; the Svelte
`tests/demos/tree-max-depth.spec.ts` journey exercises these replacements.

## P07 — Enclosing fields are not a second scalar editor

**Trap:** Generate a whole-value editor after removing a composition keyword, producing an unrestricted duplicate scalar input; omit enclosing object fields entirely.

**Behavior:** Preserve enclosing object fields alongside branch fields. A scalar branch has one value editor. A single applicable branch renders without redundant tabs/selectors; that presentation does not rewrite oneOf semantics.

**Check:** Test enclosing plus branch object fields, scalar oneOf with and without explicit type, and a single narrowed branch.

## P08 — Errors belong to their data location

**Trap:** Show only a table-level descendant notice; use raw data as truthiness to decide validity; assume checkboxes and switches display an input library's feedback automatically.

**Behavior:** The invalid cell/control carries local feedback. Containers retain direct errors and a separate localized descendant notice. A notice such as “Some items contain errors” is renderer-generated, not an AJV keyword error. Respect hidden validation and count opt-ins.

A rendered error line may be absent from the accessibility tree. Inspect
the editable node in the browser, including inside an isolated row dialog.
Its accessible description should expose the current error while the
label stays the accessible name. Verify that updating or removing a
host error updates only that field, without a form write.
In a compact table, check two rows in the same column. Each editor needs
the resolved column name even when the cell suppresses its visible label.
Moving a host error to another row should move only the invalid state and
associated feedback. On native targets, inspect the editor's label and
error semantics independently. A tooltip or a message appended to the
editor's label cannot establish that association.

Center Boolean widgets independently of local validation. A conditional icon in
the same layout track as the widget can move only the invalid row's checkbox.

**Check:** In Boolean controls → Table cells, mark Richard Roe's Active cell and put the collection indicator beside Team. The notice follows the rows and its localized icon action reveals the affected row. Hover over the title indicator and check that the details appear without changing selection, page or data. Check keyboard and touch access. Correcting the value removes the applicable indicators. Check direct array `contains` errors independently from row errors.

## P09 — Error translations have defined precedence

**Trap:** Let a generic validator locale overwrite authored field/keyword translations, or accept only flat catalog entries when a portable example groups keys as nested JSON.

**Behavior:** Follow the spec's i18n prefixes and error lookup order, preserving localized validator messages as fallback. Resolve literal dotted catalog keys before nested paths. Document the namespace so applications know which keys are reserved. Do not translate stored data.

Verify parameterized validation messages in the standalone element as well as
the demo. The catalog translator receives AJV parameters under `error.params`.
Resolve `{limit}` and similar tokens from the current error, including a zero
limit. If a validator omits the operand, use the actual failing keyword
location, including references to embedded schema resources with their
own identifiers. The field's
editor schema may describe a different branch. Keep `${...}` Label
expressions available to the Label renderer. In the
Categorization example, Contact name displays the minimum length of 3 in both
English and Bulgarian.

Use independent markers for validation and data presence in Group and Category
headers. An error-free section can contain data, and an empty required field
can produce an error without indicating data. When both markers appear,
check their rendered and accessible order. The collapsed Emergency contact
Group in the Container validation indicator example shows validation first.
Verify the markers before opening the section and after changing or clearing
a descendant value. Check that an unnumbered marker renders in the
standalone host with its bundled font. A drawn dot can keep the marker
visible without depending on the font's symbol coverage.
Switch the language while the form is mounted and reopen the same
marker. Verify that the summary uses the new language and that opening
and closing it preserves the active section and stored data.
Close the Emergency contact summary, then press Enter from the returned
focus to reopen it and dismiss it with Escape. In a canvas-backed form, a
Compose focus request alone may leave browser focus outside the marker.
Check the actual focused action as well as the reopened summary.

Check the labels inside the mounted library widget as well. A paginator can
display a localized tooltip while the accessibility tree still names its
button after the arrow icon. Run the same fixture in a standalone host and
the demo so the demo's own catalog cannot mask a missing renderer fallback.
Check localized section headings, generated position labels, and button names
alongside authored field labels. An example catalog can translate every
authored field while the renderer still uses English for these controls.

Test translation-only Labels and Categories in the standalone host. Keep
English entries in the catalog while selecting a missing language and setting
that language as the host fallback. The omitted strings should render empty.
Changing the fallback should update the same form without a data write.

Use the renderer family's standard pagination components and page-size
presentation. A library can name the size changer with text inside the
control or a visible caption beside it. Verify the compact layout and the
accessible name separately. Change the page size and then navigate to the
next page to catch adapters that handle a size change as a second page change.
Check the smallest supported viewport. A library's responsive stylesheet can
hide the size changer even while the form has multiple meaningful choices.
Keep the local footer in place when the collection is empty or fits on one
page. Disable navigation at the boundaries and keep the size selector usable
when the user has a choice. Rendering just the size selector or omitting the
footer until a second page appears makes the layout shift as items change.

Reusing the same page number after changing page size can move the user to a
different set of items. In a composed array with nine items, open page two at
four items per page and switch to two. The fifth item should remain visible on
page three. Check the standard pager beside an authored Next button with an
unfinished editor draft. Both navigation paths and the size selector must
honor the draft's editing policy.

Expandable arrays use the full collection for errors, row identities and
mutation targets. Expand a row, page away and return. Then use the validation
navigation for a row on another page, edit it and move it across a page
boundary. Add an item and confirm the destination page appears after the add
is accepted. Collapse and reopen the panel to check page and expansion
retention independently.

Move a retained expanded item through the host while its editor is focused.
Check that focus follows the editor when it stays visible. If the item moves
off-page, navigate to its new page and edit it there. Replace the item and
verify that the new row starts closed.

Open Delete on an expandable item. Change an unrelated host field while
retaining the array, then replace the array with an equal-valued copy. The
first update preserves the prompt. The second closes it. Use a fresh prompt
to confirm deletion of the current item.

Check the editable table in its standalone host. A checkbox can be focusable
and present in the accessibility tree while its unchecked outline is invisible.
Compare the unchecked row and page selectors with the focus and checked states.
Use the same bulk Delete action after selecting one row or several. Preview and
open the row-detail action separately from the checkbox.

Check a row and change an unrelated field through the host. Move the retained
row to another index while a bulk delete confirmation is open. The check
follows the row, and a new confirmation targets its current position. Replace
that row at the same index and verify that only its check clears.

While a whole-row or cell dialog holds a draft, explicitly replace the
document and reuse the table array. The dialog closes. Open the same editor
again and deliver the retired Apply callback. The new draft remains available
for its own Apply.

In a persistent row panel, leave an incomplete number pending, then update
a field outside the selected row. The draft remains visible. Replace the
selected row at the same index with the same saved number. Check that the
editor shows the saved number and clears the draft's pending validity.

With a field focused in a row detail panel, move the selected row through a
host update that retains its identity. Verify focus stays in the open panel
and the next edit updates the row at its new index, even across table pages.

In ListWithDetail, replace the document while a detail field has unfinished
input, then repeat with a deletion confirmation open. Reuse the array
reference where the host supports it. The detail returns to its selection
prompt, pending validity settles, and a deletion needs a fresh confirmation.

Validation for an inline editor belongs on the cell indicator in both tables and grids,
including when the editor's own library supports displaying help below it.
With `showValidationDetails: false`, open a marker on an expandable item,
a ListWithDetail item and a table row with a whole-row editor. Verify the
notice leaves the item closed or unselected. Open the editor and verify
its own field error. For an isolated dialog, replace the host error while the
dialog is open. Only the errors in the edited value's path can appear there.

For a field omitted from the columns, open the table or row validation summary
before opening the detail editor. Check that it uses the label and error
translation from the effective detail layout for the errored row. Try an
authored override and two registrations that select different layouts by path.
The summary must work while the details are closed and leave selection and
data intact.
Repeat for an authored composite cell detail whose control overrides both
its label and its error message. Check a property-scoped cell and a row-scoped
cell. Resolve each error against that cell's detail before translating it.
Translating first against a generic table cell drops the authored field keys.
Select rows on two pages, return to the first, and confirm both sets are still
checked. Unchecking the page selector clears only that page. Test a selection
where removing either row would satisfy `contains` but removing both would
violate it. Check the proposed array before enabling Delete and again before
committing. Cancelling preserves the selection and values. After accepting,
check for a single write and that the detail pane still shows its selected row
if that row survived.

When mandatory branches have separate `contains` constraints, compare
violations by their schema locations at the array's data path. One
already-missing match can otherwise let a deletion remove a different
required item. Check that deleting an unrelated item still works and
leaves the existing validation error in place.

Also test a mandatory minimum alongside `anyOf` or `oneOf`. Removing an
item that matches only an alternative can leave the array invalid.
Its alternative-branch errors should surface through validation while
the mandatory minimum still protects its required item.

Apply authored width limits to the column layout. An HTML table may allocate
extra width to that column. Applying the limit again to the nested editor leaves
a gap even when the editor uses `width: 100%`. Measure the visible field against
the cell's content box, including when the table is resized. Omit an empty
feedback track when it would leave unused space beside the editor.

Check the resize handle on an explicitly narrow column with no `minWidth`.
Measure the header and read the handle's current value before resizing.
They should agree. Exercise the first arrow key and Home in both text
directions, and verify that the neighboring column and form data survive.

Check collection and item headers separately. A collection toolbar combines
the section toggle with collection actions. On an expandable item, keep Delete
before the chevron when the two share the trailing edge. Match the visual order
without nesting a Delete button inside a disclosure button when the library
provides separate controls. Review the complete array frame, from its toolbar
through its content and footer, in the standalone element.

Bind authored field and action labels in the published example or provide the
path-derived messages that the standalone form resolves. A catalog can contain
a perfectly translated string that the mounted form never looks up. Check the
selected value and open menu for choices, including branches with different
stored values. The choice label should translate while the stored value remains
the same.

**Check:** Override a reviewers contains message with a lead-reviewer explanation, switch locale, and check both local and container feedback. In the Job application, resolve `static-text.English` and category labels from nested entries in both locales.

## P10 — Object and collection boundaries convey ownership

**Trap:** Remove an object Group because it lacks a title, render an empty static-fields frame, or stack object and additional-properties borders without purpose.

**Behavior:** Preserve resolved grouping and title/i18n behavior. Keep dynamic content within its object boundary. A VerticalLayout explicitly binding child properties is a distinct authoring choice.

**Check:** Titled/untitled objects with static-only, dynamic-only and mixed fields. Confirm label and action ownership, and pagination inside the collection. See [additional properties](../examples/additional-properties/README.md).

Check each shipped theme or alternate presentation independently. Theme-level
border overrides and decorative SVG outlines can reintroduce a second frame
around an embedded additional-property section. Honor the owning object's
boundary and the grid cell's own border and focus indication, including when
the inner editor changes from independently framed to embedded. Keep ordinary
controls in separate dialogs framed and operable.

## P11 — Summaries are part of table behavior

**Trap:** Filter raw objects or Markdown source while displaying a readable summary; use a different interpolation context for search.

**Behavior:** Label summaries resolve translations, permitted interpolation and markup to searchable plain text. Control summaries expose their bound displayed value. Keep row context distinct from form-root context and preserve access gates. Sorting/filtering must not mutate data.

Apply a Label summary's overlay before reading its text and interpolation
options. A fallback that interpolates the authored text first can have its
finished result overwritten by an unresolved template during dispatch.
Test two rows and update the template while the table is mounted.

**Check:** A Contact summary displays Boston and matches a Boston filter. Formatting syntax does not pollute search. Repeat after row edits and locale changes. See [web notes](implementation-web-typescript.md).

In a Label summary column, enable type indicators globally and at the
column. Copy the rendered Contact text and verify that the copied value
contains the visible wording and no type badge or Markdown syntax. Check
that selecting text leaves the editor closed and the separate Edit button
opens it. A neighboring Control preview can still display its type icon.

## P12 — Editing must preserve focus and identity

**Trap:** Recreate cell renderer components or change an input's wrapper structure on each keystroke/error transition.

**Behavior:** Keep the edited control mounted where practical; preserve caret, focus and selection while values and errors update. Stable identity must not freeze stale summaries or callbacks.

**Delayed initial focus:** Some native widgets schedule autofocus after their
first intersection or transition. Once the user has focused another control,
a pending widget callback must not reclaim the original target. Prefer a
mount-local focus request when the widget's native autofocus cannot guarantee
that ownership. Check after the delayed callback as well as immediately after
mounting and changing effective configuration.

**Acceptance:** Mount a visible color field with initial focus, move focus to a
second control, acknowledge a data update and toggle the effective focus
configuration off and on. Keep the second control focused through the widget's
settled lifecycle, without opening the color picker. Repeat with and without
text entry. The initial target must still receive focus on a genuine mount.

**Unavailable focus targets:** A web platform can keep its active element on a
connected control after that control becomes hidden, native-disabled, or inert.
Focus recovery must recognize that unavailable owned target, rather than relying
only on focus falling back to the document body. Read focus from the owning
Shadow Root where applicable. If the user has moved focus to another available
control, preserve that newer ownership instead of reclaiming it.

For a Clear action that disappears, focus the surviving editor or choice
group when the action owns focus. In a Web Component, the document's active
element may be the host while the Clear button is focused inside its shadow
root. Check the active element in the control's own root. Tab to Clear, press
Enter and check the surviving editor's focus in both host modes.

Native controls can synchronously update framework state from blur handlers.
Release a retiring header's focus at a safe lifecycle boundary before hiding or
removing it. A queued transition must not blur a newer focus owner. Keep native
items, displayed labels, and selection consistent during the transition. A rule
can retire the focus target with its key still present. Check the target's next
visibility as well as whether the key still exists.

**Additional manual acceptance:** Focus a category header, then hide that category
while retaining its disabled header in the DOM. Move focus to the selected
available category. Repeat after moving focus outside the form before hiding the
category; outside focus must remain untouched. For web renderers, check both
document and Shadow Root hosts. This is a portable acceptance case, not a claim
that every renderer adapter has executed it.

**Check:** Type several characters while validation changes and filtering is enabled. No dropped characters, focus jumps or stale values. Keyboard focus remains visible; pointer selection does not require an extra persistent focus ring.

## P13 — Array positions and missing values need care

**Trap:** Clear an array item by assigning undefined, confuse null with absence, or treat tuple positions as freely reorderable homogeneous items.

**Behavior:** Follow collection removal and tuple rules. Preserve meaningful positions and distinguish missing values from explicit null. Sorting/filtering should not change the underlying indices used by edit/delete actions.

Bind a trailing-item confirmation to the tuple occurrence and its document.
Replacing the array with equal values or explicitly replacing the document
retires the old confirmation. Keep it available through an unrelated update
that retains the same tuple, and recheck ownership when the action runs.
Apply the same ownership check to a queued trailing-item Add action. Mark
the appended item for reveal only after the append commits. A refused Add
must leave the current page in place.
An explicitly appended tail can initialize earlier fixed positions. Use
the same prefix rules as a positional edit and apply the count limit to
the final array. If a prefix position needs user input, explain which one
and keep the partial result out of document data.
An unconstrained tail and a constrained type union have different Add
semantics. The first starts as an editable empty string. The second needs
an explicit default or one supported type. A refused tail initialization
must also discard any proposed prefix defaults.
Use the resolved tail rule to route a forbidden-item error. Validators can
report an evaluation path ending in `$ref` when the tail resolves to
`false`. Attach that diagnostic to the tuple that owns the excess item and
keep the original instance path for validation. Keep invalid fixed positions
independently actionable.

When a missing earlier position has no usable initial value, identify that
position beside the later editor and keep its edit pending. Recheck the
prefix when it changes. An explicit edit that fills the missing position can
commit with the retained value in one write. A newer invalid draft or an
explicit host value for the later position supersedes the queued value.
Use `tuple-temporal-gap-requires-value` to distinguish retained input from a
silently rejected update.

Pass the tuple's resolved enabled and readonly state to delegated position
editors. Check both readonly modes after queuing a later position. Apply a
readonly rule to the tuple, then fill the missing prefix through the host and
restore editing. Verify that the old draft no longer contributes pending
validity or a data write. With separate readonly enabled, ordinary text input
remains inspectable.

**Check:** Edit/delete an item under sorting and pagination; test tuple tails and mixed items. Do not create sparse arrays accidentally.

## P14 — Confirmation depends on actual discarded data

**Trap:** Prompt on every scalar discriminator change, ignore configured policy, or replace useful branch data without the required prompt.

**Behavior:** Follow operation-specific policies. Under complex confirmation, a supported discriminator-only transition is not meaningful discarded content; additional user data can be. Always/never remain explicit overrides.

**Check:** Switch with only a discriminator, then with populated branch fields, under all policies. See [choice controls](../examples/choice-controls/README.md).

## P15 — Options and disabled states must survive delegation

**Trap:** Merge defaults over explicit false, lose read-only state in a detail dialog, or apply global settings after local overrides.

**Behavior:** Preserve documented option precedence and distinguish absent options from false/zero. Carry permission, validation, i18n and root-data context through cell/detail/branch dispatch.

**Check:** Global true/local false and global false/local true, including branch feedback, cell markers and confirmation. Disabled controls cannot mutate data through hidden actions.

For `oneOf`, `anyOf`, and `allOf`, apply a readonly rule first to the Control
and then to an enclosing layout. Test both `separateReadonlyFromDisabled`
modes on enclosing fields and branch details. In separate mode the fields
remain inspectable and accept no edits. Restore permission and verify one
write to the original path. An `anyOf` tab still selects the visible editor
without writing data.

For object details, repeat with a declared field, an ordinary additional
property, and a literal key such as `door.note`. In separate readonly mode,
all three fields remain inspectable when the object is readonly. A disabled
object disables all three, even if a literal-key editor needs its own form.
Restore editing and update the literal key without changing its siblings.

For arrays, verify readonly in an inline table cell, an expandable item,
a ListWithDetail item, and an open row detail panel or dialog. Test the
Control's own permission and a matching rule on an enclosing layout.
Separate readonly mode allows detail inspection.
Default mode disables the editor and still lets users open
readonly details. Unlock the same array and verify an edit writes once.

Repeat the inherited rule with ordinary and compact color, file, and null
controls. Check readable color text, attached filenames, and the current
checkbox state. Remove editing permission during a file read and deliver
its late result. The previous file stays attached and a fresh selection
after unlocking writes once.

For a mixed Control, lock the enclosing layout and check the selector and
the delegated value editor. Select a nested object in the readonly tree.
Then apply a writable rule that overrides only the root schema annotation.
The rooted rule must keep its original scope, and an independently readonly
descendant must still reject edits.

For tabs, steps and accordion sections, apply a readonly rule first to a
Category, then to the Categorization, then to the enclosing layout. Move
between sections while locked. A Category's own rule affects its content
independently of its siblings. Check both readonly modes and a Category
DISABLE rule, then restore editing and verify a single scoped write.

## P16 — Theme, overflow and accessibility are behavior

**Trap:** Hard-code text colors, rely on native tabs for an overflow menu they do not provide, or let tab labels dictate a split pane's minimum width.

**Behavior:** Use semantic theme tokens, readable selected/disabled/error states and visible keyboard focus. Keep navigation reachable at narrow widths without expanding the document. A scroll strip or accessible overflow menu can satisfy the same need.

**Check:** Light/dark themes, narrow form pane, many tabs, keyboard-only navigation and long translated labels. Avoid unnecessary vertical scrolling in horizontal tab bars.

Compare a tab's natural label width, padding and indicators with its
allocated width. An equal-width strip can force long labels into
character-by-character wrapping even when the form itself fits. Check
that all tabs still scroll into view and the selected panel stays mounted
when resizing across the overflow threshold.

Check the actual clipping bounds of a step number and its label on initial
render and after navigating back. A header can be present in the accessibility
tree while its number or part of its label is hidden by a scroll strip. Give
Previous and Next separate hit areas with visible spacing. Use the same
enabled appearance for equivalent navigation actions in ports of the same UI
kit, while allowing the placement of the pair to vary.

Check authored actions in a narrow composed-array card. Some UI kits give
buttons a non-wrapping label with an intrinsic minimum width. Let the label
wrap and the button grow vertically within its item frame. Look for a crossing
at the decorative outline as well as the visible button bounds. The Add action
keeps the position chosen by the layout template.

Measure ListWithDetail against the width the form actually receives. A wide
browser can still contain a narrow editor or dialog preview. Avatar and action
width can crowd a side pane until a short label disappears, while its accessible
name continues to work. Verify readable labels within clipping ancestors,
visible selected detail, preserved selection and focus during resize and usable
row actions. See `list-detail-narrow-labels` in the behavior vectors.

A dark theme may inherit a destructive token intended for a filled button
background. When that token also colors validation text and borders, it must
have readable contrast against the form surface. Check the actual error
message, invalid border and indicator in both direct and Web Component hosts;
do not infer text contrast from the button appearance.

**Native writing direction:** A widget can force LTR through its own default
context even inside an RTL container. Text language and writing direction are
independent: an English form can still be presented RTL. Forward the effective
container direction into native widget state, including live host changes,
so arrow-key navigation agrees with the displayed order rather than changing
CSS alone.

**Choice group names:** A visible heading next to the choices can leave the
group unnamed in the accessibility tree. Associate the label with the
group itself and keep each radio or checkbox individually reachable. Check
the name and orientation on the group alongside the visual order. See
`choice-orientation-precedence` in the [behavior cases](../conformance/behavior.json).

A canvas can draw the selected radio correctly while its browser accessibility
tree reports every radio as unchecked. Inspect the native group role, name,
orientation and each member's checked state. Change the orientation through
the host and select another radio. Check that the accessibility tree follows
both changes, with a data write only for the selection.

**Additional manual acceptance:** Render radio choices and rich cards in an
English RTL container. Verify the RTL arrow-key order, then switch the same
container to LTR and verify both the layout and native direction update. Repeat
in a Shadow Root. These are portable acceptance cases; executable coverage is
owned by each renderer adapter.

## P17 — Rich choices and summaries retain security boundaries

**Trap:** Treat custom markup/images as trusted because they occur inside a choice card, or enable broader expression/data access during filtering.

**Behavior:** Reuse markup and URL policies, including configured data-image support. Custom presentation does not remove accessible selection state or permit competing nested interactive controls. Preserve the same access restrictions for rendering and summary evaluation.

**Check:** Unsafe image URLs remain rejected in cards as in image controls; escaped interpolated data remains text. Selection is operable and announced without a visible radio circle.

## P18 — Native lifecycle and packaging matter

**Trap:** Assume mounting proves a usable port, duplicate context identities across package/source imports, or leave callbacks active after unmount.

**Behavior:** Verify host updates, translated settings, reconnect/unmount behavior and published-package consumption. Treat lifecycle implementation as platform-specific, while preserving data and interaction behavior.

**Check:** Mount, update schema/data/locale, disconnect and reconnect. Use the packaged implementation as well as source tests. Test nullable and recursive data without automatically materializing infinite children.

A nested toolkit viewport can be disposed as soon as the host detaches.
Check a remove and reinsert in the same browser task. Verify that keyboard
entry works after reattach and that showing the retained document emits no
data change. Waiting for the existing shadow root to appear verifies only the
outer host.

Exercise live external context through each supported public host boundary,
including custom elements. Check that context-driven layout and presentation
changes reach the mounted renderer without remounting the form.

**Server rendering and hydration:** Where offered, allocate control identifiers
before server output. A client-only effect can leave several controls with the
same undefined identifier, breaking labels and descriptions before hydration.
Use deterministic occurrence-local identifiers across server rendering and
hydration. Verify repeated scopes and independent forms, then hydrate and edit
one mounted control. See `server-control-association`. In Vue, the upstream
control binding assigns identifiers during `onBeforeMount`, which does not run
on the server. Allocate identifiers in the renderer binding during setup, using
the framework’s hydration-stable identifier mechanism. For independent Vue
applications sharing one document, configure distinct application ID prefixes.

A virtualized grid can create independent component roots within the same DOM
or shadow root. A framework's per-root identifier allocation can therefore
repeat IDs even when ordinary server-rendered forms have distinct IDs.
Namespace the renderer-owned identifiers by the grid occurrence and stable
row and column identity. Apply the same scope to any nested editor, popup
title, label and validation feedback identifier.

**Check:** Mount adjacent editable grid cells and open one cell's detail or
picker. The dialog title and input label must resolve to their owning
elements, with each referenced identifier appearing exactly once in the
DOM root. Edit a value, open the neighboring cell and verify its independent
association. Repeat for two separate grids in the same form.


### Independent overlays do not inherit dismissal ownership

**Trap:** Treat every later-opened overlay as a child of an earlier overlay
because a native layer manager orders them that way. Closing a validation
popover can then dismiss an independent property editor while the user types.

**Behavior:** Preserve logical ownership when adapting native overlay stacks.
An informational popup closing must not cancel an independent edit dialog or
discard its draft. Retain explicit Cancel, accept, Escape and actual owner
teardown behavior, including focus restoration in document and shadow hosts.

**Proposed acceptance case:** Pin a property-name validation popup, open Rename
for that property, and change the draft until its validation message changes.
Let the informational popup close; Rename remains open with the draft intact.
Cancel, verify focus returns to the opener, reopen, and accept a valid name.
Repeat with translated messages and an isolated component host. This is a
proposed interaction case, not evidence that any renderer has executed it.

When a Web Component uses a toolkit that portals to the document by default,
check the built element with only its packaged styles. The dialog content can
appear while its backdrop has no hit area because the portal escaped the
styled root. Keep the overlay in that root or supply the required styles and
focus handling at its portal target. Click the actual backdrop after editing
a tuple draft and check dismissal, preserved data and focus return.

## Dynamic overlays preserve typed values and committed data

**Trap:** Treat a CEL integer as a JavaScript number without checking its range,
or forward its `bigint` result to a JSON-only renderer. Treat a literal
`{ "bind": "..." }` value as a path lookup. Replace a focused editor without
transferring focus, or flush its invalid draft into committed data during teardown.

**Behavior:** Convert only safe CEL integers to JSON numbers. Use the explicit
`literal` descriptor to preserve descriptor-shaped data. Resolve overlays before
normal tester selection. Under the chosen immediate replacement policy, discard
uncommitted drafts and IME work in the replaced editor without writing them to
committed form data. A permission restriction takes effect on the same update.

**Check:** Change a numeric Image width with a CEL ternary, then request an
out-of-range integer and verify fallback. Forward a literal descriptor-shaped
extension value unchanged. Change presentation during an invalid text draft and
composition, then verify the old draft is discarded, committed data is retained,
and only the affected editor swaps.

## Composition completion after host replacement

A browser or widget may deliver a composition-end callback and its input event
separately. Rejecting the stale callback alone can let the accompanying input
overwrite the replacement. Use the event's composition information and the
current editor's ownership to discard both. Keep the replacement open to fresh
ordinary edits. Track platform-generated cancellation separately from a
DOM-dispatched stale completion in `native-ime-host-replacement`. Chromium can
cancel the original session upon value replacement, so another text injection
can begin a fresh edit.

Some native widgets defer displaying a controlled value while composition is
active. Retiring the input can still leave a browser cancellation event aimed
at its replacement. Check the visible value and committed document after that
event, then use an ordinary keypress to verify the replacement remains editable.

Native field teardown can finish a composition before the replacement editor
has attached. Check the callback against its bound value and current document
owner before writing. Keep intermediate edits local, restore focus to the
replacement input, and verify that a fresh composition still commits once.

## Portable acceptance vectors

The `port-*` entries in [behavior.json](../conformance/behavior.json) cover representative cases from this guide. Exercise them through the renderer in the target’s native test suite. The specification package checks verify the fixtures and package.


## P19. Recursive branch selection and finite creation

**Distinction:** Reusing a schema at a child data path is legitimate recursion. Expanding all references or recursively creating defaults before the user chooses a branch can fail to terminate. Compiling an extracted branch without its root definitions can also make a populated folder look like a file.

**Default creation check:** An optional self-reference with a directly authored
`name` default creates the finite object with that default and no recursive
child. Two independent properties referencing an explicit object default both
receive that default; a cycle guard must not globally suppress the second
reference. Recursive alternatives without a terminating value must not prevent
checking later explicit defaults. See `recursive-default-finite` in the
[behavior vectors](../conformance/behavior.json).

**Expected behavior:** Use a distinct required discriminator as an editing hint when available, retain original document validation, create one requested node at a time, and preserve siblings. Do not interpret an invalid descendant as a reason to switch its parent branch. An object-to-object branch change must still initialize the selected branch under the usual confirmation policy.

**Check:** Use [recursive-tree](../examples/recursive-tree/README.md): load a folder containing another folder and files; load an invalid file inside a folder; add a single child to an empty folder; choose its branch, edit it and delete it. Separately test schema-only reference cycles and non-terminating required recursion. The example is local-reference coverage, not external resolver certification.

For a finite recursive document containing a nested `$id` or `$anchor`, retain the resolved explicit schema and validator registration across ordinary data edits. Rebuilding a structurally equivalent reference graph on each edit can cause subtree remounts, repeated validation and a stalled browser. Edit a leaf and create a grandchild while checking the resolver and registration lifecycle. Changing the explicit schema or its resolution context must still invalidate the cache.

Test an alternative that refers to a root property schema through a JSON
Pointer. Include an unrelated root requirement and a nested reference with an
escaped property name. Check that the current value selects the fitting branch
and that an active branch error belongs to its bound field. A compilation
failure supplies neither evidence that an alternative matches nor a field
validation error. Keep independent schema resource identifiers in scope. Where
authored schema messages are supported, also check an override on the referenced
schema. The evaluation path identifies the field, while the resolved keyword
location can supply its message.

## Dialog movement uses measured geometry

Bound dragging against the dialog's measured rectangle and the viewport, not a
fixed fraction of screen width or height. Allow negative offsets from its initial
position so its top and left edges can reach the viewport origin. Recompute bounds
at the start of each drag after user resizing. Keep the header and window actions
reachable. Verify row and cell dialogs at all four edges, including after resizing;
UI-library centering and transforms must be included in the measured position.

## File search uses names, not payloads

Default grid search values for file cells are decoded filenames, including every filename in a multiple-file cell. Never use the raw data URL or base64 content as the search value. Nameless encodings contribute no filename text. Keep stored values unchanged and preserve explicit host grid overrides. Test both column filtering and quick filtering against filename-only and payload-only queries.

## Dialog expressions read the current document around the draft

Open a row detail with an interpolated Label that reads a field outside the
table and a property of the draft row. Stage a change, update the unrelated
field while retaining the row, and verify that the Label uses both the new
host value and the staged row value. Keep focus on the draft field. Cancel
discards the staged change, and Apply commits only the edited path.

## Dialog height includes its viewport offset

A viewport-relative maximum height must also account for the dialog’s initial top offset and bottom margin. A dialog limited to viewport height minus 32px cannot start 100px down. Keep the header and footer outside the shrinking, scrolling body so users can reach actions without scrolling the modal overlay or page. Apply form-wide dialog defaults before per-dialog overrides, including explicit false.

## Portable layout spacing defaults

Absent layout/config spacing resolves to 16 CSS pixels for rows and columns, with wrap false and gridColumns 16. JSON Schema default annotations do not insert values by themselves; implement the fallback at runtime. Remove native outer field margins within managed layouts rather than adding them to the gap. Test adjacent fields, adjacent collections, mixed children, nested layouts and explicit zero. A family-specific preference does not justify a different fallback.


## Expansion settings belong to the presentation boundary

Group and mixed outer frames share collapsed/collapsible settings; accordion categories share collapsed while permitting all panels to close. Array-item initialization and tree-node expansion remain independent. Test local false overriding global true, reopening by the user, unrelated data updates, and a later configuration change.

For array panels, collapse the outer section while its table has checked rows,
its list has a selected row on another page, or its expandable item is open.
Keep the header and actions visible. Hide the mounted body from keyboard and
assistive-technology navigation while collapsed. Reopen and verify the same
editors, selection and page. In a browser, check that the disclosure's
`aria-controls` still resolves while the body is hidden.


## Required fields in table columns

A table header replaces the repeated cell label, so it must carry the required marker for its bound item property. Resolve hideRequiredAsterisk at cell, collection and global levels without changing validation. Test a required and optional column together, then toggle the setting after mount. A required collection does not make all its columns required.


## Discriminator branch layouts

When a branch selector already sets a const-valued discriminator, an authored branch UI schema can omit its redundant one-option field. Label the selector with the discriminator's user-facing name, retain the discriminator in data and validation, and apply the branch layouts recursively through the UI schema registry. Do not globally hide every const field: explicit branch layouts express author intent.

Use the resolved branch's explicit i18n prefix for the option label when the
reference itself supplies no prefix. Switch the recursive example from
English to Bulgarian and verify that Folder becomes Папка while the node
keeps its selected branch and stored discriminator.

## Clearing externally loaded branch data

A remembered oneOf selection must not leave a phantom branch editor after the bound node is removed by external data replacement. Clear the selector and branch fields for a missing node, or an empty object matching no branch. Do not erase legitimate scalar values or invalid nonempty data merely because validation fails. Test replacement after a branch was previously displayed, as well as a fresh empty mount.

Resolve referenced branches before deciding whether an enclosing field is a
discriminator. Confirm a Clear that will discard the discriminator under the
applicable policy, even if it is the only value to discard. While the dialog
is open, change the effective Clear option to false and verify dismissal with
zero form writes. Re-enabling Clear permits a new request.

## Group border and title placement are independent

Check the computed outer stroke of the rendered Group. A component can draw
its outline with a ring, so checking for a CSS border class alone misses both
absent borders and outlines that survive `showBorder: false`. A native
fieldset can also place its legend on the border by default. Use the authored
placement and keep a single accessible title.

When the renderer draws its own frame, break the top stroke at the measured
title bounds. Check both the stroke beside the title and the gap behind it.
Changing the frame must preserve the mounted editor and its disclosure state.

Compare the four combinations in the [Group layout example](../examples/group-layout/README.md#border-and-title-placement).
Repeat with a generated object Group in [Additional errors](../examples/additional-errors/README.md)
and with a visible cover or authored header. Toggle the presentation on a
mounted collapsible Group and verify that focused fields, error feedback and
the user's expansion state survive.

## Group regions share one collapsible card

Group regions are direct `elements` children with `slot: "cover"`,
`slot: "header"` or `slot: "footer"`, rendered through the normal registry in the current schema and data context. An authored
header child takes precedence over `label` for the visible title. Two
Label elements can supply a title and smaller supporting text. Keep all regions
inside one card frame. Keep the cover and heading visible when collapsed; hide
the body and footer. The first visible Label in the header child or its authored
layout subtree supplies the Group's resolved accessible name; use the Group label when none
exists. Do not search Control details or registered Template expansions. Recompute
that name when locale or effective dynamic header text changes. Resolving a
dynamic Label only at child dispatch leaves the parent's name stale. Keep
the name in sync with the rendered heading. Markdown delimiters and link
destinations do not belong in the accessible name. If interpolation leaves
the heading empty, use the Group fallback instead of the authored placeholder.
Update the name without moving focus from a body editor. Keep
authored interactive content outside the disclosure trigger: nesting a Button
inside it makes keyboard and pointer behavior
ambiguous. Data and validation indicators aggregate bindings across every
resolved child in `elements`, including header, cover and footer fields. Labels
and images do not count merely because they display content. Do not reuse the
body-placement partition to collect indicator bindings. Ordinary rule-hidden
Controls still participate; conditionally omitted bindings do not. Acceptance:
mount the Card regions tab in `examples/group-layout/uischema.json` closed,
open it, activate a footer button without changing expansion, close it, then hide
the Group. Verify region visibility, action dispatch and unchanged data at each step.

Keep the cover and authored header outside the hidden content, with the
title in the same heading area. Preserve the native Group appearance and
indicator alignment when no regions are declared. A cover
or footer left outside the card frame looks detached;
putting the authored header in a second titled area or letting each
footer child fill a full-width slot obscures its relationship to the title
and each other. Verify row alignment and responsive wrapping in a wide and a
narrow host, as well as the disclosure and action independence above.

### Placement metadata is independent of element identity

Do not use `name` to select Group regions: a Template's name already selects its
registered content. Keep all children in `elements`, and read only a direct
child's `slot`. A nested `slot: "header"` must not fill an ancestor's header.
Use one layout child for several region elements. Select the first authored
match for each recognized region; later matches and unknown slot names remain
in the body, in authored order, with ordinary body indicators and collapse
behavior. Do not combine repeated assignments or drop fallback children. There is no Group `slots` map to enable placement. Compute placement from
authored children before filtering; an invisible header must not become body
content or promote a later match out of the body, and its disappearance must not
reset a retained body editor.

**Acceptance:** Place a Template named `partner-summary` in the header using
`slot`, and an unslotted child named `header` in the body. Verify independent
registry lookup and placement. Repeat with reordered children, a nested Group,
unknown and duplicate assignments (rendered once in the body), and a first-match
header disappearing and returning without promoting its duplicate.
These are proposed adapter acceptance cases, not executed renderer tests.

### Validation markers use an existing heading

Include bound fields across all Group regions when computing the validation
indicator. Display the marker in the Group's existing heading or disclosure
row. A Group with only body, cover or footer content can have no heading. Keep
its local field errors and existing layout even when an aggregate validation
indicator is enabled. See [§8.3](spec.md#83-the-container-validation-indicator).

When testing aggregation across placements, give the fixture a stable heading
so moving the field out of `header` does not remove the marker's display area.
Also check an unlabeled, non-collapsible Group without a header separately.

Keep a section's validation trigger separate from the surrounding navigation.
If pointer hover opens the detailed summary, keep it open while the pointer
moves from the trigger to the summary and leave keyboard focus where it was.
The marker must also support deliberate activation by keyboard or touch.
With an invalid inactive category, activate its marker by pointer and keyboard.
The selected category stays unchanged, and the disclosure lists the category's
translated errors, including messages on inactive descendants. Check the
default marker without a count and the total inside the disclosure. Expand a
list of four errors, replace the host error list while the disclosure is open,
then close it from the keyboard and check focus restoration. Opening, expanding,
or closing feedback makes no data writes.

Resolve summary labels and error translations from the authored control inside
the section that owns the marker. Two categories can bind the same property
with different translation keys. Check the inactive category's summary with
an authored label and custom error translation, including after a locale
change. Match literal path segments and distinguish numeric property names
from array positions in an authored item detail.
For registry-selected array forms, resolve the summary and the editor with
the same item schema, control scope, and document path. Two rows can select
different registry entries. Check both rows before opening either detail form.

### Short validation notices preserve direct errors

`showValidationDetails: false` changes the descendant summary on a container
marker. Keep direct errors such as `minItems` readable and keep individual field
errors available. Resolve the local Boolean before the form-wide Boolean and
keep the visibility and count options independent. Use the detailed summary
when the marker is the only accessible way to learn what needs correcting.
When a rule hides the only editor for an error, verify that its message is
still available. Test the same marker after the rule reveals the field.
A host error can also remain on a row that has been removed. Use the array
summary to explain an error that has no item marker, and verify the short
notice again after all remaining errors belong to present rows.
See the [container indicator example](../examples/container-validation-indicator/README.md#combined-error-summary).

An inline marker may sit within the visual bounds of a navigation item.
Keep its activation separate and verify touch interaction on both the
marker and the adjacent label. An automatically expanded hit area can
otherwise intercept a tap the user meant for the label. Also verify
keyboard focus after the feedback closes.

## Equivalent composition feedback

Document validation may report the same missing property through multiple alternatives, and local active-branch validation may report it again. Present equivalent errors once: compare instance path, keyword, parameters and message, rather than schema location alone. Preserve different constraint parameters, messages and targets. Deduplication of displayed branch feedback must not alter document validation or its emitted errors.

## Unselected object branches in array slots

Adding an object-choice node must follow its enclosing default, not implicitly choose the first branch when the authored flow requires a choice. The tree examples declare default: {} on node unions, with whole-object defaults on File/Folder branches. Per-property discriminator defaults can mutate an empty node during AJV branch probing.

Clearing an object-only oneOf array item retains {} and its index. Writing undefined would serialize to null. Clearing an optional object property can remove it. Do not apply object placeholders to scalar or nullable unions; distinguish actual array parents from numeric object-property names.

## Required discriminator feedback on the selector

When branch layouts omit a discriminator field, its required error must still be visible on the branch selector, with native invalid styling, accessible invalid state and translated guidance. A container indicator alone does not identify what the user must choose. Match the missing property at the exact node path; sibling and descendant failures must not mark the wrong selector. Respect the configured validation visibility.

## Validation indicators on collapsed array items

When container indicators are enabled, each array item header must indicate errors at its own data path and in its descendants, even while collapsed. An indicator on the outer collection alone does not identify which item to open. Respect local indicator overrides and validation visibility; valid sibling items must remain unmarked.

A validation badge that opens the error disclosure must expose a keyboard and
accessibility activation equivalent to the pointer/touch action, even if a
native tooltip adds long-press semantics. Preserve the badge's count and the
error paths of literal numeric, slash, tilde and empty property names. Reopen
from the row and replace the host error list while the disclosure is visible.
See `list-validation-disclosure` in the [behavior vectors](../conformance/behavior.json).

## Scoped JSON drafts in mixed controls

Keep a mixed control's stored type and option identity independent of its
localized label. A select or combobox can cache the selected text even after
receiving a translated option list. In [Mixed control](../examples/mixed-control/README.md),
switch the live locale and check both the closed selector and the option
list. Verify that `2` remains a number and retains the selected integer type.

Keep invalid input local even when a tree parser accepts unquoted tokens or
loose number syntax. Check `draft`, `{ "items": [01] }` and `1e+` as
invalid drafts. Check quoted text, `null`, valid exponents and large integers
for correct type and precision. Draft retention and privacy policy updates
must never promote an invalid draft to stored data.

Parsing into an object may discard earlier members with repeated names. Check
`{"replicas":draft,"replicas":2}` as source so the later valid value cannot
hide the malformed token. Check a literal newline inside a quoted value and
the same text with `\n` as a JSON escape. Only the escaped form may commit.

Code editors validate a section while local references still belong to the document schema. Assign each editor a unique model and schema registration; preserve registrations owned by other editors. Keep malformed text across blur and contribute an owner-scoped additional error instead of overwriting stored data. Gate Apply/submit on these errors so an older parsed value cannot silently replace the visible draft. Schema diagnostics should remain Monaco markers and ordinary AJV errors, not duplicate additional errors.

For a structured source field, inspect the accessible editor through the
transition from malformed source to parsed source that fails the form schema
and then to valid data. Its name stays fixed. The visible error associated
with it changes or clears with the current draft.
Switch the same editor to read-only and back while it holds malformed source.
Resetting the draft on that switch can clear the parse error and make the
older committed object look valid for submission. Keep the draft and its
error, and prevent edits while read-only.
For pre-touch filtering, check the descendant schema and host errors
together. A matching error stays hidden until the source field loses
focus for the first time. A malformed draft still exposes its parse
feedback immediately and blocks form consumption.

Repeat the same storage and validity checks with a native multiline fallback.
The structured example still needs one source editor for the complete object.
An invalid structured draft blocks submission even with language-service
diagnostics disabled. The same malformed text in a string editor remains a
string value, subject to the outer schema's validation.
Use an explicitly selected code control for a string with schema `format: "date"`.
The fallback must accept multiline source verbatim and still report the ordinary
date format error. A date picker would prevent the source edit.
Inspect the fallback notice in light and dark mode. A low-level text
primitive can use black ink even when the editor itself has the correct
dark theme. Use the active foreground and check the rendered contrast
without changing the stored source.
With `label: false`, inspect the code textbox in the accessibility tree.
Switch locales and verify its translated default name changes without
adding a visible label or writing data. Repeat for plain source and
converted JSON. A visible field label or associated heading takes precedence.

Repeat with the mixed code layout in the same registry the demo host uses.
Try a union schema and an unconstrained schema that contains a title,
description, and translation key. When switching locale while a draft is
malformed, verify that its translated parse error stays owned by the same
editor and continues to invalidate the form without a data update.

### Composed array action flags inherit only JSON booleans

Resolve `disableAdd` and `disableRemove` before checking whether an action is
available. A quoted `"false"` in an imported detail leaves the host's Boolean
in effect. Treating it as false can enable an Add or Remove that the host
disabled. Keep item editing and reorder available when only Add and Remove
are restricted.

Check omitted, quoted false and actual false independently under host true.
Check quoted true under host false. Verify the real
Add and Remove actions, preserve the original order and values when both
actions are unavailable, and observe each successful edit, reorder, remove
and add as a separate write. Repeat the option matrix for table row selection
and tuple trailing actions. Table selection does not remove data by itself, and
a trailing item command preserves fixed positions. See
`composed-array-typed-action-flags` and `collection-typed-action-flags` in the
[behavior vectors](../conformance/behavior.json).

### Tuple prefix and tail errors have distinct owners

A numeric object key and an outer row index can look like a tuple position.
Resolve the tuple owner first, preserving literal keys including escaped and
empty names. Keep a failed prefix constraint visible alongside a forbidden
tail, even when the validator reports the tail at the tuple itself. Removing
the tail must leave the prefix error intact and preserve the prefix value.
See `tuple-error-ownership` in the [behavior vectors](../conformance/behavior.json).

### Fixed tuple dialogs own their actions

Resolve `showEmptyButton` from the selected position Control, the tuple,
and the host default. Follow that order using Boolean values only. In
particular, a quoted Boolean in a registered detail preserves the inherited
setting. If the host reports an explicit replacement of a position with
equal JSON, discard the old draft. An unrelated option update preserves it.

Check both fallback directions for a malformed value. Then cancel one dialog,
open another for the same position, and deliver any queued Apply, Clear or
Cancel actions owned by the earlier dialog. The newer draft must retain its
text and remain open. Applying it twice must produce one document change.
See `tuple-dialog-command-ownership` in the [behavior vectors](../conformance/behavior.json).

### Embedded JSON strings have a separate editing contract

Select the editor through the UI Schema before reading the content annotations.
The same JSON string schema may be used with a file picker or an ordinary text
control. The parsed document belongs to editor analysis. The form field
continues to hold the source string. Applying the
mixed-control conversion above would change its data type. Content annotations
leave enclosing-document validation independent of embedded syntax and schema
feedback. Schema-aware editors still need the original reference context and
model-specific ownership when they register a content schema. A content schema
inside a nested resource inherits that resource's reference base. Register a
model association to the authored subschema location when it is available.
Keep the association stable through editor resizing and text edits. See the
[code-editor example](../examples/code-editor/README.md#expected-behavior)
for local references, malformed text and independent editors.

## A configured dialect is a fallback

Ajv uses separate constructors for Draft-07 and Draft 2020-12. Adding a
meta-schema to a Draft-07 instance does not install 2020-12 keyword semantics.
Select a compatible validator before compiling the form, without injecting a
`$schema` or rewriting the authoring data. Recompute the selection when the
effective config or schema declaration changes and respect a supplied validator.
Reuse the compiled validation path when the host replaces only form data. A
reactive host can republish every input in one props object even when the schema
and selected validator have the same identities. Recreating the validator in
that case repeats compilation and can restart diagnostics for a condition that
never cleared. In an integration with a denied dynamic default, replacing data
under the same schema keeps the default unapplied and its warning continuous.
Switching to a plain schema and back starts a new warning interval.
[Acceptance example](../examples/default-schema-dialect/README.md)

Declare Draft 2020-12 in fixtures that exercise `prefixItems` or
`dependentRequired` unless the fixture specifically tests dialect
selection. A validator's constructor default can otherwise make a fixture
pass under a dialect the form did not request.

## Unevaluated keywords use validator feedback

Successful schema branches and references can contribute evaluated properties or
items. Static property lists and tuple positions alone cannot identify which
locations the unevaluated keywords apply to. Reuse normal validation feedback
and keep imported data editable under the existing operation rules.

Ajv 8.20.0 can identify a forbidden property's name in an
`unevaluatedProperties: false` error. An `unevaluatedItems: false` error can
instead report a limit at the array path. Keep that feedback at the array when
the error does not identify a specific index. The compiled validator's
`evaluated` field is not a nested per-location result for renderer use.
See the [unevaluated keyword notes](schema-visual-support-proposal.md#unevaluated-keywords).

Verify the validator independently with `dialect.contains-tail` in
[the dialect cases](../conformance/dialects.json). Draft 2020-12 evaluates
only matching `contains` indices. Ajv 8.20.0 was observed accepting the
forbidden extra number in this case even when called directly. Keep the
expected rejection and report the failed validator case independently of
renderer behavior. See [JSON Schema Core §10.3.1.3 and §11.2](https://json-schema.org/draft/2020-12/json-schema-core).

## Nested array selection and composed table cells

The presence of item properties does not make an array suitable for a table by default. Apply nested-array detection before selecting the default table presentation; explicit table options can still opt in. Such tables need a composite detail cell for anyOf, oneOf and allOf values as well as object, array and mixed types. Keep specialized enum and scalar cells ahead of the composite fallback.

Acceptance: check Draft-07 allOf/anyOf/oneOf default panels and an explicit
table with a string-or-array anyOf column through each renderer's registry.


## Domain trees versus JSON structure trees

Project recursive child collections onto named nodes; do not introduce a tree
entry for each scalar field or the intermediate children array. Carry the original
node schema, root references, absolute data path, permissions and validation into
the detail renderer. Never expand a recursive schema to construct navigation:
walk the finite data instead. Reuse native collection actions so defaults and
confirmation behavior are preserved. Array deletion/reordering must update node
selection without silently editing a sibling at a reused index.

Sidebar actions and detail-pane actions operate on the same data. Enforce
the containing collection's count restrictions and readonly state at both
entry points. A confirmation belongs to the occurrence shown when it opened.
Replace the document with equal-valued data while a confirmation is open and
verify that the replacement can only be removed after a fresh confirmation.

A selected node's array path can remain valid after that node has been
deleted. Delete the first of two children while it is selected and verify
that the detail returns to the parent. Move a surviving expanded folder and
verify that its selected descendant and disclosure follow the folder.

Store branch disclosure separately from selected detail and form data.
Collapsing a branch hides its descendants from sidebar navigation. A child
link in the detail pane must still reveal its target by opening the ancestors.
The highlighted row must expose its current or selected state to assistive
technology. Keep that state attached to the node that supplies the detail
even when another row has keyboard focus. A hidden selection must not
announce a different visible node as selected.

Open a file row's error indicator while the parent is selected. The parent
detail stays open. With `showValidationDetails: false`, the indicator gives
the localized short notice and optional count. Opening the file itself
still shows its field error. Check a local Boolean override and a
non-Boolean value that falls through to the form setting.

Resolve selected-node detail with the node's schema and absolute data path.
Carry `GENERATE` through a fallback discriminator control so branch dispatch
also bypasses the registry. Resolve a scoped field against the current branch
before reporting an unresolved scope. A selected-node layout cannot start
another recursive tree for the same node.

## An unrestricted schema is not an omitted schema

An explicit `{}` accepts every JSON value; an omitted schema allows a host such as JSON Forms React to infer one from data. Preserve missing initial data as absence, not null. When switching the demo to an omitted schema, remove its previous Monaco schema registration without removing registrations belonging to other editors. Inferred constraints describe the sample and are not an authored business schema.

**UI schema editor definitions can lag behind the renderer.** The published
vocabulary and its referenced definitions should travel with the example
catalog. For Monaco, `@chobantonov/jsonforms-extended-spec/editor-schemas`
provides offline schemas for both a single UI schema and the UI schema
registry. Check that Monaco suggests `TableLayout`, accepts a valid spanning
cell, flags a zero span inside a registered UI schema, and validates numeric
responsive breakpoints. Keep registrations scoped to their document models.

JSON Forms 3.9.0 infers schemas for absent data, explicit null, arrays,
objects and scalar roots. Pass an omitted schema directly to JSON Forms React so
inference follows replacement data, including a change of root type. Remove
older demo adapters that wrapped non-object roots when inferring schemas.
Manage Monaco stale-schema cleanup independently.

Acceptance example: render `json-inference` with no authored schema and absent
data, then replace data with an object, array, string, number, boolean, and
null. Each root must render without a stale schema or an inapplicable renderer.
Record the core version used when executing this sequence in a renderer project.

## Editor meta-schemas can contain boolean subschemas

The Draft-07 meta-schema uses `properties.default: true` to allow any JSON
value as a default. At the Monaco registration boundary, use a type that
accepts the imported schema as authored. JSON Forms types may require object
subschemas in those positions. Check that the demo builds with the original
meta-schema and that its schema editor accepts `{"default": [1, null]}`
and still flags `{"required": 1}`.

## Unrestricted array items need a control fallback

With JSON Schema `items: true`, JSON Forms 3.9.0 resolves the item
schema to the boolean `true`. Generating a default VerticalLayout from that
schema yields no controls. An array renderer must fall back to a Control scoped
at `#` for the item so a nested mixed value still exposes its type selector
and View action. Preserve registered and explicitly supplied detail UI schemas.
Do not treat the default-open first item as closed when testing the child row.

Acceptance: render both array and object children of an `items: true` array
with a type selector and View action or equivalent inline detail. Focus the
nested editor and check that it has an accessible name. A generated control
with scope `#` has no property name to use as its label. Use the localized
item label or associate the input with its item heading. A heading alone
does not name the field. Apply the association to the selected detail editor
and let its descendants retain their own labels. When the inline layout hides
repeated labels, carry the selected node name to the input and its type picker.
Open a primitive detail and verify that both controls expose the selected node
name even when the nested layout contributes an empty label. Preserve authored
detail labels and instructions. Generated controls for `properties.value: true`
must expose an editable arbitrary value.
Preserve an independently imported value prohibited by a `false` sibling
schema when editing the permitted property. See `unrestricted-schema-positions`
in the [behavior vectors](../conformance/behavior.json).

For the metaschema array mount cases, keep validation active and disable
validator default assignment. The metaschema declares defaults for other
properties of the edited schema. A separate default-profile check can observe
those validator changes without attributing them to the array renderer.

Apply the same distinction when selecting array-table columns. A declared
property with schema `true` supports an editor in both automatic and authored
columns. Keep a sibling value prohibited by `false` when editing the unrestricted
cell. The `unrestricted-table-column` vector exercises both column selection
paths and checks for zero writes on mount.

## Cleared mixed scalars versus absent values

A mixed type selector owns the selected value's type. Clearing its string input
stores the empty string and keeps String selected. Clearing a number or integer
input stores zero and keeps its selected type; clearing the type removes the
value where absence is permitted. Scope this behavior to the exact mixed value
path, including root and tree-detail values, so ordinary optional scalar fields
retain their clearing semantics. Check both the clear icon and deleting all text.

In a mixed tree, the selected object detail and the outer type selector can
share a data path while using different rendering schemas. Only recover a
conditional layout's original schema from its own projection. Reusing the
outer union solely because the path matches can put another type selector in
the detail pane. In the Draft-07 example, verify that the root row says
**Schema document** and that its detail opens directly on the editable Title
field with the value `Inventory item`.

## Detail strings are selection instructions

Do not dispatch a detail string as a UI-schema element. Resolve it through core's
findUISchema with the item schema, registry, schema scope, data path, and root
schema. GENERATE bypasses the registry; other strings consult it. Test using a
matching registered layout, since generation and registry fallback look identical
without one. DEFAULT does not force nested presentation, but does not suppress
nesting required by the item schema either.

A generated detail may be a Control that delegates to an object renderer. Carry
GENERATE into that delegated control, otherwise it can re-enter registry lookup.
Do not inherit a mixed root's field layout into unrelated descendant schemas.

## Named templates are separate from ranked detail lookup

Resolve Template.name against entry.uischema.name in registry order without
calling testers. Slot.name resolves the inherited caller-content map, with local
named children overriding it; fallback is the first Slot.elements child.
Preserve schema, path and enabled state through both dispatches. A UI-model name
is not a data binding. Named-only registry entries should return -1 from testers
so ordinary detail selection does not accidentally choose them.

The template-slots example covers supplied content, fallback, empty slots and
nested overrides. Check missing-name diagnostics, duplicate-name diagnostics,
and cycle protection separately through each renderer's registry.

## Image diagnostics must fit their container

Do not print a refused image URL or embedded data payload in the form. Use a
short warning with an icon and an explanation available on hover, keyboard focus
and touch. Keep the explanation bounded and wrap long text; allow Escape to
close it. Source refusal must still prevent the image from loading.

## Conditional presentation is not schema rewriting

Resolve branch activity independently of error visibility and preserve the original
validator schema. Moving a field in a graphical editor changes its layout, not its
data scope. Branch-only fields can be placed explicitly in details; inactive values
must survive toggling. In Draft-07 a closed base object still rejects properties
introduced only by another subschema; visual discovery cannot legalize those values.


## Array summary visibility after indicator refactoring

When replacing preformatted array errors with a path-based header indicator,
carry `hideArraySummaryValidation` into the new calculation. Filtering an unused
error-text prop no longer hides descendant feedback. Resolve the local option
before the global setting, including explicit false. Preserve the array's own
errors and item-level indicators while hiding the outer descendant summary.

Acceptance cases: invalid children with global hiding, local false overriding
global true, and an array type error with hiding enabled.


## Choice-card branch details

Resolve each branch card's detail mode before dispatching its editor. GENERATE
must bypass registry selection, including a previously selected registered
layout; REGISTERED uses the resolved branch schema with the control's schema
scope, data path and document root. Inline layouts remain relative to the branch
value. Missing registrations fall back to generation. Value-choice cards do not
use branch editors.

Count matching registry calls as well as inspecting the result. `GENERATE`
and inline layouts make no lookup for their own branch. Give a card
`REGISTERED` while the enclosing Control requests `GENERATE` and check that
the card uses its registration. Repeat without a matching entry and edit a
nested field whose schema resolves against the original document.

## Button width and layout allocation

`options.fullWidth` fills the button's allocated cell; it does not allocate a
whole row. Applying it only to the wrapper leaves the visible button intrinsic.
Check two `options.layout.span: 6` buttons in a twelve-column horizontal layout:
each fills its own cell, remains beside its sibling and respects the gap.
Toggle true to false and omit the option; native intrinsic sizing returns.

## Experimental dynamic overlays: fallback is per evaluation

This entry applies to the experimental [§11 profile](spec.md#11-dynamic-values-and-path-grammar),
which does not establish cross-adapter conformance. Share the evaluator when
possible, but retain distinct Label and overlay result policies. A blank Label
substitution and an explicitly null overlay value have different meanings.
The overlay `errors` root reflects core schema validation and excludes
additional host feedback. Drive the same guard with an invalid value and a
corrected value that still has host feedback.

Recompute overlays from the authored static
element on each evaluation. Starting from the last effective element leaves stale
readonly/presentation values when a condition stops matching. An invalid later
overlay preserves an earlier valid overlay from the same evaluation, not an older
runtime result. Generic resolver failures fall back; a syntactically safe JSON
value that an individual renderer rejects follows that renderer's ordinary
invalid-field behavior. The resolver has no target contract registry. Preserve
inherited restrictions regardless of an option override.

Proposed acceptance: a company rule sets readonly true; changing to a non-company
restores static false, while host readonly remains enforced. Repeat with a later
invalid expression and verify diagnostics without leaking bound values.
Do not copy every form-data node for each external-only overlay. Conservatively
identify referenced environment roots, and share validated immutable snapshots
between occurrences for one source namespace version. A trusted function may read
every root. Keep the combined size limit and prevent one function from mutating
a shared snapshot before another occurrence evaluates.

Keep the authored occurrence mounted when a supported overlay changes the
data path or editor. Give each binding its own draft and async work. A data
path change may reuse the same renderer component while still requiring a
new editing session. Check that a pending file read stops, a completion from
the retired editor cannot write, and keyboard input immediately reaches the
new binding if the old editor held focus.
Exercise a resolved scope that points to a missing schema property. Keep an
accessible, nonediting focus target at the occurrence while it shows the
ordinary unavailable-control message. Restore a supported scope and verify
keyboard input reaches it without another click. If another field was already
focused, the unavailable control should leave that field's focus alone.
Also supply a non-string scope in a later rule after an earlier rule selected
a valid binding. Verify the later scope produces a diagnostic, the earlier
binding is still displayed and read-only changes take effect on that update.
When a compact cell swaps editors, use the row and column path supplied by
the table. Exercise two rows with different current values and an overlay
that attempts to change the scope as well as the editor. Verify the editor
change is local to the matching cell and a subsequent edit writes to its
original column.
Resolve effective cell options before choosing between the inline editor
and composite presentation. A detail dialog belongs to the bound cell
and its effective detail target. If the target changes while the dialog
is open, discard its isolated draft and return focus to the replacement
presentation if the dialog held it. Check that neighboring rows keep their
own presentation and data.

## Collection key snapshots must preserve literal keys

Do not identify a collection's keys by joining them with a delimiter. JSON object
keys may contain that delimiter, including escaped NUL characters: `["a", "b\u0000c"]`
and `["a", "b", "c"]` produce the same NUL-joined string. Use a lossless snapshot
(such as JSON encoding of the key array) or compare the arrays structurally.
Otherwise replacing properties can retain stale editors or miss pagination changes.

Acceptance: replace those two key lists at the same control path, check that every
new property is rendered and removed properties disappear, and verify that adding
an item selects its page.

## Template subscriptions and runtime bindings

Template subscriptions must follow replacement of the whole data value as well
as edits inside it. Property names are literal keys: `a.b` and nested `a.b`
are different dependencies, and primitive or null roots still need updates.
Use the framework's subscription/snapshot mechanism rather than a render-time
mutable path tracker that can retain an obsolete object or miss primitive reads.

Keep a compiled template's identity tied to its authored source. Changing runtime
bindings, including a stricter URL policy, must update the rendered output without
remounting unchanged controls or losing their unsaved drafts. A stable component
with context/props can carry current bindings without exposing speculative render
writes through refs shared with an already committed tree.

The `template-data-subscription-replacement` and
`template-policy-update-preserves-draft` vectors are framework-neutral acceptance
cases. A renderer adapter must execute them before reporting support.

## P20 — File operation feedback follows committed data

**Trap:** Publish a rejected file's size or a failed read as an owned validation
error while retaining the previous valid attachment. The form then becomes
invalid because of data it never stored. Conversely, accept an out-of-bounds
file with restriction disabled and show only transient local feedback.

**Behavior:** Reject a restricted size-invalid selection before reading, keep
the committed value and its validity, and show a local warning. A read or
conversion failure likewise preserves the committed value and shows a local
error. An unrestricted file that is successfully stored with a known invalid
original byte size contributes an owned size error in ordinary fields and
compact table cells, including when `propagateErrors` is false. Pending reads participate
in command validity; imported encoded values have no inferred byte-size result.
If a native progress dialog sends delayed visibility notifications, keep the
active file read authoritative. A platform read failure or quick success must
close the progress dialog and settle pending validity. Never let an old open
notification reopen settled progress. Associate native dialog notifications
with the read that opened that dialog. A delayed close from a failed or
replaced read must leave the next read pending. Native chooser dismissal and an empty chooser result preserve all committed
attachments and feedback. Cancel in the progress UI stops the active read,
settles pending validity and preserves the committed attachments and their
owned errors. Check the field and the form's error count while the chooser or
replacement read is still active. A saved size error stays visible even when
the form reports pending work. Unexpected platform abort follows the
failed-read contract.
A platform error can also occur before the chooser opens. Catch it at the
adapter boundary, settle the pending request and keep the previous attachment
and its validity. Check that the user can retry and that the error stays
with the file control. See `file-chooser-launch-failure` in the
[behavior vectors](../conformance/behavior.json).
A batch with neither accepted files nor a rejection preserves any preceding
operation feedback. An all-rejected batch can replace it with a new warning.
While a read is pending, update an unrelated field through a host that retains
the attachment target. Let the read finish and check that the replacement
writes to the current document without reverting the unrelated update.
Repeat with an explicitly replaced document, or with rows containing equal
attachments that move across indices. The obsolete callback must not write
to the newly bound field.

Switch the host form to read-only and deliver a previously queued picker or
removal action before the field redraws. Read the current host permission at
the action boundary. An open request settles without changing the saved
attachment, and a queued activation leaves the chooser closed.

With a schema media-type hint and an explicit empty `accept`, choose a file
whose media type differs from the hint. A stored data URL or data URI uses
the selected file's metadata. Use `application/octet-stream` when metadata
is unavailable. The filter and stored media type do not validate the bytes.

An owned file-size error follows the retained file's current array index.
When the host reorders the list, reconcile the known byte-size result against
the committed values. Keep host errors at their original paths and discard size
results for removed files. See `file-size-error-follows-current-position` in
the [behavior vectors](../conformance/behavior.json).

Start with an imported attachment, then select an oversized file that encodes
to the same value while restriction is disabled. Only the newly selected
occurrence reports a size error. Move it and remove it while retaining the
imported copy. The error follows the measured occurrence and disappears
when that occurrence is removed.

Update a sibling field through the host after an unrestricted file is
stored with a size error. Check that the scalar or array field retains its
owned error and any local operation feedback. Then explicitly replace the
document with the same encoded attachment and verify that local size
evidence and feedback are retired.

Clear a file-valued dynamic property whose schema has a nonempty default.
The key remains editable and the picker shows no attachment. For raw Base64,
also attach a zero-byte file and verify that its empty payload still appears
as an attachment. Use a distinct stored value for the cleared field.

**Check:** Dismiss the chooser with a scalar attachment and a populated array.
Check for zero data writes and the same attachments, feedback and validity.
Then invoke explicit Clear or Clear all separately. Reject an oversized replacement and
fail a later read; verify the original value and validity remain, with warning
and error feedback respectively. Then turn restriction off, store a size-invalid
file, and verify its owned error joins host errors without replacing them.
Also complete or abort a controlled platform read while progress is appearing;
verify progress stays closed after settlement, the correct value is retained
or committed and the form can be operated again. Fail a read and start a
retry as its native progress dialog closes. Deliver the old close notification
after the retry starts. Check that the retry stays pending with the original
attachment, produces no premature write, and commits exactly once when its
read completes. See `file-read-progress-retry-ownership` in the [behavior
vectors](../conformance/behavior.json). The `file-read-progress-settlement`
vector covers other progress and cancellation transitions.
See [file control](../examples/file-control/README.md).

Select an oversized file before two eligible files in a restricted batch.
Verify that the reader receives only the eligible files and the form
appends them with one write. In a separate batch, fail a read after an
earlier file has been read. Check that no files are appended, pending
validity settles, and the failure is visible.

Verify the filter in the chooser itself. A schema MIME type can be carried
through renderer options without reaching the system picker. Use a file
extension override, then set `accept` to an empty string and confirm the
chooser stops applying the schema filter. Check the platform's supported MIME
types and extensions separately from content validation.

## P21 — Imported choice errors belong to their item and field

**Trap:** Keep an out-of-domain array value visible as a pill while displaying
only errors reported at the array path. Validators report an invalid member at
the member path, so the field appears valid even though the document is not.

**Behavior:** Preserve the incoming value and its removal action. Mark the
specific invalid pill and expose its translated item error at the field. Keep
array-level constraints, such as `minItems`, alongside item errors. Schema
errors follow the form's validation visibility mode; host additional errors
remain visible. Removing or correcting the member clears its marker and message.

**Check:** In the [array choices](../examples/array-choices/README.md) example,
the imported `Fax` value remains visible but is marked invalid because the item
schema offers only `Email` and `SMS`. The other pill stays unmarked. Removing
`Fax` clears that item error without changing other array fields.

Invalid token outlines must remain visible on all four sides inside clipped or
scrollable multi-select containers. An outer box-shadow ring can be clipped at
the top and bottom; use an actual border or an inset outline, with the native
error color. Reserve the same border space on valid tokens to avoid size shifts.
Visual acceptance: the imported `Fax` pill has a continuous error-colored
outline around its rounded perimeter while `Email` remains unmarked, including
when tokens wrap or scroll.

## P22 — Portable actions require host registration

**Trap:** Render a Button from the shared UI schema and assume its `action`
name changes application state by itself. A dispatcher that accepts the event
without registering the command makes the button appear active but ineffective.

**Behavior:** Keep the action name and parameters in portable JSON. The host
registers the command and updates the form-level locale or theme state; the
renderer only dispatches and awaits the action. Scope the form surface and its theme
tokens together, so a light form stays readable in a dark application and vice versa.
Preserve any example-specific handler before applying a host fallback.

**Check:** In the [Job application](../examples/job-application/README.md),
activate Bulgarian and English and observe the form labels switch both ways
while the application language stays unchanged. Toggle theme twice and observe
the form return to its original mode while the application theme stays
unchanged. Check readable text and controls for both dark application/light form
and light application/dark form. Run these checks with direct
renderer and webcomponent hosts where both are supported.


## Experimental dynamic overlays: dispatch is only one consumer

Resolving an arbitrary extension option does not give a standard renderer a new
feature. Interactive examples should show supported presentation properties; keep
unconsumed extension payloads in resolver tests or explicitly identify their
custom consumer. Use catalog keys for visible prose and display bound technical
values separately when they do not need translation.

Capture actual focus ownership before replacing an editor, rather than retaining
the last element that ever received focus. React's pre-commit snapshot lifecycle
can capture that ownership before DOM removal; after commit, transfer only when
the old editor is disconnected and focus has not moved elsewhere. Pure resolution
caches may reuse immutable results, but must not publish form writes or committed
subscriptions from a speculative render.

Nested `$dynamic` metadata is not an instruction to the parent overlay walker.
Preserve it in object-valued detail slots as well as child arrays; resolve it only at the child
occurrence, either for dispatch or a parent reader using that same occurrence context. A detail may be reused in several rows, so
premature resolution can freeze the parent's item into every child. Exclude such
metadata from the parent's dependency inventory. Cells often receive an already
resolved data path, unlike Control renderers: do not append the scope twice when
constructing their `value` environment root. In a typed adapter, carry a compact
cell's authored overlay into the generated Control metadata. Leaving it in
ordinary cell options bypasses the overlay resolver and can miss a live
readonly update. Test two rows with different bound values and permissions. Array snapshots must reject indexed
getters without executing them, just like object snapshots.

A nonvisual aspect can resolve an element and delegate to the normal renderer,
but a parent may already have read its child's label or sizing. Share the same
per-occurrence resolution service with those parent consumers. Do not identify a
child by its evaluated label, or cache effective detail values solely by the shared
authored UI object.
Parents that inspect descendant scopes, types, or labels need an effective structural
view before making their decisions. This includes conditional detail filtering,
error summaries, data/validation indicators, tuple placement, card presentation,
and template inputs. Traverse structural `elements`, not arbitrary extension objects
or uninstantiated `options.detail`. Resolve a detail at its actual object/row path;
never reuse an outer row's item context for a nested collection. Preserve the
parent's filtering when dispatching that view rather than reconstructing the
unfiltered authored tree. Keep authored category/slot lookup identities separately
from effective presentation properties. In a typed Group, update the slot-owner
references when projecting children so header and footer Labels stay in their
authored regions. For a hiding rule or width overlay, verify the parent
recalculates occupied space and the unaffected editor retains focus.

When an overlay replaces a child array, let the parent consume the replacement
before it assigns slots or dispatches children. Retain surviving editor
occurrences when their positions change. Check a Group with a header and
footer assigned in the child array. Replace the header, insert a
child that has its own overlay, and move a focused editor past it. Clearing
the overlay should restore the authored order and close removed editing
sessions.

When an overlay changes a supported layout type, keep the original occurrence
as the owner of the focus handoff. Match the previously focused field by its
bound path and authored identity inside the replacement. Test a focused field
that comes after another editor and a Group disclosure so the first focusable
node cannot accidentally satisfy the check.

When a dynamic Categorization replaces its child list, track the selected
panel and focused header independently of their index. Preserve a surviving
unnamed category when its authored occurrence is unambiguous. Exercise
insertion, removal and an empty list, including focus inside the removed
panel. A user-closed accordion stays closed when the list returns.

Proposed acceptance: move a child's scope from an absent conditional field to a
present invalid field; the child must remain visible, its indicator must count the
new field's error, and dispatch must use the same scope. Change an external label
again and retain the same editor instance. Reuse one detail in two rows and verify
that their item-bound labels remain distinct. A template must read the effective
child label through its original authored slot name, including after external
replacement. These are acceptance scenarios, not a claim of execution by every
adapter.
 Same-component updates need reactive props; a different
selected component replaces only that subtree, discarding its local uncommitted
draft under §11.7. Internal editor replacements follow the same policy.
For a numeric input, typing `1e` may already have committed the valid prefix `1`;
the discarded draft is the incomplete suffix, not that committed value. Test
against the last committed form data rather than assuming it is the value from
before typing began. A slider's thumb is an editor focus target even when its
control exposes no native text input.

Proposed acceptance: in the [two-form playground](../examples/dynamic-playground/README.md),
change the plan label, switch automatic/radio/automatic, and toggle readonly. The
preview data and unrelated name editor survive; the configuration form remains
editable. Repeat with an uncommitted edit, IME and permission revocation before
claiming lifecycle support. These are adapter acceptance criteria; each
renderer/host combination needs its own evidence. See spec §11.7–11.10.

The playground's External JSON editor needs a text draft and a last valid
object. After entering invalid JSON, change a configuration control and verify
that the preview sees the changed settings, extra external namespaces survive,
and the invalid draft stays available for correction. Switch examples and
verify that returning starts a fresh session.

## Dynamic replacement and message fallback

Deep merging a new discriminated object can retain an old discriminator or condition.
Use a complete descriptor value such as `literal` or `bind` when changing
rule/detail shapes. Authored objects patch existing keys; descriptor results
replace their target completely. Literal payloads are not recursively evaluated. Check a complete
replacement for generic JSON safety before installing it; semantic target
validation belongs to the renderer or UI-schema validator. Changing an i18n prefix also requires changing
its fallback message. Empty prefixes are not translation opt-outs; use dedicated
keys for host text rather than allowing the supplied text to become a lookup key.

### Keep external input separate from dynamic activation

`external` is host data, available to template context even when overlays are disabled.
Only `config.jsonformsExtended.dynamic.enabled === true` activates overlays. Trusted
callbacks additionally require the exported `TRUST_DYNAMIC_FUNCTIONS` symbol at
`dynamic.trusted`; never accept a JSON flag or a lookalike symbol. A transparent
aspect may stay mounted while disabled, but must delegate without evaluating metadata.

### Lazy evaluator boundaries must survive bundling

A dynamic import does not guarantee a lazy bundle: package-based manual chunk
rules can merge the evaluator with an eager loader. Inspect the emitted static
import graph and keep expression runtimes out of eager package chunks. Retain
snapshot validation; avoid repeating pure resolution instead of bypassing the
JSON-safety contract. Share results only for identical authored elements and
referenced inputs, including trust and evaluator readiness.

Proposed acceptance: no evaluator request while disabled; concurrent activation
shares preparation; initially enabled forms do not mount editable fallback
editors; live activation retains draft state; disabling or disposing during load
ignores stale completion; failure is visible and reactivation retries. Check that
a cached pre-preparation failure is not reused after preparation succeeds.

### Parent tester inputs and the static fast path

Resolving structural children only inside a selected parent cannot affect its
selection. A parent tester that checks child types must receive the effective
structural view before ranking. A nonvisual aspect may need to recognize metadata
on descendants even when the parent has none. Bypass its immediate redispatch
without bypassing the children, including when activation is disabled and the
children still carry authored metadata.
When host registration crosses into a different runtime, preserve the resolved
child tree in the tester's input. Check that the selected renderer sees the
same effective children as the tester.

Cache metadata-presence checks by immutable UI identity. An unchanged static tree
must not repeatedly traverse descendants, snapshot environment roots, evaluate
expressions or subscribe its resolver to unrelated external inputs. A new authored
object gets its own presence result. This is a constant-time fast path after an
initial scan, not a claim of literally zero execution cost.

Proposed acceptance: a categorization with no own overlay has a child whose type
changes dynamically. Parent selection must follow that effective type. Preserve
drafts for label-only changes; switch only the selected parent subtree when its
tester result changes. Reuse the same detail for distinct rows, then reorder them
and verify independent selection. These scenarios supplement the parent-reader
acceptance cases above.

## Null checkboxes use the third mark for invalid data

Check explicit null, an absent property, and an imported non-null value
in the same form. The checkbox marks should be checked, unchecked, and
indeterminate. The last mark must also be exposed as mixed in browser
accessibility. Put the authored label beside the checkbox and feedback
below it. Localized state descriptions can supplement the accessible
checkbox without adding a second visible label. Verify that opening the
form preserves all three values and that activating the indeterminate box
writes explicit null while clearing a checked box removes the property.
Read the required and type messages from their own checkbox controls in the
browser accessibility tree. A message drawn below a canvas checkbox may
appear as separate text with no association to the input. Switch locales,
repair both values, and clear the required declaration to verify that only
its current message returns.

## P23 — Input adornments are content, not component props

**Trap:** Pass a portable icon object directly to a UI library's string-only
prefix/suffix prop or concatenate a unit into the stored value. Rendering an
adornment beside a separately bordered input makes it a neighboring layout
element rather than part of the field. Putting a start adornment between the
picker or swatch and its input, or placing it on top of a color, cron, or
duration trigger, reverses or obscures native controls. An end adornment can
likewise cover clear, dropdown, picker, reveal, validation, or browser number
stepper controls. Reserving only text padding does not prevent an absolutely
positioned clear button from covering an end icon or suffix text. A native
select's browser-drawn arrow can stay at the physical edge even after the
value receives extra end padding; a separate combobox trigger can do the same.
A tooltip rendered inside a clipped field wrapper may appear as a thin sliver
instead of readable help.
An inline tooltip trigger can add a line below a dropdown when only its Clear
button is absolutely positioned. Anchor the tooltip to the visible Clear
button and center that button against the dropdown trigger.

A wrapper that measures padding already adjusted for adornments can add space
on each hover or focus render; animating that padding makes the value slide.
Focused field layers can hide the start icon. Putting conditional Clear between
the input and a persistent reveal button or picker trigger leaves a gap when
the slot is empty. Making clear permanently visible on date, date-time, or time fields can
also change the control's usual hover/focus behavior. Mixing a text
multiplication sign or a filled action button with the UI library's clear icon
makes numeric controls look like a different action from text and temporal
controls. A tooltip that extends
beyond the viewport can toggle horizontal scrolling and make the whole page
appear to shake.
An independently styled dark tooltip can ignore the renderer family's theme
and become illegible in dark mode. Guessing native field parts from CSS class
substrings such as `start-` and `end-` can move an unrelated positioned element
or miss a library control after a class-name change.

**Behavior:** Normalize a literal string, object, or object array. Resolve each
object's independent translation prefix; map semantic icon IDs locally and
preserve the localized accessible label and focusable tooltip. Compose content
at the logical input edge without changing parsing, storage, focus, validation,
or built-in controls. Decide support from the actual text-entry surface, not
only `type: string` or `format`. Time, duration, cron, password, color, masked,
and editable choice inputs can qualify; a segmented OTP, code editor, or other
composite needs a coherent outer field boundary before it can qualify.
Normally put start before native leading icons and end after native trailing
icons. Reserve separate, stable space for the value, leading triggers, trailing
actions, and adornments; account for the browser's number stepper as well as
renderer-owned controls. Move a choice arrow or trigger into that reserved
space; padding the selected text alone does not move it. Keep tooltip content
unclipped and within the viewport. Preserve the renderer's normal clear
visibility policy: if clear appears on hover or focus, do not make it
permanently visible when composing adornments. Use the same UI-library
clear icon and neutral button treatment across comparable field types,
including numeric and temporal inputs. Give icon-only picker triggers and
clear buttons visible tooltips as well as accessible names. Translate those
tooltips with the active locale, including after a live locale change. When
actions share the trailing edge, place persistent actions before conditional
Clear in visual and keyboard order. Put any space reserved for Clear after
those actions and before the end adornment. Keep informational content visible while
the input is focused and edited. Follow a UI library's established slot order where applicable while
preserving familiar placement and operability. Unsupported editor variants
should report a capability gap rather than silently dropping adornments.
Use the family's tooltip treatment and theme colors. Identify native parts
through stable library slots or explicit renderer integration where available;
verify positioning after a library update.

Give a text prefix or suffix its intrinsic width before allocating the
remaining space to the editor. Reserve a small logical gap on the side facing
the editor or neighboring action. Without it, a prefix such as `ID` can look
like part of the value. Keep the gap when Clear appears and mirror it in
right-to-left writing. Layout spacing avoids introducing literal whitespace
into the visible value or the accessible name. A native slot sized to the minimum width of its
contents can otherwise wrap a short word one letter per line when the text
allows arbitrary breaks. For a positioned picker or reveal button, give one
element ownership of the positioning. If the UI library positions the button
and the adapter adds a positioned wrapper, inheriting both offsets can move the
icon over the value or below the field. Verify the final bounds in packaged
themes as well as the source preview.

**Check:** Use [input adornments](../examples/input-adornments/README.md) in
both locales and writing directions. Edit, clear, reload, focus the help icon,
and compare saved JSON before/after a locale change. An icon mapping miss shows
its localized label. Date/time/date-time, duration, cron, and color start
adornments sit outside their picker icons, swatches, and triggers. Password
reveal/clear, choice arrows, and number steppers remain visible and operable
before end adornments unless the library's standard slot order applies. On a
number input, hover to show the browser stepper, increment and decrement, then
use clear: the stepper and clear must have distinct hit targets. Typed text,
picker edits, and reveal toggles retain their original data and focus
semantics. When a temporal picker cancels and reopens in the
same frame, the field path, value and open flag can all look current. Bind
picker actions to the opening or step that produced them. Test the queued
selection, confirmation and dismissal against the next opening. Repeat for
Cron and Duration when permissions change before the UI recomposes and when
the host replaces the document with equal data. Compare value, adornment, picker, stepper, and clear-button bounds
at rest, on hover, during focus, and while editing; none should jump,
disappear, or overlap. In particular, check the start icon while typing,
suffix text and icons when clear appears. On regular passwords and segmented
verification codes, compare the input-to-reveal gap with Clear visible and
hidden. The gap should never include a slot for Clear. Check a regular password
field with and without authored adornments. The plain field needs to enclose
reveal within its own input chrome even when there is no adornment frame.
Test both a native select arrow and
a separately positioned combobox trigger with an end adornment; the text,
arrow, clear action, and adornment need distinct hit areas. Check that a
closed custom Select shows its indicator at rest, including when Clear is
hidden. A headless trigger may supply the combobox role and keyboard
interaction while relying on the styled wrapper to supply the chevron. On date,
date-time, and time controls whose clear is normally conditional, verify that
it is hidden at rest, appears on hover or focus, and remains keyboard
accessible. Check picker and clear tooltips in both supported locales and
after switching locale while the control remains mounted. Compare the rendered
clear icon and button treatment on text, number, integer, date, date-time, and
time controls. Tooltip hover must leave
document width and horizontal scroll unchanged. Inspect the rendered field,
not just DOM order or declared padding, since browser controls and component
styles can change the actual positions.
Check tooltip contrast in light and dark themes, and verify that start/end
spacing does not move unrelated positioned controls.

## P24 — Popup actions keep their distinct meanings and fit the viewport

**Trap:** Put a duration unit's remove action inside its numeric input, where
it reads as “clear this number,” or align a separate remove button against the
label rather than the input. Let different unit-label widths change the
adjacent input width from row to row. Give the button the same visual
treatment as a value clear action. Apply a small fixed maximum height to a
duration popup so it scrolls even when the viewport has room. Omit the clear
action from the cron popup's Expression field while providing it on other
fields, or show clear permanently or for an empty value. Hiding a conditional
clear button with CSS visibility also removes it from the accessibility tree
and keyboard focus order, so focusing the button cannot reveal it. Style
Cron Apply as a secondary action while the comparable duration popup uses the theme primary
action.

**Behavior:** A duration Remove unit action removes that component from the
staged duration; it is separate from clearing the whole duration or editing a
component's quantity. Present number, unit name, and remove action as one
aligned row, with consistent numeric-input and unit-label columns across all
rows, the remove action outside the numeric field, and an accessible
unit-specific name. Preserve the final-unit restriction and Apply/Cancel or
immediate-update semantics. Size popups from the space available above or below
the trigger; allow vertical scrolling when content genuinely exceeds that
space. A cron popup input, including Expression, offers its own clear action
when it contains text and the field is hovered or focused. Keep that action
keyboard reachable while it is visually quiet at rest; focus must reveal it.
Clearing that draft uses the same validation and commit rules as typing into the field. Give the
Cron Apply action the theme primary treatment and Cancel the secondary
treatment, consistent with other popup editors.

Cron picker rows should identify each field visibly, including the raw Expression
editor. Give selectable time fields a compact summary of chosen values, a
scrollable list for long ranges such as seconds and minutes, and a separate
clear action that returns that field to Every. Multi-selection must keep the
list usable across successive choices and preserve unrelated expression fields.
An accessible name alone does not explain an unlabeled raw expression box to a
sighted user. Native library styling may differ, but the row labels, selected
summary, clear meaning, and draft behavior should agree across renderers.

When a color field combines a swatch trigger and a text editor, use a shared
field boundary. A trigger positioned against the label or help wrapper can
drift below the input. A compact theme can also make the field shorter than
the trigger. Check the trigger fits within the field, including on narrow
screens, and reserve text padding when positioning the trigger over the input.

A color picker should expose a labeled Clear value action at the bottom of
its app-owned panel when a value is present and clearing is allowed. It must
use the same empty-value contract as the field-level clear action. After
clearing, its channel and alpha inputs should show no stale value. Changing the
channel view alone must not commit a fallback color; the next deliberate picker
edit can establish a new one. Opening the
field's picker should reveal the color-selection controls immediately; a large
native color-input swatch inside an app popover creates a second dialog when
activated. A browser-native color dialog cannot host application buttons, so a
renderer that needs Clear value in the picker should use an app-owned spectrum
and controls in that single panel. A renderer that uses a native dialog instead
must expose clear separately and record that platform limitation.

A composable picker may normalize an unset or invalid value to a default color
when it mounts. Keep that preview inside the picker until the user edits it;
opening the panel must not overwrite the form value or clear an invalid imported
string. Bind channel-view changes separately from the configured save format,
and use the shared parser and serializer when a selection is committed. If a
separate alpha field makes the picker hide alpha in its hex field, keep the
alpha field visible and preserve its value through view changes.

An open flag cannot distinguish a dismissed Color picker from a later opening
on the same field. Check opening identity, document occurrence, and live edit
permission before processing queued swatch, slider, channel, or clear actions.
Use the currently accepted value when the picker emits another edit before the
next repaint. Dismissal retires pending callbacks and unfinished channel drafts.

Picker fields sometimes keep separate text drafts. Changing a swatch or
slider can then update the stored color while an older numeric draft remains
visible. Synchronize these drafts after a deliberate picker selection or a
replacement from the host. Preserve the caret and text while a user is
typing. Check the next accepted edit as well as the displayed value, since a
stale channel must not be used to calculate the next color. See
`color-picker-channel-synchronization` in the
[behavior vectors](../conformance/behavior.json).

Keep the picker compact when the number of visible channel fields changes.
Use the existing spectrum width to guide the channel row. Preset swatches are
optional. In a picker with a compact channel row, cycle through HEX, RGB and
HSB at both desktop and narrow widths. Check that the spectrum and popup keep
their width, that the fields remain readable, and that opacity and Clear remain
reachable.

**Check:** Open empty and invalid imported colors, then switch HEX/RGB/HSB
views without editing; stored data must remain unchanged. Change a channel and
verify the configured save format and alpha survive. Reopen the picker and
confirm that its initial view matches the configured format.

**Check:** Open a duration with at least two units. Compare the numeric input
and Remove unit button centers; compare the input right edges and label start
edges across rows. Activate Remove Hours and verify that the draft loses the
hour component, while committed data changes only at the configured commit
step. Confirm that the X is visibly outside the input and
remains distinct from the whole-value clear button. On a tall viewport, a short duration popup
fits without an internal scrollbar; on a short viewport, its actions stay
reachable by scrolling. In the cron popup, focus and hover the nonempty
Expression field, clear it, and verify the draft becomes empty while the
committed value follows the configured Apply/Cancel or immediate mode. Check
that an empty Expression field has no clear action. With a nonempty Seconds
field, locate its reset action by accessible name before hover, focus it from
the keyboard, and verify that it appears and resets only Seconds. Compare
Cron Apply with Duration Apply and confirm both use the theme primary button treatment.
Select two minutes in succession from the scrolling choice list, confirm both
appear in the compact summary and draft expression, then clear Minutes to
Every without changing the other fields. Check that Expression has a visible
label in both populated and empty pickers.
Open a populated color picker and activate the footer Clear value action;
verify the stored property is removed. Repeat with an empty value, clearing
disabled, and a readonly control; the footer action must be absent or disabled.
Activate the field's picker and verify that saturation, hue and channel editing
are usable immediately, without activating another swatch or opening a second
dialog. Use pointer and keyboard editing, then clear from the same panel.
Test the footer action and the color-selection surface through each renderer.


## Clearing a dynamic property keeps its editor

Dynamic rows are discovered from keys present in form data. Delegated controls
that map an empty input or clear action to undefined can therefore remove the
row through the form core update handling. Communicate dynamic-property context
to the delegated editor and preserve the property at its exact path. A cleared
string stores an empty string even when its schema has a nonempty default.
Apply the same rule when literal keys require isolated editors. Nested declared
fields keep their ordinary clear semantics. Delete remains an explicit action
on the containing object.

Proposed acceptance cases are described in the
[additional-properties walkthrough](../examples/additional-properties/README.md).
Host execution is required to establish renderer support.


## Adapter boundaries must retain operation semantics

A native component adapter can render a shared feature successfully while omitting
its operation policy. Reimplementing Button activation can lose script permission,
ActionEvent normalization and pending-promise semantics. Supplying a grid frame and
icons without the deletion-policy adapter can silently skip confirmation for a
batch. Compare real registry interactions across renderer sets, including the host
callback and stored data, rather than treating shared factory unit tests or example
mounts as evidence that the adapter wired those behaviors.

Primitive status is another adaptation boundary. A switch has no indeterminate
state, so expose a localized, associated description for unset and invalid values.
A null control distinguishes explicit null, absence and an invalid imported value;
it must not normalize any of them merely by mounting. Preserve these distinctions
in cells as well as ordinary controls. A null checkbox can show all three states
without a second visible caption. Place the authored label beside the checkbox
and keep additional state descriptions available to assistive technology.

Proposed acceptance vectors are `adapter-operation-policy` and
`primitive-presence-presentation` in `conformance/behavior.json`. They require host
execution; adding the vectors does not certify a renderer. Exercise a pending Button
action, a disallowed string script, cancellation and acceptance of batch deletion,
and external primitive data replacement through each real renderer registry.


## Literal content in Markdown code

Substitute a value containing backslashes, backticks and link-like text
inside authored inline code. Repeat with a line that matches the closing
delimiter of an authored code fence. The value stays readable as code
and only links authored outside the code are interactive.

## Markdown reference identifiers must be authored

Use `[Open][{id}]` with `id` resolving to an existing reference key and
`[{name}]: /target` with `name` matching a shortcut link. The substituted
identifiers must remain literal, with an interpolation diagnostic and
no link created from either one. Check that `[{title}][fixed]` still
uses the authored `fixed` definition and shows the substituted title.

## Mixed tree row visibility and detail selection

Select a primitive, hide primitive rows, and verify its editor stays open.
Remove the selected property through the host. Its nearest surviving parent
becomes the selection and stays selected if the property is reintroduced.
Also collapse the root, apply a nonmatching search, and use a View action
in the detail panel. The search remains active. Clearing it reveals the
selected row with its ancestors open.

## Host styling markers must not change content

**Trap:** Insert tracking characters before Markdown parsing and assume they
cannot affect delimiters. Compare only plain text, losing a changed emphasis
node or link target. Require HTML spans from a canvas renderer, or derive
styling names from translated strings or data paths. Treat the host's false
as a permission gate, or use boolean OR merging and lose a Label's explicit false.
Treat any bare identifier as a declared parameter, or retain an implicit text
`locale` variable from an earlier contract.

**Behavior:** Treat parts and named substitution hooks as optional platform
integrations. On HTML, normalize authored part tokens onto existing layout
slots; root and direct dispatch without slots do not acquire wrappers.
For split layouts, select the existing pane allocation wrapper. Some native
Pane components do not forward arbitrary HTML attributes. Verify the actual
emitted `data-part` on the pane rather than assuming a component prop reaches
the allocated DOM element.
For Label substitutions, preserve the parsed structure as well as text and URL
policy. Internal boundary markers must never leak, corrupt user characters,
or reach URL validation. Fall back to unmarked Label output when equivalence
cannot be guaranteed. Resolve the Label's own boolean before the host default,
then false. Omission inherits; local false disables a host true and local true
overrides a host false. Ignore a non-boolean local value as omitted. Only declared
parameter keys are eligible for markers. Text cannot read host locale implicitly:
pass it through a parameter expression. A declared parameter named `locale` is
valid and eligible; undeclared `{locale}` reports an unknown variable and gets
no span. Declared names such as `optional` and `string` can coincide with
CEL built-in declarations. Honor the declared parameter in value positions
without disabling callable built-ins, poisoning unrelated expressions, or
exposing internal binding identifiers. Use the exact `styling-eligibility`
input, including its null `optional` value. Disabled hooks skip tracking and extra parsing. Native
callbacks and annotated ranges are optional; a documented no-op preserves the
form's meaning and is not evidence of marker support.

**Check:** Run the `styling-*` vectors in `conformance/behavior.json` through a
real adapter. Compare on/off output after removing only generated spans, with
punctuation near emphasis, adjacent/repeated values, code, line breaks, literal
private-use characters, safe and refused URLs, and translated parameter order.
Check all local/host true, false and omitted combinations, then change the
host default and remove a local override while mounted. Check non-boolean local
input against host true and false. With the data-access gate closed, change the
host locale: explicit `language` and `locale` parameters update and can be marked;
undeclared `{locale}` is diagnosed with hooks both enabled and disabled. Check nested slots,
root and region dispatch, invalid tokens, and unchanged accessibility and interaction. Exercise a documented canvas no-op separately.
These are acceptance inputs; this repository does not execute renderer tests.


## Conditional requiredness belongs to the object, not the layout widget

**Trap:** Update required indicators only for generated object Controls, or
re-evaluate against document-root data when a layout is reused inside an object
or array item. Treating requiredness as visibility hides base fields. Flattening
all conditions into the validation schema changes document validity.

**Behavior:** Project the current object's presentation once at its owning
Control or layout entry. All descendant layout containers use that projection;
base fields stay visible while their conditional required indicators change.
Entry-local false overrides the global default for that layout subtree. Nested
object Controls and array items have independent boundaries. Host form instances
also remain independent even when their data paths are identical; an isolated
editor must not inherit the enclosing form's disabled projection. Data path alone
does not identify an object boundary: reset inherited state wherever an independent
host form begins. Ignore descendant layout/Category options in both directions.
Filter Group header, footer and cover field bindings using the same decision as
the body, without entering Control details. Preserve authored placement, UI rules,
unbound region content, empty containers, existing layout slots and inactive data;
validate the original document. Whole-value code/custom editors receive the
original schema, while object field editors may reuse the projection. Do not
infer the editor's role solely from scope "#".

**Check:** Run the conditional-layout vectors through each actual renderer
registry, across vertical/horizontal/group and categorization variants. Toggle
the discriminator by editing and external data replacement, with validation on
and off. Check base-required fields, branch-only fields, retained values, local
opt-out with an explicitly enabled nested layout, and the reverse conflict.
Exercise Group regions, an emptied plain layout with a part marker, a same-object
code editor beside projected fields, nested objects and distinct array items.
Mount an independent form inside an opted-out outer form at the same root path
and verify that the inner form can enable projection. Keep authoring validation tests
and proposed behavior vectors separate from executed renderer certification.


## Splitter variants inherit layout rules

A splitter still owns its layout-level rule. Exercise that rule separately
from the rules on its panes. Hide the splitter and check that both the editors
and the separators leave the layout. Disable the splitter and check that its
editors are disabled and its separators remain visible without resize actions.
Toggle the condition back and verify that editing and keyboard resizing are
available again in both orientations.

## Splitter roles follow the physical separator

Resize the mixed-value tree, enter a search, and narrow the host until the
tree and detail stack. Reflow the existing panes so the search, selected
node, and editor survive. Restore the adjusted divider position when both
panes fit again.

Apply keyboard steps and pointer deltas to the displayed pane size. A
stored proportion can fall outside the live bounds after the host narrows.
Beginning from the stored value can swallow the first resize gesture.
Drag a pane a short distance toward a larger size while it is displayed at
its minimum and verify immediate movement. If the accessibility API accepts
numeric targets, check that NaN and infinity leave the pane unchanged and
that the next valid command still works.

A horizontal split has a vertical separator. A horizontal separator belongs
between stacked panes. A canvas accessibility layer can expose range values
while assigning its default slider role and slider keyboard behavior.
Verify the browser role, orientation, accessible name, and live range
position. Focus the handle and exercise its physical arrow keys in both
directions, the orthogonal arrows, Home, and End. Repeat for a right-to-left
horizontal split and for the right and bottom row detail placements.
Check that a fixed boundary has no resize action or focus target.

## Conditional filtering must preserve retained editing sessions

**Trap:** Key children by their index after filtering, or by scope alone. A
branch-only field disappearing before a surviving editor changes the first key;
two authored occurrences of the same binding collide under the second. Resetting
an entire splitter to recompute sizes also resets every editor in it. Testing
focus only on the discriminator before the removed field misses this problem.
Stable supplied keys are insufficient if a native container replaces them with
indices internally, or moves retained content between separate title/detail
slots as earlier content disappears. A stable node can still lose its draft if
its local state resets when the whole projected object schema changes. Resolve
draft compatibility from the editor's own occurrence, binding and value type.

**Behavior:** Preserve the identity of each retained authored occurrence across
conditional and ordinary-rule filtering, including Group regions and splitter
panes. Internal keys or occurrence metadata are implementation details, not new
portable UI-schema properties. Keep a surviving editor's focus, draft and pending
write. Recompute pane sizes without replacing unrelated editors. A field's own
binding or renderer change is a separate replacement case. Maintain whole-value
editors' original schemas before renderer selection; object field editors may
reuse inherited projections.

**Check:** Put a conditional field before a retained text editor. Start an edit,
then switch the branch before its write commits. The retained editor stays focused
and its edit commits to the same field. Repeat in a Group header/footer and a
splitter whose pane count changes. Include duplicate occurrences of one binding,
local opt-out and live global toggles. Run conditional projection together with
dynamic scope/type resolution through the real renderer registry. An unchanged
Control's DOM identity is useful React evidence, but functional preservation is
the portable assertion.

Use `conditional-numeric-draft-continuity` to begin an incomplete integer edit
in one of two Controls bound to the same value. Change the branch through a
host update without blurring the active editor. Check the draft and committed
data independently, then complete the number and verify the resulting write.

## Conditional presentation needs a bounded static path

**Trap:** Scan the same immutable schema on every keystroke, clone the entire UI
tree whenever any data changes, or cache projection using only visible property
names. Conversely, caching the projection without checking current conditions
leaves required indicators and overlapping constraints stale. Reusing a
cycle-truncated search result for a different root can hide reachable conditions.

**Behavior:** Cache completed discovery against immutable schema identity (and
reference root where relevant), with cycle-safe traversal. Reuse unaffected
nodes and bounded per-boundary presentation results while active contributions
are unchanged. New schema/UI identities invalidate these caches. Conditions,
requiredness and dependency presence still use current object data. Keep caches
isolated where data and form context affect the result; do not accumulate an
unbounded history of user values. A disabled boundary may retain lightweight
ownership handling without evaluating predicates or rebuilding presentation.
Never sacrifice validator mutation isolation to remove a data copy.

**Check:** Use operation counters to verify that repeated detection of an unchanged
nonconditional schema avoids another traversal. Repeated ordinary edits with the
same branch decisions reuse the presentation; switching between branches that
have the same field names but different requiredness or constraints updates it.
Exercise cyclic schemas, immutable schema replacement, separate forms and repeated
array items. Measure large forms separately: reduced work counts are not a latency
benchmark or a certification of all renderer platforms.

The `conditional-layout-editor-continuity` and `conditional-layout-static-work`
behavior vectors describe these acceptance inputs. Renderer projects record their
executed evidence separately.


## Conditional discovery must use the same schema context as projection

**Trap:** Follow references while projecting fields but overlook them when deciding
whether projection should run. Cache discovery by the referenced schema alone,
although the same fragment can resolve differently in another document. Reject
object-containing type arrays because they are not the literal string "object".

**Behavior:** Discover supported referenced conditions and field-bearing allOf
branches in the original document context. Cache completed searches by immutable
schema and resolution root; cycle-truncated child searches are not complete results.
An opted-in allOf can contribute properties or required names without an if.
Constraint-only branches do not by themselves introduce field presentation.
Accept type arrays containing object at an object-context layout entry. This does
not select a union editor or authorize converting null into an object. Preserve
local opt-out, original validation and unresolved-reference diagnostics.

**Check:** Execute conditional-layout-discovery-reference,
conditional-layout-discovery-allOf, conditional-layout-discovery-nullable and
conditional-discovery-reference-context from conformance/behavior.json in each
adapter. Check stars after object data changes, root-context replacement, cyclic
and missing references, and null/object transitions without data initialization.
These vectors are proposed renderer acceptance cases; fixture validation alone
is not executed renderer certification.


## Conditional omission must not readdress template children

**Trap:** Delete inactive children before assigning fallback names, diagnose a
known inactive slot as unknown, or pass an absent component type to the template
runtime. Fix only the names while leaving a compacted array proxy: an absent
numeric name can still fall through to another child's array index. Looking up
registered template content can also lose the parent projection and requiredness.

**Behavior:** Preserve authored slot identity, names, collision decisions and
occurrence order independently of whether a field is active. Use internal
presentation metadata or equivalent empty renderable slots; do not add an option
to serialized authored documents. Known inactive slots do not mount delegated
controls, activate fallback or emit unknown-slot diagnostics. A reserved inactive
slot is not an active field binding for container data indicators, error ownership
or actionable detail summaries.
A known inactive slot can still contribute
a gap if a generated layout item wraps its empty content. Keep the slot name
registered and exclude that item when calculating normal sibling spacing.
Preserve explicit template wrappers and spacing. Schema identity alone is not an object boundary:
inherit projections only within the same host form and exact data path. Keep genuine typo
and unsupported-syntax diagnostics. Do not globally convert every undefined
component into empty output. Carry projection ownership through registered
layouts. Reusing an input node alone does not preserve focus: moving a live slot
through a detached DOM stage may blur it. Preserve focus/selection for retained
editors, including inside shadow-root hosts, without restoring removed fields.

**Check:** Execute the conditional-template-* vectors and the conditional-template-slots
example through each supported template profile and actual renderer registry.
Cover root and object-detail entry, unnamed and explicit numeric names, named
slots, ordered iteration, duplicate placeholders, collision diagnostics, unknown
names, inactive fallback, dynamic child metadata, null/object contexts and
local opt-out. Switch both directions; check original validation and retained data.
Fixtures and schema tests are not executed renderer certification.

## Native input adapters must preserve the editor contract

A correct parser behind a native widget is insufficient if the widget has
already changed the text. Numeric adapters must retain the original digits
before conversion: `9007199254740993` must not become `9007199254740992`, and
`1.9` in an integer editor must not become `1`. Apply the same policy to cells,
spinners, paste and autocomplete paths. Native UTF-16 `maxlength` is not a
JSON Schema code-point limit; composition must remain local until completed.

Calendar widgets may normalize February 31 or align an incomplete masked value
on blur. Preserve impossible/incomplete text as a local draft; do not let masking
turn it into a different valid date. Test the actual input, blur and picker
confirmation paths independently. Numeric variable-width month masks must allow
all months, including unpadded 2–9. Unsupported token masks should report their
capability and retain usable unmasked entry.

Disabling the picker trigger leaves an already open dialog interactive unless
the adapter retires the picker session. Test both the modal dismissal and a
retained confirmation after permissions change. Keep the target identity
stable when testing live bound and locale changes. Use an explicit replacement
signal when testing a new document containing the same saved value.
In `temporal-bound-literal-owner`, the replacement object describes the
document after a single bound update. Apply that update to the bound's literal
parent while the picker stays open. Use the host's document replacement path
for the separate `temporal-picker-retired-session` case.

Lazy locale loading can change the UI library's provider tree if the locale
becomes temporarily undefined. Keep the provider mounted with an explicit
fallback while the chunk loads. Verify that the real open picker and its
draft survive a locale change in packaged integrations as well as source tests.

Keep the displayed picker draft and the pending Apply value in sync. If a
clock displays an out-of-bounds edit, pass that draft to the confirmation
state so Apply cannot save the previous valid selection. A calendar widget
that deselects its current day on a second click can also bypass Clear
policy. Check the selected-day click through the real calendar when Clear
is disabled.

Test hidden required markers on actual native editors and delegated table cells.
A visual wrapper's `required` prop is not evidence of accessible required state.
Check description visibility and the required marker separately with the
control unfocused. Quoted booleans and null in either local display option
inherit the host's valid Boolean. An explicit local false can hide help
while showing the visual marker. Neither flag changes the accessible
required state or causes a data write. An OTP label printed above the
segments still needs to name the logical editor or its accessible group.
See `control-typed-display-options` in the [behavior vectors](../conformance/behavior.json).
Manual screen-reader and browser geometry acceptance remains separate evidence.

### Quoted numeric steps are invalid configuration

The step option is a JSON number. Do not coerce a quoted number or silently
fall back to `multipleOf` when an explicit invalid step is supplied. Disable
increment and decrement actions, report a localized configuration diagnostic,
and preserve ordinary value editing and the stored number. For the portable
regression case, start at 6 with `multipleOf: 3`, then supply integer `"2"`
and number `"0.5"` as the explicit step. Both actions stay unavailable and the
stored value stays 6. See `numeric-step-invalid-type` in the
[behavior vectors](../conformance/behavior.json).

Also check the precision of the authored number before classifying an
increment. Converting `1.00000000000000001` to a binary number can
make a fractional integer step appear integral. When the adapter cannot
preserve an explicit increment, use the invalid-step diagnostic and keep
ordinary typing available. An unsuitable `multipleOf` uses the existing
type default for stepping and retains its schema validation role.

The arithmetic used to calculate a step may have narrower limits than
the underlying number representation. Check equal increments at
`1e-24` and `1e20`, and check that adding `1` at `1e20` does not
write a rounded value. Near the upper limit, one direction can be
unavailable while the other can still make an exact change.

### A slider's minimum can shift its step grid

Passing schema bounds and `multipleOf` directly to a native slider can put its
steps on the wrong grid. With `minimum: 1`, `maximum: 10`, and `multipleOf: 2`,
a widget that steps from its minimum may display a stored value of `2` at `1`
and emit `3` or `5` on keyboard input. All three odd values fail schema validation.

Intersect authored `multipleOf` values measured from zero with the bounds and
the integer constraint when applicable. For a number without `multipleOf`,
anchor the fallback increment at the effective lower bound. Applying a zero
origin here leaves a range such as 0.1 to 0.9 without any positions. Moving open
endpoints inward by a full step can also erase a valid short interval. Where
the widget supports continuous movement, use representable endpoints inside
the interval. Test Home and End on a closed interval shorter than the fallback
increment. Some widgets snap these keys to step positions, so the upper end
may need a smaller UI increment.

Even when the endpoints and increment are representable, an interior position
can round to a value that the commit handler rejects. With the range 0 to
600000000000 and `multipleOf: 0.0003`, the exact decimal 567355943585.8863
rounds to 567355943585.8864 in JavaScript. Check the whole grid with a bounded
calculation. If the grid cannot be represented, show a precision diagnostic
on the disabled slider or use the numeric editor. A grid with only one value
still needs an explicit commit action. Many native widgets emit no change event
when the thumb is already at that position. Verify pointer and keyboard
activation through the native widget when it stays in place.
Diagnose an empty grid when the authored constraints leave no selectable value.

Check the original numeric tokens before calculating the grid. For example,
rounding an authored minimum of `2.00000000000000001` to `2` can expose a
position below the true minimum. A renderer that cannot preserve the grid
needs the precision diagnostic or the ordinary numeric editor. A stored
value with the same rounding issue is a provisional preview, even if its
rounded number coincides with a selectable position.

Exercise the widget's pointer and keyboard paths separately. A widget may round
pointer input while emitting a raw floating-point sum for keyboard input, or use
different rounding for scientific-notation steps. Normalize widget events to
the exact grid when they differ only by floating-point noise. Verify that a
pointer release or a navigation key can confirm a displayed provisional value
even when the widget emits no change. If the slider previews a stored numeric
string as a number, check the original value when deciding whether the user
still needs to confirm it. For example, Home on the provisional `2` for
`"2"` should commit the number once.

**Adapter acceptance.** Start with stored `2` under the schema above. Confirm
that the thumb shows `2` and mounting causes no data write. Press Home, ArrowRight
twice, and End. The thumb should show `2`, `4`, `6`, and `10`, and every emitted
value should validate. Repeat with pointer input and an off-grid upper bound of
`9`, where End and the right edge should select `8`. Run the check against the
native widget in each renderer family. See the [slider contract](spec.md#slider-control)
and the [numeric controls walkthrough](../examples/numeric-controls/README.md).

Verify the accessible name and state description on the focusable thumb,
including its association with the visible field label. Some library widgets
forward accessibility properties from their root during updates and can
overwrite a label set directly on the thumb. Test the rendered accessibility
tree after mount and after updating the value or locale. An unset slider must
announce that it is unset even when the thumb displays a provisional position.
If the widget uses a position index for keyboard and accessibility actions,
provide the actual field value separately as the accessible value text.

## Pending validity is observable without a data change

An invalid local draft, pending file read or newly published owned error can
change whether committed data is consumable while that data remains unchanged.
Notify the host independently of data-change callbacks. Aggregate nested editor
scopes without allowing one form to inherit another form's pending operations;
commands must resolve committable edits before reading current data, and retain
unresolved/staged drafts for explicit Apply/Cancel. Clear, cancellation, rebinding,
external replacement and disposal invalidate superseded work.

A no-op commit can finish without any new data prop or change event. Do not
clear pending edits exclusively in a model-feedback effect: typing `xy` and
reverting to stored `x` before delivery must settle that edit when the timer or
an explicit flush runs. Compare with the current model, not the last attempted
write. Preserve newer drafts while an earlier write is being acknowledged and
keep independent validation or unresolved drafts pending. This does not require
all adapters to publish identical intermediate queue states.

**Acceptance:** Start with valid stored `x`, type `xy` then `x` in one debounce
window, and deliver by both timer and explicit flush. If the edit contributes to
pending validity, it must stop doing so without a data event. Repeat after a
model change and with a newer draft awaiting feedback. The proposed behavior
vector requires renderer execution; fixture validation alone does not prove it.


Avoid rescanning every mounted editor on each field render. Maintain per-editor
pending state and update aggregates only when a contributor changes. Verify both
correctness and notification cost; a form-wide subscription alone does not prove
bounded evaluation work.

## Template lookup policies have different ownership boundaries

Do not conflate registered-template lookup with caller slot-content overrides.
The first exact registered template wins; a later named caller child replaces an
earlier caller child of the same name, with a diagnostic. Names are literal own
keys, including `constructor`. An unfilled structural Slot can legitimately use
fallback or be empty; it is not automatically an unknown-component diagnostic.

Expansion ancestry belongs to the form and exact data path. Independent nested
forms may reuse the same template/schema; direct or indirect recursion in the
same form/path must terminate with feedback. Test named-template expansion and
registry dispatch separately.

## Literal tree selections and delayed permissions

A matched path and the selected path serve different purposes. Search by a
fully qualified field path, retain its ancestors, and leave the detail pane
on the previously selected field even when its row is filtered out. Search
used to reveal matches must not overwrite the user's saved disclosure state.
Verify that a disclosure button names the node and that using it never
selects the row or writes form data. See the `mixed-tree-path-search`
behavior case.

A tree action can receive keyboard focus while its icon has zero opacity.
Start with the pointer away from the row and check the actual painted
actions when the row gets focus. Tab into an action and verify that its
sibling actions remain visible. Move focus out of the row and check that
the idle presentation returns. See `mixed-tree-keyboard-actions` in the
[behavior cases](../conformance/behavior.json).

Opening Rename removes the focused action from the row. Transfer focus to
the inline input when it mounts. Type a different name, press Escape and
check that the same row has focus and the document has zero writes.
Reopening must start with the saved name. Confirm a valid rename and verify
that the new row is selected and focused. Repeat with a search that matches
only the old name. Focus returns to the search input, the query stays intact,
and the detail still shows the renamed node.

A recursive-tree deletion can select the correct parent while losing keyboard
focus after the confirmation closes. Activate Delete from the keyboard,
cancel once and check focus on the original action. Confirm on the next
attempt and check focus on the parent's sidebar control. Include a sibling
that still exists at the old row index so selection cannot follow that index.

Apply the same required-match checks in the recursive sidebar and the
selected-node child editor. Evaluate `contains` in the active collection
schema. Diagnoses from an unrelated alternative of the parent `oneOf`
do not describe the collection's removal policy.

For a recursive-tree Rename dialog, focus the name field when it mounts
and restore the invoking action once the dialog leaves the focus hierarchy.
Cancel a draft on an unselected row, then repeat with Apply. The selected
detail stays put. A host change that retires the target must also retire
the focus request.

A rejected inline Rename keeps its draft open and reports the name error
beside the input. Check an already-invalid saved key, a sibling collision,
an invalid proposed name, a locale switch and a subsequent valid rename.
Name feedback belongs to the draft and does not become an error on the saved
property value.

Check the icon itself as well as its button bounds. A compact native
button can preserve its hit area while its default text padding reduces
the space available for the icon to a few pixels. Verify recognizable
Rename and Delete icons inside their existing action slots.

A tree can correctly identify a node with a segment array while its delegated
editor still joins those segments into a dotted control path. Selecting `a.b`
must edit that literal member, not the distinct nested `a` → `b` value; an empty
segment must never disappear and bind the containing object. When the core path
grammar cannot represent a key, isolate the selected value and replace it through
literal segments. Retain applicable configuration and the original local-schema
reference context; do not rebundle the whole schema on every keystroke. Rename
must preserve accepted names exactly, including spaces and punctuation.

Readonly permission must be checked when a queued write is delivered, not only
when typing schedules it. Cancel superseded work and clear its pending state when
the editor becomes readonly or disabled; otherwise a host can either consume a
forbidden write or remain blocked by a draft that can no longer be committed.
Widgets lacking a distinct native readonly mode may need disabled presentation,
but the integration must document that capability rather than silently allowing
mutation under separate readonly state.

## Authored frames and projection-owned diagnostics

Conditional filtering can empty a Group header, footer or cover while leaving
its body intact. Selecting a different outer component from the filtered
contents can remount unrelated body editors, losing focus, selection, pending
work or drafts. Derive the frame from the authored regions or otherwise keep
surviving editors in the same reconciliation positions. Test the final region
child disappearing and returning, for collapsible and noncollapsible Groups;
keeping a later region sibling mounted does not cover this transition.

Reusing a projection also reuses its failure information. Its owning boundary
reports those failures; a descendant reusing the result must not display or emit
them again. Separate projection data from diagnostic publication ownership.
Do not deduplicate by message globally: two object paths or independent forms
can legitimately encounter the same failure. Clear ownership/reporting state
when the failure resolves or the boundary changes.

A lazy Markdown renderer should keep its diagnostic state while the same
label remains mounted and its text changes. Recreating the renderer during
that update can report both the old and new instance's refusal. Test a refused
link, a successfully rendered safe link, and another refusal on the same
label. Wait for each document update to render before applying the next one.

An `ImageView` can carry a Control-style scope while remaining display-only.
When an upstream tester identifies controls by the presence of `scope`, a
generic editor can win on boolean or unconstrained properties. Assert the
selected display renderer, literal member lookup and exposed `src`. Observe
image loading feedback separately from URL policy approval.

JSON Forms core accepts `readOnly` as a UI/config compatibility alias. Removing
renderer-specific alias code does not remove that core behavior. Preserve core
resolution instead of stripping options at the integration boundary; lowercase
`readonly` wins when both boolean spellings are present at the same source.
Keep JSON Schema `readOnly`, canonical UI/config `readonly`, and inherited
compatibility support distinct in documentation and tests.

## Manual registration must stay separate from automatic registration

An exported registration function is insufficient if importing its module still
registers the default tag through a component import or a shared chunk. Exercise
the actual emitted manual entry in a fresh browser registry. Each alias also
needs its own custom element constructor; browsers reject registering the same
constructor twice. Registration defaults must not overwrite pre-upgrade instance
properties or leak mutable data/configuration between instances. Clone plain
records and arrays while retaining callbacks, capability symbols, and service
instances. Verify removing an override restores its fallback, and that custom
tags still deliver the same events, slots, and styles as the automatic entry.

## Shadow DOM styles can hide font-loading failures

A web component can render successfully while its custom face falls back to a
system font. A shadow-local `font-family` declaration can appear in computed
style even when the browser did not load the face. Browser handling of
shadow-local `@font-face` varies. [CSS names and Shadow DOM interoperability](https://developer.chrome.com/docs/css-ui/css-names#browser_specific_bugs)

Register the required faces once per owning document through a page stylesheet,
a document-level font registry, or the Font Loading API. Keep control styles and
font-family assignments inside the shadow root. If collecting font faces from
CSS, preserve the original base URL of each font source and keep distinct faces
for weights, styles, and Unicode ranges.

Repeating a stylesheet per element can reuse cached font bytes while still
creating duplicate CSS rules and style nodes. A stable ID can identify one
shared style element per document and namespace. Track contributions per
instance so a common ID cannot make the last mounted or updated instance
overwrite other fonts. Release instance-owned rules when they are no longer
needed, while retaining any shared face that another instance still uses.
When a component moves to another document, release its custom contribution
from the old document and register it in the new one.

Use the browser CSS parser to recognize face rules, including rules under
supported conditions. Preserve those conditions when lifting a face. Verify
this path in a browser, where font availability and shadow-root rendering can
both be observed.

Preserve stylesheet order when registering asynchronously loaded font faces.
A bundled stylesheet that contributes fonts only through imports can finish
after the form's custom stylesheet. Keep its rules before the custom rules in
the owning document so the custom face can override the same family and
descriptors.

For nested imports, cache each fetched stylesheet's own rules and expand its
imports with a cycle guard per traversal. Caching the fully expanded promise
can deadlock when two forms start at opposite ends of an import cycle.

**Check:** Open a fresh page that has no host copy of the font. Mount two
instances that share a face and each provide a different custom face. Verify
that the actual faces load through the Font Loading API or rendered metrics,
that the shared declaration occurs once, and that updating or removing one
instance leaves the other instance's faces available.

The [Web Component font example](../examples/web-component-fonts/README.md)
shows the clean-host check with a shared form fixture and a selectable browser
renderer. Canvas and native hosts can reuse the fixture and apply the face
through their platform typography APIs.

## Boolean permissions require typed values

Host or imported UI Schema JSON can reach a renderer without prior authoring
validation. A decoder may coerce the string `"true"` or `"false"` during lookup.
Check the JSON value type before resolving precedence, so a malformed local
option cannot override a valid host setting. The `typed-boolean-permissions`
vector checks restricted collection Add, empty property names and image data
URL loading with string and boolean inputs. Also check an explicit host
`restrict: false` paired with a local `"true"` and a host
`allowEmptyPropertyNames: true` paired with a local `"false"`. In each case the
host boolean remains effective.

## URL component encoding does not replace markup escaping

An identifier containing `/`, `?`, `&` or `#` changes a URL's structure when
interpolated raw. Encode the identifier as one component, then retain the existing
markup escaping and URL-policy stages. `encodeURIComponent` intentionally leaves
parentheses and apostrophes unchanged, and re-encodes an existing percent escape.
Encoding a whole URL would also encode its structural delimiters. Date-time
formatting has a separate environment dependency: the viewer's time zone as well
as the form locale must be fixed for reproducible comparisons between hosts.

## CEL overloads follow value types, not how numbers look

A literal `1`, `size(items)`, and JSON data containing `1` can reach different
CEL overloads. Implement both integer and double variants of numeric formatters,
including fixed-fraction `number` and `percent`. Converting an integer to a
JavaScript number first can lose digits. Similarly, a JavaScript `Date` reaches
a timestamp overload, not a string overload; an `instanceof Date` branch alone
does not make it callable. Preserve cache isolation and evaluation limits when
factoring function registration into a reusable environment builder.


## Form presentation overrides keep the live form mounted

An authored Button can request a form-only language or theme change. Keep
the form under the same presentation boundary when the first override is
applied and when it is removed. Conditionally adding a provider around the
form can recreate the stepper and lose its current selection. In the Job
Application example, switch languages and toggle the theme from Experience.
Check that the heading and controls update, Experience stays selected,
the surrounding application keeps its settings, and the form emits no edit.

## Template child names must remain literal through engine registries

**Behavior:** Treat authored child names as literal keys, including `__proto__`,
`constructor`, `toString` and `hasOwnProperty`. Preserve own-key enumeration and
static, dynamic and iterated child references. An absent name must not resolve
through a language runtime's object prototype; apply the profile's missing-slot
fallback and diagnostics. Known inactive slots remain known and empty.

**Trap:** Assign names into ordinary objects, or assume a null-prototype input
map protects a third-party engine's internal registry. Ractive 1.4.4 copies
partials into a registry inheriting from its constructor's registry, so an
ordinary prototype anywhere on that chain can consume `__proto__` assignments.
An isolated constructor with a null-prototype partial registry preserves both
registration and the engine's later parsed-partial cache writes. Do not mutate
the host application's global engine registry. Other engines need equivalent
verification at their own lookup and cache boundaries.

Generated placeholder markup also crosses a second parser boundary. Escape HTML
attribute syntax and template delimiters: DOM attribute serialization quotes
HTML, but literal `{{`, `[[` and `[[[` delimiters may still become template
expressions when the engine parses the serialized placeholder. Ractive uses
square-bracket delimiters for one-time interpolation; escape both delimiter
families so names cannot evaluate form data into DOM attributes. Keep literal
percent sequences and quotes unchanged in the resolved slot name.

**Check:** Execute `template-literal-child-names` through each supported profile:
place prototype-like names statically, by dynamic selection and by iteration;
verify missing-slot fallback, retained input nodes/focus/drafts after binding
updates, literal markup-like names, and isolation from the host engine registry.
The vector is proposed adapter acceptance, not certification of every renderer.

Component bridges should subscribe to the slot address as a stable scalar and
keep reactive reads performed during delegated mounting outside the mounting
subscription. A host's coarse props/store update can otherwise rerun that
subscription even when the name is unchanged, disposing an editor that should
retain its focus and draft. Verify actual DOM/node identity rather than only
structural equality of the rendered controls.


## A signature draft and its saved image have separate lifetimes

Loading a saved image into the pad for re-signing can let Accept re-encode the
same image without a new stroke. Asynchronous repaint can also restore cleared
content or overwrite a newer draft. Preview the committed PNG separately and
start each capture with a blank draft. Clearing strokes affects the draft only.
An asynchronous export belongs to that session and must settle without writing
after cancellation, target replacement or permission changes.
Comparing the saved PNG alone cannot identify the target after a host-declared
document replacement. Retire the draft even when the replacement has identical
bytes. Test a retained Accept action before the control redraws, both after
replacement and after a rule disables editing.

Give the Tap to sign and Sign again buttons their own accessible action names. A field
label associated with the button can otherwise mask its visible action text.
The field name can identify the control group. Keep the empty editable prompt
inside the signing area. An icon-only removal action needs a localized name.
Keep the action positions stable when focus changes. Revealing a description
above a button on focus can move it between pointer-down and pointer-up.

A fixed white canvas can make the pad look out of place in dark mode.
Theme the control and its default drawing surface, and keep the default ink
visible as the theme changes. Keep the preview in the same area as the draft so accepting a signature
does not shrink or reposition its strokes. A fixed preview matte can look
like paper baked into the PNG. Default transparent ink can follow the theme
on screen while the exported PNG retains its original pixels. Keep authored
ink and paper visible as saved.

Using the canvas backing width as a CSS maximum leaves unused space in a
wide pane. Let the signing area fill its layout allocation and apply an
authored `options.layout.maxWidth` through the parent layout. Check an
uncapped field above 640 CSS pixels, then narrow the pane with a draft open.
Deriving the frame height from the backing aspect ratio makes wide pads grow
vertically. Keep the frame height stable and fit the draft and its accepted
preview uniformly inside it. Check that an edge stroke keeps the same placement
on acceptance. Compare with a width-limited field in the same example.

Run newly accepted and imported PNGs through the same preview policy.
A denied preview leaves the committed value in place and shows accessible
feedback. The preview permission governs display independently of the
permission to capture or replace a signature.

Check a saved value through Sign again, draw, Clear, and Cancel. The saved
string survives byte for byte. Then accept a new draft and reopen the committed
preview. See the [signature contract](spec.md#18188-signature-capture) and
the `signature-capture-session` behavior case.

## File-picker selection and content encoding are independent

**Trap:** Add `contentEncoding: "base64"` to a URI schema just to select the
upload widget. A data URI includes a media header and comma; validators that
assert contentEncoding reject the complete URI even when a browser validator
treats the keyword as metadata. This is a conflicting configuration: URI storage
and raw Base64 content encoding describe different representations of the same
string. The same conflict applies to the project's `format: "binary"` convention,
which stores a filename-bearing data URL. Removing only URI/Base64 combinations
leaves binary/Base64 declarations inconsistent too. Rendering successfully and passing the demo's browser validation do not
establish that the configuration is consistent across validators.

The conflict can be missed when a renderer uses `contentEncoding` as its picker
selection signal while using `format` to choose storage. A frontend validator
that treats content keywords as annotations then accepts the value; an asserting
backend validator rejects it with a `contentEncoding` error on submission.
Do not infer schema compatibility from renderer selection or one validator's
annotation policy.

Conflicting schema for a data-URI upload:

```json
{ "type": "string", "format": "uri", "contentEncoding": "base64" }
```

Consistent schema and UI presentation:

```json
{
  "schema": { "type": "string", "format": "uri", "contentMediaType": "image/png" },
  "uischema": { "type": "Control", "scope": "#", "options": { "format": "file" } }
}
```

**Behavior:** Use UI `options.format: "file"` for a string Control and preserve
schema `format: "uri"` to store a full data URI. Keep the original schema intact.
URI alone must remain an ordinary URI editor. Existing raw Base64, byte and
filename-bearing binary storage conventions retain their behavior.

**Check:** Through the real renderer registry, select a file for a URI string
using the UI option, assert that the complete data URI is committed, and validate
against that unchanged schema. Omit the UI option and check ordinary URI editing;
apply it to a number or a non-string array item and check that it does not select a file picker. See the
[file-control](../examples/file-control/README.md) and
[job-application](../examples/job-application/README.md) examples and proposed
`file-picker-uri-selection` behavior vector. Audit every canonical example JSON document, including named forms, embedded
configuration schemas and referenced definitions, for conflicting URI/Base64
and binary/Base64 declarations in addition to testing their rendered behavior. The
example consistency tests check declarations and presentation selection; they do
not certify an external validator or renderer adapter.


## File presentation options must reach every adapter boundary

**Trap:** Add the `format: "file"` option only to the scalar renderer tester.
The selected widget can then disagree with array mode, cell dispatch, adornment
capability or grid filtering. A URI array may render as a scalar upload, and a
grid may expose Base64 content as search text because it classifies files only
from schema keywords.

**Behavior:** Pass authored Control/cell options through file classification,
homogeneous item/reference resolution, the native upload component, and default
grid filter/sort value handling. Exclude explicit file pickers from text input
adornments. Preserve schema-driven encoding and original form data. URI alone
remains ordinary URI editing; options cannot turn non-string/tuple/boolean items
into file arrays. Explicit presentation must outrank generic string editing.

Check attachment count bounds inside mandatory allOf branches, including a
referenced bound. The picker should accept the eligible files up to that
limit and retain any attachment required by a satisfied contains minimum
where the validator can evaluate it. Name each compact Remove action for
its attachment so keyboard users can tell the actions apart.

For a mandatory `uniqueItems` constraint, compare the encoded values
in storage and within the new batch. A filename can change while the
encoded value stays identical, and two files with the same name can have
different encoded values. Check a referenced uniqueness constraint as
well as one declared directly on the array.

When a custom picker presents committed attachments, keep the picker, filename
or filename chips, and available remove and clear actions together in the
themed field. A native chooser may be hidden behind the picker button so its
temporary selection state cannot show “No file chosen” alongside stored
attachments. Keep the picker and removal actions independently keyboard
accessible. A restricted minimum can disable removal of the last required
attachment. Keep the field frame around the attachment list and actions when
they need another line. Cancelling the chooser or a pending read preserves the
committed attachments shown in the field. A reused Remove or Clear button
can receive the release for an obsolete press. Retire the action on an
explicit host replacement, including an equal-valued replacement.

Exercise a populated picker with enough long filenames to exceed the visible
area. Verify that the frame stops growing and that scrolling or keyboard
navigation reaches the last attachment's Remove action and Clear all. Start a
read and verify that Cancel is visible from the picker. Keep the stored
attachments and their order through chooser dismissal and read cancellation.

In a narrow table, test a picker failure in a column partly outside the
viewport. The warning and adjacent Clear action should be reachable together.
Scrolling only the cell's internal action row can still leave the warning
clipped by the table's horizontal viewport. Narrow the table while a read is
pending, then report a failure. Request visibility from the placed feedback
actions so both scroll regions use their current geometry. Check that the
stored files and pending validity settle independently of the scroll.
Keep the compact picker action and column name stable when a row gains or
loses visible validation feedback. Check the focusable picker directly. A
multiple-file cell can receive an error at one attachment's path, and that
error belongs to its own row's picker description.

**Check:** Test scalar and referenced-array URI uploads through each native
registry and cell registry. Check multiple-selection mode, committed complete
data URIs, readonly/clear permissions, unsupported adornments, and actual grid
quick filtering/sorting. Nameless files contribute empty search text, never an
encoded payload. Unit tester/helper results alone do not establish adapter parity.


Broad coverage claims need a representative kitchen-sink scenario as well as
focused examples. Include scalar and referenced-array file pickers, ordinary
URI editing without the file option, and normal-table/AG Grid file cells. Check
that cell options reach upload mode and filename filtering. A global schema audit
finds conflicting declarations; renderer interaction tests establish behavior.
See the [kitchen-sink file walkthrough](../examples/kitchen-sink/README.md#file-presentation-and-encoding).

## P25 — A visible position has no authority over a binding

A hidden first Group header retains its assignment. A second header remains
in the body. A manually closed accordion stays closed after unrelated edits.
When the host closes open panels via configuration, remember the active
category per instance. Restore Gamma after reordering, fall back to the
first visible category if Gamma is unavailable, and start a new instance
from its own initial setting. Never share that memory across array rows.
Compute placement before visibility, use surviving occurrence identity for
selection and apply component collapse defaults before the shared default.
Use exact segments for validator indices. The error at `/a.b` must never mark
`/a/b`. Exercise `group.first-owner`, `accordion.closure`, `accordion.reopen`, `path.siblings`
and the [review cases](../conformance/review.json).

A scrollable stepper can open the right panel while its selected header
remains clipped. When selection advances or returns, reveal that header
inside the strip without scrolling the surrounding page. Test Next and
Previous across a clipped boundary in both reading directions, including
return to the first step. The form document must keep its original value.

The same distinction affects actions. On page two the first visible customer
can have source index two. Open Remove, replace the array, then confirm. The
old token cannot authorize a write to any replacement. An inner disabled
pager cannot move an outer collection. Verify dispatch, including named
Button fallback, through the real registry.

## P26 — Authorization can expire while the selection survives

Caching by URL or alias can expose an earlier user's choices. Scope a binding
to the declaring occurrence, partition queries by authorization and reject
late generations even on a return to identical parameters. A denied local
alias must block its outer namesake. Check pending, successful null, empty
list, refresh failure and revocation against [§32](spec.md#32-external-resources).
Only the current authorized query can retain results. Keep the stored ID.
Verify denied actions by counting transport calls and checking exposed results.

A resource parameter using `bind` follows the restricted path grammar in
§11.3. Splitting on dots can turn a quoted key into a different property and
miss an array index. Exercise a provider parameter bound to
`data.teams[0]['team.id']`. Reorder object members without changing their
values, then distinguish a present null from a missing required input. Verify
that a forbidden member or malformed path produces zero provider calls and
leaves the saved ID visible.

Inspect authored computed parameter dependencies before resolving a query.
A resource in the inactive branch of a conditional is still a forbidden
dependency. Check a host-approved optional parameter in three states: absent,
explicitly null, and malformed. Omit the absent input, send explicit null,
and reject the malformed input before any provider call. A missing optional
declarative input still owns its name, so an interaction must not fill it.

The presence of host External data is independent of permission to use it
for resource parameters. When the host selects fields for a grant, project
those fields before resolving descriptors. Change an unrelated host field and
verify the query is reused. Change the approved field and verify the new query.
Revoke the projection and verify the old choices disappear while the saved
selection survives.

A provider can cancel a read while the field stays visible. Ignoring the
cancellation can leave the picker busy indefinitely. Retain the last settled
snapshot independently of the pending view. Cancel the first read, a refresh
with usable choices and a retry after a sanitized failure. Verify idle,
retained choices and the prior error respectively, then start a fresh request
in each case. Exercise replacement, revocation and unmount separately. Late
cancellation of a retired request cannot change the current owner's state.
See `resource-active-cancellation` in the [behavior vectors](../conformance/behavior.json).

At a browser host boundary, a provider can reject with a native
`AbortError` that does not inherit the renderer's cancellation type.
Translate that rejection to cancellation before handing it to the renderer.
Exercise a real browser rejection and an ordinary failure, and verify that
the latter exposes only sanitized feedback.

An accumulator owns both the settled choices and their cursor. While requesting
page two, keep page one's choices visible and prevent a duplicate append. A
failed page-two request must retry page two. Cancelling it restores page one
and makes page two available to request again. Use a provider whose second
response contains both pages, and check that the final list contains the entire
prefix exactly once. Change the search query and verify it starts at page one.

A scroll-driven `endReached` event must come from the declaring picker.
Opening the menu, measuring its height, or bringing an option into view can
place it at the end without a user scroll. Exercise real forward scroll input,
including a short page that fits inside the menu. Route the event through the
same guarded command as the explicit Load more action. A read already in
progress must absorb repeated events from either source. With an immediate
provider, verify that the successive movement events within one swipe do not
request multiple pages.

Give the search input a localized accessible name. Route typed search and a
scoped `setParams` Button through the same argument checks and provider
authorization. A valid empty query clears the filter and follows the same
debounce schedule as a nonempty query. Verify that denied and malformed
commands leave the saved choice intact and issue no provider call.

A controlled host may recompute form props and an equivalent configuration
after a selection. Do not dispose or recreate a resource session merely
because the host's reactive property reader executes again. Compare provider
identity, authorization revision and effective query inputs. On page two of
the directory, choose an entry, synchronously acknowledge the change in the
host, and verify that Previous remains available, the request count stays
unchanged and returning to page one preserves the newly selected ID. See
`resource-navigation-host-acknowledgement`.

Apply the same identity rule at the custom-element boundary. Repeated property
assignments may supply fresh but equivalent arrays of authorized picker scopes.
Keep the trusted provider and registered picker identity stable for the same
provider revision and scope set; a real authorization or registration change
must still take effect. Exercise the actual element's change event and property
setter, including the host's equivalent scope and config recomposition.
A demo that switches from framework-native rendering to a separately bundled
custom element must also forward its trusted resource capabilities through
JavaScript properties. If approval is tied to a renderer identity, adapt that
identity to the element's explicitly registered choice renderer while preserving
the same provider authorization and allowed target paths. Exercise directory
selection and numbered navigation through the actual production demo in both
host modes.

## P27 — An effective value is not a document edit

A generated inspector can accidentally save inherited defaults, delete
unsupported options or overwrite repeated instances. Patch the authored
source only. Run `editor.multiline`, reset a local false over inherited true
and undo. Verify the original key set and selected renderer. No metadata
lookup, preset inspection or fixture preview may initiate a live request.

## P28 — Verify literal text after parsing

General escaping can leave `&copy;` as an entity and `<https://x>` as a
clickable link. Disabling raw HTML and bare-URL linkification alone does not
disable the parser's angle-bracket autolink grammar. Protect both angle
brackets in substituted text, for example with text entities decoded only
after Markdown syntax recognition. Verify the semantic nodes after parsing,
sanitization and optional span insertion. Run the Markdown profile in the
[portable suite](conformance.md).
In a link destination, a raw parameter containing `%2F` must retain its
literal percent sign after decoding the URL component once. An explicit
`encodeUriComponent` result is already encoded and must survive Markdown
escaping without a second percent-encoding pass. Test both cases and apply
the complete destination's URL policy, including when the result came from
an expression. See `cel-url-component-encoding`.
A single expression that supplies the entire link destination must retain its
scheme. Treating `[{member}]({url})` as a component converts an absolute safe
URL into an unintended relative URL and can mask an unsafe scheme. Verify the
exact safe href and refused unsafe destination in `styling-markdown-urls`,
in addition to comparing marked and unmarked formatting.
Keep the scope of translated parameters separate from host data. An open
config bag does not enforce an invented namespace switch. Project only allowed
values and check that a denied value stays absent under all aliases.

## P29 — Editor defaults and renderer support are separate

An offline editor can offer a Group, field binding and standard multiline
editing to a target that publishes no metadata. Keep the target's support
unknown until verified. Changing a single-line editor to multiline can change
its props without changing its registration. Assert the actual editing surface.

A synthetic empty schema may be useful for an inspector, but persisting it
changes a UI-only import. Track document presence across import, edit, undo
and export. Preserve unknown element children as opaque values until a
trusted adapter identifies editable structure. Use the
[generic cases](../conformance/metadata/generic.json) and check full saved
documents, including missing properties, empty keys and literal extension names.
Keep a new-property draft's selection independent of the name input. If an
import has an empty key, using the name input as the selection makes an empty
draft load or overwrite that key. The
[generic selection case](../conformance/metadata/generic-selection.json)
checks choosing the empty key, returning to a new draft, applying a different
property and undoing the edit. Clearing the name field of the added property
also returns to a new draft with zero additional document writes. The
existing empty key remains independently selectable.

## P30 — Spacer defaults in a directional parent

A standalone Spacer can have the correct intrinsic size while the parent
allocates a flexible share to its wrapper. Check the parent allocation with
no explicit size, zero, and an explicit weight. In a row the default width
is 32 and in a column the default height is 32. Keep surrounding gaps
separate. See §7.4 and `spacer-parent-default` in the behavior vectors.

## P31 — A fallback inside a translator can hide a better match

An English form entry can mask a French renderer default even when the
component passes the right localized string. A generic French form override
can also mask a Canadian French renderer entry. Test the combined path with
[locale.source-order](../conformance/localization.json) through a real control
and its accessible name. Remove one key at a time. Check the matched locale
and source in the test harness. Switch locale with a draft open and verify
formatting still uses the requested region. See §9.9.
Preserve the full host-requested tag at the renderer boundary. Reducing it to
the language or to a built-in locale can hide a regional form entry before
lookup starts. In a host test, supply different keys in `fr-CA`, `fr`, and
`en` together and check that all three can resolve in one mounted form.
Use the same case-insensitive locale lookup for validator-owned messages at
validation time and display time. For example, `BG-bg` and
`bg-BG-u-nu-latn` both reach the Bulgarian catalog. An unsupported locale
falls back to the default. Test existing errors after a locale switch without
rerunning validation or modifying the host's additional errors.

Keep the effective translation context stable while the locale and translator
functions are unchanged. Reconstructing a fallback error translator when the
host acknowledges an unrelated data edit can invalidate every nested control
and greatly increase reactive work. Preserve the context for equivalent host
updates and replace it when a locale, catalog translator or error translator
changes. Exercise the kitchen-sink address edit with a recomposed translation
configuration, then change the locale with the document unchanged and verify
that mounted error messages refresh.

## P32 — A formatted message is final text

When an explicitly marked ICU entry wins, keep numeric counts typed and
choose grammar from the matched catalog. For example, an English fallback
for a French Canadian request uses English grammar for zero. A name that
contains braces or markup remains literal. Verify the [ICU cases](../conformance/icu.json)
through the host translator, mounted accessible text and editor preview.
An unsupported or malformed entry must never fall through to CEL parsing.

## P33 — Filtering an inspector must preserve edits

A target switch can hide the only widget for an imported value. Keep the
value selectable in source and preserve drafts and history. An unknown
target cannot establish shared support. Run the [perspective cases](../conformance/metadata/perspectives.json)
with redo available and compare document events as well as the final export.

## A Boolean constant can match a generic choice tester

JSON Forms also matches `const` in its generic enum tester. For a Boolean
property with a Boolean `const` and no authored choice list, select the Boolean
widget by default in fields and cells. In the Boolean controls example, the
handbook checkbox starts unchecked with “You must accept to continue.”
Checking it stores `true` and clears that message. The payroll choice still
represents explicit `null` separately. See `boolean-constant-presentation` in
the [behavior vectors](../conformance/behavior.json).

On the same example's Invalid values tab, each field shows its localized type
error once. A supplemental state description can explain the indeterminate
checkbox or off switch to assistive technology without occupying space next to
the control. See `boolean-invalid-feedback` in the behavior vectors.
Check an imported null on a nonnullable switch as well. It may use the same
off position as an unanswered field, but its visible feedback is the type
error when validation is shown. Rendering the switch preserves the null until
the user edits it.

## Clear actions and choices that disappear

Revealing Clear or updating focus after pointer-down can re-render a choice
before pointer-up. Keep the trigger's active gesture and callback stable
through that render. A focus check or a synthetic semantic click alone can
miss the cancelled first pointer activation.

Use local `clearable`, then `config.clearable`, then the presentation default.
An imported non-boolean setting falls through to the next source. In a
composite cell, a local string `"true"` must leave an explicit form-wide
`false` effective. A local boolean `true` still takes precedence.
Checkboxes, toggles, radio groups, finite-choice checkbox groups and choice cards default to no extra clear button.
False is still a stored value; switching off is a write of false, while
explicit clearing uses the host clear-value contract. Verify keyboard and hover
access when enabled. Reserve no space when disabled. A boolean control inside a native table or grid shall remain centered when its optional clear action is absent or revealed. Anchor an enabled clear affordance at the cell edge without offsetting the checkbox or toggle. Verify actual cell geometry and focus in both states. Imported invalid choice
values and selections removed from a resource list remain visible and unchanged
until an explicit edit. See §18.28 and §19.

When a field reveals an inline Clear button on focus or hover, keep it
within the field at the trailing edge. A decorative outline or shadow-root
stylesheet can change its containing block or offset. Check a populated
single-line field in the packaged renderer. Sample the first frames before
hover or focus. An opacity transition can briefly show a button that is
correctly hidden after mount. Measure the button bounds when focused, then
move focus away and check that the field keeps its geometry and value.
Activate Clear explicitly and verify that it clears the field.

For an example with a populated text field and space reserved for the button
from first render, use First name in [Kitchen sink](../examples/kitchen-sink/README.md).
Check the packaged shadow-root stylesheet as well as the application preview.
If a CSS translation utility depends on initialized custom properties, a missing
default can offset Clear even after all transitions finish.
Repeat the check for a generated property field such as `guest-01` in
[Property pagination](../examples/property-pagination/README.md). Measure Clear
against the value field's visible frame, which may wrap the native input.
Repeat from the second property page. Clearing the first row on that page
keeps its key with an empty value and keeps the page active. Type immediately
after Clear to verify that focus returned to the same value editor.
Mount the same form in a fixed-height viewport shorter than its content.
A canvas can report the pager to assistive technology while leaving it
outside the painted area. Scroll the form to bring Next page into view and
operate it. Keep the bounded host height available to vertical splitters
when the form's scroll container measures ordinary content at its full height.

In the same example, **References** already identifies the object. The
name-entry row needs the **Property name** label and its Add action. An
unconditional **Additional properties** heading can look like a second label
for the input and reserve a column of empty space once hidden. Check the
authored-title and rejection states separately, including a rejection under
an authored title. Type a new name and then a duplicate. A placeholder alone
disappears during both edits. Keep the field label visible through correction
and place inline feedback below the editor without shifting Add away from it.

Repeat the alignment check for a mixed type selector. The **Editor details**
example exposes Clear type while the object is selected. Check that it is
centered inside the selector and that its hit area is separate from the arrow.

Branch-card clearing uses the same confirmation and enclosing-property
preservation rules as clearing a oneOf dropdown. A checkbox-group clear writes
an empty array once, subject to `restrict` and `minItems`, without dispatching
individual checkbox removals.

A native radio group changes selection but does not provide a Clear action.
Give enum and constant-based radios the shared action when enabled, outside
the native radio group. Test a selected zero
and an imported value outside the choice list. Clear should remove the value
and leave the group unselected. Activating an already selected radio should
leave its value in place. When Clear disappears, return keyboard focus to an
enabled control in the same editor. Check the focus target after pressing Enter
on Clear in both the document and a packaged shadow root where supported.
See `radio-clear-policy` and `choice-clear-shadow-focus` in the
[behavior vectors](../conformance/behavior.json).
Run the card case through the registry that consumers receive from the
packaged component. A demo registry can supply the card renderer while
the packaged component silently dispatches the same control to a text field.

Re-evaluate the effective clear policy after a confirmation. Keep a direct
cell clear separate from applying the draft in a composite cell detail dialog.
With the clear confirmation open, set the form's `clearable` to false and
confirm if the action is still available. The cell value and host change count
must stay unchanged. Repeat with
`options.clearable: true` for that cell, then verify that detail Apply remains
usable when direct clear is disabled.

The upstream JSON Forms configuration reducer inserts `restrict: false` when
the host supplies no restriction option. An extended implementation must retain
the authored configuration or normalize the default at its public form entry
point before this reducer runs. Reading only the merged reducer configuration
cannot distinguish an explicit false from the injected default.

## Composed item actions need separate hit targets

Placing several action buttons at the same coordinates can leave each action
in the accessibility tree while pointer input reaches only the top button.
This can turn a visible Move action into Remove. Keep the item editor and its
action buttons in distinct layout positions. At a narrow width, move whole
actions to another row or use accessible overflow. Verify that each command
remains reachable and its short label stays readable. Measure this in the
preview pane, which can be substantially narrower than the browser window.

Use `composed-item-action-hit-targets` to exercise the default item actions
and an authored `array.itemActions` Slot. Verify the first enabled Move down
with an actual pointer or touch event and with keyboard or accessibility
activation on a fresh form. Each activation reorders once and retains every
item. Semantic invocation alone cannot establish physical hit testing.

## Move actions belong to a particular row order

A queued Move may still hold an index when a later document supplies a
different row at that index. Check the originating row order again at
execution, before dispatching the move or adjusting local selection. An
earlier accepted move can also invalidate the captured order before the
renderer has published fresh actions.
An index-keyed button can also keep an in-progress pointer gesture alive
after replacement and call its new event handler on release. Keep action
identity tied to the source row and the adjacent destination. Verify the
press and release across a real mounted replacement with the new button in
the same position.

## Composed item slots need a sequence-capable parent region

Expanding an items Slot into one wrapper changes column allocation and can
silently place the entire collection inside a single grid cell. Expand
individual occurrences before sizing the surrounding layout. Group body
children accept a sequence, while the effective cover, header and footer
regions each accept one child. Resolve ordinary Group placement rules before
choosing the runtime region.

Validate required placement before visibility filtering. Otherwise hiding the
required items Slot can replace the authored shell with default editors and
actions. Hide items and all their pagers together, even if the pager occupies
another visible region. Test a genuinely malformed shell separately. The
[customer cards example](../examples/composed-array/README.md#hide-and-restore-the-item-region)
checks that authored Add remains reachable and the previous page returns.

## Nested ordinary arrays stop scoped array commands

An ordinary array may render a row detail without exposing scoped actions.
That row detail still belongs to the inner array. Disable and diagnose a
reserved array command that the inner presentation cannot handle. For example,
place an `array.remove` Button in the ordinary table row detail inside a
composed item. The button must be disabled and the composed item must remain.

## Remote collection declarations need a host compatibility check

Passing `options.dataSource` directly to a registry that ignores the option can
expose an editable local array. Check the selected registry and presentation
before mounting the dependent form. A registered provider makes the source
available to a supporting renderer. It gives no indication that the registry
supports that presentation. Repeat with a registered detail resolved after
mount and confirm the unsupported collection is blocked before dispatch.

## Equal-valued host replacements and pending collection commands

A deep equality check is insufficient to authorize a pending Remove after the
host replaces the document. The replacement can contain indistinguishable
values with new logical occurrences. Capture the trusted owner revision and
item occurrence when starting a command and recheck both after drafts flush
and when a confirmation is accepted. A verified host echo may retain the
current presentation. For example, a synchronous acknowledgement of the just
published draft-flush update may preserve the trusted occurrence revision.
An ambiguous replacement must cancel the pending command. A renderer wrapper or
custom element can accidentally lose the provenance of a synchronous host
acknowledgement when forwarding data through reactive properties. Preserve
the acknowledgement across that boundary. Exercise an actual mounted host
that immediately accepts its change event, then rename a dynamic literal key
while the value edit is still queued. The dialog must open after the edit is
flushed, and accepting it must preserve the edited value. Repeat with a
separate equal-valued external replacement while the command is pending; the
old command must not target the replacement. See `collection-draft-acknowledgement`.

A direct composite-cell Clear gesture can outlive the table snapshot that
supplied its button. If the renderer reuses the same hit target, the pointer
release can invoke the replacement row's callback. Retire the gesture with
its original target. Test both immediate Clear and Clear with confirmation
while replacing the document between pointer-down and release.

The same lifetime starts when an Add branch chooser opens. An unchanged array
reference cannot keep that chooser alive across document replacement. Reopen
the chooser after replacement and deliver a selection from the original chooser
while the fresh one is open. The old selection must neither append a row nor
dismiss the new chooser.

Branch confirmation has the same ownership concern. Replacing a document
can preserve the exact nested value at the branch scope. Bind the prompt to
its document owner and recheck write permission at acceptance, even before
the dialog redraws. Open a `oneOf` branch prompt, replace the document
while retaining the branch value, then deliver the old acceptance. The new
document and branch stay intact with zero writes. Repeat after revoking
write permission. A fresh confirmation on an editable branch still writes
once and preserves properties declared by the enclosing schema.

An equal-valued replacement can reuse the same array instance. The array
reference alone cannot authorize a pending row Delete or composite-cell
Clear. Repeat the replacement case with the same array instance and deliver
the stale acceptance before the dialog redraws. Observe zero writes and
preserved row and cell values.

A collection can display an empty row projection while its stored value is
absent or invalid. Keep that projection stable until a real collection
arrives. Reallocating it on each render can repeatedly trigger row ownership
reconciliation. Change the locale with a malformed array still mounted and
verify that validation settles without writing data. An explicit Add can
then repair the value with one write.

A mixed-tree Rename draft must still belong to an editable member when it
is applied. Open Rename for a literal required key such as `a.b`, enter a
draft and enable `restrict`. The draft closes without writing to the
literal key or the `b` member inside `a`. Disabling `restrict` does not
revive the old draft. Reopen Rename and confirm a new valid name once.

Also open Rename for a member below another row, then remove the earlier
member. A surviving row's position can change without changing its identity.
The draft should stay on the same member and confirmation should preserve the
sibling removal. Compare with an explicit document replacement, which retires
the open draft.

If a literal-key editor uses a nested form to address a value that ordinary
paths cannot represent, flushing the inner editor must also make its committed
value available to the collection owner before the command reads or replaces
the collection. A delayed nested form change listener can otherwise close a
newly opened rename dialog or allow the command to read stale data. Keep host
publication timing independent from this internal commit boundary. In Vue,
register isolated literal-key editors with the owning form’s pending-edit
registry. Resolve that registry before opening rename or removal dialogs,
and compare the committed root and occurrence identities when the host
acknowledges or replaces the model.
An editor's validation preview owns a separate sample document. Its
custom-element change listener must acknowledge the exact committed sample
synchronously at the host boundary, before propagating it through the
editor's reactive data binding. Cloning the output or waiting for the next
reactive effect can invalidate a newly opened consuming command. Keep
explicit Form Input replacements independent and keep preview changes out
of the authored document and its history.

A verified acknowledgement of an already applied local edit should avoid
replaying the same core update and document validation. Exercise a complex
controlled form such as the kitchen sink while the host immediately accepts
each edit. Verify that typing and subsequent focus changes remain responsive,
and that a genuine external replacement still refreshes the form. A host
may serialize the entire document, update a JSON editor or read unrelated host
state inside its change callback. Publish outside the renderer's reactive
dependency collection while retaining the exact synchronous acknowledgement.
Reading host state during publication must not subscribe the form to unrelated
editor or document properties.
Exercise this boundary with two successive edits to the same field, the first
invalid and the second shorter and valid. A browser editor that uses a backing
text node must keep its selection offsets within that node's current length.
An out-of-range selection can interrupt rendering after a successful commit.
Verify that the editor, committed value, and validity all reach the second edit
and stay there after a locale change. An explicitly replaced document must
still update the editor.


## Runtime fragments during collection reconciliation

A layout can dispatch an old item or pager fragment between a collection update
and removal of the previous child. Keep runtime-only markers private to their
owning dispatch scope, with a current-fragment check before rendering. Retire old
markers without a misleading unsupported-renderer diagnostic. An authored marker
with a lookalike type or occurrence cannot access runtime fragments. Exercise a
move and a delete while a composed layout is mounted, and verify the remaining
occurrences, command authorization, and diagnostics.

## Component stylesheet ownership in shadow-root hosts

A styling library may cache a component's generated styles independently of
its target DOM container. A Web Component must keep the cache and insertion
root aligned with the owning instance. Otherwise a second form can receive a
cache hit while its own shadow root lacks the styles, including the animation
rules that settle a closing modal. Exercise two independent instances and
remove and recreate a form while using a modal command. Verify computed
styles, command settlement and isolation in both default and custom tag
registrations. The `collection-draft-acknowledgement` interaction also applies
when the form is packaged as a Web Component. For a package that relies on
context-based styling, verify that the host resolves a compatible single
instance of the styling dependency for the UI library and its helpers. Split
instances can generate component rules in one root and theme variables in
another. Check the computed theme values and the actual closing animation
in the packed consumer, including its resolved peer versions.


## Inferred schemas in editor previews

A validation preview can have an authored UI schema without an authored data
schema. Do not reject its control bindings solely because the schema is
absent. Let the actual renderer infer the effective schema from the sample
data, while preserving the authored model without a schema or initial data
part. The `json-inference` example exercises this in both editor integrations:
apply an input sample, edit an inferred field, and verify the source model
still omits both parts. The authoring canvas keeps schema-free controls
selectable and explains inference instead of treating an intentional missing
authored schema as a broken binding.

## Category references use authored siblings

Resolve `options.initial` against direct sibling names before filtering rules.
A hidden duplicate still makes the reference ambiguous. Use visible order to
choose the fallback. When all categories are hidden, leave selection empty and
report the author diagnostic without promising that another category opened.
See `categorization-initial-reference-diagnostics` in the
[behavior suite](../conformance/behavior.json).

## Password reveal follows the document owner

Check the ordinary password editor's accessible value when toggling visibility.
The eye icon and rendered text can update while an accessibility mirror still
reports stale bullets or stale revealed text. Verify both directions without
recreating the editor or losing keyboard access to Clear.
For segmented verification codes, check the underlying editor as well as the
visible boxes. Revealing the painted digits alone can leave the accessible
editor masked. A shared editor needs the entire revealed value, even when
some boxes are scrolled out of view.

A password field can stay mounted at the same path while the host explicitly
replaces its document. Reset its reveal state as part of that ownership
change, including for an equal replacement and a segmented code. Verify
that an earlier reveal action cannot expose the replacement. A controlled
edit echo and an unrelated update that retain the field owner preserve
the current reveal state.

## OTP boxes describe the presentation

Count the visible character positions when verifying a segmented OTP control.
An accessible editor may use one masked input for all positions or a group of
masked inputs. In both cases, test partial entry, paste, keyboard movement,
masking and string values with leading zeros. A wide row can still allocate
a narrow column to the code field. Measure the boxes inside that column
with both reveal and Clear present. Allow the boxes and spacing to compress
before introducing a scrollbar. Move the actions to a second row when
their touch targets would otherwise push fitting boxes outside the viewport.
Verify that focusing the field leaves every box visible when the code fits.
When the strip must scroll, use the keyboard to move beyond the visible
boxes and back. Check the visible geometry of the active box and the action
buttons. An offscreen box may still be reported by the accessibility tree.
See `otp-string-masking-and-validation`, `otp-compact-layout`, and
`otp-scroll-follows-active-character` in the
[behavior suite](../conformance/behavior.json).

## Remote pages are query results

Run parent validation on the actual parent document. Validating a remote page
as an array can report false count, matching or uniqueness errors and cause an
ordinary form save to overwrite data the client never loaded. Exercise paging
and retry while observing form change events and the submitted data. Keep
the last successful page and mounted headers during a pending request. Test
with a delayed response and verify that the header and navigation survive
the request, a retry and the new page. See the
[remote collection example](../examples/remote-collection/README.md).

Cancel a page read from the provider while the view is still active. Check
that Retry becomes available on first load and after a page is already
visible. Retrying requests the cancelled page and leaves form data intact.

Mount two independently registered sources. Put the first on page two and
revoke the second while it loads. The first source should keep its page without
reissuing its request. The revoked request must be aborted where possible, and
a provider that still delivers its result must leave the revoked view unavailable.

When adapting rows into an isolated local presentation, disable local
pagination and keep the provider's pager in the presentation's normal
navigation region. Check that a provider page still exposes Next with
`pagination: false` and that an omitted total shows only the current page.
In a composed shell, activate an authored Next Button and compare it with
the pager Slot. Both should navigate provider pages and become unavailable
while the same read is pending. Read-only rows must not suppress page
navigation. Use the explicit provider total to determine whether Last is
available, even when the current page is short.
Keep the presentation owner stable when only a request or operation state
changes. A wrapper that creates a new projected control can otherwise lose
the remote context while the renderer still holds the previous element.
After closing an operation form, check that the same pager is still usable.

When the isolated form applies page data after the provider responds, test
the handoff at each renderer commit. Use pages with different record IDs,
values, and row counts. The page label, records, and action targets must
stay in sync throughout the handoff. Run a retained pager action from
the old page and verify that it cannot restart an obsolete request.

Change the page size on the same provider while a later page is visible.
While the first page at the new size loads, keep the old rows and page
summary calculated with their original size. Retry a failed size change and
check that inspection follows the same record ID to its new position if
that record is present.

Open details for a record, then load another page whose row at the same
position has identical displayed values and a different provider ID. The
first record's selection or expansion must not transfer. If inspection
state survives paging, return the first ID at a different position with
a changed projected value and verify the detail shows the current data.

Adding a data source can change the data and navigation behavior without
changing renderer selection. For example, forcing a table in the remote
adapter bypasses the automatic expandable layout for nested records. Compare
the same schema and control with and without `dataSource`, including a nested
array with no explicit presentation and a nested array with an explicit table.

Use the dispatch winner for the projected page when checking remote
compatibility. A lower-ranked compatible renderer cannot authorize a
higher-ranked renderer to receive the page. Test a registered provider
against a legacy registry and check that the host makes zero requests.
Repeat while changing the registry and UI schema together so intermediate
rendering state cannot start an obsolete request.

An edit form can display a server-owned ID even when the create form omits
it. Resolve the form by operation and load the complete record by its
provider ID. Using the row index or the editable draft as the update target
can change the wrong record after paging or sorting.

A visible page can outlive its query while the next request is loading.
Disable its write actions during that interval and reject callbacks retained
from a replaced or unmounted page. Exercise a retained Edit callback with
the same row index on two different pages.

Have the provider fail an Add or Edit operation while its view is active.
Check that the collection shows the failure and re-enables permitted
actions without requesting a page refresh. Close a separate operation form
without saving and verify it returns without a failure message. A later
successful save still refreshes the visible page using the same provider.

## Raw cron syntax and scheduler compatibility

The six-field reference editor can preserve cyclic ranges such as `FRI-MON`
without projecting them into the picker. A host that schedules with Spring
should validate the stored expression with Spring's parser. Report scheduler
syntax rejections through schema validation and keep the rejected text
editable. [Spring range parsing](https://github.com/spring-projects/spring-framework/blob/main/spring-context/src/main/java/org/springframework/scheduling/support/BitsCronField.java)

## URLs and image data require different checks

Classify an authority using the web platform's URL grammar, including slash
and backslash in the authority prefix. Apply the dedicated image-data flag
even when `data` appears in the host's scheme allow-list. An allowed source
still needs ordinary image loading and decoding. Verify all three decisions
with the `url-policy-authority-and-inline-images` behavior case.

## Registry reads on ordinary form edits

Renderers and cells obtain their registries from the current host. A reactive
copy of a supplied registry can schedule its entire dependent renderer graph
when form data changes. Read the registry and readonly flag directly from the
host when dispatching. Verify that a large form stays responsive after data
updates and that replacing a registry still refreshes its dispatch results.

## Browser form themes include the rendered surface

Verify the surface behind the fields as well as their theme tokens. A demo
page or iframe can keep a light background while the renderer switches to
dark text-field styling. Test explicit Light and Dark against the opposite
system preference, then change the system preference with the form mounted.
Check the computed `color-scheme` on the custom element and the surface in
each document. For canvas renderers, sample an unobstructed rendered pixel
inside the viewport too. Include a light iframe inside a dark host. Theme
changes should preserve the mounted form's values and emit zero data writes.
Open a validation summary in both themes and check the title and message
against the dialog surface. Testing the canvas background alone can miss
a popup whose surface and inherited text color come from different themes.

## Shadow-hosted controls need their border defaults

When a control has a border color but no visible border, inspect its computed
width and style inside the shadow root. A utility can specify a color while
its border shorthand fails because the style variable is missing. Supply the
missing style default in that root and let the renderer keep its theme, focus,
and validation colors. CSS property registrations from a component stylesheet
can behave differently inside a shadow root. Test the packaged element in a
page without a global utility stylesheet so document-level defaults cannot
mask the issue. Check computed borders on a text field, a select, and an
outlined action button at rest. An outlined button may look like plain text
until hover even when its action and accessible name work correctly.

Theme variables defined on the document root can also supply field sizing and
typography. Provide those defaults on the shadow host so the component's theme
works without a page stylesheet. Measure the settled field and its dropdown
icon in the packaged component. If a wrapper changes how the trigger is
centered, reset any positional transform inherited from the underlying library.
Check the Cron picker's leading button in the same standalone host. A
translation that depends on two CSS custom properties can fail when either
default is missing. Verify that the button fits inside the field, shares its
vertical midpoint and still opens from the keyboard.

For a color field, also compare the swatch trigger's vertical midpoint with
the textbox midpoint and verify that the trigger fits in the leading text
padding. Measuring containment alone can miss a visibly off-center swatch.
For a multi-select, inspect the visible boundary of the dropdown field. A
Skeleton field can draw its edge with an inset ring, and the
Sketch theme uses a drawn outline on the field itself. Check the ring or the
drawn outline in the packaged renderer and verify the field still opens and
closes from the keyboard.

## Dynamic property and tuple item actions share their placement

Match the action positions in both row types. With separate labels, align the
actions with the label and keep the editor full width. With an integrated
label, keep the actions in a compact column at the trailing edge of the
control. Additional properties can be renamed, while tuple items use
positional labels and offer Delete alone. Match Delete button size and icon
weight across both rows in the same family. Let the label row reserve the
action button's height so its focus ring and hit area stay above the editor.
Checking just the top edges can miss an overlap when small label text shares
a row with a taller icon button. Compare their vertical centers for a
single-line label and the first line for a wrapped property name.
When a tuple row supplies its positional label, suppress the delegated
editor's visible copy and preserve that name for assistive technology.
For a mixed value, check that the label sits above both the type selector
and its value editor and that those controls start on the same row.
Compare the field borders with help and validation below the value editor.
Aligning the bottom of the entire editor moves the type selector as feedback
appears. Switch locale to confirm that translating a hidden delegated label
does not produce a second visible label.
Put a property-name validation indicator immediately after the name in that
same row. The indicator belongs to the name and should never introduce a
leading gutter or change the width of the value editor.
Keep the rename focus target on the delegated input when its frame also contains
the row action buttons. Reuse the selected renderer’s actual label presentation,
including when a custom renderer supplies its own input chrome.

**Check** Compare both rows in the same renderer and theme. Exercise long labels,
keyboard focus and narrow layouts. The label should wrap before the actions and
the editor should keep its available width. Compare a fixed tuple field and
the first additional item in the standalone pagination example at desktop
and narrow widths. Repeat the checks in the composed regions example, where
the dynamic-entry and lesson sections sit in authored slots. Use a freshly
built renderer bundle for both examples. Check for borders introduced by
native or library styles on the positional label row.

## Authored table cell position

Open row details from a page with several identical Edit details labels.
Cancel a draft, then reopen and Apply an edit. Check that the original
row's action has focus after each closure, including the browser's active
accessibility control in a canvas host. A focus request owned by the dialog
must expire on external document replacement.
Repeat with the Contact cell's separate dialog. Focus returns to that cell's
Edit Contact button, and Apply writes only the edited cell value. If applying a
removal opens another confirmation, keep focus within the dialogs until the
cell dialog closes.

Check ordinary array-table column widths in a wide container. Expanding a fixed
table to fill its wrapper can make the browser redistribute the extra width
among authored columns. Verify the measured width against the resize handle's
current value. Within a composite cell, reserve the validation indicator's
space so adding or clearing an error preserves the preview width.
Equal automatic columns can leave freeform text clipped while compact editors
have spare room. In the Array controls Sessions table, check that the titles
and their clear controls fit at desktop width. Resize Title and compare the
neighboring column widths. Repeat an in-bounds drag as a single movement and
as several rapid movements. Both must land at the same width without changing
form data. Avoid adding each delta to a width captured during the last render.
At a narrow form width keep the header and body
on the same horizontal scroll and let the page-size picker wrap above the
navigation controls in the footer. Wrapping the size picker alone can leave
the next or previous button without usable space when the translated page
summary is long. Check both button bounds and activate both directions with
that translation at a narrow width.

At that width, use Tab and Shift+Tab to move between offscreen columns. A
text editor can own focus while the entire cell remains clipped. Check the
focused control and its heading inside the table viewport and confirm the
outer form's horizontal scroll, page, and data stay the same.

Check the text viewport inside compact numeric cells as well as the column's
outer width. Action buttons and space reserved for Clear can consume the
entire editor. In Sessions, set Minutes to 110 px and check that both digits
fit before and after focus. Exercise the step and Clear actions when offered.

In narrow collection headers, icons and localized action names can leave
too little width for even one word of the title. Allow the actions to flow
below the heading while staying inside the header. Resize Sessions with
Collapse, Delete and Add present. Check their order and tab stops after
reflow, then collapse and reopen the collection and verify the checked rows
and pager state are retained.

In the release-readiness [TableLayout example](../examples/table-layout/README.md),
compare the rollout status picker and deployment note in the framework-native
view and in a standalone Web Component hosted on a plain page. Use the same
theme and control variant in both. Check that the library's typography and
field sizing resolve, that the picker indicator fits inside the field with room
for the value, and that the fields remain usable in light and dark mode.
For a shadow root, check computed styles on the controls: a library's
document-root defaults can be out of scope even when its utility classes and
theme stylesheet are present.

In [TableLayout](spec.md#136-tablelayout), a cell owns its position even
when it contains `null` or its child has a hiding rule. The table does not
introduce a data path segment for the row or column. Verify that hiding a
bound control leaves adjacent content under the original header and that
editing the control writes to its original scope.

Structural walkers must visit the caption, headers and body cells as well as ordinary
`elements`. On an object branch change, keep the original body cell or column
header when its child is omitted. Check a dynamic heading update and a
conditional cell in the same table to catch projections that drop either
element's authored position.

Apply the caption's visibility rule before creating its native wrapper. A
caption has no grid position to preserve.

A canvas accessibility adapter can expose a collection role without any
rows, cells or header associations. Inspect the browser accessibility tree
for a named table, row and column headers, and the actual editor under its
cell. Hide a spanned editor through a rule, restore it, and confirm keyboard
editing still writes to its original scope. Verify that the malformed-layout
diagnostic and recovered editors appear without a stale table.

Spans belong to their origin cell. A covered `null` produces no cell, while
an uncovered `null` still produces an empty cell. Keep the native span
attributes when a rule or conditional projection hides the origin's child.
When a direct child owns `options.layout.colSpan` or `rowSpan`, preserve its
footprint before conditional omission removes that child. A numeric column
count has the same semantics and geometry as that many empty definitions.

A renderer skin can decorate table dividers without replacing the native
table. Use the actual cell edges, so a divider stops at a spanned cell and
realigns when the cell geometry changes. Keep decorative strokes out of the
accessibility tree and pointer hit testing.

### Recover editors when table structure or geometry is invalid

A bad row or span can make the table grid impossible to render. Keep the
layout diagnostic and derive recovery children from the authored caption,
headers and rows, even when a header or row shape is malformed. Pass recovered
children through the same rule and projection walkers as other children. A partially resolved grid may have already dropped an editor that
occupies a covered position. Recover that editor in its authored order and
dispatch each descriptor's child once without its span. Verify that the
result has no table semantics, and that keyboard users can reach the
recovered controls and correct invalid data. See
[`table-layout-malformed-recovery`](../conformance/behavior.json).

Check the visible recovery message against the form background in light and
dark themes. Low-level text primitives can use a default foreground even when
the enclosing form is themed. Use the active renderer's foreground or error
color so the message remains readable.

## Responsive layout bounds and identity

Wrapping can move a column to its own line while its minimum width still
exceeds the whole pane. For a form designed to fit without sideways
scrolling, give each column a compact full-row span and apply the larger
minimum widths at the container size that can accommodate them. Apply the
same check to nested field rows. Resize the Job Application pane while an
applicant text field is focused and verify that it remains reachable and
editable in both layouts.

Viewport queries cannot detect changes made by a split pane or sidebar
at a fixed window size. Use the row's logical content box for breakpoints.
When a breakpoint supplies a new main-axis sizing mode, clear the inherited
mode before resolving conflicts. Exercise a base fixed width followed by a
span and then a weight, with an inherited minimum across all three states.
Test an invalid override under the same property name as a valid inherited value.
Check misspelled breakpoint names in the authoring tool and preserve base
sizing when an unknown name is the child's only override.
Change the sizing of each retained child wrapper without rebuilding its
renderer. Test the inclusive boundary with a focused editor and leave
the viewport unchanged while resizing the row.
In Compose, moving a retained editor to a different row parent can still
detach its focus target. Keep the children under the same layout parent and
recalculate line placement during measurement. Verify keyboard input after
the child has wrapped and returned to its original line. Repeat with ordinary
`wrap: true` and no named breakpoints. Start a numeric edit with a lone minus
sign, narrow and widen the form, and verify that the focused editor still
contains the minus sign and that resizing emits zero writes.


## Committed branch identity, URL components and draft validity

For a confirmed `oneOf` switch, write the selected branch's direct property
constants after merging defaults and preserved enclosing properties. Remount
the appointment example using the saved value. The selected branch must be
recoverable even when another field is invalid.

Keep a whole interpolated URL intact until policy evaluation. When the URL has
authored surrounding text, encode interpolated values as components before
applying policy. Exercise both destinations even when the interpolation comes
through a declared text parameter or a dynamic overlay.
Include a Markdown reference definition with its destination on a second
line. Use the parser's destination boundaries, including an optional angle
wrapper, to distinguish a whole URL from a substituted component.
In the extended profile, repeat inside a quote with an explicit quote marker
on each line. Check a neighboring prose paragraph and a fenced code example
so the continuation handling leaves ordinary quoted text intact.
Exercise a reference used before its definition, with the first definition
inside a list or extended-profile quote and a duplicate at the top level.
Change the URL policy to refuse the first destination while allowing the
second. The link text remains visible and the second destination stays unused.
If a browser image loader requires an absolute URI, resolve permitted relative
destinations against the host document base after policy checks. Verify a
successful asset request through the mounted renderer.

Check multiline text independently of URL interpolation. In Label
interpolation, place a customer name with a blank line and an entity-like
spelling inside an authored heading and bold text. Inspect the complete
heading name and emphasis range. The blank line remains part of the value,
the entity-like spelling stays literal, and the following authored link
retains its destination.

An invalid JSON draft can block consumption while the stored JSON is valid.
Treat that parse error as part of the editing contract. Optional language-service
diagnostic publication uses its own policy.

## Category tabs need a keyboard and accessibility path

An ordinary Categorization may draw its headers with themed buttons. Expose
them as tabs, keep the selected state and active panel relationship current,
and make the active tab the entry point from the browser's Tab sequence.
Exercise horizontal navigation in both reading directions and vertical
navigation with a middle category hidden. Verify that focus can move to the
remaining tab while the form is readonly and no form data is written. A
validation details action in a tab header still needs independent access.

From the selected browser tab, tab into a panel that begins with a text
label and continue to the next control after the form. Repeat with a panel
whose first meaningful content is already focusable. The first panel needs
its own focus stop. The second can send focus straight to its first control.
Hide the selected category while the browser panel or one of its controls
owns focus. Recover focus on the surviving selected tab. Repeat while an
external host control is focused and confirm that focus stays there.
