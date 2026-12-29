# @chobantonov/jsonforms-extended-spec

## 1.4.0

### Minor Changes

- 9c2e96f: Clarify presentation-specific clear-action defaults and configuration precedence. Radio groups opt in to Clear, as do checkboxes, toggles and choice cards. Preserve unsupported imported selections and distinguish pending resource choices from confirmed invalid values.

  Expand the kitchen sink with a Review tools step for composed arrays, external resources, an invalid imported choice, optional ICU messages and clear-action precedence. Include a grouped companion showcase covering the example catalog.

- 94e6641: Specify the form-wide default data schema dialect and include a portable example and acceptance case.
- 162b142: Specify Group border visibility and add fieldset-style label placement. Groups
  default to a visible border with the title inside. Both authoring profiles and
  the Group layout example expose the options.
- 8f51509: Specify named container breakpoints and responsive child sizing for HorizontalLayout.
  Let a breakpoint replace the inherited main-axis sizing mode while keeping
  constraints. Report unknown breakpoint names as authoring warnings.
- 8f51509: Export offline editor definitions generated from the portable UI schema for single documents and UI schema registries.
- 2af062d: Define TableLayout for authored table headers and cells, including body cell spans, conditional projection and dynamic content. Add an authoring schema, examples and portable acceptance cases.

  Allow a numeric column count for headerless tables and let direct cell
  elements declare `options.layout.colSpan` and `options.layout.rowSpan`.

- 94e6641: Define the portable remote collection browsing profile and provide a paged Companies example.
- 5977ae1: Add optional scoped collection, directory binding and editor metadata profiles with portable interaction cases and an evidence checker. Check existing reserved action and Slot names before opting in. Replace links to the old resource proposal with §32.

  Clarify configuration, lossless paths, expansion and translation boundaries. Keep substituted Markdown literal, including entities and autolinks. Restrict context projections in hosts that previously exposed private values. Update consumers of the course pagination, input adornment, layout sizing and categorization fixtures for renamed fields.

  Restore the last active visible accordion category after host collapse and expansion. Clarify editing without renderer metadata. Include the example registry schema and expose the kitchen sink invalid data fixture in the catalog.

  Resolve translations per key and locale, with form overrides ahead of renderer messages within each locale. Review partial catalogs where a broader form override previously masked a regional renderer translation.

  Define the optional classic ICU MessageFormat catalog subset with typed counts and portable fixtures. Existing CEL catalogs remain supported.

  Define Portable, Target-specific and Advanced authoring perspectives over one editor document. Keep target changes out of form data and document history.

- 9c2e96f: Add showValidationDetails for container markers. Keep detailed summaries by default and allow a localized notice through a local or form-wide Boolean option. Direct and field-level errors remain available.

### Patch Changes

- eb706f8: Clarify the default Boolean presentation for properties with a Boolean constant and add a portable case for the handbook agreement.
- eb706f8: Specify a single visible validation message for invalid Boolean controls and add a portable regression case.
- 9c2e96f: Add portable cases for typed array flags in table and tuple editors and
  for active resource request cancellation. Clarify recovery of the last
  settled authorized snapshot and which commands remain available.
- 9c2e96f: Clarify Boolean option precedence for array Add and Remove, including
  composed arrays. Add portable cases for omitted options, malformed quoted
  options and explicit Boolean overrides.
- 162b142: Preserve the authored shell when a rule hides a composed array's item region.
  Hide its pagers and retain its page while the region is hidden. Add a customer
  cards example and conformance scenario for hiding and restoring the region.
  Define which layout bodies can host the item sequence and exclude splitters.
- eb706f8: Place conditional Clear after persistent trailing controls, including password reveal buttons and verification-code reveal buttons. Add a portable conformance case for action order and spacing.

  Add a compact verification-code case that checks the boxes fit alongside reveal and Clear in the Kitchen Sink field width.

- 9c2e96f: Clarify typed option precedence for description visibility and required
  markers. Add an ordinary text and OTP case covering visible help,
  accessible labeling and required state.
