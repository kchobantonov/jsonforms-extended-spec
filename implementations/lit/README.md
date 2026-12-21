# Lit renderer implementation plan

Work in `jsonforms-lit`. Follow the [shared process](../README.md) and pin
the working [spec](../../docs/spec.md), [guide](../../docs/implementation-guide.md),
[pitfalls](../../docs/implementation-pitfalls.md), fixtures, portable suite
and comparator together. Check [maintainer decisions](../../review/README.md)
before changing behavior. Preserve unrelated work. No commits or publication
without explicit approval.

## Starting point

Clean checkout `83985fba7048480faf05f265ee0dc173b41d33d3`. This is a
working foundation with major extension work ahead. This assessment inspected
source and test definitions only. No browser or portable adapter results
are established. Record the resolved core version from the lockfile since
the workspace catalog accepts `^3.8.0`. Compare the selected version with
the shared TypeScript pilot before importing any helpers.

- `packages/jsonforms-lit/src` provides json-forms.ts, controller.ts,
  base-renderer.ts and dispatch-renderer.ts. Dispatch resolves a reference
  and retains the first highest score. It inserts a registry tag using
  `unsafeStatic`. Keep tags restricted to trusted registered renderers.
  The base element uses light DOM. Verify the complete path into nested
  library shadow trees and wrapper event filtering.
- `packages/jsonforms-lit-extended/src` currently centers on ajv.ts and
  i18n.ts. Searches in package TS files found no literal `$dynamic`,
  `$resources` or `jsonformsExtended.array.items`. Trace host integration
  before declaring support. Plan for new resolution and ownership services.
- The three retained `src/layouts/GroupRenderer.ts` implementations map the element
  list into a card. This lacks the §8 authored region partition in those
  components. The three retained extended `src/controls/FileControlRenderer.entry.ts`
  testers inspect string binary format, base64 or media type. They cannot
  independently select an explicit file UI on a plain URI or a file array.
  Test failure and fix through actual dispatch.
- Existing tests include controller, i18n, additional properties, mixed tree,
  registry and wrapper parser cases. The shadcn registry specs check a
  minimum base count and exactly five extension entries. Replace brittle
  totals with named registration, winning tester and mounted behavior checks
  before adding extensions. Recheck equivalent tests across sets.

## Supported renderer sets

The implementation target consists of Web Awesome, Vaadin and shadcn.
Wired Elements support is discontinued by maintainer decision. At the start
of Lit implementation, remove the Wired base, extended and web component
packages and demo. Clean up workspace dependencies, lockfile, scripts,
registry references, Pages navigation, release configuration, tests and
documentation. Verify builds and packed consumers for the three retained
sets. Account for any previously published package compatibility in release
review.

## Delivery matrix

Under `packages/` use each `jsonforms-lit-<family>`, its `-extended` and
`-webcomponent` companions. Test standalone base behavior, combined registry,
and the packaged custom element independently. Include the matching
`apps/jsonforms-lit-<family>-demo` integration. Do not infer one family's
result from another.

| Family | Native path and first browser checks |
| --- | --- |
| webawesome | Use `wa-card` and Web Awesome controls. Verify named header and footer content, custom event propagation, validation, popover placement and compact file actions. |
| vaadin | Use `vaadin-card` and Vaadin field/overlay components. Check focus restoration through detached overlays, typed combo-box values, date/time validity and table feedback. |
| shadcn | Audit component imports in `src/shadcn.ts` including card, resizable, select and tooltip. Verify keyboard handling, theme propagation, narrow panes, accessible labels and disabled actions in the actual component package. |

## Implementation sequence

1. **Baseline and tooling.** Record current lockfile, git state, resolved
   versions, exported registries and demo wiring. Build and test before
   changing tooling. The root check builds libraries and checks demos.
   Add explicit source type, lint, formatting, dead-code, duplication,
   coverage and packed-consumer checks using the sibling Vite+ and Fallow
   conventions in a separate tooling step. Preserve Changesets and validate
   existing package exports, themes and entry side effects after migration.
2. **Browser driver.** Add one parameterized browser adapter per family and
   host mode using the [portable protocol](../../docs/conformance.md).
   Await custom element definition, Lit updates, descendant readiness and
   measured layout changes. Feed object properties without coercion. Distinguish
   bubbled native change events from the composed JSON Forms event containing
   data and errors. Assert one committed update per accepted transaction,
   including wrapper-originated edits and external replacements. Exercise
   one negative control to prove incorrect observations fail comparison.
3. **Shared model.** Keep renderer-independent behavior in tested modules,
   with explicit context per form. Evaluate [core reuse](../../docs/typescript-reuse.md)
   for layout sizing, Group and occurrence identity. Preserve original data
   segments before any lossy path conversion. Extend controller and delegated
   dispatch for coherent root/local schemas, inherited permissions, drafts,
   error boundaries, locale, templates and current revision. Preserve
   surviving editors on filtering using keyed updates. Avoid global mutable
   registries of per-form state and repeated full validation on render.
