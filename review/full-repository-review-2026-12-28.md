# Full repository review

**Reviewed:** the whole repository at `498f853` (December 28, 2026), not only recent commits.
**Verdict:** request changes. The project is in good shape and its tooling is reliable, but
six problems should be settled before 1.4.0 because they can lose data, weaken a restriction, or
make two conforming renderers behave differently.

| Severity | Count | Meaning |
| --- | --- | --- |
| High | 6 | Data loss, a restriction that may not hold, or a broken promise in the public API |
| Medium | 19 | Contradiction or gap that makes conforming implementations or tools diverge |
| Low | 17 | Stale text, small gaps, wrong example notes |

Every finding was checked against the current text. Where a finding is about behavior, the
schemas, TypeScript types or `@jsonforms/core` 3.9.0 were run to confirm it. Items already recorded as
decided or open in `review/` or `docs/todo.md` are left out, except where noted.

## What is good

- `pnpm run check` passes from a clean clone: 423 Node tests, 95 TypeScript tests, 62 examples,
  303 documents, 10 schemas, the site build and the packed-consumer test. It leaves the tree clean.
- All relative links in the published docs resolve. The remaining unresolved links are in `review/`
  and point to sibling repositories or ignored local output.
- `conformance/check.mjs` rejected every bad report tried: missing, duplicate, short, extra and
  self-declared results, a wrong digest or revision, and impossible dates.
- No wrongly computed value turned up in the behavior vectors, scenarios, or ICU and CEL cases.
- The offline editor schemas are generated from the published ones at import, so they cannot drift.

## High

### H1. Cancelling the file chooser deletes the stored attachment

`docs/spec.md:6481` (§18.18)

> **Cancelling the file chooser leaves no selected file and clears the scoped form value**,
> including when a previous attachment was present.

For an array control, the scoped value is the whole list. A user with three attachments who opens the
chooser to add a fourth and presses Escape loses all three, without a prompt. Users expect
Cancel to change nothing. The signature control (§18.18.8) already says so: Cancel preserves the
committed value. A rejected file also keeps the previous value (line 6456).

The text also does not say whether this clearing respects `clearable: false`, `restrict` or `minItems`.

**Fix:** make a chooser cancel a no-op. Keep the separate rule for aborting a read in progress if
that is intended, and state what it does for arrays. Add a vector for a chooser cancel; none exists.

### H2. The spec gives two answers on whether an overlay can lift read-only

- `docs/spec.md:2181` (§11.1): "An effective `readonly: false` cannot revoke host, ancestor or schema
  restrictions." Line 2692 repeats the idea.
- `docs/spec.md:3270-3275` (§15.1): "**An explicit `false` at an earlier level overrides a later source,
  including schema and inherited annotations**".

§11.4 applies static permission policies to effective values, which leads to the §15.1 rule. Core
3.9.0 follows §15.1: with schema `readOnly: true` and `options.readonly: false`, `isInherentlyReadonly`
returns `false`. An author who relies on §11.1 as a guarantee does not get it.

**Fix:** choose one rule. Either narrow §11.1 to form-wide `readonly: true` and matching READONLY rules,
or add an overlay exception to §15.1 and note that adapters must implement it themselves.

### H3. READONLY and WRITABLE rules do not work as described in the default mode

`docs/spec.md:3270-3279` and `3300-3302` (§15.1, §15.2)

The precedence is described as "preserving core's own resolver", with read-only sources disabling
controls when `separateReadonlyFromDisabled` is `false`. Core 3.9.0 does something else in that mode:

| Case, default mode | `enabled` | `readonly` |
| --- | --- | --- |
| Matching WRITABLE rule, schema `readOnly: true` | **false** | false |
| Matching WRITABLE rule, `options.readonly: true` | **false** | false |
| Matching READONLY rule | **true** | true |
| `options.readonly: false` under a disabled parent | **true** | false |

A WRITABLE rule therefore does not unlock the field. A renderer that checks only `enabled` leaves
a READONLY field editable. `readonly: false` can re-enable a control under a disabled parent.

