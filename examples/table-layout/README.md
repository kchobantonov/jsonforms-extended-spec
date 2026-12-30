# Table layout: release readiness

The [TableLayout contract](../../docs/spec.md#136-tablelayout) lays out a
release checklist with column headers, editable rollout fields, and evidence
for each workstream.

1. Change locale from English to Bulgarian and check the caption and the four column headers.
   Check the closed **Rollout status** dropdown indicator, then open the list
   with the keyboard and choose a different status.
2. Enter a deployment note shorter than six characters and check its
   validation feedback. Turn off **Show deployment note**. The evidence
   cell stays in place while its editor is hidden.
3. Compare the two lines of evidence in UI regression with the empty evidence
   cell in Post-release review. In the Sketch skin, check that the dividers
   follow the row edges in both light and dark modes.
4. In the UI Schema editor, remove the final empty entry from the Post-release
   review row. Check that the layout diagnostic remains readable in both light
   and dark themes, and verify the vertical recovery sequence.
   The caption appears first, followed by the column headers and the body
   elements in authored row order. Edit **Rollout status** and **Deployment note** and
   verify their original bindings and field validation. Restore the empty
   entry to return to the table with the edited values.

## Caption and column metadata

The example uses a Label caption, row headers in the Workstream column, and
a width and centered alignment for the Status column. This excerpt shows
the same options with a single row.

```json
{
  "type": "TableLayout",
  "caption": { "type": "Label", "text": "Release readiness" },
  "columns": [
    {
      "header": { "type": "Label", "text": "Workstream" },
      "rowHeader": true
    },
    {
      "header": { "type": "Label", "text": "Status" },
      "width": "12rem",
      "align": "center"
    }
  ],
  "rows": [
    [
      { "type": "Label", "text": "Production rollout" },
      { "type": "Control", "scope": "#/properties/rolloutStatus" }
    ]
  ]
}
```
