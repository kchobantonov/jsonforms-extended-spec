# Example: boolean controls

**Example ID:** `boolean-controls`\
**Demo entry:** **Spec: Boolean controls** (`#/examples/spec-boolean-controls`)\
**Domain:** employee onboarding consent\
**Specs covered:**

- [Boolean checkbox and switch controls](../../docs/spec.md#1819-scalar-controls-and-temporal-editing)
- [Shared table-cell behavior](../../docs/spec.md#1819-scalar-controls-and-temporal-editing)
- [Honest rendering of invalid data](../../docs/spec.md#1819-scalar-controls-and-temporal-editing)

One example, because every boolean renderer answers the same three questions:
what is true, what is false, and what is neither.

## Every renderer that handles a boolean

| Renderer | Where | Shown as |
| --- | --- | --- |
| `BooleanControl` | `notifications`, `newsletter`, `handbookAccepted`, `legacyFlag` | Checkbox |
| `BooleanToggleControl` | `remoteWorker`, `importedCount` | Switch (`options.toggle`) |
| Nullable mixed value | `payrollOptOut` | Nullable boolean choice, including explicit null |
| `BooleanCell` | `team[].active` | Checkbox in a table cell |
| `BooleanToggleCell` | `team[].onCall` | Switch in a table cell |
| `EnumArrayRenderer` | `channels` | Checkbox group — membership of an array, not a boolean value |

## Validation state

Validated with Ajv (`allErrors`, `strict: false`), the supplied data produces
exactly four errors:

| Instance path | Keyword | Message |
| --- | --- | --- |
| `/handbookAccepted` | `const` | must be equal to constant |
| `/legacyFlag` | `type` | must be boolean |
| `/importedCount` | `type` | must be boolean |
| `/team/1/active` | `type` | must be boolean |

## The three states

**True and false are both answers.** `notifications` is `false` and is
*required*: presence is satisfied, so there is no required error. Required means
the property must exist, not that it must be true.

**Absent is not false.** `newsletter` is missing, so its checkbox renders
**indeterminate** rather than unchecked. Rendering it must not write `false`
into the data — open the Data tab and confirm the property is still absent.

**A switch has no third state.** `remoteWorker` uses `options.toggle`. Where a
switch has no committed boolean it carries an accessible *"Not set"*, since it
cannot show indeterminate. Inspect it with a screen reader or check
`aria-describedby`.

**Clear actions are opt-in for checkboxes and switches.** `notifications`,
`remoteWorker` and `team[].onCall` explicitly set `clearable: true` to
demonstrate removing a committed value. The invalid stored `legacyFlag`,
`importedCount` and `team[].active` use the default checkbox or switch
presentation without an extra Clear button.
An absent value remains distinct from false, and clearing a required value
can expose a required validation error.

## Values that are not booleans

This is the part the implementation used to get wrong.

| Property | Holds | Must render as |
| --- | --- | --- |
| `legacyFlag` | the string `"false"` | **not checked** — indeterminate, with a type error |
| `importedCount` | the number `0` | switch off, announced as not a true/false value |
| `team[1].active` | the string `"false"` | same rules inside a table cell |

`!!data` made the string `"false"` render as **checked**, which the
specification names as forbidden: *"the string 'false' must not be shown as
checked"*. Truthiness also made `0`, `''` and `{}` look like deliberate
answers. The data is preserved for correction and reported by validation; it is
never presented as a valid true or false selection.

The **Invalid values** tab shows one localized type error per field. Any
supplemental state description is available to assistive technology.
To check imported null, set `importedCount` to `null` in the input data and
reopen the tab. Its switch shows the type error, and activating it replaces
null with a Boolean.

On **Table cells**, check the error indicator beside **Team** and the local
indicator on Richard Roe's **Active** cell. The summary appears below the rows.
The Active checkboxes align across both rows while the invalid cell displays
its error icon.
Hover over the title indicator to preview details or use its keyboard or touch
interaction. The icon beside the summary has a localized **Go to first error**
tooltip and takes you to the affected row.

## Agreement is a schema rule, not a widget

`handbookAccepted` has schema `{"type": "boolean", "const": true}` and holds
`false`. The checkbox starts unchecked with the localized validation message
“You must accept to continue.” Checking it stores `true` and clears the
message. For a Boolean with no constant constraint, `false` satisfies both
presence and type.

## Nullable

`payrollOptOut` is `["boolean", "null"]` and holds `null`. Null is a permitted
stored value here and is valid; it is **not** the same as absent, and the
control must not coerce it to `false`.

## Checkbox group is not a boolean control

`channels` renders checkboxes, but each one reflects whether its value is **in
the array**. Ticking one adds a string; it never stores a boolean. It is
included here because it is the renderer most often mistaken for one.

## Fallback behaviour

| Situation | Result |
| --- | --- |
| Unconstrained boolean without `toggle` | Checkbox, the default presentation. No variant is involved. |
| Value is not a boolean | Indeterminate checkbox / off switch, plus the validation error. Nothing is rewritten. |
| Locale switched to Bulgarian | "Not set" and the type messages translate; the stored values do not change. |

## Conformance scope

This walkthrough describes the portable contract. Renderer support must be checked
by a host adapter; the package validates the authored assets, not live UI behavior.

## Standalone host setup

Load the JSON assets listed in [the catalog](../catalog.json) into a host
with the relevant renderer capabilities. No framework registration module is
required by this package.


## Feature navigation

Explore one feature at a time using the tabs: **Checkboxes**, **Switch**, **Invalid values**, **Checkbox groups**, **Table cells**. Tab titles are localized in English and Bulgarian. The tabs share the existing form data.