**Fix:** describe core's actual behavior and what an adapter must add: combine both results, and do
not let `readonly: false` lift a disabled parent. Add READONLY and WRITABLE vectors for both values of
the flag. Current vectors cover only option and config sources.

### H4. URL substitution rules contradict each other

- `docs/spec.md:2783` (§12): for URL templates, "data, item and locale substitutions MUST use
  **percent-encoding equivalent to `encodeURIComponent`**", with no exception.
- `docs/spec.md:1644` (§9.3a): "When one expression supplies the entire link destination, preserve its URL
  structure".

Related gaps:

1. §12 treats data differently from config and context, but Label text sees only declared parameters.
   The renderer cannot tell where a parameter's value came from.
2. It is not stated whether a parameter that already called `encodeUriComponent` is encoded again.
3. For `$dynamic.template`, §11.5 only converts to text, and the resolver is independent of field names.
   With the spec's own example `/assets/{data.imageId}.svg` (line 2198), an `imageId` of `../../logout?x=`
   changes the path and still passes the relative-URL policy.

**Fix:** use one rule based on position. Encode a substitution inside a larger destination, keep a
whole destination intact, then apply the policy. Define "URL template", explicit encoding and the
`$dynamic` case.

### H5. The TypeScript helpers accept the mistakes they promise to reject

`typescript/src/authoring/forSchema.ts:302-312`, `typescript/README.md:355`

The README says `raw` is a named escape "rather than a permissive member of the element union", since
such a member "would also swallow a mistyped `Control`". `RawElement`, with an open index signature,
is a member of `TypedElement`. This compiles under `--strict`:

```ts
f.layout({ type: 'VerticalLayout', elements: [
  { type: 'Control', scope: '#/properties/emial' },
  { type: 'Contrl', scoep: 1 },
] });
```

**Fix:** have `raw()` return a branded type and accept only the brand in the union. Add
`@ts-expect-error` tests for inline children.

### H6. An explicit `oneOf` switch can keep the old discriminator

`docs/spec.md:5745-5749` (§18.15)

A branch change must "preserve existing values of properties declared in the enclosing schema's own
properties", and these win over generated defaults. In the shipped `combinators` example,
`appointment.method` is both an enclosing property and the `const` discriminator of every branch.

Start with `{"method":"collect","collectionPoint":"x"}` and pick "By post". The result is
`{"method":"collect"}` with the postal form on screen. The entered data is gone, the stored value still
means "collect", and a remount can return to the old branch. Clear has the same problem.

**Fix:** when the target branch sets a different `const` for an enclosing property, write that constant.
Define the Clear case and add a vector.

## Medium

### Spec contradictions

**M1. Group defaults.** `docs/spec.md:1022` calls the options in the table above it "local to the Group"
and says omission or an invalid value uses the default. That table includes `collapsed`,
`showDataIndicator` and `showValidationIndicator`. Line 1182 (§8.3), lines 1323-1326 (§8.5), line 9914 and
the config schema give global fallbacks. *Fix:* limit the sentence to `showBorder` and `labelPlacement`,
and list the full fallback chain for the others, including `collapsible`.

**M2. Markdown `allowImages` and `allowHtml`.** The recommended config at `docs/spec.md:2743` sets them and
line 2016 describes them as "independently gated". `docs/todo.md` says there are "No enabling
options", and the schema does not define them. A host could set `allowHtml` and get no effect and no
error, which §12 itself calls worse than an absent option. *Fix:* remove both keys and that bullet.

**M3. Duplicate names.** §2.1 (line 239) says a duplicate "MUST be diagnosed rather than resolved by
position". §13.4 (line 2886) says later children "replace earlier ones", and a missing diagnostic is not
mentioned. The `template-lookup-ownership` vector expects both. *Fix:* let each construct define its
recovery, and require a diagnostic in every case.

**M4. Flexible Spacer.** §7.4 treats `size` as a Fixed dimension, and §6.2 ranks Fixed above Weight. The
example `size: 0, weight: 1` would then never grow, although the text and the `spacer-parent-default`
vector expect it to. A weight with no `size` (default 32) is undefined. *Fix:* apply `size` only when
`options.layout` sets no main-axis mode, or define it as a minimum.

