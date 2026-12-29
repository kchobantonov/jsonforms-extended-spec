# Updating forms and test suites from 1.3.0

## Existing forms

- **File controls.** Dismissing the chooser or cancelling a pending file read
  preserves all committed attachments. Use the explicit Clear, Clear all or
  Remove action to change the saved attachments.

- **JSON Forms core.** TypeScript consumers need JSON Forms core 3.9.0 or a
  compatible stable release.
- **Branch switches.** An explicit `oneOf` switch writes the target branch's
  constants, even when a discriminator is also an enclosing property. Clearing
  a selected branch removes its active discriminator.
- **JSON drafts.** Invalid edits to converted JSON block form consumption
  independently of `propagateErrors`. This option still controls optional
  language-service diagnostics.
- **Clear actions.** Checkboxes, toggles, radio groups, finite-choice checkbox groups and
  choice cards now keep the extra Clear action off by default. Use
  `options.clearable: true` for an individual control or a Boolean
  `config.clearable` form default. A Boolean local option takes precedence.
  An unavailable saved choice stays visible with its original value until
  the user explicitly edits it.
- **Boolean options.** Replace string values such as `"true"` with JSON
  booleans. Strict flags use their normal fallback when the authored value
  has the wrong type.
- **Group presentation.** The portable default is a visible border with the
  title inside. Use `options.showBorder: false` for a borderless Group or
  `options.labelPlacement: "legend"` for an eligible Group title on the
  border. These options apply to the Group UI schema, including a Group
  authored as an object Control's detail.
- **Composed arrays.** A visibility rule on the items region keeps the authored
  shell and hides its items and pagers. Malformed shells still use default-shell
  recovery.
- **Malformed tables.** A structural layout error shows a diagnostic and
  recovers valid `TableLayout` children in authored order. Those controls
  retain their normal data bindings and permissions.
- **Responsive sizing.** A breakpoint that supplies a valid width, span or
  weight replaces the inherited sizing mode. Keep a fixed width in the
  breakpoint override if it should continue to apply there.
- **Array selection.** Migrate `options.table: true` or `options.format: "table"`
  to `options.variant: "table"`. Migrate `options.table: false` to
  `options.variant: "expandable"`. When the form already supplies the intended
  variant, remove the old selector. With no variant, the renderer selects the
  presentation from the schema and detail options as usual. The legacy
  selectors no longer change runtime selection. The source editor can flag
  them with `variant.legacySelector`.
- **Data dialects.** An unsupported root `$schema` uses the latest dialect
  supported by the active validator and reports `dialect.unsupported`. Review
  the diagnostic and correct the URI to get the intended schema semantics.
- **Accordions.** If the host collapses and then reopens the same mounted
  accordion, it restores its previous visible category when possible.
  Initial mounting still honors `options.initial`.
- **Translations.** Resolve each key through the requested locale hierarchy,
  followed by the configured fallback. At each locale, form translations
  take precedence over renderer translations. If a broader form translation
  formerly won over a more specific renderer translation, supply the form
  override for that more specific locale to preserve the wording.
- **Scopes and resources.** Check uses of names beginning with
  `jsonformsExtended.` in every form. Move application-owned action IDs and
  named Slots to an application prefix such as `myApp.`. Update both the
  registration and all authored references, including scripts and Button name
  fallbacks. Optional profile settings do not release the reserved prefix.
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