4. **Static vertical slices.** First mount ordinary fields and multiline,
   Group, tabs, accordion, stepper, split and structural layouts. Verify
   editable and read-only states, conditional visibility, default spacing,
   explicit zero, focus and pending validity. Next fix file selection and
   encoding through fields, referenced arrays and cells. Cover mixed data,
   union switching, objects, recursive creation, tuples, additional keys,
   typed choices, validation, table, ordinary arrays and detail pagination.
   Apply the [Draft-07 visual checklist](../../docs/draft-07-visual-support.md).
   Map every remaining applicable spec rule including signatures, JSON
   drafts, code editing, rich labels, Markdown, localized text, adornments,
   image and action semantics. Record missing variants by set. Plain
   text substitutes cannot certify specialized editors.
5. **Templates and resolution.** Add bounded named template and ordinary
   Slot resolution. Separate that path from native HTML slots and Group
   placement. Add §11 opt-in overlays before tester selection and
   parent-owned reads. Resolve ordered fallback from immutable source.
   Restrict projected values, trusted callbacks and action dispatch.
   Never insert untrusted HTML or dynamic tag names. Test parameter text
   after Markdown parsing and through native tooltip/accessibility output.
6. **Implement both profiles below.** Keep metadata and editor integration
   synchronized with the selected testers. Publish only verified capabilities.
   Verify [metadata](../../docs/renderer-metadata.md), offline discovery
   without component registration or queries, and a live inspector round
   trip for known and unknown options.
7. **Package and lifecycle.** Verify imports in fresh pages, loading two
   sets together, multiple forms, duplicate tag registration, attachment,
   disconnection, reattachment and disposal of requests, subscriptions,
   portals and timers. Verify optional heavy modules remain lazy. Test CSS,
   fonts, slots, labels, pointer events, keyboard navigation, RTL and narrow
   layouts against real browsers. Record measured mount and typing cost
   on the same form and hardware before and after changes.

## Profile acceptance

**Composed arrays (§31).** Extend existing `complex/ArrayControlRenderer.ts`
and `layouts/dispatch.ts` registration paths with composed selection and
a scoped owner. Preserve dedicated file and tuple selection, explicit-mode
conflict handling and normal arrays. Run the [composed fixture](../../examples/composed-array/README.md).
Resolve one collection shell, item detail including primitive scope, nearest
command owner and shared pager. Emit keyed sibling fragments for visible
items before layout. A single wrapper grid cell is incorrect. Check
Slot overrides without mutating the source, shared top and bottom pagers,
default pager recovery, missing and duplicate placements, hidden slots,
explicit action placement, empty versus invalid data, and nested disabled
owners. Retain absolute item paths and validation on later pages. Recheck
authority after confirmation, sort, move or replacement. Test §31.4 object
and tuple regions separately, including literal names and absolute tail indices.

**Resources (§32).** Use the [reviewer fixture](../../examples/resource-reviewer/README.md)
and mock retrieval with per-form trusted provider registration by property.
Keep credentials and functions out of serialized attributes. Require
authorization and resource activation plus dynamic activation for overlay
consumers. Implement literal alias shadowing, parameter validation,
typed target checks before installation, atomic snapshots, revocation
and generation checks across disconnection and repeated parameters.
Guard indirect attempts to change renderer selection. Preserve the saved
ID on loading, refresh failure, empty results and denial. Check sanitized
feedback, successful null, stale response, retry and zero calls when denied.
Test optional commands separately from snapshot consumption.

## Minimum evidence and progress

Start each set with `group.first-owner`, `file.uri`, `file.raw`,
`file.ordinary-uri`, `validation.field`, `path.siblings` and
`conditional.retained-draft`. Then run every applicable
[portable case](../../conformance/scenarios.json) including both accordion
cases, file failures, Markdown, validation, conditional layouts, signatures,
drafts, confirmations, resources, `composed.paging` and `composed.geometry`.
Pair `editor.multiline` with the editor. Add profile negatives above, the
`spacer-parent-default` [vector](../../conformance/behavior.json), keyboard
and invalid kitchen-sink checks. A finite pilot cannot exhaust the spec.

Run from the Lit root using Node 22 and the repository's pnpm setup.

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm test
pnpm run build:pages
```

Add commands for the new driver, packed browsers, code coverage and tooling
to CI and this handoff once implemented. Report each phase with exact
revision, family, host mode, counts by outcome, requirement mapping, failing
step, evidence path, platform limitations and next command. Separate
requirement coverage from code coverage. Mark unexecuted checks unverified.

## Feature scope and verification gates

Apply the [full accepted scope](../verification.md#feature-scope-r7-a) to every extended set, including opt-in profiles. Record verified native equivalents and unresolved gaps separately.

Run [all applicable spec tests](../verification.md) to 100% passing. Measure
[production coverage](../coverage.md) independently with the listed tools.
Require at least 85% on every available metric independently per set.
Link raw reports and justify platform limitations. Missing measurements remain unverified.
