# Additional items pagination for courses

The course code is a fixed tuple position. Twelve trailing lesson titles use local pagination: true, overriding the scoped config false and showing five per page. The second course inherits false. Remove the config to see pagination enabled by default; replace true with {"pageSize": 10} to customize the size. Add reveals the new lesson; delete on the last page reconciles the page without changing the fixed reference.


## Feature navigation

Explore one feature at a time using the tabs: **Paginated items**, **Unpaginated items**. Tab titles are localized in English and Bulgarian. The tabs share the existing form data.
