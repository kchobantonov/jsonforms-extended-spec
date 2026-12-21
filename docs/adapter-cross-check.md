# Renderer source cross-check

This targeted comparison identifies differences worth testing through a
renderer registry. The table records source findings. A separate React run is described below. A helper
can agree with the spec while a caller passes the wrong options, and an
unmatched source search cannot exclude a custom host implementation.

## Reproducing the review

Read the named files at the following Git revisions. The web paths below
are relative to the common package's source directory. Kotlin paths use
the module and filename, with code under `src/commonMain/kotlin`.

| Repository | Revision | Common source |
| --- | --- | --- |
| jsonforms-react-renderers | `0397efc` | `packages/jsonforms-react-renderer-common/src` |
| jsonforms-svelte | `ce9957fb` | `packages/jsonforms-svelte-renderer-common/src/lib` |
| jsonforms-vue-renderers | `52bab7f3` | `packages/jsonforms-vue-renderer-common/src` |
| jsonforms-kotlin | `ce30aef8` | `core`, `compose`, `material-renderers` |

For example, from the Kotlin checkout inspect the actual JSON entry point
and the rendered container together.

```sh
git show ce30aef8:core/src/commonMain/kotlin/com/chobantonov/jsonfroms/core/models/UiSchemaJson.kt
git show ce30aef8:material-renderers/src/commonMain/kotlin/com/chobantonov/jsonfroms/material/renderers/layouts/MaterialGroupLayout.kt
```

## Three differences that affect existing forms

### Group placement

React, Svelte and Vue `layout/groupRegions.ts` determine region ownership
from the authored children. Kotlin's `UiSchemaJson.kt` parses separate
Group-level `cover`, `header` and `footer` fields. Its Label branch omits
child `slot`, while `MaterialGroupLayout.kt` reads those separate Group
fields. That route cannot preserve [§8.1](spec.md#81-group) placement for
an imported header Label. An internal typed constructor test could miss it.

Import the same JSON in all four ports. Give two Labels the header slot,
hide the first and place a Control with an error in the footer. The second
Label stays in the body. Show the first and collapse the body. Only the
first supplies the header. Check that the footer's error is represented
once. Keep canonical child placement in exported documents even when
supporting an explicit import migration from older forms.

### Accordion selection

| Source | On changing effective collapsed from true to false |
| --- | --- |
| React `layout/categoryState.ts`, lines 155–172 | Clears the selected key and resolves the initial category again. Also falls back to that lookup for an unavailable key. |
| Svelte `layout/categorySelection.svelte.ts`, lines 136–148 | Selects the first visible entry. |
| Vue `layout/categorySelection.ts`, lines 93–103 | Selects the first visible entry. |
| Kotlin Compose `AccordionSelectionState.kt`, lines 40–56 | Selects the first visible entry. |

With categories A, B, C and initial B, open C, set collapsed true, then
false. A demonstrates first-visible fallback, B replays initialization
and C demonstrates remembered selection. Those outcomes differ. Test
the applicable [§8.8 rule](spec.md#88-accordion-categorization), including
a manual close followed by a locale update. Separately, hide C while active
and verify fallback to A. React's `categoryKey` uses an index for unnamed
categories. Reorder surviving unnamed instances to detect wrong-panel
selection. Test duplicate referenced names separately from absent names.

### Reproduced accordion difference

The [React Ant Design driver](conformance.md#executable-web-example) ran
`accordion.reopen` against the local 1.2.0 build in jsdom. The sequence
was Beta → Gamma → closed → Beta. Decision R1 B requires Gamma.
The last transition replayed the mount selection. The first-visible
behavior found in the other three sources would also miss Gamma. The ordinary `accordion.closure` case passed.
Treat this as an adapter gap for this build. Keep the failed observation
in the report. The check does not certify other React builds or ports.

### Localized defaults

With an incomplete regional renderer bundle, the React common resolver
can skip a language-level key that Svelte and Kotlin try. The
[localization review](localization-review.md) gives the exact functions,
baseline tests and accepted locale-first policy. Keep missing error probes
distinct from renderer-owned defaults.

## Precedence checks to preserve

- **Collapse.** React `layout/groupState.ts` and Svelte
  `layout/groupState.svelte.ts` both preserve explicit false ahead of a
  shared true. They differ for invalid input. For example a string
  `"false"` above a component true produces false through React's strict
  comparison and true through Svelte's first-boolean search. Reject the
  invalid authored value and verify a diagnostic when supplied dynamically.
  Apply [§8.5](spec.md#85-runtime-expansion-is-not-ui-schema-state) by skipping invalid candidates. Check a local
  false overriding a component true, then remove the override. Distinguish
  array item initialization from later outer-panel synchronization.
- **Pagination.** React and Svelte `collections/collectionPagination.ts`,
  Vue `collections/collectionPages.ts` and Kotlin core `CollectionPagination.kt`
  all select a whole local or scoped setting for ordinary arrays. Give
  the config page size 8 with choices [8, 16]. Local true should use 5
  and the default choices. Local size 6 with choices [2, 10] should offer
  2, 6 and 10. With four items verify the user can still switch to 2.
  On the second page edit an item after sorting and check the source
  occurrence. For AG Grid add native page size 3 and verify that only
  size is overridden.
- **Explicit file arrays.** Vue extended `src/core/fileSchema.ts` resolves
  a referenced homogeneous string item, excludes positional arrays and
  ranks the file array tester above the scalar one. Check all ports
  with the [file example](../examples/file-control/README.md). A URI item
  needs explicit file presentation to select upload. In a table cell
  preserve the complete URI, chooser order and one atomic batch. Compare
  a tuple and a plain URI array. When testing §31 composition ensure the
  specialized file array keeps its editor.

## Optional profiles

React `dynamic/DynamicUiProvider.tsx` and Svelte
`dynamic/dynamicTree.svelte.ts` contain explicit overlay handling.
Searching the pinned Vue and Kotlin implementation sources did not find
the same literal UI metadata key. A hit for JSON Schema `$dynamicRef`
does not establish UI overlays. No direct implementation of the new
resource or composed-item markers surfaced in the four scanned source
sets. Treat these as unverified until a host and renderer execute the
relevant cases.

Repeat the following in each checkout, substituting its revision.

```sh
git grep -nE '\$dynamic([^A-Za-z]|$)|\$resources|jsonformsExtended\.array\.items|jsonformsExtended\.resource\.' 0397efc -- '*src/*.ts' '*src/*.tsx' '*src/*.svelte' '*src/*.vue' '*src/*.kt'
```

Use [the reviewer fixture](../examples/resource-reviewer/README.md) with
a request spy and independent permissions. With activation off expect
zero calls. After activation switch the mock host to a different authorized
tenant, start its query and deliver the old tenant’s result last. Check that only current choices appear and the saved reviewer ID
survives. In [the composed array](../examples/composed-array/README.md),
remove an occurrence while its confirmation is pending, then reuse its
index. The old confirmation must not remove the replacement. Record
unsupported features independently of static rendering.
