# Table layout: release readiness

The [TableLayout contract](../../docs/spec.md#136-tablelayout) lays out a
release checklist with column headers, editable rollout fields, and evidence
for each workstream.

1. Change locale from English to Bulgarian and check the four column headers.
2. Enter a deployment note shorter than six characters and check its
   validation feedback. Turn off **Show deployment note**. The evidence
   cell stays in place while its editor is hidden.
3. Compare the two lines of evidence in UI regression with the empty evidence
   cell in Post-release review.
4. Remove an entry from one of the authored rows and check the invalid table
   diagnostic.
