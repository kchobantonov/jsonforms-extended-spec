# Design and implementation backlog

The published JSON schemas describe the authoring vocabulary. A
feature appearing in spec.md does not by itself qualify for a schema definition.
This backlog separates proposals from implementation work. Renderer projects
record their own coverage and implementation issues.

- **FUTURE:** discuss and refine the design before implementing it.
- **TODO:** remaining implementation or adapter verification. For a proposed
  authoring option, complete the promotion checklist before publishing its shape.
  Verification of an accepted contract does not remove it from the schemas.
- **EXPERIMENTAL:** a separate opt-in profile whose portable conformance remains
  unsettled, even when schema/type/example assets already exist.

Unknown extension keys remain allowed by the schemas. Such acceptance does not
validate the feature's shape or claim it is supported. Speculative options stay
out of the static schemas; the explicitly experimental `$dynamic` profile has
its own schema and does not promote those options into static conformance.

## Review boundary

Reviewed against this package on 2026-12-04: schemas, TypeScript authoring,
examples, behavior vectors and validation tests. This repository ships no
renderer adapter; the list below does not certify current React, Svelte, Vue or
native support. Dated source audits retain their stated revision and scope.
Renderer projects own execution results and remaining implementation issues.

## Accepted optional host styling hooks — adapter verification

