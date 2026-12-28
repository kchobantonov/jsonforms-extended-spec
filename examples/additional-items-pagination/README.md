# Additional items pagination for courses

The course code is a fixed tuple position. Twelve trailing lesson titles use local pagination: true, overriding the scoped config false and showing five per page. The second course inherits false. Remove the config to see pagination enabled by default; replace true with {"pageSize": 10} to customize the size. Add reveals the new lesson; delete on the last page reconciles the page without changing the fixed reference.

Reduce the paginated course to two lessons, then remove all its lessons. The
footer remains in place, both navigation buttons are disabled, and the size
selector remains usable. Add enough lessons for a second page and check that
navigation becomes available in the same footer. Set a fixed size with
`{"pageSize": 5, "pageSizeOptions": [5]}` to see the footer without a size
selector. The unpaginated course has no pager.


## Feature navigation

Explore one feature at a time using the tabs: **Paginated items**, **Unpaginated items**. Tab titles are localized in English and Bulgarian. The tabs share the existing form data.

In both tabs, compare the first lesson with the fixed course code. When the
renderer places labels above their editors, Delete shares the lesson's label
row and the editor below uses the full width. When a label is integrated
into the editor, Delete sits beside the editor.
