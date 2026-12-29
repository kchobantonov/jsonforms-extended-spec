# Customer cards with scoped actions

The [composed presentation](../../docs/spec.md#31-scoped-renderer-composition)
uses one shell for the collection and one Group per visible customer.
Each card takes six of twelve tracks, with two items per page.

To check the page-size transition, add enough customers for at least three
pages at size four. Open page two at size four, then change the size to two.
The customer who started the old page should still be visible.

1. Edit Bea on page one. Navigate to page two and edit Chen. Check source
   index 2 and the preserved first page. No presentation state enters data.
2. Start removing Chen, replace the array with unrelated records and confirm.
   The stale confirmation must leave every replacement intact.
3. Remove all rows normally. The empty region and Add stay reachable. Add a
   customer, then check disabled and read-only behavior.
4. Duplicate the items Slot or omit navigation on a multi-page collection.
   Check diagnostics, a single editor per customer and access to the last item.

## Hide and restore the item region

1. Navigate to page two, where Chen is visible.
2. In the host's data editor, set the first customer's name to `Hide cards`.
   The authored rule hides the card layout. Both the cards and their pager
   disappear, even though the pager is in a separate Slot. A separately
   authored **Next page** Button for this collection would also disappear.
   **Add customer** stays visible. No default editors, actions or empty
   feedback appear.
3. In the data editor, restore the first customer's name to `Alex`. The cards
   and pager return on page two, with Chen still visible.

This trigger is example data used to exercise the visibility rule. A rule on
the array Control itself hides the entire collection shell, including Add.

To test placement separately, set `options.variant: "splitter"` on the
HorizontalLayout that contains the items Slot. The shell is malformed and uses
default-shell recovery. A Group body or Category body can host the sequence,
while the Group's cover, header, and footer accept one child each.

These are acceptance steps for the optional composed-array profile. Report
results through the adapter's conformance tests.
