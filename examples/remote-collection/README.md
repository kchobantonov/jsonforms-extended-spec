# Browse companies with a collection provider

The [remote browsing profile](../../docs/spec.md#33-remote-collections)
uses an ordinary array Control with `options.dataSource`. The flat item schema
selects the same default table as a local control. The table fetches one
page at a time and displays Name and Country using the item schema titles.
The schema is a root array and each browse control uses scope `#`. The Data
tab shows an empty array throughout browsing. The same source also
powers Expandable, List with detail, Composed, and AG Grid.

1. Open the example and confirm the provider receives a request for page 0
   with a size of two. The table shows the first two companies.
2. Select Next. The provider receives a request for page 1. The Data tab
   still shows the same empty array.
3. Fail or cancel a page request from the provider and retry it. The same
   page is requested again while the last successful page stays visible.
4. Close the collection during a pending request. Its result must be ignored.

To check isolated registrations, keep Companies on its second page and revoke
a second source while that source loads. Companies should stay on page two.
The second view becomes unavailable, even if its obsolete result arrives later.

## Compare automatic presentation

In the Schema tab, add an `offices` property of type array with string items
to the company schema. Keep the Table tab's control free of a `table`
variant. Both local and remote controls now select expandable records.
To compare the local view, remove `dataSource` and put the same company
records in the Data tab. Set `variant: "table"` in both views to select the table
again.

The demo offers read-only browsing. Mutation buttons and selection used for
bulk deletion are hidden. ListWithDetail selection remains available for
inspecting a record.

In the Composed tab, move between pages using the pager below the item
cards. A shell with authored paging Buttons uses the same provider state.
Try Next during a delayed request and Last with a provider that omits the
total. Both directions should be unavailable in those respective states.

A host can reproduce the sequence with static page documents or a test
provider. The provider is registered by the application under `companies`.
For a live page size change, navigate to page two and change
`options.pagination.pageSize` through the host. The previous page stays
visible while the provider loads page zero at the new size.

If the host registers separate Add or Edit forms, exercise a provider
failure and then close a fresh form without saving. The first operation
shows a failure message, and both leave the current page visible. A
successful save refreshes that page.

## Check renderer compatibility

Open the same example through the host with a registry that lacks remote
collection support. Expect an unavailable message, no local collection editor,
no provider request and no form-data change. Switch to a registry that supports
the selected remote presentation and retain the `companies` registration.
The first page should load normally. Then remove the provider registration to
verify the separate source-unavailable state. Removing `dataSource` from the
control lets the host open it as an ordinary local array again.