- 78584fb: Preserve committed attachments when the native file chooser is dismissed or an active attachment read is cancelled. Add scalar and array conformance cases.
- 78584fb: Resolve the full repository review across permission precedence, branch switches, dynamic URL templates, draft validity, nested schema validation, typed authoring, and walkthroughs. Add conformance cases for the affected behavior.
- c432ef6: Publish a JSON index for the portable conformance suite. Validate example data
  schemas under their declared or configured default dialect. Compare numbers in
  scenario observations by value. Publish reusable browser probes for remote collections
  and web-component fonts, and a coverage merge utility for renderer test runners.
- 162b142: Require hosts to verify remote collection support in the selected registry
  before mounting dependent forms. Report an unavailable state for unsupported
  or unknown registries and check provider registration separately.
- 6c9d207: Clarify malformed table recovery, responsive sizing, composed array visibility and variant selection, and unsupported data-dialect fallback. Update the editor warnings, examples, and conformance checks.
- 162b142: Clarify nested array command ownership, Clear focus, signature configuration and remote collection requirements. Record the known Ajv discrepancy and verify inline authoring assets and the generated example catalog.

  Apply the same host image URL policy to saved and newly accepted signature previews. Preserve the committed PNG when the preview is blocked.

  Require stable JSON Forms core 3.9.0 or a compatible release for TypeScript consumers, and run the spec tests against 3.9.0.

  Keep the local pagination footer mounted for empty, single-page and multi-page results. Keep size choices available when more than one size is configured.

  Specify visible row selection and toolbar deletion for editable array tables, and localized tooltips and accessible names for icon-only row-detail actions.

  Clarify that inline fields use the table cell's available width and retain a visible editor boundary.

  Place Collapse or Expand before Delete and Add in table toolbars and keyboard navigation, with Delete before Add.

  Place Delete before the disclosure icon when both appear at the trailing edge of an expandable item.

  Clarify the option precedence and placement of data-presence markers in category headers.

  Place the color picker trigger inside the text field boundary when both are present.

- 162b142: Specify accessible recovery for malformed TableLayout geometry. After showing
  the layout diagnostic, dispatch valid authored children in a vertical sequence
  with their original bindings. Cover short rows and invalid spans in the
  examples and conformance fixtures.
- 9c2e96f: Clarify tuple validation ownership and add portable cases for a failed prefix
  and forbidden tail under numeric keys, escaped keys and nested array items.
- 78584fb: Require an explicit raw wrapper for unchecked children in typed layouts and support READONLY and WRITABLE effects in typed rules.
- 78584fb: Fail workspace coverage merging when a public package report is missing and name the unverified packages.

## 1.3.0

### Minor Changes

- 54b17d2: Specify optional signature capture with configurable ink and paper, theme-aware previews, and a signing frame that keeps its height as the form width changes. Add the signature demo and portable acceptance cases for capture, resizing, and preview.

  Document embedded JSON editing, custom web component fonts, and canonical demo routes. Clarify draft handling in numeric controls and the slider step grid, bounds, precision limits, and explicit confirmation.

## 1.2.0

### Minor Changes

- aefd71d: Specify explicit string file-picker selection with UI options.format: file, independent of schema-driven encoding. Correct the file-control and job-application URI-picture examples. Document the conflicting URI/Base64 configuration, why frontend validation can miss it, and add example consistency regressions.

  Specify explicit file presentation for homogeneous string arrays and cell options, including adapter propagation and filename-only grid filtering.

  Audit all canonical example JSON for both URI/Base64 and binary/Base64 conflicts. Add explicit scalar, referenced-array, and table/grid URI-file presentations to the kitchen-sink example with English/Bulgarian catalogs.

## 1.1.1

### Patch Changes

- 7090b17: Document literal template child-name handling across runtime and engine registry boundaries, and add a proposed acceptance vector for prototype-like names, fallback, placeholder escaping and editor continuity.

## 1.1.0

### Minor Changes

