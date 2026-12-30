# Example: tuple control

**Example ID:** `tuple-control`\
**Demo entry:** **Spec: Tuple control** (`#/examples/spec-tuple-control`)\
**Domain:** work order\
**Specs covered:**

- [Tuple control: positional array fields](../../docs/spec.md#1811-tuple-control-positional-array-fields)
- [Array Add-item initialization](../../docs/spec.md#1811-tuple-control-positional-array-fields)
- [Complex position summaries and dialog details](../../docs/spec.md#1811-tuple-control-positional-array-fields)
- [Honest rendering of invalid data](../../docs/spec.md#1811-tuple-control-positional-array-fields)
- [The tuple control](../../docs/spec.md#1811-tuple-control-positional-array-fields)

Eight positional arrays from one project record. The point of the example is
that **a tuple is one value with several editors, not several values** — which
is why no declared position can be added, removed or reordered, and why an edit
at one position can change another.

## Files

| File | Role |
| --- | --- |
| `schema.json` | Eight positional (`items: [...]`) arrays, one uniform fixed-length array, and one array that asks for a tuple it cannot be. |
| `uischema.json` | `variant`, `vertical`, `showBorder`, `detail`, the dialog action labels, and the deliberate misconfiguration. |
| `data.json` | One empty tuple, one with a trailing value its schema forbids, one invalid position, and two complex positions. |
| `config.json` | `showUnfocusedDescription` and `restrict`, both top level. |
| `translations.json` | English and Bulgarian, including the two per-position label keys and the `{position}` fallback. |
| `uischemas.json` | Declarative registry matches and the UI schemas they select for complex positions. |

### Position registry matches

Each `match` object provides a rank and a condition on the position schema's
`/title`. A host turns each condition into a tester in its own language and
registers it with the matching `uischema`. The packaged JavaScript example
already supplies those testers. A host reading the JSON assets directly can
build the same registry from `match`.

## What the form contains

```text
Project record
  Research site coordinates   positional, showBorder: false   -> [45.52, -122.68]
  Crate dimensions       uniform + variant, vertical     -> [120, 80, -5]   (invalid)
  Survey point           positional, options.detail      -> Group, Longitude before Latitude
  ---
  Order line             positional, empty               -> []
  Inspection record      typed tail, min 2 / max 4       -> [..., ..., "Call reception..."]
  Supplier reference      open tail, max 3                -> ["Cascade Supplies", 42]
  ---
  Project contact         object + array positions        -> dialogs
  Handoff contacts       four complex positions          -> one per registry-entry shape
  Imported assignment     closed tail, three values       -> [..., ..., "Imported..."]  (invalid)
  Asked for a tuple      uniform, no equal bounds        -> configuration diagnostic
```

## Validation state

Validated with Ajv (`allErrors`, `strict: false`), the supplied data produces
exactly two errors — deliberately one of each placement the renderer contract distinguishes:

| Instance path | Keyword | Message |
| --- | --- | --- |
| `/dimensions/2` | `minimum` | must be >= 0 |
| `/legacyAssignment` | `additionalItems` | must NOT have more than 2 items |

**Crate dimensions is a position error.** It appears beside Item 3 and nowhere
else; Items 1 and 2 are valid and are not marked.

**Imported assignment is an array error.** The forbidden third value stays
visible and the two valid positions retain their normal state. The portable
`tuple-error-ownership` case also covers a Draft 2020-12 tuple with both a
failing prefix and a forbidden tail. Removing the tail leaves the prefix error
in place. [Behavior cases](../../conformance/behavior.json)

## Expected behaviour

With deletion confirmation set to `always`, open Delete for the trailing
item in Inspection record. Change an unrelated field through the host while
retaining the tuple, then check that confirmation is still available. If the
host replaces the tuple or explicitly replaces the document, the old dialog
closes and the trailing value stays. A fresh confirmation removes only that
value.

Queue Add for Inspection record, then replace the document while retaining
the same tuple. Delivering the old action leaves the replacement and current
page intact. A fresh Add appends one trailing value and reveals its page.

**Order line is empty. Type a quantity without touching the product code.** The
data becomes `["", 4]` in a single update — not `[undefined, 4]`, not a sparse
array, and not two separate writes. This is the shared Array Add-item
initialization contract, and the renderer contract gives this exact case as its example.

The portable temporal-gap case uses an empty tuple with a date followed by
an integer. Enter a quantity first. The editor should keep it as a draft and
ask for Item 1. Enter the date and check that the complete pair commits in
one update. When the later position is a detail dialog, Apply retains
the draft if the same gap prevents a write. The summary identifies the
missing position, and reopening the dialog shows the retained edit.
[Behavior case](../../conformance/behavior.json)

**Research site coordinates does the same with numbers.** Start with an empty
coordinates array and type the second coordinate. The first becomes `0`
through tuple initialization.
Zero is a real value here, not a placeholder.

**Clear the product code once the order line exists.** It becomes `""` and
stays at position 0. Clearing "must never splice the array, shift later
positions, or write undefined into it".

**Now clear a quantity.** Nothing is committed and a message appears beside the
field. A number has no natural empty value, and the renderer contract forbids quietly
substituting one: "do not silently replace it with zero or null". The edit is
held as a draft until a number is entered.

**No declared position has an Add, Delete or Reorder action.** Only the
Additional items section has them, and only past the prefix.

**Inspection record has a typed tail.** Add appends an empty `Note` string.
`maxItems` is 4 and `restrict` is on, so Add stops at four values. Switch
`restrict` off in the Config tab to compare: adding is allowed and the
validator reports the excess instead.

Set Inspection record to `["Marta Oliveira"]` in the data pane. Add fills
Approved with `false` and appends the empty Note in the same update. The
portable `tuple-tail-add-initializes-prefix` case also verifies that Add
asks for a missing date without a default and leaves the saved tuple intact.

**Supplier reference has an open tail.** Its trailing values are edited through
the mixed control, so a value's type can be changed from the editor — the data
already holds a string and a number. Add starts the new item as an empty
string and leaves the mixed type selector available. The portable
`tuple-tail-add-initial-value` case also covers a constrained type union,
which needs an explicit default or a single supported type before Add can write.

**Project contact opens dialogs.** The closed positions show summaries: the
street for the address, the phone numbers for the list. Only the Edit icon
opens the dialog; the summary text is selectable. Opening one and cancelling
writes nothing. **Clear** empties Address to `{}` and Phone numbers to `[]`,
keeping both positions — it never produces a one-element array.

**Imported assignment keeps its extra value.** The schema forbids a third
position, and the value is preserved with a Delete beside it rather than
truncated on load. Add stays disabled: the schema still permits no tail.
If the tail schema is changed from `false` to a local reference to `false`,
the same value stays visible with its validation feedback and corrective
Delete action.

**The last control reports instead of guessing.** It asks for
`variant: "tuple"` on a uniform array with no equal bounds, which the renderer contract calls an
unsupported configuration requiring "a configuration diagnostic rather than
guessing a positional count".

**Switch the demo to Bulgarian.** Coordinates are labelled Easting/Northing in
English and their Bulgarian equivalents; Crate dimensions falls back to
"Item 1..3" / "Елемент 1..3". Both come from the same mechanism, which is the
next point.

### Placing the positions yourself

A tuple's children come from the schema, not from UI-schema elements — which is
why there is no Add or Reorder for the declared positions. But *where* those
positions appear is presentation, and `options.detail` decides it.

**Survey point** carries one. Its three positions — Latitude, Longitude,
Elevation — are placed by:

```json
{
  "detail": {
    "type": "VerticalLayout",
    "elements": [
      {
        "type": "Group",
        "label": "Ground position",
        "elements": [
          {
            "type": "HorizontalLayout",
            "elements": [
              { "type": "Control", "scope": "#/items/1" },
              { "type": "Control", "scope": "#/items/0" }
            ]
          }
        ]
      },
      { "type": "Control", "scope": "#/items/2" }
    ]
  }
}
```

Longitude appears **before** Latitude, inside a real Group, with Elevation
below. The reversal is the point: the order on screen is the layout's, and the
order in the data is unchanged — editing the first field on screen still writes
to index 1.

**A position is addressed by index**, with `#/items/N` or the draft 2020-12
spelling `#/prefixItems/N`. Both work, because `toDataPath` already resolves
them.

**A scope may also reach inside a position.** Everything in the layout resolves
against the tuple, so one layout can mix the two freely:

| Scope | Renders |
| --- | --- |
| `#/items/1` | the whole position — with its label, summary and Edit dialog |
| `#/items/0/properties/city` | just that field, from inside position 0 |

That is one scope base, however deep you go — the same relationship
`#/properties/city` has to an object control.

**Positions stay positions.** They are still rendered by the tuple's own field
component wherever the layout puts them, so a position keeps its label, its
complex-value summary and its Edit dialog. A layout changes the arrangement,
not what a position is.

### What a registry entry may look like

A **complex** position - an object or array - shows a compact summary with an
Edit action rather than an inline form. What that summary and that dialog
contain comes from the UI-schema registry, and there are four shapes an entry
can take. `Handoff contacts` has one position for each.

| Entry | Preview | Dialog |
| --- | --- | --- |
| Control with `summary` **and** `detail` | the summary scope, resolved against the position | the `detail` |
| Control with `detail` only | localized **View details** | the `detail` |
| A layout, with no wrapping Control | localized **View details** | the layout itself |
| No matching entry | localized **View details** | a generated form |

The third is the specification's "a registry entry that is already a layout
remains usable directly as the dialog detail" — no `Control` wrapper and no
`detail` key needed.

A missing value shows the localized **Not set**, and neither previewing nor
opening a dialog creates or normalizes data.

To customize both the closed summary and the dialog, supply `summary` and
`detail` on the same registered Control. See the
[tuple position layout rules](../../docs/spec.md#1823-tuple-position-layouts).

### Leaving a position out

A layout may name only some positions; the rest are not drawn. That is useful —
and it is the one thing about `layout` that needs care, because **the data
behind a hidden position is still there and still validated.**

Left alone, that would produce a form that is invalid with nothing on screen
saying why: the position that failed is precisely the one nobody drew. The
specification rules it out — "hiding a control does not discard its underlying
errors or exempt its data from validation. Ensure eligible errors remain
discoverable without forcing hidden controls visible merely to show them."

So the tuple reports an omitted position's errors **itself**, in its own error
area, prefixed with the position's name:

```text
Longitude: must be >= 0
```

The prefix is there because the field that would have identified the message is
not on screen. A position that *is* drawn keeps reporting beside itself,
unprefixed and once — the tuple does not repeat it.

What a layout still cannot do is change the data. Hiding a position does not
remove its value, relax its constraints, or exempt it from the array's own
bounds.

**The Group is a real Group.** The layout is dispatched through the renderer
registry rather than interpreted, so it gets the ordinary Group renderer with
its collapse state and indicators — and any layout type the form already
supports works here, not a fixed list of three.

### Two `detail`s, on two different elements

`detail` here means what it means everywhere else: **a UI schema whose scopes
resolve against this control's own schema.** For an object that is
`#/properties/city`; for a tuple it is `#/items/0`.

What can confuse is that a tuple has *two* levels, and both use the name — but
they sit on different elements and never meet:

| Where | What it lays out | Scopes resolve against |
| --- | --- | --- |
| the **tuple's** Control | the positions | the tuple — `#/items/N` |
| a **position's** Control, from the registry | that position's dialog | the position's value — `#/properties/city` |

So a form can carry both at once, as the tuple test does: the tuple's `detail`
puts Rank before Address, and the registry's `detail` decides what the Address
dialog contains. Your summary/detail pair on a position is untouched — summary
inline, Edit opens the detail, no summary means "View details".

A tuple-wide `detail` is **not** forwarded into positions. It used to be, which
applied one dialog layout to every complex position whatever its schema, and
crashed outright on an array-typed one. Leaving position dialogs to the
registry is what the specification recommends anyway: "omit it when selecting
individual registry entries".

**Not `options.layout`.** The specification reserves that for how a control
participates in **its parent's** layout — `span`, `weight`, `width` and the
rest. A tuple sitting in a HorizontalLayout may carry it, and it has nothing to
do with the tuple's positions.

`vertical` describes the default row or column, so a `detail` supersedes it.

## Labels and internationalization

**Coordinates carry per-position `i18n` prefixes** (`coordinates.x`,
`coordinates.y`) so the two positions can have different labels. This is not
decoration. Core's path-derived translation prefix **strips array indices**, so
`coordinates.0` and `coordinates.1` resolve to the *same* key — the renderer contract warns about
exactly this, and an explicit schema `i18n` is the remedy it prescribes.

**Crate dimensions shows the other half of that rule.** It is a uniform array:
all three positions share one schema and therefore one set of metadata, so they
cannot have distinct titles and fall back to the localized position label.
`tuple.position` takes `{position}` as a parameter rather than gluing a number
onto a translated word. Displayed numbering is one-based; the data path stays
zero-based.

## Fallback behaviour

| Situation | Result |
| --- | --- |
| `options.detail` absent | The default row, or a column under `vertical`. |
| `options.detail` is an object with a `type` | It places the positions; `vertical` no longer applies. |
| `options.detail` is an object with no `type` | Ignored; the default arrangement is used. |
| A layout naming only some positions | Only those render. The rest are absent, not blank — and their errors are reported by the tuple, named. |
| A layout naming an index the schema does not declare | Nothing is rendered for it, and no position is invented. |
| A positional schema with no `title` and no `i18n` | The localized position label, `Item {position}`. |
| No `vertical` | A row that wraps. `true` stacks into a column. |
| No `showBorder` | Bordered. Only an explicit `false` removes it. |
| Equal `minItems`/`maxItems` and **no** `variant` | An ordinary array control. Equal bounds alone change nothing. |
| `variant: "tuple"` without equal bounds | The configuration diagnostic, not a guessed count. |
| No `additionalItems` / `items` tail | Open: trailing values are permitted and edited through the mixed control. |
| A tail of `false` with trailing data present | Preserved, with Delete offered and Add disabled. |
| A missing complex position | "Not set", and opening it creates nothing. |
| `restrict: false` | Bounds are reported by the validator instead of preventing the edit. |
| `disableAdd` / `disableRemove` | The corresponding action is disabled; the declared positions are unaffected either way. |

## Conformance scope

This walkthrough describes the portable contract. Renderer support must be checked
by a host adapter; the package validates the authored assets, not live UI behavior.

## Standalone host setup

- Convert the declarative matches in `uischemas.json` to registry testers.

Import `uischemas` from [uischemas.json](uischemas.json) and register its entries.


## Feature navigation

Explore one feature at a time using the tabs: **Positional editors**, **Missing and trailing values**, **Complex and invalid values**. Tab titles are localized in English and Bulgarian. The tabs share the existing form data.
