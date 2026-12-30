# Example: categorization — tabs, stepper and accordion

**Example ID:** `categorization`\
**Demo entry:** **Spec: Categorization: tabs, stepper, accordion** (`#/examples/spec-categorization`)\
**Domain:** equipment order\
**Specs covered:**

- [Categorization](../../docs/spec.md#86-categorization)
- [Accordion categorization](../../docs/spec.md#86-categorization)
- [Container visibility and hidden children](../../docs/spec.md#86-categorization)
- [The Categorization navigation contract](../../docs/spec.md#86-categorization)
- [Container validation indicator](../../docs/spec.md#86-categorization)

**The same four categories, rendered three ways, bound to the same data.** Type
in one and the other two follow. That is the point: which of tabs, stepper and
accordion is drawn is a presentation choice, and nothing else about the form —
navigation, visibility, validation or the section indicators — is allowed to
depend on it.

In the standalone form, Contact name displays a minimum length of 3. Switch
between English and Bulgarian to check that the translated message includes
the same number in both locales. Visit Planning and check that the
maximum for Item count is shown as 8.
After switching languages on Contact, open its validation marker. Check
that the summary uses the new language and shows the same minimum of 3.
Close it and verify Contact stays selected.

For a translation-only Category, omit `label` and keep its `i18n` prefix.
Likewise, a nested Label can omit `text` and keep `i18n`. Check both strings
after a locale change. If the current and configured fallback locale both lack
the translation, the omitted strings render empty and the form data stays put.

Contact and Planning show separate validation and data markers. Notes shows
only the data marker. Clear Notes to see its marker disappear. Check the same
markers in the tabs, stepper, and accordion.
With indicator counts off, both markers should still be visible in the
standalone form, including on the selected header.

Add a matching readonly rule to the Contact Category and set
`config.separateReadonlyFromDisabled` to `true`. Contact name and Phone
remain available for inspection. Navigate to Planning and edit Office city
to verify the rule only affects Contact. Then move the rule to the
Categorization and check that both sections can be opened for inspection.
Repeat with tabs, steps, and accordion disclosures.

In the Tabs presentation, enable Business and focus its panel. Have the
host hide Business while the panel still has focus. The remaining selected
tab receives focus. Repeat with focus on a control outside the tabs and
verify that it keeps focus.

## Files

| File | Role |
| --- | --- |
| `schema.json` | Eight properties across four subjects, with the constraints that produce the errors below. |
| `uischema.json` | One `isBusiness` control, then the same four categories as tabs, as a stepper, and as an accordion. |
| `data.json` | Deliberately invalid in two places, in two different categories. |
| `config.json` | `showUnfocusedDescription` flat; both indicators under `jsonformsExtended`. |
| `translations.json` | English and Bulgarian, including the category labels and both indicator messages. |

No `uischemas.json`: nothing here nests.

## What the form contains

```text
Business account            [ ]          <- toggles the Business category

Tabs — no variant
  Contact | Planning | Notes

Stepper — variant: "stepper", showNavButtons
  (1) Contact -> (2) Planning -> (3) Notes

Accordion — variant: "accordion", initial: "planning"
  > Contact
  v Planning        <- open, because options.initial names it
  > Notes
```

`Business` is absent from all three until the toggle is on.

## Validation state

Validated with Ajv (`allErrors`, `strict: false`), the supplied data produces
exactly two errors — deliberately one in each of two different categories:

| Instance path | Keyword | Message |
| --- | --- | --- |
| `/contactName` | `minLength` | must NOT have fewer than 3 characters |
| `/itemCount` | `maximum` | must be <= 8 |

## Expected behaviour

In a web host, select a tab whose panel starts with descriptive text. Press
Tab to reach the panel and continue to the next focusable control. Repeat
with a panel that starts with an interactive control and verify that focus
can go straight to it without changing the selected category or form data.

**Both section indicators appear on every presentation.** Contact and Planning
carry an error marker, and every category holding data carries the dot. A
Category has no data scope of its own, so both are aggregated from the Controls
below it — through the one traversal shared with the Group's indicators.

Where they sit follows the **shape of the header**: at the end of the bar on an
accordion, matching a collapsible Group, and beside the label on a tab or a
step, which is just text with no trailing edge.

**The error marker survives being out of view.** The stepper shows one step at
a time and the accordion one panel; the marker on a step or header you are not
looking at is the whole reason the indicator exists.

**Toggle `Business account` on, then off.** The category appears in all three,
then disappears. If you select it and then toggle it off, the presentation falls
back to another visible category rather than leaving a stale panel — §8:
"when the selected category becomes hidden, select an available visible
category". Note also that the category is *hidden by its own rule*: a category
whose children are all hidden would still be shown, and there is no
`hideWhenEmpty`.

**The accordion opens on Planning.** `options.initial` names a direct Category
`name` — not its label, and not its index. Rename it to something that matches
nothing and the first category opens instead, with a console warning; the form
still works.

**Click the open accordion header.** It closes, and the accordion is left with
nothing open — collapse all three and you are looking at the form's outline.
Section 8 allows an explicit all-closed state; opening a category closes any
other open category. Two open at once is still impossible.

**Close the accordion, then toggle `Business account`.** It stays closed.
Closing is a state you chose, so the "selected category became hidden, open
another" rule must not quietly undo it.

**Type into a category, then open another.** The first keeps its value: closed
panels stay mounted, so "closing a category preserves its data and validation".

**Switch the demo to Bulgarian.** Category labels translate, because each
carries an explicit `i18n` prefix. A Category has no scope, so without one the
lookup key would be the literal English label and the catalog entry would never
be consulted.

## Fallback behaviour

| Situation | Result |
| --- | --- |
| No `variant` | Tabs. |
| `variant` the renderer set does not know | Tabs, at rank 1. An unknown variant is not an error. |
| `initial` naming no visible category | First visible category, plus a console warning. Nothing is rendered about it — it is an authoring mistake, not something the person filling in the form can act on. |
| A category with no `name` | Preserve a surviving accordion occurrence across reordering. If replacement is ambiguous, use the first visible category. |
| Every category hidden | No open panel and no active step, rather than a stale one. |
| Accordion closed by the reader | Stays closed across unrelated updates. A manual close clears the remembered choice. |
| Host closes and reopens the panels | Restore the previously open category by identity if available, otherwise the first visible one. A new instance uses its own initial selection. |
| `showNavButtons` or `vertical` on the accordion | Ignored. §8: they "do not alter this presentation". |

## Conformance scope

This walkthrough describes the portable contract. Renderer support must be checked
by a host adapter; the package validates the authored assets, not live UI behavior.

## Standalone host setup

Load the JSON assets listed in [the catalog](../catalog.json) into a host
with the relevant renderer capabilities. No framework registration module is
required by this package.


## Feature navigation

Explore one feature at a time using the tabs: **Tabs**, **Stepper**, **Accordion**. Tab titles are localized in English and Bulgarian. The tabs share the existing form data.