The contracts in [§5.7](spec.md#57-host-styling-markers) and
[§9.4a](spec.md#94a-styling-named-substitutions) are accepted authoring vocabulary,
with published schema validation. They are optional platform integrations;
their inclusion does not certify an HTML implementation or require CSS support
on native or canvas platforms. This differs from speculative options awaiting
promotion under the TODO policy above.

Run the `styling-*` behavior vectors and the
[membership walkthrough](../examples/label-interpolation/README.md#optional-host-css-hooks)
through each adapter before claiming support. Verify slot placement, translated
substitution names, local/host boolean precedence in both directions, Markdown
equivalence, URL decisions, accessibility and disabled-path processing. Record
native mappings or documented no-op fallbacks and Shadow Root styling limits.
Refer to the [configuration inventory](../conformance/config-consumption.json)
for the declared paths and record runtime evidence alongside the tested renderer.

## TODO — portable input adornment verification

The serialized `startAdornment` / `endAdornment` contract is specified in
[§18.3a](spec.md#183a-input-adornments), with a tabbed
[example](../examples/input-adornments/README.md). Complete the fixture's visual
interaction checklist across families, locales, narrow widths, and writing
directions. Add explicit
unsupported-variant diagnostics where a renderer cannot provide a coherent
input boundary. The authoring and behavior vectors alone are not evidence of
those remaining adapter checks.

<a id="future--dynamic-ui-element-overlays"></a>

## EXPERIMENTAL — dynamic UI-element overlays

`$dynamic` is an experimental profile, not a static v1 conformance requirement.
The common/extended static schemas and canonical conformance vectors remain
separate from the experimental descriptor schema and adapter tests.

### Experimental profile

- Element-shaped patches and ordered rules, restricted `bind`/`template` paths,
  CEL expressions and explicitly opted-in trusted functions.
- Authored object patches versus complete descriptor values; fallback, JSON
  safety, own-property access and prototype protection.
- Config-only `jsonformsExtended.dynamic.enabled` activation and host-owned `external`, also exposed
  to templates as `context.external`; immutable
  environment snapshots and reevaluation when input namespaces change.
- Resolution before renderer/cell selection, parent-consumed metadata, and
  nested/detail occurrences.
- Group children with `slot: "cover"`, `slot: "header"`, and `slot: "footer"` resolve through dynamic
  dispatch. Verify region updates, the effective header Label's accessible
  name, and preservation of the mounted body editor.
- Immediate draft discard on editor replacement, scope-change editing sessions,
  and adapter-specific focus handoff and cancellation. Verify coverage for every
  claimed editor boundary.
- The experimental `jsonforms-dynamic-uischema.schema.json`, TypeScript authoring
  helpers, and the combined [playground](../examples/dynamic-playground/README.md),
  including its External editor and static host-derived alternative.

The normative experimental behavior and limitations are in
[spec §11](spec.md#11-dynamic-values-and-path-grammar). Adapter resolver, lifecycle
and demo tests are evidence only for the scenarios they execute.

### Remaining decisions and verification

- Additional namespace-permission policies across adapters. Activation is settled:
  `jsonformsExtended.dynamic.enabled`; the Label interpolation gate is independent.
- Broader CEL function coverage and consistent evaluation-cost limits across engines.
- Additional environment exposure beyond current core validation `errors`.
  Host/editor errors and a separate mutable `state` API are not part of this profile.
- A universal focus/cancellation protocol and a recorded coverage matrix for
  renderer families, internal editor changes, nested/generated/registered details,
  cells, templates, web components and additional adapters.
- API versioning and the evidence required before promotion into portable
  conformance or the published common/extended static schemas.

Resource acquisition, refresh and cancellation belong to [§32](spec.md#32-external-resources). Reading an overlay is pure.

**Existing feature to preserve:** Label interpolation uses
`jsonformsExtended.dynamicValues.enabled` and the host projection. It is separate
from the overlay resolver and does not grant CEL or trusted-function activation.

## Optional profiles awaiting adapter verification

- Run [composed arrays](spec.md#31-scoped-renderer-composition) through actual
  registries with nested owners, named templates, shared pagers and replacement
  during confirmation. Object and tuple placements require separate evidence.
- Run [resource binding](spec.md#32-external-resources) with an authorized
  mock first. Verify denial, cancellation, revocation and guarded selection
  before using a directory integration.
- Verify [authoring](renderer-metadata.md) against live registrations and
  record editor undo, source round-trip and offline fallback separately.

## FUTURE — other designs

| Feature | Work needed | Published schemas |
| --- | --- | --- |
| Timezone conversion and selectors | Settle source/display/save zone semantics, daylight-saving ambiguity, time-only reference dates and draft lifecycle, then implement. | No `timezone`, `saveTimezone`, `showTimezoneSelector` or `timezoneChangeMode` definitions. |
| Explicit grid placement | Identify a use case, then define how explicit positions interact with wrapping. | Container breakpoint sizing is specified in [§6.7](spec.md#67-container-breakpoints). |
| Markdown images and raw HTML | Decide whether these capabilities are wanted and define separate security profiles before implementation. | No enabling options; both supported Markdown profiles exclude these features. |

## Proposed authoring features awaiting design or implementation

Composite-dialog removal settings (`showRemoveButton` / `removeLabel`) and
additional authoring shapes for pending-analysis/submit policy, touch-aware
container summaries, and structured diagnostics still need design and behavioral
evidence before promotion. Their absence from the published schemas is
intentional; permissive extension keys do not promise support.

The existing `clearable` option is already published. Pending-edit validity
(§18.4), pre-touch filtering (§15.7), and diagnostic guidance (§21) also have
accepted contracts; completing their adapter integration is separate from
designing new serialized settings.

Implementation-specific findings belong in each renderer project.

## Promotion checklist

1. Settle the design and update the single specification.
2. Implement the feature in an adapter or shared core.
3. Add behavioral tests, including unsupported and invalid-input cases.
4. Add only the implemented authoring shape to the schemas, with positive and
   negative schema vectors and a worked example.
5. Remove or narrow the corresponding backlog entry in the same change.

## Authoring and renderer evidence

TypeScript `OptionsFor` is a curated subset, not generated from JSON schemas.
Applicability involving enum choices, bounds or format still needs runtime checks.
Add per-capability vectors linking tester selection, option declarations,
authoring acceptance, and renderer behavior. Open schemas accepting an option
must never be interpreted as evidence that a renderer implements it.

## TODO — remaining Draft-07 visual behavior

Broader conditional composition coverage remains open. Each renderer project
tracks its own executable work.

- Extend conditional discovery into anyOf/oneOf alternatives. Local-reference,
  allOf and named-template placement contracts already have examples and
  acceptance vectors; execute and broaden their adapter coverage rather than
  treating those contracts as undesigned.
- Add contains matching-item feedback and explanations of not failures. Do not
  infer editable fields from a negated schema.
- Verify boolean false presentation with absence as the quiet default:
  hide absent optional forbidden fields and exclude them from add choices.
  Existing forbidden data must have visible feedback and an allowed removal
  path, without automatic deletion. Root false and required false properties
  need an impossibility explanation, since deleting data cannot make them valid.
  In a graphical schema editor, prohibitions remain visible to the author.
- Settle explicit default/example actions and writeOnly summary/preview policy.
- Broaden reference-scope coverage.

## TODO — embedded JSON editor verification

The [code-editor example](../examples/code-editor/README.md#expected-behavior)
passed local Chromium checks in React Ant Design and shadcn and in Svelte
shadcn, Flowbite and Skeleton. Monaco inferred JSON, resolved the content
schema, reported the port limit and offered property completion. Adapter
tests also covered malformed text commits and registration cleanup, including
independent models in Svelte. These runs used the native demo renderers.
Verify the `code-editor-json-string` case for other adapters and packaged
Web Component hosts before claiming the same support there.

## TODO — signature capture adapter verification

React Ant Design and shadcn passed registry integration checks for referenced
string selection, cancellation, commit and read-only changes using a mocked
canvas. Both React demos also ran the unreleased fixture in Chromium and
verified pointer drawing, draft preservation while the mounted control narrows,
PNG export and cancellation. Crossing the shadcn demo's layout breakpoint
remounts the form. The unaccepted draft closes and the committed image survives.
Svelte shadcn, Flowbite and Skeleton passed Chromium checks for drawing, PNG
export, clear, cancel, read-only changes and host preview policy.

The updated signature example passed mouse-driven Chromium checks across all
five native demos. The checks covered activation and active border styling,
configured ink color and width, PNG export after narrowing the mounted control,
cancellation and focus after saved-image removal.

Chromium also verified that the required pad grows beyond 640 CSS pixels,
the imported pad respects its authored 640 CSS pixel maximum, and the styled
pad keeps its frame height when the pane widens or narrows. The draft pixels
survive resizing and the accepted PNG fits at the same size and position as
the resized drawing. These checks ran in both React demos and all three
Svelte demos.

Chromium also exercised light and dark mode in the React Ant Design and shadcn
demos and the Svelte Flowbite, Skeleton and shadcn demos. The pad changed theme
with a live draft, the read-only and accepted images survived theme switches,
configured paper appeared in the PNG, and imported text showed preview
feedback. The two React and four Svelte standalone Web Components also kept
an open draft and its accepted PNG through a light-to-dark switch in Chromium.
The Vue Ant Design, shadcn and Vuetify source Web Components also passed
Chromium checks for capture, resize, theme changes, reload and blocked
previews with saved-data preservation.

The remaining `signature-capture-session` checks include touch input, host
replacement during capture, and the host's accessible alternative.

## FUTURE — optional content editors and newer-dialect visual support

The [schema-driven visual editing proposal](schema-visual-support-proposal.md)
tracks optional content validation, nested editing and newer-dialect visual gaps.

## FUTURE — graphical authoring for Draft-07 constraints

Provide constraint panels and reference selection, preserve unsupported keywords
on round trips, and keep inactive-branch preview state separate from runtime data.
Drag/drop must preserve field bindings and unknown options. These editor features
are planned work, not implemented capabilities or new published option shapes.
See [conditional authoring guidance](conditional-fields.md).

## TODO — accepted conditional and template adapter verification

The [conditional contract](conditional-fields.md) includes direct-layout entry,
Group regions, whole-value schema preservation, local override ownership,
reference-aware discovery and Template/Slot address reservation. It is no longer
limited to direct fields in an object detail. Execute the `conditional-layout-*`,
`conditional-discovery-*` and `conditional-template-*` cases through each claimed
adapter. Include retained focus/drafts, stable Group frames, bounded static work,
independent forms and projection-diagnostic ownership. Keep the dated Svelte
source findings separate from renderer interaction evidence.

Named-template lookup, caller slot overrides and recursion boundaries also have
accepted contracts and vectors. Verify diagnostics and cycle termination in
renderer repositories; missing execution is not a missing authoring design.

## Completed authoring work

Mixed type-specific details, shared editor detail modes, conditional object and
layout presentation, Template/Slot placement, `clearable`, and the experimental
dynamic schema/playground have documented contracts and package validation
coverage. Static authoring shapes are published; `$dynamic` descriptors use their
separate experimental schema. These checks validate assets and authoring, not
renderer interaction. Remaining adapter verification stays above and in renderer
backlogs. The drag-and-drop editor itself remains future work.
