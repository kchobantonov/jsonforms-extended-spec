# Table row details: recruitment

One applicant collection with dialog, side panel, and bottom panel details, each shown with a normal table and AG Grid. Both use `options.rowDetail.detail`, an item-relative UI schema for the whole row.

The table shows Name, Email, Contact (an object), and Experience (an array of objects). Notes is available only in the row editor. Portable `columnDefs` selects and sizes these columns.

Every row editor has three tabs:
- **Applicant** edits name, email, and notes.
- **Contact** renders the contact object with a horizontal City/Phone layout.
- **Experience** uses `ListWithDetail`: select a company on the left and edit its company, role, and years on the right.

The Experience cell editor deliberately uses a plain `Control` at scope `#`, so it selects the default array renderer. It does not inherit the row editor's `ListWithDetail`. The Contact cell summarizes the city and uses its default object editor. This demonstrates that `cells[field].detail` and `rowDetail.detail` can present the same data differently.

Dialog edits are staged until Apply; panels edit immediately. Row detail selection is separate from deletion checkboxes and follows the original data row when the grid is sorted or filtered.

Check a row, then update an unrelated field through the host. The check stays
with the row. Move the row with its identity preserved and verify that the
check follows it to the new position. Replace the row at that position and
verify that the replacement is unchecked.

Stage a change in a row or cell dialog, then explicitly replace the document
while reusing the table data. The dialog closes and the saved value stays
intact. Reopen the editor and apply a fresh change.

In a persistent detail panel, replace the selected row while an input is
unfinished. The panel displays the replacement's saved value. An explicit
document replacement returns the panel to its selection prompt.
Move the selected applicant to another page while retaining the same row
identity. The open panel continues editing that applicant at the new index.

Repeat in a nested ListWithDetail with a deletion confirmation open.
Explicitly replace the document, then verify the selection prompt and the
unchanged list. Start a new deletion to remove the chosen item.

All presentations share pagination defaults. Explicit `agGridOptions.columnDefs` or native pagination settings override their portable equivalents. Name requests 170px and Email demonstrates minimum and maximum widths.

See docs/spec.md §18.21.1.

Cell dialogs request 720px width; row dialogs request 900px by 75vh. Both enable dragging and resizing, with maximize/restore available in the header.

## Label summaries and row context

All normal-table and AG Grid presentations include an Applicant summary column
bound to the whole row with `columnDefs[].scope: "#"`. Its `field` is a stable
column key, not a new schema property. Its Label summary interpolates
`{name} — {email}` through declared textParams and has no edit action because no detail is supplied.
The Contact column uses a Label summary with `{city} · {phone}` through declared textParams against
`item.contact.city` and `item.contact.phone`, and retains its explicit detail editor and validation marker.
Applicant parameters use `item.name` and `item.email`; `data` still denotes the whole form.
The dynamicValues gate must be enabled to access either namespace. Label summaries do not display object/array type icons.
These examples require the existing Label interpolation renderer capability.
For hosts using dynamic overlays, bind a Label summary's text to a host value
and change the template while the table is open. Each row should interpolate
the new template using its own values. Turning off overlays restores the
authored template while the data interpolation gate still applies.

Enable type indicators, then select and copy the Contact summary. Its text
copies without the object badge and the detail stays closed. Open it with
the separate Edit button. A Control summary can still show its type badge.

## Checks to try

In a table with a composite cell, start pressing the cell's Clear action
and replace the form data before releasing it. The replacement cell should
remain intact. A fresh activation still follows the configured clear policy.
Repeat with Edit details and a composite cell's Edit action. Release the held
action to check that the editor stays closed, then click again to open the
replacement's saved value.

- In an AG Grid presentation, filter Contact with Contains `Boston`, then
  `555-0100`: both search the resolved summary text.
- Sort Applicant summary or Contact in either direction. Editing still opens
  the original row even after sorting, filtering or changing pages.
- Resize a long summary column smaller: its text should truncate without forcing
  unrelated columns wider. Scroll the table when its combined widths overflow.
- Change a row value and verify its Label updates. `item` always means the current
  source row; `data` continues to provide the whole form.
- Turn off dynamic values: row/root expressions must not expose their values
  through rendering, sorting or filtering.

## Collection error navigation

Applicant 07 intentionally has empty Notes, which violates minLength. Notes is
not a table column and the row starts on page two. The collection footer shows
the error count; “Go to first error” reveals the page and opens the row details.
The row action area also shows its error count. Correct Notes and the indicators
disappear. AG Grid keeps active filters; the detail editor can still open when
the affected row is filtered out.

With `showValidationDetails: false`, the row badge opens the short notice.
Use Edit details to see the Notes error at its field. A host error on that
field stays visible in the isolated dialog, and an error on a different
row appears only at that row's own field.
Use the browser accessibility tree to verify that the textbox still has
its field label as its name, the message as its description, and an invalid
state. Remove the host error while the dialog is open and check the same
textbox again.

While a row dialog is open, a detail Label can read an unrelated document field
through `data` and a staged row field through `item`. Update the unrelated field
without replacing the table and check that the Label uses the new value while
the staged row stays private until Apply.

### Label summary editing

All six table variants include a Full name virtual column. Its selectable Label
combines firstName and lastName; the pencil opens a dialog editing those two
fields. Applicant summary has no detail and therefore no edit button. Neither
virtual column offers a clear-row action. The original Name remains a separate
field in this example.

To check validation translation, give a Contact detail field and a Full name
detail field distinct `i18n` keys. Supply a host error for each field and open
the cell's validation marker while its detail editor is closed. Check that the
message and field label use the detail control's translations. The Contact
detail is relative to the contact object and Full name is relative to the row.

### Tab validation indicators

Categories explicitly enable `showValidationIndicator`, including Applicant,
Contact, and Experience in row details. Applicant 07 has an invalid Notes value,
so its Applicant tab shows the error marker even while another tab is selected.
The marker clears when the draft value becomes valid.