**M5. Invalid JSON drafts.** Line 9945 and scenario `draft.json` require an additional error for invalid
mixed JSON. §15.6 (line 3431) says publication is always opt-in, and §18.26 defaults `propagateErrors` to
false. *Fix:* state that an uncommitted invalid draft blocks validity under §18.4 and is not an optional
diagnostic. Apply it to `convertJson` as well.

**M6. A required field with no control can fail silently.** Line 9671 says object feedback MUST include only
the object's own errors, and that a missing property's error does not count as one. §18.8 and line
3642 ask for object-level feedback when no control exists. *Fix:* add that exception to line 9671.

**M7. `disableRemove` and Clear.** Line 5184 disables emptying a tuple position when `disableRemove` is
true. §18.12 says the option only prevents deleting items and leaves values editable. *Fix:* drop it from the
tuple rule, or widen the definition.

**M8. Filling tuple gaps can invent a date.** Lines 5077-5083 fill earlier missing positions using the
Add-item values, and line 4752 makes those the current date or time for temporal strings. Entering the
second field of `[date, integer]` can store today's date as if the user chose it. The list at line 5081
does not mention dates. *Fix:* keep the edit as a draft when an earlier position is temporal.

### Undefined behavior

**M9. Type of a text parameter.** §9.1 never says whether `"{data.seats}"` yields a number or a string. The
only statement is in the optional ICU section (line 1974), which cites a §9.1 rule that does not exist.
The label example needs numbers for `seats == 1` and `number(count, 2)`. *Fix:* one placeholder alone keeps
its type, and any surrounding text produces a string.

**M10. Confirmation catalog IDs.** Line 3215 calls them "stable semantic identifiers", but `arrayTable`,
`arrayLayout`, `listWithDetail`, `agGrid` and `oneOf` are listed only in an example README. The config schema
accepts any key, so a wrong ID is silent. *Fix:* add a normative table to §14.3 and list the known IDs in
the schema.

**M11. Config paths of two options.** `allowEmptyPropertyNames` is "available in global config" (line
5936) with no path, and line 5841 gives no global form for `allowAdditionalPropertiesIfMissing`. §1.2 points
to `jsonformsExtended.<name>`, but the inventory marks that location unsupported and uses the top level.
*Fix:* write both paths and complete the exception list in §1.2.

**M12. Move buttons in composed arrays.** Line 9216 says `showSortButtons` "still appl[ies]" to explicit
Buttons. Line 7547 defines it only as hiding reorder actions. With the default `false`, it is unclear
whether an authored Move Button works. Both vectors that move items set it to `true`. *Fix:* say which, and
test the default.

**M13. Conditions that cannot compile.** `docs/conditional-fields.md:128` requires a diagnostic and forbids
activating `else`, but does not say whether the `then` and `else` fields are shown. One valid choice hides a
field the user must fill in. *Fix:* choose the fallback and add it to the vector.

### Schemas and types

**M14. The extended schema checks less than the common one.** It has its own copy of the control options, and
the copy is missing `structuredLayout`, `recursiveTree` and Categorization `collapsed`. Values such as
`structuredLayout: "bogus"` fail the common schema and pass the extended and scoped ones, which are also
the ones the editor uses. *Fix:* reference the common definitions and test that no common option is missing.

**M15. `ListWithDetail` and other options are barely typed.** `dataSource: 42`,
`pagination: {"pageSize": -1}` and a malformed `scope` pass on `ListWithDetail`; the same `dataSource` and
`scope` mistakes fail on a Control. `accept` and the multiline `rows` and `resizable` options have no type. Separately,
line 9550 says extra members of `dataSource` have "no portable meaning", while the schema rejects them.
*Fix:* share the definitions and align the text. `review/audit.md` records removing `rows` declarations, so
decide whether §18.19 should still define it.

