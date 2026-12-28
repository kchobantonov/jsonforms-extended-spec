# Declarative TableLayout

**Status:** TL1 approved and implemented. See the [specification](../docs/spec.md#136-tablelayout) and [portable example](../examples/table-layout/README.md).

## TL1 · Add an authored table layout

**Decision:** Add `TableLayout` as a portable UI schema element for
tabular content with explicitly authored columns and rows. The first version
uses positional rows and a single element or `null` per cell.

REST Demo's former private `Table` supplied the use case. The Admin now
materializes `TableLayout` rows for the catalogs and Form bindings using the
loaded data. The standard JSON Forms renderer handles each cell. The host
continues to own catalog queries, paging and action execution.
[REST Demo workspace evidence](admin-workspace.md#workspace-renderer-reuse)

Array tables already provide repeated item rows, field-based columns, and
collection operations. `TableLayout` would let the author place UI schema
elements into each header or cell, with row and column counts inferred from
the authored structure. Use table semantics for content whose headers convey
the relationship between values. [Array table columns](../docs/spec.md#18211-collection-pagination-and-whole-row-details)

### Proposed shape

Keep column definitions and write each body row as an array of cells. A cell
contains one UI schema element or `null` for an empty cell. Use a standard
layout as the cell element to place multiple children together. This avoids
separate row and cell wrapper objects for the initial use case. Keep column
definitions as objects so each can carry its header and later accept a
column-level option if needed.

```json
{
  "type": "TableLayout",
  "columns": [
    { "header": { "type": "Label", "text": "Purpose", "i18n": "purpose" } },
    { "header": { "type": "Label", "text": "Linked form", "i18n": "linkedForm" } },
    { "header": { "type": "Label", "text": "Actions", "i18n": "actions" } }
  ],
  "rows": [
    [
      { "type": "Label", "text": "Browse", "i18n": "browse" },
      { "type": "Label", "text": "Company browse form" },
      {
        "type": "HorizontalLayout",
        "elements": [
          { "type": "Link", "href": "#browse", "label": "Open form", "i18n": "openForm" },
          { "type": "Button", "action": "changeBrowseForm", "label": "Change form", "i18n": "changeForm" }
        ]
      }
    ],
    [
      { "type": "Label", "text": "View", "i18n": "view" },
      { "type": "Label", "text": "Unlinked", "i18n": "unlinked" },
      null
    ]
  ]
}
```

Each row has one entry per column, in column order. Reject a row with a
different length. An explicit `null` renders an empty table cell.
Column-keyed rows would allow column reordering without rewriting rows.
Positional rows keep a small authored table closer to its rendered shape.
Revisit keyed rows or cell descriptors when a concrete use case needs them.

Render native table, row, header and cell semantics on the web. Dispatch
the header and cell elements through JSON Forms at the enclosing schema and
data path. Preserve normal renderer selection, translation, rules, read-only
state and validation. Conditional child content may disappear while its cell
retains its column position.

### Proposed acceptance case

Author a two-column table with translated headers, a bound Control and a
host Button. Change locale and edit the Control. Verify header associations,
the original data path, field validation, and keyboard access to the Button.
Hide the first cell's child with a rule and confirm the second cell still
aligns under its own header. Check that an explicit empty cell occupies its
column and that a layout inside a cell dispatches both children. Exercise
the same case through the mounted renderer registry in Svelte, React and Vue.

### Executed checks

The spec tests and build passed. The Svelte Chromium regression verified
header and cell delegation, edits to the original path, field validation,
explicit empty cells and malformed-row rejection.
The mounted React and Vue regressions verified the original control scope and
retained cell positions after a visibility rule, as well as malformed-row
rejection. The packaged REST Demo Chromium run verified the shared renderer
in both languages and exercised responsive layout, catalog paging, row
actions, bindings and the editor round trip with mocked APIs.

### Shared core projection

Shared conditional projection visits authored headers and cells in the same
object context. A projected-out header keeps its column header element and a
projected-out body child keeps its cell. Shared dynamic tree discovery and
projection visit the same children. Core regressions reproduced both gaps
before the fix.

Mounted React and Svelte tests exercised conditional projection and a
dynamic heading update together. Both verified that the surviving editor
keeps its identity and that the restored field still has its original data.
The Vue adapter test verified conditional projection and editor identity.
It did not exercise dynamic heading overlays.

## TL2 · Span body cells

**Status:** Approved and implemented. A cell descriptor accepts `element`,
`colSpan` and `rowSpan`. Ordinary UI elements and `null` remain valid.

**Decision:** Keep rows rectangular. A span starts at the descriptor's
position. Its covered positions contain `null`; a `null` outside a span
continues to represent an empty cell. Reject overlaps, occupied covered
positions and spans that extend outside the table. Omit covered positions
from the rendered DOM and emit native span attributes on the origin cell.
Preserve the footprint when conditional projection removes the origin's
content. Spans apply to body cells.

For example, in a three-column row, a cell spanning the first two columns
could be authored as follows.

```json
[
  { "element": { "type": "Label", "text": "Company" }, "colSpan": 2 },
  null,
  { "type": "Control", "scope": "#/properties/status" }
]
```

The core span tests exercised skipped covered positions, untouched empty
positions, bounds and overlap rejection. Mounted React, Svelte and Vue tests
checked both native span attributes and retained the origin cell while its
conditional content was omitted. See the
[span example](../examples/table-layout-spans/README.md).

## Demo examples

Release readiness uses authored headers and editable rollout fields. Sales
dashboard omits all column headers and combines cards, report images, and an
activity panel using both spans. Both examples rendered in the React Ant
Design, Vue Ant Design, and Svelte Shadcn demos. The demos share the
UI schemas and use each host's theme for the visual treatment.