- 9823f17: Specify complete numeric formatting overloads and native CEL timestamp formatting, including precision, locale/time-zone behavior, portable acceptance vectors, and environment-isolation guidance.
- 67f370e: Specify the portable encodeUriComponent and dateTime CEL signatures, URL/markup policy boundaries, locale and time-zone semantics, and adapter acceptance vectors.

### Patch Changes

- 2c1944a: Clarify that Group slot placement affects presentation, not indicator membership. Aggregate bound Controls across cover, header, footer and body children; presentation-only Labels and images do not count. There is no dedicated body slot: unknown names and missing assignments use body placement. Add guidance, an all-region acceptance vector and a footer-only field example. These authored assets require runtime verification by renderer adapters.
- 67f370e: Document optional manual custom element registration and acceptance checks for import side effects, aliases, per-tag defaults, pre-upgrade inputs, mutable-value isolation, and preserved host behavior.
- d100405: Clarify that a completed edit matching the current stored value must settle any participating pending state without requiring a data-change acknowledgement. Preserve newer drafts and independent validation. Add implementation guidance and a portable timer/flush acceptance vector; adapters must execute their own runtime checks.

## 1.0.0

### Major Changes

- a3f0fa0: Replace Group-level cover, header and footer child fields with top-level slot assignments on direct elements children. The first authored child for each recognized slot fills that region; duplicate matches, unknown names and unslotted children form the body; compose multiple region items through a layout. Slot placement is independent of element name, including Template registry lookup, and needs no Group slots mapping.

  Update authoring schemas, TypeScript helpers, examples, guidance and proposed renderer acceptance vectors. Migrate existing Group region fields to slotted children; package checks validate authored assets and do not establish renderer support.

## 0.4.0

### Minor Changes

- 4d79b8b: Specify stable template child addresses and empty known inactive slots under
  conditional projection, without numeric aliases, fallback activation or false
  unknown-slot diagnostics. Include TemplateLayout, Template and Slot object-boundary
  entry and registered layout ownership. Add a portable conditional template example,
  acceptance vectors, and focus/selection implementation pitfalls.
- 805ee64: Require explicit text parameters for locale instead of an implicit text variable.
  Migrate messages using undeclared {locale} by adding a parameter such as
  `language: "{locale}"` and using {language}, or declare `locale: "{locale}"`.
  Parameter expressions retain host locale access even with the data-access gate
  closed; a declared parameter named locale is valid and eligible for styling.
  Update the bilingual example and generated exports to this contract.

  Clarify unchecked non-boolean textParamSpans fallback, conditional layout ownership
  in both override directions, ignored option placements, Group region filtering,
  whole-value editors' original schemas, and empty authored containers and slots.
  Add portable acceptance vectors and implementation guidance. No renderer adapter
  was executed; renderer support for these revisions remains unverified.

### Patch Changes

- 5f073e0: Clarify stable Group body identity when conditional regions empty, projection-owned diagnostics, and preservation of JSON Forms core readOnly compatibility. Add portable acceptance vectors and implementation pitfalls.
- 8f892bf: Add conditional discovery acceptance vectors and implementation guidance for
  referenced branches, ordinary allOf fields, reference-root cache isolation, and
  object-containing type unions without null initialization.
- 5a99d03: Clarify retained editor focus, drafts and pending updates across conditional sibling
  filtering, including duplicate bindings, Group regions and splitter panes. Document
  bounded immutable discovery and presentation reuse without suppressing current
  condition evaluation or validator mutation isolation. Add framework-neutral
  acceptance inputs; these vectors alone establish no renderer certification.
- 4670a65: Reconcile documentation status and renderer guidance, separate accepted supplemental contracts from proposals, replace duplicated implementation text with canonical links, and refresh the backlog against published package assets. Check links and anchors in every docs Markdown file.
- 4670a65: Expand the job-application kitchen sink with conditional layouts, choice cards, chips and multi-select, input adornments, and interpolated summaries with optional styling hooks. Add localized business-facing prompts, a demo guide, and a feature walkthrough distinguishing package validation from renderer acceptance.
- 8705bfe: Add literal selected-tree editor and queued-permission-change acceptance vectors, with guidance on preserving isolated editor configuration and distinguishing staged writes from already committed edits.
- cfe5dfa: Document native-adapter text preservation, observable pending validity and form-scoped template lookup pitfalls; add portable acceptance vectors for controls and cells without introducing new runtime options.

