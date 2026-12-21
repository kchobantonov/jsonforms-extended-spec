# Renderer authoring profile

This optional contract extends [§20](spec.md#20-optional-editor-and-tooling-capability-catalogues).
A **publisher** exports metadata for its registrations. An **editor** consumes
it without loading target components. Claim and verify these roles separately.
Neither is required to render a form. Choosing a target never changes the
serialized form.

## Editing without a manifest

Start with ordinary JSON Forms. A user should be able to add a Notes field,
choose Text area, move it into a Group, undo a change and export the form
without knowing a renderer ID, installing an extension or writing JSON.
An upstream or custom renderer can participate unchanged. The editor role
must support this path with an empty metadata registry and no live preview.

* Offer standard controls, layouts, field binding, labels, rules and schema
  constraints from the chosen baseline. Make creating a new property and
  binding an existing one distinct operations. On a document without a UI
  schema, keep a generated design transient until the user authors a change.
  When only the UI schema was supplied, keep any synthetic data schema
  transient too. Editing an unrelated UI property must preserve the absence
  of a data schema. An explicit schema creation or edit may materialize one.
  Save standard data and UI schemas without implicit catalog IDs, extensions,
  preview defaults, target names or compatibility annotations.
* Keep the form editable when the target is offline. Show standard editing
  choices separately from evidence about the target. An editor's own preview
  must identify its renderer set. A substitute preview cannot verify the
  chosen target. An explicitly connected preview may provide observed results
  even without any publisher claims.
* For an unknown Control option or custom element, provide a generic typed
  property editor for the element and its options, including keys outside
  `options`. Make unknown nodes selectable and preserve opaque children.
  Support raw editing for structures whose semantics are unavailable.
  Never apply an extended schema as a mandatory import filter to an
  unrelated renderer set. If a chosen profile rejects an imported feature,
  show the conflict without losing it. Changing target or disabling metadata
  must leave the document and undo history intact.
* A host can supply a separately maintained manifest for a pinned upstream
  release without modifying its packages. Identify the provenance of these
  claims. A host profile can provide inspector hints even when no target
  registry is loaded. It cannot establish an offline winner. Expose extended
  creation presets only for a selected profile or explicit user choice.
  Keep existing extended features inspectable during a switch to a standard
  target.

## Authoring perspectives

Provide three views of the same document. Equivalent controls and localized
names are acceptable. A perspective filters available creation and editing
choices. Existing features remain discoverable even when incompatible.
These views work independently of whether a live preview is connected.

| Perspective | Choices to offer |
| --- | --- |
| Portable | Keep ordinary baseline authoring available. For selected targets, highlight only shared choices with compatible semantics and values across all of them. Distinguish declared from verified support. With no targets or missing metadata, label the baseline as generic and report unresolved support. |
| Target-specific | Show the selected target’s presets, options and conditions. Identify its set, version and source. If metadata is missing, retain generic editing and show unknown support. |
| Advanced | Offer typed properties and raw source, including unknown extensions and incompatible imported options. Retain validation, read-only constraints and host authorization. |

Compare the same authored operation on applicable registrations. A common
display name or identical pointer alone cannot establish compatibility.
For example, if two targets support different subsets of sizes, offer the
intersection as shared and explain other values per target. An unresolved
condition, absent target evidence or conflicting meaning prevents a shared
claim. Keep target-specific differences inspectable without deleting values.
Selecting multiple targets does not combine their registries or imply that
one target's preview verifies the others.

Switching views or targets changes editor state only. Preserve the selected
source node, pending source drafts, dirty state and undo and redo stacks.
Never insert defaults, emit a document change, execute a command or start
a live resource request merely because a perspective changed. Check the
[perspective cases](../conformance/metadata/perspectives.json).

### One edit across three upstream implementations

For an ordinary string Control toggling Text area on writes
`options.multi: true`. The same authored edit can change the current
component's props or the result of renderer selection. In the local upstream
`jsonforms` checkout at e5ad5b4b the source paths below illustrate why the
acceptance check asks for multiline editing and preserved text.

| Upstream target | Source under `packages/` | Observation |
| --- | --- | --- |
| React Material UI | `material-renderers/src/mui-controls/MuiInputText.tsx` | Passes the effective multi option to the input's multiline prop |
| Angular Material | `angular-material/src/library/controls/textarea.renderer.ts` | Uses the core multiline tester for the textarea registration |
| Vue Vuetify | `vue-vuetify/src/controls/MultiStringControlRenderer.entry.ts` | Combines the string and multiline testers |

These are source observations. Verify the actual selected registry and edited
value on each target separately. Do not infer support for unrelated options
or require an identical component hierarchy. In the editor at 8b4daaa,
`inspector/definition.ts` already offers Multiline and
`document/commands/index.ts` creates the textarea preset. Reuse these
behaviors. The command layer's numbered `elements` traversal and known
container list do not describe arbitrary custom structures. The generic
editing path needs exact document addresses and an opaque fallback.

## Manifest v1

Use the [Draft-07 schema](../schemas/renderer-manifest.schema.json).
The [offline pilot](../conformance/metadata/pilot.json) illustrates five
fictional registrations using the 1.3.0 UI vocabulary. It makes no installed
renderer claims. For instance, selecting Text area creates a string Control
with `options.multi`. Selecting the same presentation for an existing field
changes only that option.

* Pin the exact renderer set, build version and target spec revision (release or
  commit). Associate each stable key in `renderers` with exactly one entry in
  that build's actual registry, including its tester. A side table suffices.
  Two testers sharing a component may need different entries. Reject duplicate
  JSON keys before parsing loses them, including duplicate registration IDs.
  Never merge registrations by title or use object iteration order for rank.
* `elementType` is an offline candidate hint. `elementSchema` constrains the
  whole authored element and `optionsSchema` its options when present. Apply
  all relevant constraints including the selected authoring schema. Keep
  conflicts visible. Preserve reference bases and composition through
  `allOf`, unions and conditionals. Reuse published property references
  where semantics agree. A custom field can have its own schema.
* `support` uses exact element-relative JSON Pointers such as
  `/options/multi`. Escape slash as `~1` and tilde as `~0`. Dots are literal.
  A claim applies only to that location on this registration. Conditional
  claims give a human-readable condition. Never evaluate this text. Missing
  information means unknown, even if the schema accepts the property.
  Publishers claiming complete coverage must describe every implemented
  standard option and its applicability. Report gaps against §28 and the
  actual registration. A claim of support requires separate execution evidence
  to be shown as verified.
* `inspector` edits **options** and its scopes must resolve against
  `optionsSchema`. Use the trusted editor registry. V1 limits curated UI to
  ordinary layouts, Group and Control. Generate the other fields, including
  element-level fields, from type, title, description, enum, oneOf and bounds.
  Offer typed JSON and source editing whenever a schema, registration or
  suitable widget is missing. The pilot Map needs no custom integration for
  zoom, traffic or provider. Its latitude scope stays outside options.
* `presets` maps local names to creation fragments. A Control with scope
  `#` and a data schema describes a new field. Allocate a free key and its
  escaped scope on insertion into an object. Validate the actual destination,
  type, permissions, required profiles and resulting documents before committing
  both changes together. Existing bindings require explicit choice. Metadata
  cannot create child locations. Use known structural contracts or a trusted
  structural adapter. Never infer children from arbitrary arrays.

## Discovery and preview

Validate size, depth and syntax before use. Resolve embedded Draft-07 schemas
as independent documents. Use only bounded, host-registered references
(including pinned spec schemas), with cycle detection and no automatic fetch.
Keep registries isolated so an embedded identifier cannot replace a trusted
definition. Protect literal keys throughout. Treat labels as text. Reject
unsupported manifest versions, mismatched builds, unsafe inspectors, unresolved
references and inconsistent claims for the affected features. Explain the
failure and retain generic editing. Schema validity alone cannot authorize
a plugin, preset, script, template, command, URL or provider.

With a connected preview, use its actual effective model and registry selection
including root and resolved schema, data, occurrence, configuration, ranks,
order and tie handling. Reuse an existing result or a read-only host query.
Show the winner, alternatives, available ranks and any uncertainty. Selection
inspection must cause no resource calls, scripts or document writes. If safe
selection is unavailable, show candidates only. Native builds can ship the
same artifact without executing native code in the web editor. Show the
intersection across selected targets by default and allow inspecting the
union with per-target limitations and verification status.

## Editing and preserving author intent

At jsonforms-editor revision 8b4daaa the Svelte editor separates palette
registrations, inspector definitions, document commands, Monaco and preview.
Feed metadata into these existing boundaries. Preserve equivalent behavior
in embedded, web component and IDE hosts. Verify each integration independently.

1. Distinguish authored, inherited, specification default, renderer default
   and evaluated values with their sources. Unknown defaults stay unknown.
   Opening an inspector never materializes defaults. Reset removes the local
   key. Preserve null, false, zero, empty strings and absent keys distinctly.
2. Apply only the requested edits to the original document through its undo
   history. Preserve unrelated extensions, array order, shared definitions,
   selection, translations and source synchronization. Distinguish edits to
   a shared definition from edits to one use. Keep invalid intermediate
   source as a draft with the last valid preview. Recompute selection after
   changes without pruning options that became inapplicable.
3. Provide exact-key add, remove and rename with collision checks, all JSON
   value types and full source access. Separate invalid syntax, schema
   violations, unsupported features and unknown metadata. Keep custom elements
   and unknown child structures editable even when drag and drop is unavailable.
4. In a composed array, expose the collection shell and item detail as separate
   destinations. Check slot ownership and cardinality before insertion. Editing
   a repeated preview instance must identify its authored source and explain
   effects on other instances. Never serialize generated runtime fragments.

## Dynamic and resource options

`dynamicTargets` declares exact element-relative pointers eligible for typed
overlays. `resourceBindingTargets` must be a subset and has the additional
resource restrictions. Omitted lists offer no mappings. Reject contradictions
with explicit unsupported claims. Check target types against the resolved
schema and trusted runtime contract. For the reviewer example a dropdown may
declare both lists as `["/options/items", "/options/loading", "/options/error"]`
if it supports that particular result shape. A generic string renderer must
not infer support from the field type.

Intersect declared support with profile rules and trusted host permissions.
Check conditions, aliases, indirect dependencies and replacement of ancestors.
Treat uncertain provenance as restricted. Never offer resource-driven scope,
selection, action, structural or policy changes. Preserve invalid imported
bindings for repair. Runtime enforcement remains independent.

Offer existing descriptor modes with allowed roots, expected type, static
fallback, current result and diagnostics. Keep text parameters and typed
overlays distinct. A host catalog may supply virtual names, parameter and
result schemas, commands and sanitized examples. Never export credentials,
handles or cache internals. Default to fixture snapshots. Live preview needs
separate opt-in and runtime authorization. Discovery and palette inspection
must work offline.

## Evidence

The [generic editing cases](../conformance/metadata/generic.json) use
object-member JSON Patch operations against the original form. Each case is
one transaction. Import `input`, make the corresponding edits, save and
reopen, compare the whole document to `expected`, then verify undo and redo
in the original session. With `registration` use that pilot entry, otherwise
load no metadata. Inspect the declared `claim` at the element-relative
`query` independently of the core `isMultiLineControl` predicate
(`coreMultiline`). Missing declarations remain unknown. Run
`node --test test/metadata.test.mjs` to check these transitions with a
fixture patch interpreter and the installed core predicate. These checks
do not drive the editor or an upstream component.

Run `editor.multiline` in [the scenario suite](../conformance/scenarios.json)
through the real editor and registry. Verify the exact patch, multiline preview,
retained extension and undo. Also check these boundaries when claiming support.

| Operation | Required observation |
| --- | --- |
| Remove an explicit false over inherited true | Key disappears, effective true returns, undo restores false |
| Switch renderer, enter malformed source, recover | Inapplicable options survive, valid preview persists, redo restores selection |
| Remove Map metadata and rename a literal dotted key | Typed edits still work, no nested object appears |
| Inspect an unavailable native target | Selection is uncertain and no code runs |
| Import a cyclic or unknown reference, scripted inspector or forbidden resource mapping | Diagnostic and safe editing, zero side effects |
| Change a conditional option or edit a repeated occurrence | Correct registration and authored target, no unrelated writes |

Record renderer set, exact version, registration ID, spec revision, editor
build, platform and case evidence. A mismatch leaves verification unknown.
Compare declared support to observed behavior in both directions. Capture
empty, populated, inherited, advanced, dynamic and error states with synthetic
data for visual review. Full editor UI interaction, target switching and undo require separate runs.

## Optional upstream integration probe

With trusted local builds and Node 22.15 or later, run the
[command and preview probe](../conformance/metadata/upstream-smoke.mjs).

```sh
node --test --test-force-exit conformance/metadata/upstream-smoke.mjs
```

Override the default sibling package paths with `EDITOR_PACKAGE` and
`MATERIAL_PACKAGE`. This probe uses the built inspector definition and
document commands. It resolves the editor’s Svelte-only dependency to its
installed grid-sizing module for Node. The target uses its unmodified
Material registry. With editor 0.1.0 and Material 3.9.0 under React 17
and jsdom, the edit produced the expected JSON, kept the vendor option
and changed input to textarea. Reapplying the original document restored
the input. This does not exercise the visible inspector or history buttons.

The UI-only sample retained its opaque keys, but initialization added
a data schema. The current history store forwards a clone of the active
document on commit. Check the actual exported document after a UI-only
change before claiming full preservation. The probe reports this risk
separately from its positive checks.
