# Example: container validation indicator

**Example ID:** `container-validation-indicator`\
**Demo entry:** **Spec: Container validation indicator** (`#/examples/spec-container-validation-indicator`)\
**Domain:** employee onboarding\
**Specs covered:**

- [Container validation indicator](../../docs/spec.md#83-the-container-validation-indicator)
- [configuration namespacing](../../docs/spec.md#83-the-container-validation-indicator)

One example serves both because they are inseparable in practice: the indicator
is the first option to use the namespaced config tier, so its `config.json` is
also the worked demonstration of where a project-extension key belongs.

## Files

| File | Role |
| --- | --- |
| `schema.json` | JSON Schema. Constraints demonstrate single and multiple descendant errors. |
| `uischema.json` | UI Schema: a stepper Categorization containing a collapsible Group and an array control. |
| `data.json` | Data with invalid nested fields and valid comparison rows. |
| `config.json` | Global config, showing the flat tier and the `jsonformsExtended` tier side by side. |
| `translations.json` | English and Bulgarian catalogs, as §24 of the specification requires. Switch locale in the demo to see either; the Internationalization tab shows and edits them. |

There is no `uischemas.json`: this example registers no detail UI schemas. Add
one only where an example actually needs ranked detail selection.

## What the form contains

```text
Full name                              <- valid
Categorization (stepper)
  Personal details                     <- indicator: 1 error
    Start date                         <- valid
    Group "Emergency contact"          <- indicator: 1 error, collapsed
      Contact name                     <- valid
      Relationship                     <- valid
      Phone number                     <- minLength 7 fails on "112"
  Compliance                           <- indicator: 5 descendant errors
    Certifications (array)             <- indicator suppressed by the element
      1. First aid certificate              <- valid
      2. (unnamed)                     <- required "name" fails
```

## Unbound elements carry an explicit `i18n` prefix

The Group and both Categories declare `i18n` — `emergencyContact`,
`personalDetails`, `compliance`. This is not decoration.

A `Control` has a scope, so core derives a translation prefix from its data
path: `#/properties/certifications` gives the prefix `certifications`, and
`certifications.label` resolves with nothing authored. **A Group or Category
has no scope**, so there is nothing to derive from — core calls
`getI18nKeyPrefixBySchema(undefined, uischema)`, which can only return
`uischema.i18n`. Without it the lookup key becomes the *literal label text*:

```ts
const i18nKey = typeof i18nKeyPrefix === 'string'
  ? `${i18nKeyPrefix}.label`
  : stringifiedLabel;          // "Emergency contact"
```

So a catalog entry keyed `emergencyContact.label` would never be consulted, and
the group would stay English in every locale.

There is no correlation to infer, either: a plain Group is free to hold controls
from several different objects, or none at all, so core cannot guess which part
of the schema it corresponds to. The prefix has to be authored.

`test/specExampleLabels.test.ts` pins this, including the negative case —
removing `i18n` makes the Bulgarian label fall back to the English literal.

## Validation state

The emergency contact has a short phone number. Certifications include a
missing name and two entries with an empty name and invalid date, demonstrating
multi-error summaries. The Composite cells step adds a separate two-row table:

| Row | Contact object cell | Experience array cell |
| --- | --- | --- |
| Alex Rivera | One error: required City is missing; Phone still exists. | Two errors: the item lacks Company and Role. |
| Blair Chen | Valid, no cell indicator. | Valid, no cell indicator. |

Open the first Contact cell's indicator to inspect its required-field message.
Open the first Experience cell's indicator to inspect the two-error summary.
Opening either cell's detail editor shows the individual field errors. The valid
second row must not inherit the first row's indicators. Scalar cell error icons
and composite indicators stay on the same line as their editor or summary.

## Expected behavior

The collapsed Emergency contact header shows both indicators. Read the
validation indicator first and **Section contains data** second.
Open the validation summary and close it. Focus returns to the error
marker. Press Enter to reopen it, then dismiss with Escape. Emergency contact
stays collapsed and no form data changes.

With `config.jsonformsExtended.showValidationIndicator` set to `true`:

1. **The Group shows an indicator while collapsed.** This is the case the
   proposal exists for — the phone error is otherwise invisible, because the
   section is `collapsed: true` on load. Opening the group shows the ordinary
   field message as well.
2. **The "Personal details" category header shows an indicator.** The error is
   a descendant of that category, so it aggregates upward. The "Compliance"
   header also aggregates its certification errors, including while the step
   is inactive.
3. **The certifications array shows no indicator**, because the element sets
   `options.showValidationIndicator: false`. Its array-level presentation is
   unaffected: `minItems: 1` is satisfied here, but were the array emptied, the
   `minItems` message would still appear beneath the toolbar. The option never
   suppresses a container's own errors (§8.3).
4. **The Group's data-presence dot and its error indicator are different
   things.** `showDataIndicator: true` is also set, so the group shows both.
   The dot means "there is data in here"; the error indicator means "there is
   something to fix". The specification is explicit that the data indicator
   "does not imply validity".
5. **The dot carries a tooltip**, on hover and on keyboard focus, sharing one
   translated string with its accessible name. The key is
   `group.dataIndicator`, default **"Section contains data"** — supplied in
   both locales in `translations.json`. The wording deliberately says *data*,
   not *edits*: this group is populated from `data.json`, so the dot appears on
   load without anyone having typed. See
   [4](../../docs/spec.md#83-the-container-validation-indicator).

## Fallback behavior

| Situation | Result |
| --- | --- |
| `showValidationIndicator` absent everywhere | Container-type defaults apply: the array keeps its indicator, Group and Category show none. The form looks as it does today. |
| Renderer does not implement the option | Nothing is shown for Group/Category; array behavior is unchanged. No error, no data change. |
| `validationMode: "ValidateAndHide"` | No indicator, because the underlying schema errors are not displayable. Validity is unchanged. |
| Pre-touch filtering enabled for `required` | The certifications error is suppressed until that child is touched; the indicator must reappear once it is. |

## Config tiers demonstrated

```json
{
  "restrict": true,
  "showUnfocusedDescription": true,
  "hideRequiredAsterisk": false,

  "jsonformsExtended": {
    "showValidationIndicator": true
  }
}
```

`restrict`, `showUnfocusedDescription` and `hideRequiredAsterisk` are established
conventions and stay **top level**. `showValidationIndicator`
is a new project extension, so its global default is **namespaced**. The
per-element override in `uischema.json` is flat:
`options.showValidationIndicator`, never
`options.jsonformsExtended.showValidationIndicator`.

## Conformance scope

This walkthrough describes the portable contract. Renderer support must be checked
by a host adapter; the package validates the authored assets, not live UI behavior.

## Standalone host setup

Load the JSON assets listed in [the catalog](../catalog.json) into a host
with the relevant renderer capabilities. No framework registration module is
required by this package.

## Combined error summary

In this example, **Personal details** shows a brief localized notice. The
**Emergency contact** group in that step shows the detailed error summary,
including while its fields are collapsed. Under **Config**, set
`jsonformsExtended.showValidationDetails` to `false` to make inherited markers
show the brief notice. Emergency contact keeps its local `true` override.
Change `showValidationIndicatorCount` independently to include the count in
the brief notice. The form's validation and individual field errors stay active.

The certification rows deliberately contain more than three errors. Hover over the **Compliance** step's error icon or activate the
icon using the keyboard to see separate messages with row context. Use
**Show 2 more** to expand the list. The certificate-name schema uses
`errorMessage` with English and Bulgarian translations. Validation counts
remain unchanged when the summary is collapsed.

## Combinator cells

The Composite cells table also includes three object-valued combinator columns.
Each uses the normal compact object cell and opens the combinator editor in its
detail dialog. Alex's row deliberately fails each constraint; Blair's row is valid.

| Column | Invalid case | Expected feedback |
| --- | --- | --- |
| OneOf contact | Both email and phone branches match. | The cell indicates the oneOf failure; exactly one branch must match. |
| AnyOf contact | Neither email nor phone exists. | The cell summarizes branch-required errors and the anyOf failure. |
| AllOf contact | Phone has only two characters. | The cell indicates the nested phone minLength failure. |

Open each cell to inspect its detail presentation and field errors. Valid sibling
cells have no indicator. Widen the pane or scroll the
table horizontally to reach all columns; error markers stay beside summaries.

Check oneOf branch selection and anyOf branch navigation. Each alternative
declares its object type and editable fields,
so the example tests contact editors rather than unconstrained mixed values.