## 0.3.0

### Minor Changes

- bf7d40f: Extend conditionalFields to object-context layout entry points. Define inherited
  layout ownership, conditional required indicators, independent object/item
  boundaries and unchanged document validation. Add direct-layout example placement,
  authoring tests and portable acceptance vectors; other platform support remains
  unverified until adapters execute them.
- 082d63d: Define optional element and Label substitution styling hooks, including per-Label overrides of host defaults, HTML placement, safe Markdown fallback, and documented native or canvas no-op behavior. Add authoring schemas, typed part options, membership examples and adapter acceptance vectors.

## 0.2.0

### Minor Changes

- f897f1f: Document array panel collapsing and enable it in the array presentation example.
- f897f1f: Export catalog-driven examples and optional registries as one browser-compatible module. Maintain a framework-neutral renderer/demo acceptance guide and a documentation coverage map.
- f68e07e: Define collection pagination and whole-row dialog/panel details with focused recruitment and booking fixtures.
- c9caed4: Specify opt-in conditional object field discovery, authored placement and configuration. Add a runnable example, authoring option, and graphical editor contracts with explicit implementation limits.
- f897f1f: Move maintained guides to lowercase paths under docs, remove redundant historical specifications and the coverage map, and keep renderer-specific findings with their implementation project.
- 409f918: Define editor detail modes for composite cells, tuple fields, and recursive nodes; document and type mixed per-type overrides, and add an editor-details example with registered and generated layouts.
- 6c6fc52: Specify portable input adornments with literal strings, localized text and semantic icons; add schema, TypeScript types, conformance vectors and a bilingual example. Renderer implementations remain pending.
- f897f1f: Own the framework-independent TypeScript authoring helpers, guide, and tests. Export the helpers through the typescript subpath and retain historical specification documents for existing gap references.

### Patch Changes

- 93feecd: Specify pagination for tuple additional items, scoped boolean config overrides, and enabled defaults for additional items and properties. Add a shipping fixture, authoring types and conformance cases.
- 1d92546: Add a focused AG Grid example comparing portable columns, scoped and local pagination, native overrides, whole-row dialogs and panels, and composite cell details.
- 1d92546: Clarify portable AG Grid column and pagination defaults with explicit native overrides. Use portable columns in the shared table and grid row-detail example.
- 1d92546: Show AG Grid dialog, side panel, and bottom panel row details alongside normal tables in the row-details example.
- 409f918: Document upstream array detail modes, permit case-insensitive strings in authoring schemas, type array detail options, and add a runnable example of default, generated, registered, fallback, and inline layouts.
- f68e07e: Expose OTP and documented array variants in typed authoring, clarify open variant schema applicability, and record renderer parity gaps.
- 48b96b5: Support portable Button options.fullWidth, default false. Fill the allocated layout cell without changing its width, span or weight; use native Ant Design block and shadcn width utilities.
- 759084a: Keep the authoring contract at its declared namespaces and canonical option names. Remove compatibility-only schema entries and conformance cases, including camel-case UI/config readOnly; retain the JSON Schema readOnly keyword. Define stable Button command-name fallback without using translated labels.
- 8b20a68: Extend table cell summaries with Label presentation and whole-row column binding. Document context and editing rules and demonstrate both in normal and AG Grid recruitment tables.

  Clarify the item/form-root namespaces, expression access gates, source-row identity,
  cross-package context continuity, long-summary resizing, and AG Grid sorting and
  filtering by resolved Label text. Add examples and verification steps.

- 9d8a691: Align choice-card branch detail modes across UI schemas and TypeScript authoring, and add a translated example demonstrating generated details, registry selection, and fallback. Share collection and dialog option validation across both UI schemas and add TypeScript declarations for example registries.

  Clarify null-control presentation and registration, document choice-card detail resolution and array summary validation pitfalls, and update authoring conformance cases and configuration-consumption evidence.

