# Customer cards with scoped actions

The [composed presentation](../../docs/spec.md#31-scoped-renderer-composition)
uses one shell for the collection and one Group per visible customer.
Each card takes six of twelve tracks, with two items per page.

1. Edit Bea on page one. Navigate to page two and edit Chen. Check source
   index 2 and the preserved first page. No presentation state enters data.
2. Start removing Chen, replace the array with unrelated records and confirm.
   The stale confirmation must leave every replacement intact.
3. Remove all rows normally. The empty region and Add stay reachable. Add a
   customer, then check disabled and read-only behavior.
4. Duplicate the items Slot or omit navigation on a multi-page collection.
   Check diagnostics, a single editor per customer and access to the last item.

This is a proposed adapter run for an optional profile. No adapter result is implied.
