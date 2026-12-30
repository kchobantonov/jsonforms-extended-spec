# Resource interactions: search and paging

This optional companion to the [reviewer directory](../resource-reviewer/README.md)
illustrates §32.4 with two separate directory contracts and a common team input.
Each category has its own resource binding, and an inactive category starts no
queries. The saved reviewer IDs remain independent of directory results.

## Search and load more

Register `directory.search` with a declared team parameter and an independently
approved, debounced interaction query. The native picker emits `searchChange`
with `{ "query": "Alex" }` and `endReached` when another page is needed. The
provider accumulates results and owns cursor handling, ordering and duplicates.
Its result contract uses string-valued `value` and `label` fields. The picker
accepts the exact typed option paths `items`, `loading`, `error`, `hasMore` and
`isLoadingMore`. Refresh, retry and load-more buttons use the same scoped
resource command contract.

Switch the team during a pending search, then resolve the earlier response.
Only the latest authorized query may publish. Repeated end-reached events
must not append duplicate pages. The saved ID remains visible until the user
explicitly changes it.

With a delayed page-two response, activate **Load more** twice and verify one
request while page one's choices remain usable. Have the provider cancel that
read. **Load more** becomes available again and requests page two. Fail that
request and use **Retry** to request page two once more. Return the full
accumulated prefix and check that each choice appears once. A new search
starts at page one. The saved reviewer stays unchanged throughout.

## Numbered directory pages

Register `directory.pages` as an independent, page-replacement provider. The
picker accepts `items`, `loading`, `error` and nullable `total`; previous and
next buttons target the named resource. The host determines navigation
availability. Unknown totals do not justify a guessed last page. Move through
pages without replacing a saved ID whose choice is outside the current page.

Both categories use mock directory records. No live service or credential is
required. The optional interaction, cursor and numbered-navigation capabilities
must be implemented and verified separately from the basic items-only picker.

The [reference mock host](mock-host.mjs) supplies the same two directory
providers to JavaScript demos. It contains fixture records, verifies request
shape and origin, and exercises cancellation without a live service.
