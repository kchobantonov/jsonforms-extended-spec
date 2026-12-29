# Remote collections implementation handoff

**Planning baseline · 2026-12-26.** The owner selected the 17 decisions below.
This document records intent and proposed work. It makes no renderer support
or test execution claims. The published contract remains in [the spec](../docs/spec.md).

## Host compatibility decision

Approved option A on December 28, 2026 (finding 3 in the December 27 review).
Maintain support for applicable remote collection presentations in the project's
renderer sets and check the active registry before mounting a dependent form.
An unsupported or unknown registry produces an unavailable state before it can
render or edit a local array. Third-party renderers invoked outside that host
boundary are outside this guarantee. Provider registration remains independent
and no serialized opt-in is required. The host compatibility acceptance case
still needs execution. [Rule](../docs/spec.md#331-paged-browsing-profile)

## Implementation checkpoint

The first slice covers explicit paged browsing with a registered host provider,
a portable Companies example and a Svelte shadcn demo backed by static JSON
pages. Start remaining work from the [browse contract](../docs/spec.md#33-remote-collections).
The other decisions below continue to guide subsequent slices, including
generated browsing, embedded relationships, CRUD, coordinated saves and
editor integration. React adapter work follows the Svelte, editor and
reference application integration.

The authoring contract uses `options.dataSource` on existing array controls.
Standalone browse examples use a root array and scope `#`. Shadcn reuses its
table, expandable, ListWithDetail, composed and AG Grid presentations for
homogeneous arrays of object records. The same automatic selection applies
with and without a source. Generated browsing remains a separate task.

The spec checks, 173 core tests and Shadcn production build passed. Four
browser cases exercised all five presentations in native and Web Component
modes in English and Bulgarian. They checked inactive-tab requests, retry,
a single pager and empty owning form data. The additional-item label/action
placement passed the Shadcn collection pagination cases. The Customer browse
form passed the file and MongoDB seed catalog checks. The Svelte workspace
uses local candidate archives until the spec and core packages are published.

The Shadcn parity checks compared local and provider-backed nested arrays in
the native demo and Web Component. Both used the expandable default and
honored the explicit table override. The expandable remote view also showed
a detail field outside the table's column projection.

The rest-demo Customer preview now uses the Shadcn Web Component with live
Spring pagination and operation-specific forms from the resource catalog. Its
browser test created a record, opened Edit with the server ID read-only,
canceled one edit, saved a later edit and refreshed the table. Host-supplied
Add and Edit actions were verified in the standard remote table.

The `remote-composed-navigation-commands` behavior case covers the authored
paging Buttons as well as the pager Slot. The React and Svelte shared composed
shells use a provider pager alongside command resolvers backed by local
pagination. Vue's composed command resolver also uses its local pager state.
Reproduce the case with each renderer family before updating the adapters.
Use the provider page for both surfaces and keep mutation commands disabled.

## Start here

Build a paged collection of records that can live on its own or inside another
form. A user should be able to browse a million companies, open one company,
browse its employees, and edit one employee without downloading either list.
An author should be able to register another entity and get a working default
browser without writing a new screen.

Start with **RC1** below. First trace one generated list and one nested
relationship through the proposed contract, including validation, identity,
draft handling and a change of parent. Review the proposed public names and
open decisions before freezing the schema. Keep any unanswered decisions local
to the affected work. Ask one question at a time with mouse-selectable answers,
a recommendation and its reason. Keep the question open until the user replies.

- Review baselines are spec `9c2e96f` and core `6102adf`. Check current heads,
  each repository's AGENTS.md and existing local edits before starting.
  Keep feature changes separately reviewable. Leave the agreed spec 1.4.0
  release and core's temporary fixture pin independent of this work.
- Read the [implementation guide](../docs/implementation-guide.md),
  [pitfalls](../docs/implementation-pitfalls.md) and
  [project index](implementation-projects.md). Each project owns its code,
  documentation, tests, changesets where applicable, and execution evidence.
- Preserve approved renderer layouts. Obtain approval for changes to those
  layouts unless explicitly requested. For **jsonforms-editor and its demos**,
  show a separate mockup or prototype and obtain explicit approval **before**
  implementing any new or changed screen, form, layout or visible interaction.
  Compare existing and proposed states using the same data, viewport, theme
  and interaction. Include native and Web Component variants when they differ.
  Check the finished implementation against the approved design.

## Decision record

| ID | Owner-approved behavior |
| --- | --- |
| 1 | Default to fetching visible fields and their dependencies. Also support fetching all selectable fields or an author-defined fixed projection. |
| 2 | Authors define selectable columns in `columnDefs`, including initially hidden columns. Opt-in discovery may add other provider-authorized schema fields. |
| 3 | Provide portable computed expressions for joins and calculations. Allow registered host formatters with declared dependencies. |
| 4 | Enable remote sorting and filtering on computed columns independently, only with explicit mappings and provider support. |
| 5 | Declare record operations under `dataSource.actions`. Retain a string source shorthand for simple browsing. Placement belongs to the presentation. |
| 6 | Keep column visibility, order and widths while mounted. Offer optional host load, save and reset hooks scoped by user and view. |
| 7 | Opt in to a column chooser locally or through global config for local and remote tables, including AG Grid. Preserve current defaults. |
| 8 | Shared core manages collection state. React and Svelte render rows, actions and editors. The host owns transport, permissions, form lookup and optional navigation. |
| 9 | A host can supply an item schema and browse source without an authored UI schema. Generate a paginated table. Author explicit browse views with `dataSource` on the existing array controls. The subsequent authoring decision supersedes the original separate element. |
| 10 | Generated tables prefer provider-recommended columns. Otherwise use authorized simple fields, skipping nested objects, arrays and known binary/media fields. |
| 11 | Generated views offer browsing and supported View. Add, Edit and Delete require explicit host defaults or UI schema opt-in. Always enforce permissions. |
| 12 | Validate the real parent normally. The host supplies an appropriate document schema when needed. Validate complete record drafts individually. The provider enforces collection-wide constraints. |
| 13 | Until the required parent ID exists, show a localized save-parent-first message and make no relationship request. Start loading when the ID becomes available. |
| 14 | Include both independent and coordinated saves in the first release. Independent record writes survive parent cancellation. |
| 15 | In coordinated mode the host owns the draft session. Shared core coordinates draft-aware queries, parent Save and Cancel. |
| 16 | Coordinated Save commits the parent and all participating changes atomically. If unsupported, explain the issue and block writes. Never switch modes silently. |
| 17 | Editable embedded collections require an explicit save mode in host defaults or UI schema. Standalone collections save independently. |

## Contract boundaries to preserve

**Browse scopes.** Explicit browse intent distinguishes a generated browser
from ordinary single-object form generation. A standalone Control uses scope
`#` against an array schema. An embedded Control scopes to an array property.
Both use the array's homogeneous `items` schema.
Keep pages, selection, preferences, drafts and query state outside parent data,
change events and serialized form definitions. A standalone browser should not
validate a blank record just because its item schema has required fields.

**Validation.** [§18.21.1](../docs/spec.md#18211-collection-pagination-and-whole-row-details)
still governs local collections, including complete-array validation. Never feed
a remote page to the parent validator as a complete array. A required missing
property is still a real parent error. Use a relationship-only Collection or a
suitable host document schema. Do not strip keywords or silence errors.
Distinguish collection constraints such as minItems, maxItems, uniqueItems and
contains from individual field errors. A filtered count cannot establish a
whole-collection constraint. Preserve validation of genuine local arrays inside
a record and map provider errors to the appropriate record, field or collection.

**Queries.** Reuse [§32](../docs/spec.md#32-external-resources) virtual source
names, parameter bindings, trust boundaries, visibility lifecycle, cancellation
and stale-result rejection. Keep existing resources read-only. Introduce an
explicitly authorized collection mutation capability. Store opaque record IDs
and optional versions separately from display data. Bind action targets to
source, parent, session and record identity, never row position. Recheck access
and identity on execution and confirmation. Invalidate obsolete responses even
on A → B → A, disposal or permission changes. Bound page cache and concurrency.

**Presentation.** Preserve existing column, detail, label and pagination rules
where applicable, including native column override precedence. Use the existing
[customer composition](../examples/composed-array/README.md) for authored
action placement and [row details](../examples/table-row-details/README.md)
for whole-record editing. Keep a single pager inside each collection.
Sorting, search and filtering apply across the provider result. Never sort just
one loaded page and present it as a global sort. Avoid index-based reorder,
paste, duplication or bulk writes without explicit remote semantics.

**Projections.** For a Name column depending on firstName and lastName, fetch
both fields. Revealing Birthday requests birthDate under dynamic projection.
Include dependencies for visible summaries, labels, rules, row actions and card
templates. Identity and concurrency metadata must survive projection. Typical
browse rows omit profile photos. View/Edit loads the appropriate complete
record before validation or writes. Never replace a record with its projection.
Use established safe expression and binding mechanisms. Keep executable code,
credentials and transport addresses out of authored schemas.

**Transactions.** For an existing parent, distinguish an independent Save from
staging an edit in the host's draft. Explain the effect of parent cancellation.
Coordinated queries must reflect pending additions, edits and removals across
pages, filters and counts. One host commit covers the parent and every
participating collection. Preserve recoverable drafts on validation failure or
conflict. Parent Cancel discards the coordinated session. A new parent still
waits for its ID under decision 13. Document this limitation.

## Proposed work packages

These are delivery slices. The first working browser is an intermediate check,
not completion of the first-release requirements.

### RC1 — Portable contract and fixtures · jsonforms-extended-spec

- [ ] Specify browse scopes, renderer selection, option precedence,
      collection capabilities and failure states. Reconcile §18.12 action
      guards, §18.21 detail selection, §31 composition and §32 resources.
      Document the distinction between item, projected row and parent schemas.
- [ ] Define provider-neutral request, result, identity, version, error,
      permission, preference and draft lifecycle semantics. Document optional
      totals and navigation limits. Keep transport-specific mappings in hosts.
- [ ] Update applicable UI/config authoring schemas, metadata, generation,
      localization, migration notes, implementation guidance and pitfalls.
      Add valid and invalid authoring tests and behavior vectors.
- [ ] Add examples for generated Companies, embedded Employees, computed Name,
      customer cards, row details, grids, permissions and both save modes.
      Use a deterministic simulated provider that generates only requested
      records and can reproduce failures, delays, conflicts and unknown totals.
      Keep published examples independent of any application server.
- [ ] Run `pnpm check` and verify packed examples and offline schemas.

### RC2 — Shared state and host contract · jsonforms-extended-core

- [ ] Implement a DOM-free per-occurrence controller and typed host interfaces.
      Separate projected rows from complete records. Share option resolution,
      query planning, field dependencies, stable selection, action guards,
      cancellation, stale response checks, refresh and draft coordination.
- [ ] Support capability discovery and logical form resolution. Keep renderer
      settings and application I/O at their boundaries. Expose registration
      through ordinary host properties for native and Web Component adapters.
- [ ] Exercise the same fixtures with deterministic provider spies. Verify two
      concurrent collections and independent forms cannot share drafts or leak
      results. Test shutdown, page eviction and stale confirmations. Run
      `pnpm check` including ESM and CommonJS packed consumers.

### RC3 — First working integration · Svelte shadcn

- [ ] Implement generated browsing and an embedded relationship in native
      Svelte and the Web Component. Start with the standard table. Reuse
      existing form dispatch, dialog/detail infrastructure and validation.
      Expose the host integration without rebuilding or subclassing the element.
- [ ] Exercise projected browsing → full record → save or cancel → refresh.
      Prove both save modes with the simulated host. Use the real mounted
      renderer for keyboard, focus, validation and Shadow DOM tests.
- [ ] Review the contract with the editor and host before copying adapter work.

### RC4 — Reference application · rest-demo only

- [ ] Add a small UI project. Reuse the existing schema, form and entity
      services. Put Spring Pageable, sort and RSQL translation, authentication,
      error mapping and version handling here. Check actual response shapes.
      Map allowed fields and operators explicitly. Enforce parent scope,
      authorization and record ownership on the server for reads and writes.
- [ ] Extend the backend where needed for projections, entity-to-form bindings
      by purpose, relationship metadata and conflict-safe writes. Verify
      conditional deletes separately. Measure current count plus offset paging
      on indexed data before claiming large-scale performance.
- [ ] Implement draft-aware queries and a genuine atomic commit across the
      parent and children. Verify deployment prerequisites for transactions.
      Inject a mid-commit failure and prove rollback. A sequence of unrelated
      requests cannot provide this guarantee.
- [ ] Share one host integration between runtime and editor for discovering
      schemas, resolving canonical IDs and fragments, matching forms to
      browse/create/view/edit purposes and describing authorized data sources.
      Prove a second entity works without new entity-specific UI code.

### RC5 — Authoring integration · jsonforms-editor

- [ ] Design with RC1. Inventory existing `initialForm`, `resourceSources`,
      `resourcePreviewHost` and preview `externalSchemas` support. Check gaps
      across visual authoring, source editing, validation and runtime preview.
      Get the required design approval before implementing visible changes.
- [ ] Keep storage and retrieval host-owned. Support discovering existing
      schemas and preserving canonical `$ref` values through save/reopen.
      Cover unresolved, recursive and unauthorized references without implicit
      network access. Reapply supplied resources when preview is recreated.
- [ ] Author source bindings, columns and dependencies, actions, forms, layout
      and save modes using provider metadata. Retain unknown options during
      round trips. Separate preview state from authored data. Verify native and
      Web Component paths and compare both with approved designs.

### RC6 — Presentation parity · React and Svelte

- [ ] Complete React Ant Design and shadcn, Svelte shadcn, Sketch, Flowbite
      and Skeleton where applicable. Track each native and Web Component
      combination separately. Keep adapters thin and report unsupported paths.
- [ ] Cover standard tables, row details, expandable arrays, ListWithDetail,
      composed cards and AG Grid. Verify explicitly placed buttons and default
      actions do not duplicate. Implement opt-in column preferences for both
      local and remote tables. Preserve existing local array editing and paging.
- [ ] Use provider paging first for AG Grid. Treat infinite block loading as
      a separate capability. Require compatible range access for random jumps.
      Keep native grid options from bypassing provider restrictions.
- [ ] Run repository checks, packed consumers and mounted browser tests.
      Publish a coverage matrix by family, presentation and delivery mode using
      the [evidence template](../docs/conformance-report-template.md).

## Acceptance scenarios for implementation agents

| ID | Exercise | Observable result |
| --- | --- | --- |
| RC-A | Generate a browser from item schema and source, one million virtual records, page size 25 | Bounded reads and memory, no blank-record errors, no full list in form data. Record request counts and cache bounds. |
| RC-B | Show Name, reveal Birthday, switch projection policies, restore preferences as another user | Correct dependencies and requests, no unauthorized fields, no preference leakage. Unsupported computed filters remain unavailable even when sorting works. |
| RC-C | Navigate to a later page, sort, delete its last row, then complete a stale edit | Correct record identity and valid page recovery. No stale write to another record. |
| RC-D | Open new Company, save for ID, switch A → B → A with delayed replies | No unscoped request. Only the active generation appears. Company payload excludes employee pages. |
| RC-E | Use a root array Control and an embedded array Control, including a required missing parent property | Genuine parent errors remain, partial rows do not trigger whole-array or missing-field errors, complete editor validates normally. |
| RC-F | Cancel parent after independent edits, then repeat with coordinated edits across pages and two child collections | Independent changes persist. Coordinated changes disappear. Missing mode or atomic capability prevents unsafe writes. |
| RC-G | Force permission revocation, version conflict, validation rejection, timeout and failed atomic commit | Safe diagnostics, no partial commit, no unauthorized retry or lost recoverable edit. |
| RC-H | Author and reopen a referenced schema, register views and preview a second entity through the host | References and bindings survive. No unintended production writes. Runtime and authoring resolve the same IDs. |
| RC-I | Run local regressions and remote examples across presentations with keyboard and pointer | No unsolicited layout changes, duplicate pagers or duplicated actions. Report adapter-specific gaps explicitly. |

## Decisions still open

The following recommendations are proposals. Resolve them with the owner at
the applicable slice. Do not present earlier illustrative JSON as final syntax.

1. **Public API and precedence.** Confirm exact option names, schema references,
   projection fallback for unavailable dependencies, host defaults versus
   explicit shorthand actions and draft lifecycle hooks. Prefer a small shared
   interface and diagnostics for contradictory settings.
2. **Editor and form resolution.** Decide inline versus registered forms,
   fallback order, default presentation, navigation and unsaved-draft behavior.
   Prefer existing detail resolution plus a host override.
3. **Query capabilities.** Agree on filters, search, ordered multi-sort,
   numbered versus cursor paging, unknown totals and range loading. Prefer
   capability-driven navigation with stable ordering. Separate the required
   paged experience from optional infinite scrolling.
4. **Selection and special cases.** Decide cross-page selection, bulk actions,
   relationship unlink versus entity deletion and nested collections. Start
   with single-record actions. Never infer deletion from unlinking. Review
   tuple tails, mixed trees, choices, tokens and files separately.
5. **Catalog and preview.** Confirm the generic catalog API, schema version
   policy, reference resolution and preview permissions. Prefer offline or
   simulated previews and explicitly authorized read-only live previews.
6. **Delivery.** Decide release sequencing after the first host integration.
   Record actual versions and test results in each project. Keep local package
   paths out of release lockfiles. No publication is part of this handoff.
