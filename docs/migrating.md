# Updating forms and test suites from 1.3.0

## Existing forms

- **Clear actions.** Checkboxes, toggles, radio groups, finite-choice checkbox groups and
  choice cards now keep the extra Clear action off by default. Use
  `options.clearable: true` for an individual control or a Boolean
  `config.clearable` form default. A Boolean local option takes precedence.
  An unavailable saved choice stays visible with its original value until
  the user explicitly edits it.
- **Accordions.** If the host collapses and then reopens the same mounted
  accordion, it restores its previous visible category when possible.
  Initial mounting still honors `options.initial`.
- **Translations.** Resolve each key through the requested locale hierarchy,
  followed by the configured fallback. At each locale, form translations
  take precedence over renderer translations. If a broader form translation
  formerly won over a more specific renderer translation, supply the form
  override for that more specific locale to preserve the wording.
- **Scopes and resources.** Check uses of names beginning with
  `jsonformsExtended.` before opting into scoped composition or resources.
  The scoped schema also checks resource declarations inside nested UI
  authoring positions. Correct malformed nested aliases, sources or commands
  where the schema now reports them.

## Tests and tooling

Pin the spec and its fixture digest together. Use the
[portable suite catalog](../conformance/README.md) to review updated expected
fields and the added cases. Re-run the affected cases with the same test
inputs even when their IDs stay stable. Retain the evidence from prior
versions under their original digests.

Use the [case reference](conformance.md) to map shared scenarios to tests in
the target project's existing test framework.

## Existing observation reports

Existing version 1 observation reports remain readable through the optional
[evidence JSON](../conformance/evidence.schema.json) and the included
[observation comparator](../conformance/check.mjs). For conformance, use the
target project's test report and link its assertions to the shared case IDs.
