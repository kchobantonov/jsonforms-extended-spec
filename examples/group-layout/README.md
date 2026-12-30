# Example: group layout

**Example ID:** `group-layout`\
**Demo entry:** **Spec: Group layout** (`#/examples/spec-group-layout`)\
**Domain:** supplier record\
**Specs covered:**

- [Group](../../docs/spec.md#81-group)
- [Layout types and semantics](../../docs/spec.md#81-group)

A Group is the plainest container there is — "an ordinary Group presents
related controls as a labelled section". The tabs show its disclosure and
indicator options, then a Group with cover, header and action regions.

## Files

| File | Role |
| --- | --- |
| `schema.json` | Supplier properties; the interest is in the arrangement, not the data. |
| `uischema.json` | The existing Group cases plus a Card regions tab with cover, authored heading and footer. |
| `data.json` | Half the properties filled, so the data indicator has something to distinguish. |
| `config.json` | `showUnfocusedDescription` and the image-data URL permission needed by the self-contained cover and header artwork. |
| `translations.json` | English and Bulgarian, including the indicator's accessible label. |

## What the form contains

```text
Supplier record
  Identity            plain group              -> a labelled section, always open
  Contact             collapsible              -> open, and marked as holding data
    Additional details  collapsible, collapsed -> nested, closed, also holds data
  Insurance           collapsible, collapsed   -> closed, and holds nothing
  Audit               collapsed, NOT collapsible -> stays open; collapsed is ignored
```

## Expected behaviour

### A plain group is just a section

**Identity** has no options at all. It draws a bordered section with its title
inside the border and stays open. The border and title use the renderer family's
theme.

Note it also contains a `HorizontalLayout`, so a group composes with the
sizing model rather than replacing it.

### Border and title placement

Open the **Border and title** tab to compare four Groups in the same form:

| Group | Options | Expected appearance |
| --- | --- | --- |
| Border with inside title | Defaults | Visible border with the title inside, above the field. |
| Border with legend | `showBorder: true`, `labelPlacement: "legend"` | Visible border with the title crossing its top edge. |
| No border with inside title | `showBorder: false`, `labelPlacement: "inside"` | Heading above the field without an outer border. |
| Legend request without a border | `showBorder: false`, `labelPlacement: "legend"` | The title uses the normal heading area because the border is hidden. |

Each Group has one accessible title and its field remains editable. Switch the
locale to see the Group titles update in both placements. To check expansion,
enable `collapsible` on the legend Group and operate the disclosure using the
keyboard. The title remains visible when the field hides.

### `collapsible` adds a disclosure control

**Contact** is collapsible and opens by default, because `collapsed` defaults
to false. The header is "an accessible disclosure control", so it can be
reached and operated from the keyboard.

For the suggested presentation, make the whole header the disclosure target,
keep the title at the leading edge, and put the data marker and chevron at the
trailing edge. The marker's tooltip uses its localized accessible name. Use
the UI framework's standard collapsible component and the application's theme;
see [§8.1 presentation recommendations](../../docs/spec.md#81-group).

### Collapsible Groups synchronize on setting changes

**Insurance** starts closed. **Audit** asks for `collapsed: true` but never
asks for `collapsible`, so the option is ignored and the group stays an
ordinary open section — "ignored unless collapsible is true".

A change in the effective boolean synchronizes expansion. Unrelated updates preserve manual toggles. Closed sections retain their data and validation.

### `showDataIndicator` marks the groups holding something

**Contact** and **Additional details** are marked; **Insurance** is not,
because none of its properties has a value. That asymmetry is what makes the
indicator worth anything — an indicator on everything says nothing.

The marker carries a localized accessible label, "Contains data", rather than
relying on the visual dot alone. **Switch the demo to Bulgarian** and it
translates with everything else.

### Groups nest

**Additional details** sits inside **Contact**, collapsible inside
collapsible, and each keeps its own state: opening the outer one does not open
the inner.

## Fallback behaviour

| Situation | Result |
| --- | --- |
| No options | An open, bordered section with its title inside the frame. |
| `collapsible: true`, no `collapsed` | Collapsible, open. |
| `collapsed: true` without `collapsible` | Ignored. |
| `collapsed` set to a non-boolean | Diagnose the invalid value and use the applicable fallback without coercion. |
| `showDataIndicator: true`, no descendant holds data | No marker. |
| A collapsed group | Children remain in the document, validated as normal. |

## Cover, header and footer

The **Card regions** tab in `uischema.json` demonstrates the optional structural
regions through direct `elements` children with `slot: "cover"`,
`slot: "header"` and `slot: "footer"`. The header uses a VerticalLayout; the
footer uses a HorizontalLayout for its labels and actions. No Group-level
`slots` mapping is needed, and unslotted children form the body. A self-contained courtyard photograph fills the 800px-wide card cover.
Two authored header Labels provide the title and smaller supporting text. The
footer follows the body with space on both sides of its divider.
The group starts
collapsed, showing its cover, single heading area, disclosure control and
indicator. Opening it reveals the controls and footer inside that frame.
Activating a footer button must not toggle the disclosure. Closing the Group hides
the controls and footer without changing data. Hiding the Group hides every region.
The image uses the ordinary ImageView URL and alternative-text rules; the
buttons use ordinary action dispatch and enabled/read-only behavior. The two
buttons select English or Bulgarian through the demo host's `setLocale` action.
The card's width limit comes from its parent VerticalLayout item constraint.

To check the Group's accessible name, use a Markdown header Label with a
link caption and a translated parameter. Change locale while a body editor
has focus, then make the header Label resolve to an empty string. The name
follows the rendered text and falls back to the Group label when empty. The
body editor retains focus.

### Repeated and unknown slot names

Author one child per region, wrapping several items in a layout when needed.
If a region is assigned more than once, its first authored child fills it and
later matches stay in the body. An unknown name also stays in the body:

```json
{
  "type": "Group",
  "elements": [
    { "type": "Label", "slot": "header", "text": "Heading" },
    { "type": "Label", "slot": "header", "text": "Body first" },
    { "type": "Label", "slot": "bottom", "text": "Body second" },
    { "type": "Label", "text": "Body third" }
  ]
}
```

This produces one heading and three body elements, each rendered once. Hiding
the first header does not move the second Label out of the body. These are
portable acceptance expectations; renderer adapters must verify them.

## Not covered: `collapsed` driven from data

§8's worked example binds `collapsed` through `$dynamic`:

```json
"$dynamic": { "options": { "collapsed": { "bind": "data.hideDetails" } } }
```

The fixture uses static `collapsed` only. Dynamic binding is a separate
capability and must be verified in the selected renderer.

Two consequences worth knowing when it is implemented:

- expansion must **synchronize** when the effective boolean changes, while
  leaving local header clicks alone in between;
- `$dynamic` is "one-way resolution, not a writable binding" — reopening a
  group locally must not write back to the bound property.

## Conformance scope

This walkthrough describes the portable contract. Renderer support must be checked
by a host adapter; the package validates the authored assets, not live UI behavior.

## Standalone host setup

Load the JSON assets listed in [the catalog](../catalog.json) into a host
with the relevant renderer capabilities. No framework registration module is
required by this package.


## Feature navigation

Explore one feature at a time using the **Identity group**, **Contact group**,
**Insurance group**, **Audit group**, **False and zero**, **Card regions**,
**Region bindings**, and **Border and title** tabs. Tab titles are localized in
English and Bulgarian. The tabs share the existing form data.

## Consolidated demo coverage

The False and zero tab starts collapsed with `false` and `0`: both count as present data.

## Indicators include fields in every region

The **Region bindings** tab has its only bound Control in the footer. That note
is required, so clearing or removing its value remains invalid. It starts
collapsed with a populated valid value, so the data indicator appears even though
the body has no bound fields. Open it and enter `x`: data and error indicators
appear. Clear the value: only the error indicator remains. Collapsing the Group
does not remove those signals. The header/body Labels are presentation only.
The same binding participation applies to header and cover Controls, unslotted
children and unknown-slot fallback children (including `slot: "body"`).

This is a portable acceptance example; the spec validates its assets, while
renderer adapters must execute the interactions above.
