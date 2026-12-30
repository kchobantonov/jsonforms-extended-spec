# Property pagination: booking

Dynamic guest references paginate independently of the declared booking reference. Test duplicate renames against another page, Add, and Delete. Pagination defaults on. This example explicitly chooses page-size options; config or local pagination: false disables it.

The **References** object title introduces the property list. The add row
shows **Property name** and Add. Try adding the existing name `guest-01`.
The label should remain visible alongside the editable draft and the duplicate
feedback. Inspect the name input's accessible description for that feedback.
Correct the name to `guest-13`, verify the feedback clears, and use Add to
create the property.
Set a title on `additionalProperties` to
name that section explicitly. A schema rejection uses that title, or the
localized **Additional properties** heading when no title is supplied.

When the renderer puts each saved name above its value, check that Rename and
Delete align with the name and leave the value field full width. Rename a
reference, then type in its focused value editor to verify that the edit lands
on the renamed property.

Focus or hover over the populated `guest-01` field. Clear should be centered
inside the value field. Activating it keeps the property with an empty string.
The separate Delete action removes the property.
On page two, also clear `guest-06`. Page two stays active and typing immediately
updates `guest-06`. The other references keep their values.
Give the embedded form a 520 px viewport and scroll down to the pager.
Activate Next page, then scroll back to `guest-06` and repeat the clear check.

Target contract: renderer implementations may still have gaps. See docs/spec.md §18.21.1.
