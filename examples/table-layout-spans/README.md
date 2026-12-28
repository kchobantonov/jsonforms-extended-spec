# Table layout: sales dashboard

The [TableLayout model](../../docs/spec.md#136-tablelayout) arranges three
metrics, two illustrated reports, and recent activity. Each column is an empty
definition, so the table renders without a header row. Group titles identify
the cards. The chart images show sample data and include text alternatives.

1. Check that Revenue trend spans two columns and Order status spans
   two rows. Sales channels shares the second report row, and Recent activity spans the full table.
2. In the Data tab, set `showRevenueTrend` to `false`. The trend card
   disappears while its two-column cell stays in place.
3. Add a Label at a position covered by either span. The renderer should
   report an invalid table layout.
