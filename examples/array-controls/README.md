# Example: array controls

**Example ID:** `array-controls`\
**Demo entry:** **Spec: Array controls** (`#/examples/spec-array-controls`)\
**Domain:** conference programme\
**Specs covered:**

- [Array tables and detail forms: baseline versus extension](../../docs/spec.md#1821-expandable-arrays-and-list-with-detail)
- [Shared array action options](../../docs/spec.md#1821-expandable-arrays-and-list-with-detail)
- [Expandable array-item forms](../../docs/spec.md#1821-expandable-arrays-and-list-with-detail)
- [List with detail](../../docs/spec.md#1821-expandable-arrays-and-list-with-detail)
- [Shared array item labels](../../docs/spec.md#1821-expandable-arrays-and-list-with-detail)
- [Array Add-item initialization](../../docs/spec.md#1821-expandable-arrays-and-list-with-detail)
- [Array-level errors and item summaries](../../docs/spec.md#1821-expandable-arrays-and-list-with-detail)
- [Array matching constraints: contains and matching counts](../../docs/spec.md#1821-expandable-arrays-and-list-with-detail)
- [AG Grid array control](../../docs/spec.md#1821-expandable-arrays-and-list-with-detail)

One schema, five presentations, one tab each. The example exists to make the
**selection rules** visible rather than described, because that is the part
that surprises people: you do not pick an array renderer by naming it, except
when you do.

| Tab | Array | Chosen because |
| --- | --- | --- |
| **Table** | `sessions` | It nests a `room`, so `options.variant: "table"` explicitly selects the table. |
| **Expandable** | `speakers`, `announcements` | The items nest. **No option asks for this**; the shape decides. |
| **List with detail** | `sponsors` | `type: "ListWithDetail"`. An element type, not a Control option. |
| **AG Grid** | `tickets` | `options.variant: "ag-grid"`, naming the renderer outright. |
| **Add, remove and bounds** | `rounds`, `checklist`, `reviewers` | Three different ways of being told what may change. |

## Files

| File | Role |
| --- | --- |
| `schema.json` | Eight arrays: flat rows, nested rows, nested arrays, bounds, and a `contains`. |
| `uischema.json` | The five tabs. Plain JSON throughout — nothing here is composed in TypeScript. |
| `data.json` | Enough to fill every presentation, and one deliberate failure (no lead reviewer). |
| `config.json` | `restrict: true`, which is what turns `minItems`/`maxItems` into prevention. |
| `translations.json` | English and Bulgarian, including the tab labels. |

Some explanatory Labels in `uischema.json` supply only an i18n key. Import the
UI schema with `translations.json` to display those messages in the active
locale.

## Table: an explicit request beats the ranking

Select a session to enable Delete and confirm that Tab moves from Collapse
to Delete and then Add. The toolbar follows the same order visually.
Collapse the table with a session checked, reopen it, and verify that the
same session is still checked. Repeat with an open speaker in Expandable and
a selected sponsor in List with detail. The outer panel and the chosen item
keep independent state.

Resize the Title column and check that Track, Minutes and Room retain their
widths. Repeat the same drag as several rapid movements within the column's
limits and verify that it reaches the same width. Narrow the form so the
table scrolls horizontally and the pager wraps inside its footer. Repeat
with a longer translated page summary and check that Previous and Next
remain reachable. If the toolbar needs a second line, keep the title
legible and put Collapse, Delete and Add below it in the same order. The
resize and layout changes preserve the session values and the current page.

At 260 px, set Title, Track, Minutes, and Room to 180, 120, 110, and 140 px.
Focus the first Title field and tab to Minutes. The table scrolls to reveal
the editor and its heading together. Use Shift+Tab to return to Title and
check that the surrounding form, current page, and stored values stay put.

Set Minutes to 110 px using the column resize control. Check that `45` and
`30` are readable both before and after focusing their cells. Where the
renderer has step buttons and Clear, check those actions at the same width.

`sessions` items contain a nested `room` object. Ordinary selection prefers the
**expandable** presentation for that shape, so a table has to be asked for:

```json
{ "type": "Control", "scope": "#/properties/sessions",
  "options": { "variant": "table", "cells": { "room": { "summary": …, "detail": … } } } }
```

The nested property stays a **column**. It is not flattened and it is not
dropped: `cells.room` gives the column a one-line summary and a detail dialog.

`summary` is a **scoped control**, not a format string:

```json
"summary": { "type": "Control", "scope": "#/properties/name" }
```

For an object it resolves that one property; for an array it previews up to two
values and adds "+N more". There is no interpolation syntax — writing
`"{name} · floor {floor}"` produces the literal fallback, which is how this
example's first draft ended up displaying `{}`.

## Expandable: two controls, opposite options

Expand a speaker, then move that speaker while retaining its identity.
The same speaker remains expanded at the new position. If it moves onto
another page, navigate there and edit its detail to verify the new binding.

Open Delete for a speaker, then explicitly replace the document with a copy
of the same data. Verify the prompt closes and every speaker remains. Open
Delete again to confirm removal of the current item.

The first `speakers` control takes the defaults. The second, `announcements`,
inverts every one of them, so the options are visible side by side rather than
only described:

| Option | `speakers` | `announcements` |
| --- | --- | --- |
| `collapsed` | default — the first item opens | `true` — everything starts closed |
| `collapseNewItems` | default — a new item opens | `true` — a new item stays closed |
| `hideAvatar` | default — the index marker shows | `true` — marker gone, index still readable |
| `hideArraySummaryValidation` | default — child summary shows | `true` — summary hidden, **validation unchanged** |
| `elementLabelProp` | `name` | `text` |
| `showSortButtons` | `true` — Move up/down | default — no reorder |

`elementLabelProp` is an item-relative **data path**, not a JSON pointer.
Headers read "Rosa Iqbal", not "Item 1".

To exercise local paging, set `options.pagination` to `{"pageSize":1,
"pageSizeOptions":[1,2]}` on the `speakers` control. Open Rosa's card, page to
Tomas and return. The same card should still be open. Add a speaker and
check that the pager reveals the new card.

## List with detail

Selected by `type: "ListWithDetail"`. Nothing about `sponsors`' schema asks for
it, and no Control option can produce it — which is the point of including it
beside the other four. Pick an item on the left; the form on the right edits
that item's own data path.

Add a host error to a field in one item and set `showValidationDetails`
to `false`. Its row badge opens a short notice without selecting the item.
Select the item to see the error beside its field. Repeat with an
expandable item and check that the notice leaves it closed.

## AG Grid

`tickets` also nests, and the spec is explicit that this must not push an
explicitly selected grid into another presentation:

> Nested item properties must not force this explicitly selected grid into
> ListWithDetail or expandable-item presentation.

Two things about the grid are easy to get wrong when reading its output:

- **A scalar column is a JSON Forms cell, not text.** `code` renders an
  `<input>` bound to the row. Looking for the value in `textContent` finds
  nothing.
- **Sorting and filtering change the view, never the stored array.** While a
  column is sorted, row dragging is *withdrawn* rather than left to mean
  something ambiguous.

## Add, remove and bounds

Three arrays, three different reasons an action may be unavailable — which is
worth separating, because they are unrelated mechanisms.

| Array | Mechanism | Effect |
| --- | --- | --- |
| `rounds` | `minItems: 1`, `maxItems: 3` + `restrict` | Delete refused at one, Add refused at three. |
| `checklist` | `disableAdd`, `disableRemove` | Both actions gone **regardless of size**; fields stay editable. |
| `reviewers` | neither | Both actions available — the contrast that makes the other two mean something. |

In every case the **handler is guarded too**, not just the button. The spec
requires it, and a disabled button is reachable anyway through a keyboard or a
stale DOM node.

### What Add actually creates

`rounds` items are the spec's own worked example: a required `name` and an
`active` with a default. Add produces

```json
{ "active": true }
```

and the missing `name` **stays an error**. Initialization declares defaults; it
does not invent a valid item, and it is not a satisfiability solver.

### `contains`: an error that belongs to no item

`reviewers` must contain a lead:

```json
"contains": {
  "type": "object",
  "required": ["lead"],
  "properties": { "lead": { "const": true } }
}
```

The `required` matters — without it, `{ "name": "Ada" }` would count as a
match. The failure is reported **against the array**, and it is reported for an
empty array too, where there is no item to hang it on.

One thing to expect when reading the raw validator output: Ajv also reports the
`contains` subschema's own failures at **item** paths, so a single reviewer
without a matching lead produces two errors for the supplied data:

| Instance path | Keyword |
| --- | --- |
| `/reviewers` | `contains` |
| `/reviewers/0/lead` | `const` |

Those item-path entries are an artefact of how `contains` is evaluated, not a
claim that each reviewer is required to be a lead. Presentation should not
repeat them as if they were.

**`minContains`/`maxContains` are deliberately not used here.** They require
draft 2019-09 or later; this example validates under the demo's default
dialect, where they would be silently inert — which would make the example
teach something false.

## Expected behaviour

| Action | Result |
| --- | --- |
| Open **Table** | Sessions in rows; Room is a column showing "Aurora", not an inline form. |
| Click a Room cell | A detail dialog, not an expanding row. |
| Open **Expandable** | Speakers with the first item open; announcements all closed. |
| Edit a speaker's name | The panel header follows it. |
| Open **AG Grid**, sort a column | The order on screen changes; the stored array does not, and the drag handle withdraws. |
| Press Delete on the only round | Refused — the button is disabled and the handler declines. |
| Press Add on rounds three times | Two items are added as `{"active": true}`, then Add is refused. |
| Look at the opening checklist | No Add, no Delete, every field still editable. |
| Set a reviewer to Lead, then clear Lead | An array-level error appears on the array, not on a row. |

## Conformance scope

This walkthrough describes the portable contract. Renderer support must be checked
by a host adapter; the package validates the authored assets, not live UI behavior.

## Scalar and composite cells

The **Scalar and composite cells** tab shows the same conference staff array
as a table and a grid. It covers strings, integers, enum choices, colors,
durations, dates, times, date-times, booleans, objects and arrays. A change in
one view is visible in the other because both edit `staff`.

Address summaries use the street; phone summaries use the array itself.
Open either detail dialog, edit the draft, then cancel or apply it.
`cells.<property>.showEmptyButton` requests a Clear action inside the dialog;
clearing a draft must not commit until Apply. This supplements the existing
Room and Holder detail examples with an array-valued cell.

To check a host configuration update during confirmation, begin clearing a
populated object cell, then update the host's `clearable` setting to `false`
while the prompt is open. The stored object must survive. Repeat with an
explicit `options.cells.<property>.clearable: true` on the column to verify
that the local setting still permits clearing. Open the cell detail with
direct Clear disabled and Apply an ordinary edit. The
[portable vector](../../conformance/behavior.json) supplies exact fixtures and
expected writes under `composite-cell-clear-revocation`.

To check repair of imported data, mount a collection with a number at its
array scope. Change the locale and check that validation still identifies the
invalid collection, the view settles, and the stored number survives. Use Add
to create the first row and verify that the form publishes one array update.

In the regular table, give an editable column a width of 60 px and a maximum
of 130 px. Leave its minimum unset. Check that the resize handle reports
60 px before interaction and that the first keyboard step starts from that
width. Check the neighboring column and the form data after resizing.

The grid supplies explicit column widths, disables filtering on composite and
boolean columns, and enables pagination. A page size of one makes the second
page visible with only two records; the selector offers 1, 2 and 10 rows.
`showSortButtons` requests row dragging, which is unavailable while the view is
sorted or filtered. Page changes and view sorting must not reorder form data.

The added staff records are schema-valid and add no initial validation errors.
An adapter without a matching specialized cell must preserve the stored value;
a fallback is not evidence that its specialized editing behavior is supported.

## Standalone host setup

Load the JSON assets listed in [the catalog](../catalog.json) into a host
with the relevant renderer capabilities. No framework registration module is
required by this package.

All array presentations enable `collapsible`. Use the header toggle to hide and
restore the panel body without losing data or item expansion. Set `collapsed: true`
to start closed; item `collapsed` remains independent.

The reviewers `contains` rule requires at least one entry with `lead: true`.
The field-specific `arrayControls.reviewers.error.contains` translation explains how to fix
that array error in English and Bulgarian, without overriding other contains
messages or requiring the ajv-errors plugin.

The Reviewers control explicitly declares `i18n: "arrayControls.reviewers"`,
so the custom error message is scoped to this example rather than the generic
`reviewers` data path.

## Consolidated demo coverage

Staff cells include an alpha color and a composite address with a nested horizontal layout. Both the table and grid share these cell details.

## Row and cell editing

The **Row and cell dialogs**, **Side panel**, and **Bottom panel** tabs edit the same Sessions data. Row details include Title, Track, Minutes and Room; the Room cell has an independent detail editor. Both dialog types explicitly enable `draggable`, `resizable` and `maximizable`. Drag the header, use the resize corner, and maximize/restore from the header. Dialog changes are drafts until Apply; Cancel discards them. Panel edits apply immediately. The bottom panel starts collapsed.

Acceptance: edit a Room in its cell dialog, cancel, then apply; repeat through the row dialog. Exercise geometry controls on both dialogs. Compare immediate edits in the side and bottom panels and verify sibling rows stay unchanged.

## Compact cell validation

In an editable table with two rows, apply a host error to a text cell and a
numeric cell in the first row. Inspect both rows in the browser accessibility
tree or the native semantics tree. Each editor uses its column heading as its
name. The invalid state and associated feedback follow the affected cells
when the host moves the errors to the second row. Clear the host errors and
verify that both rows keep their names and neither reports an error. These
updates leave the form data intact.

## Move after a host replacement

Enable `showSortButtons` on an editable collection with three rows. Queue
the first row's **Move down** action and replace all three rows through the
host before delivering it. The old action leaves the replacement order
intact. Activate the first replacement row's current button and verify a
single adjacent swap. Run the same check with an expandable array and
ListWithDetail.

Repeat with the pointer held down on **Move down**. Release it once the
replacement row appears in the same position. The release leaves the new
rows untouched, and one fresh click moves the intended row.