**M16. The scoped schema skips table cells.** A malformed `$resources` is rejected in a layout and accepted in
a TableLayout cell, caption or header, and in `recursiveTree.detail`. §32.1 allows `$resources` on any UI
element. *Fix:* extend the `scoped` definition to those positions.

**M17. `RuleEffect` lacks READONLY and WRITABLE.** `forSchema.ts:175` rejects both, although §15.2, the rule
schema and core 3.9.0 support them. *Fix:* add them with a positive test.

### Conformance suite

**M18. The step vocabulary is incomplete.** `docs/conformance.md:34-67` is the only definition of the step
names.

- Seven used names are missing: `actionEnabled`, `regionPlacement`, `enterPropertyName`, `renameProperty`,
  `search`, `resolveObsoleteMock` and `loadMore`.
- `additionalPaths` is defined as additional *errors*, but `composition.object-regions` uses it for the
  additional *properties* on the page. A correct renderer following the definition reports `[]` and fails.
- `snapshot` must "Exclude optional paging metadata", but `resource.search-accumulate` and
  `resource.numbered-pages` expect `hasMore` and `total`.
- `resolveMock` settles the "sole outstanding" request, but `resource.numbered-pages` has two outstanding
  at its first use.

*Fix:* define the missing names, rename the object-regions assertion, and describe the
`resource-interactions` profile. Add a test that every used step name is documented.

**M19. The coverage merger hides a package with no report.**
`conformance/reporting/merge-workspace-coverage.mjs:15` skips a public package whose `lcov.info` is missing
and prints nothing. `docs/conformance-coverage.md:63` says to treat a missing report as unverified. If one
package's run crashes, the total still looks normal. *Fix:* fail, or at least name the package.

## Low

### Spec

- **L1. Tuple summaries.** Line 4948 falls back to "View details"; the composite-cell rules it reuses (lines
  5378-5384) use "Empty object", "{label} not specified" or "Details". Use one list.
- **L2. Zero duration.** Line 6259 requires "the canonical zero form" without naming it. Only an example says
  `P0D`.
- **L3. `tokensReplace`.** Line 6534 defaults to `true`, "replace the masking library's default token
  definitions", while the string-controls README says custom tokens are added to the defaults. State the
  portable result.
- **L4. Failed array entry in an overlay.** §11.4 does not say what happens when one descriptor inside a
  replacement array is missing. Fail the whole array.
- **L5. `required` error keys.** Lines 4033-4043 describe one prefix rule for all keywords. For `required`,
  core 3.9.0 looks up the *parent object's* prefix, so `profile.name.error.required` is not used when the
  prefix comes from schema `i18n`. Document it.
- **L6. Link targets.** `noopener` is required only for `_blank`, but the schema accepts any `target` string,
  including a named window. Restrict the schema to the four declared values or widen the rule.
- **L7. Undocumented fields.** `ImageView` is translatable, but the key (`<i18n>.alt`) appears only in
  fixtures. Button `options.disabled` is in the schema and an example but not in §14. `colorSaveFormat` is
  never named in the docs.
- **L8. Reserved names.** §1.2 relies on §23 to reserve the portable option names, but the list omits many,
  including `detail`, `pagination`, `dataSource`, `clearable`, `restrict` and `showBorder`. Define it as every
  option in the spec and schemas.
- **L9. Diagnostic codes.** `action.conflict` and `template.unknownSlot` are used in examples but missing from
  §21. Several listed codes, such as `layout.spanClamped` and most `dynamic.*` codes, have no reporting boundary.
- **L10. Rules that cannot be followed.** §6.6 requires diagnostics for two excluded options without naming
  them. Lines 8001-8003 cite a discard-confirmation policy that §14.3 does not define. Line 5553 says Remove is
  shown by an explicit option that does not exist yet. Line 2055 cites §22 for refused templates, but §22 is
  Runtime state.
- **L11. Absent composed array.** `array.empty` applies to "an empty array only" (line 9231). A new form
  usually has no array at all, and that case is not defined.

### Tooling and package docs