- 93feecd: Clarify confirmation ownership, policies and stale-target guards for additional properties and tuple additional items in both paginated and unpaginated collections.
- 59a1a5a: Require accessible resizable dividers for list-with-detail and table detail panels, using native renderer components where available. Specify divider direction and preservation of selection, edits and pane sizes.
- 32799af: Document optional collection UX improvements and verification cases for error navigation, selection stability, pending edits, Markdown summaries, keyboard access, filtered empty states, and narrow layouts.
- 8b20a68: Add oneOf, anyOf and allOf object columns with invalid and valid rows to the container-validation example and document composition-level cell indicators.
- 8b20a68: Make contact alternatives explicit object schemas with their own fields so anyOf cell dialogs demonstrate contact editing without falling through to an unconstrained mixed editor.
- f68e07e: Scope tuple orientation and array pagination defaults under jsonformsExtended component bags; remove generic flat defaults.
- f897f1f: Specify composite cell delete confirmation and demonstrate populated and empty object/array cells in the destructive-confirmation example.
- 8b20a68: Document nested validation feedback on object and array cell summaries and add invalid composite cells with a valid comparison row to the container-validation example.
- 8b20a68: Define distinct composite summary wording for missing values, empty objects and unavailable summary fields. Recommend secondary italic typography for generated descriptions and normal typography for data previews.
- 93feecd: Default every delete operation to complex confirmation, including array items, mixed tree entries, additional properties and tuple additional items. Scalar values and empty containers delete without prompting unless explicitly overridden.
- 13cc04a: Specify configurable cell and row detail dialog size, maximize/restore, dragging, and resizing, with recruitment examples.
- 13cc04a: Document recommended detail dialog positioning, viewport bounds, body scrolling, footer placement, movement, resizing, focus, maximize/restore, and shadow-root theme behavior. Place dialog geometry alongside collection row detail options.
- 66e398c: Add the official Draft-07 metaschema as a schema-authoring example and document visual editing coverage and known limitations.
- 1c6e2a0: Clarify that rejected file selections and read failures are local operation feedback, while successfully stored files with known invalid original byte size contribute owned validity errors.
- 1c6e2a0: Remove the duplicate temporal `jsonformsExtended.restrict` schema declaration and audit row. Use local `options.restrict`, then authored flat `config.restrict`, for every renderer.
- f897f1f: Recommend full-cell grid editors, a single focus indication, and empty-color swatches. Require stable control identity and preservation of focus, selection, and composition during routine data updates across renderer sets.
- f897f1f: Document non-normative collapsible-group presentation guidance: framework components, full-header disclosure, trailing status indicators, and localized data tooltips.
- 8b20a68: Recommend ellipsis for long list-with-detail labels while keeping actions visible. Reserve horizontal scrolling for constrained controls and describe optional full-label tooltips.
- f68e07e: Define component-scoped radio orientation defaults under jsonformsExtended.radio.vertical.
- 13cc04a: Expand the recruitment row detail demos with object and array columns and tabbed row editors. Show a default array cell editor alongside ListWithDetail in the row editor.
- c5c8f6b: Remove obsolete documentation placeholders and archived dynamic playground fixtures. Move the external resources proposal into the maintained docs and align its examples with the current experimental `$dynamic` syntax.
- f897f1f: Centralize framework-neutral renderer roles, default array presentations, priority relationships, and selection regression cases.
- 8b20a68: Record themed scroll-region decisions for shadcn and Ant Design, independent scrolling in bounded detail panes, and the distinction between implemented behavior and recommended scrollbar styling.
- 1f994fd: Specify the visible detail pane's current-row highlight, accessible indication, and independence from bulk deletion selection. Document row-click and explicit edit behavior for hidden panes.
- 409f918: Document Template and Slot name lookup, inherited slot contents and fallback semantics. Add a runnable named registry example and authoring guidance, and validate slot fallback children.
- 7efade0: Build against JSON Forms core 3.9.0-alpha.4 and accept compatible core versions from 3.9.0-alpha.2 for TypeScript consumers.
