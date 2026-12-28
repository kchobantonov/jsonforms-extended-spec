# Table layout: sales dashboard

The [TableLayout model](../../docs/spec.md#136-tablelayout) arranges three
metrics, two illustrated reports, and recent activity. The numeric
`"columns": 3` declares three tracks without a header row. Group titles sit above
their content, inside the card frame when the renderer draws one. The chart
images show sample data and include text alternatives.

1. Check that Revenue trend spans two columns and Order status spans
   two rows. Sales channels shares the second report row, and Recent activity spans the full table.
2. In the Data tab, set `showRevenueTrend` to `false`. The trend card
   disappears while its two-column cell stays in place.
3. Replace a `null` covered by either span with a Label. Check the layout
   diagnostic and the vertical recovery sequence. The spanning origin and the
   inserted Label each appear once in authored order when visible. Restore
   `null` to recover the original span.

## Column count and child spans

For two columns without headers, use `"columns": 2`. Define column and
row spans on the child through `options.layout`. This example spans the
Revenue label across the first row and the Order status label across the
following two rows.

```json
{
  "type": "TableLayout",
  "columns": 2,
  "rows": [
    [
      { "type": "Label", "text": "Revenue", "options": { "layout": { "colSpan": 2 } } },
      null
    ],
    [
      { "type": "Label", "text": "Order status", "options": { "layout": { "rowSpan": 2 } } },
      { "type": "Label", "text": "Shipped" }
    ],
    [
      null,
      { "type": "Label", "text": "Pending" }
    ]
  ]
}
```

Each row still has two positions. Use a column definition array to supply
headers or other column metadata. The dashboard uses direct spans for the
Revenue trend and Order status cards and descriptors for the remaining
spans. A descriptor can also span a cell with no content.