- **L12. Editor warnings.** `editor/diagnostics.js:29` skips type-specific details such as `string-detail`,
  as well as `cells.*.detail`, `recursiveTree.detail` and choice content, so a broken table there gets no
  warning. The editor registry schema also rejects object or array `equals` values that
  `example-registry.schema.json` allows.
- **L13. TypeScript gaps.** Typed layouts reject documented fields: Categorization `variant`, `initial` and
  `showNavButtons`, the splitter `variant`, and `name` on Controls and Categories. `mask: false` is rejected for
  dates. Paths stop at six segments, which the README does not mention.
- **L14. Stale package READMEs.** `schemas/README.md:79` says the styling switch is pending verification; the
  inventory says consumed. `configEditorSchema` and `uiSchemaWarnings` are exported but not documented in the
  READMEs or `docs/`. `typescript/README.md` lists a `SplitLayout` element that does not exist and says `DataOf`
  is `unknown` without `as const`, which it is not.

### Example walkthroughs

These READMEs are used as acceptance instructions, so a wrong line can fail a correct renderer.

- **L15. Contradicts the spec**
  - `temporal-controls`: line 157 says date-time ignores date views; §18.2a says it takes both. The "Not
    implemented" section (line 264) describes one renderer (`allowClear`, `NativeControl`, "gaps §6.5 and
    §7.4") and should move to that project.
  - `destructive-confirmation`: gives `always` as the fallback for every delete; §14.3 says `complex`. Its own
    config sets `always`, which hides the error. `docs/renderer-and-demo.md:909` also requires confirmation
    unconditionally, against the `never` policy.
  - `button-actions`: line 245 says neither runs when both `action` and `script` are present; §14 and line 150
    say `action` wins. Line 152 says §14 does not decide this. Line 244 says `options.action` is still read.
  - `tuple-control`: line 82 says a cleared number becomes `0`; the spec and line 90 require a draft.
  - `object-control`: lines 51 and 183 describe the old Group unwrapping that the spec replaced.
- **L16. Wrong validation results**
  - `choice-controls`: says one error; there are 8.
  - `mixed-control`: says one error; there are 3.
  - `array-controls`: says three errors, then lists two.
- **L17. Does not match its own files**
  - `mixed-control`: describes quantity `42` with no integer type; the data is `2` and the schema lists `integer`.
  - `additional-errors`: asks to clear an error from a snippet that is valid.
  - `array-controls`: asks to clear a lead that is not set.
  - `pre-touch-errors`: says three required messages disappear; two do.
  - `additional-properties`: says the global switch affects Inventory labels, which override it.
  - `composed-regions`: asks to reorder items with no reorder control.
  - `object-control`: says ten objects, but there are 16, and calls `uischemas.json` a `.ts` file. It,
    `tuple-control` and `choice-controls` say that JSON file exports tester functions.
  - `container-validation-indicator` line 106 cites §3.1, and `string-controls` line 27 cites §11.9. Neither
    section covers the topic, and spec §3.1 does not exist.

## Two improvements that would prevent most of this

1. **One home per rule.** Many contradictions come from a rule stated in a main section and again in
   Appendix B, a summary or a README. Move each accepted Appendix B contract into its topic section and link to it.
2. **Check the prose that can be checked.** Four small tests would catch several findings here: README error
   tables against `expected-example-data-errors.json`, scenario step names against `docs/conformance.md`,
   diagnostic codes against §21, and common schema options against the extended schema.

## Suggested order

1. Decide H1, H2, H4 and H6, since they change the contract. Then fix H3 and H5.
2. Fix M14 to M19. They are mostly mechanical and protect the later edits.
3. Settle M1 to M13, adding a vector for each decision.
4. Clean up the low items, starting with the example walkthroughs.

## Limits of this review

- No renderer was run. Findings about user-visible behavior come from the contract text, core, the schemas
  and the types.
- The kitchen-sink, template-slots and job-application walkthroughs, `docs/implementation-pitfalls.md`,
  `conformance/authoring.json` and the browser probes were searched or checked by script, not read line by
  line.
- `review/` was read for context and to avoid repeating known items. It was not reviewed itself.
