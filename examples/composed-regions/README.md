# Composed object and tuple regions

The two categories demonstrate independent optional capabilities in
[§31.4](../../docs/spec.md#314-optional-object-and-tuple-regions).
Each moves an existing dynamic-entry or trailing-item section ahead of its
fixed fields, with its pager placed separately.

- Profile references have two schema-defined fields and three dynamic entries.
  The declared primary reference also matches the pattern schema and must
  appear only once. Navigate all dynamic entries, add a property using the
  scoped action, rename a live entry and attempt a collision. Preserve its
  value, applicable schema constraints and literal key.
- Course lessons have a fixed code at index zero and three trailing lessons.
  Navigate to the next page and edit trailing lessons. Every edit
  uses the absolute source index. Moves must stay outside the fixed prefix.

Where the renderer uses a separate label row, check that Rename and Delete
align with each reference name and sit entirely above the value editor.
Repeat for Delete on each lesson row. Both editors keep their available width.

Remove or duplicate a reserved section slot to exercise recovery to one
standard section. Remove the separate pager slot to restore the section's
own pager. Verify read-only access to all pages and correction of invalid
imported entries.

Enable each capability separately in the host. Unsupported optional features
must produce diagnostics and retain the standard editors.
