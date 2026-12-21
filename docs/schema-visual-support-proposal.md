# Proposal for schema-driven visual editing

This proposal extends the [Draft-07 visual checklist](draft-07-visual-support.md)
with optional content editing and visual support for newer
data-schema dialects. The cases below are proposed adapter acceptance cases.
Renderer support is unverified. The proposal introduces no published UI Schema
options.

## Optional embedded content capabilities

The [code-editor profile](spec.md#json-stored-as-a-string) defines opt-in JSON
string editing and language-service checks. Separately enabled content
validation could parse the string and validate the embedded document regardless
of the editor in use. Report results against the outer field with the inner JSON
location as detail and let the host decide whether they affect submission.
[JSON Schema Content vocabulary](https://json-schema.org/draft/2020-12/json-schema-validation#section-8)

A later optional structured mode could edit the parsed document in a nested form
and serialize committed changes back to the same string. Preserve malformed
source so the user can correct it. Switching views without edits should preserve
the exact original string. Define draft ownership and commit behavior before
adding a public mode switch.

## Signature image capture

The [signature capture contract](spec.md#18188-signature-capture) defines
explicit selection, PNG data URL storage and capture sessions. The
[worked example](../examples/signature-capture/README.md) records the adapter
verification cases.

## Visual support for newer dialects

Start with dialect selection and schema context. A validator must be configured
for the form's data schema. A web integration using Ajv needs the appropriate
instance for 2020-12. Record validation, renderer resolution, visual editing,
and graphical schema authoring coverage separately for each adapter.
[Ajv dialect support](https://ajv.js.org/json-schema.html#draft-2020-12-breaking)

Reuse a resolver for applicable field and item constraints and a mutation
policy for add, rename, remove and reorder across views. Preserve the original
schema for document validation, including branch ambiguity and resource context.
Where the spec defines a mutation check under `restrict`, evaluate the operation
in context. Preserve imported invalid data and keep permitted corrective
operations discoverable.
Apply the existing read-only, disabled and confirmation policies across views.

| Feature | Existing contract or proposed visual case |
| --- | --- |
| `dependentRequired`, `dependentSchemas` | Build on the [dependency contract](spec.md#property-dependencies-presence-validation-and-clearing). Check generated fields and required indicators when a trigger is added or removed. A value of `false` still activates a presence-based dependency. Preserve dependent values when the trigger is removed. |
| `prefixItems`, `minContains`, `maxContains` | Use the [tuple](spec.md#1811-tuple-control-positional-array-fields) and [matching-constraint](spec.md#1810-matching-constraints-contains) contracts. Verify positional fields, trailing items, matching counts, feedback and applicable mutation guards on an adapter supporting 2020-12. |
| `$dynamicRef`, `$dynamicAnchor` | Use an extensible recursive tree and a host-registered stricter wrapper. Verify that child and grandchild editors follow the wrapper's dynamic scope, while the same base tree mounted directly retains its own behavior. Create children one at a time. |
| `deprecated` | Present a localized, accessible deprecation indicator beside an affected field and in an applicable Add menu. Independently apply normal visibility, mutation and validation rules. Preserve existing values and verify the indicator follows the applicable schema when a branch changes. |

### Unevaluated keywords

Track `unevaluatedProperties` and `unevaluatedItems` as validator capabilities.
Use normal validation feedback, placing it at the property or item when the
validator identifies it and at the containing object or array otherwise. Keep
existing data visible and use the normal editing and correction rules.

Evaluation depends on the instance, successful branches, reference scope and
dialect. For now, keep editor selection, visibility and `restrict` permissions
independent of unevaluated status. Revisit richer presentation if a concrete
user need warrants it and a validator can provide the required per-location
results through a supported interface. Avoid a second evaluation pass for
presentation.
[JSON Schema 2020-12 Core](https://json-schema.org/draft/2020-12/json-schema-core)

Validator case for 2020-12. With `prefixItems: [{ "type": "number" }]`,
`contains: { "type": "string" }` and `unevaluatedItems: false`, expect
`[1,"label"]` to pass and `[1,"label",2]` to fail. Ajv 8.20.0's 2020-12
implementation accepts the second array with `strictTuples: false`.

For graphical schema authoring, preserve the declared dialect and round-trip
unsupported keywords and reference targets. Cover both authoring and runtime
cases before describing a feature as supported. Record platform-specific
alternatives and missing language-service capabilities per adapter.

## 2020-12 review and priorities

The [published specification](https://json-schema.org/specification) still
identifies 2020-12 as current. Keep the UI authoring schema dialect separate
from the data dialect. Apply the [release notes](https://json-schema.org/draft/2020-12/release-notes)
when moving tuple, reference or contains examples between dialects. These are
proposals for visual support unless a linked section already requires them.

| Candidate | User need and acceptance boundary |
| --- | --- |
| `deprecated` | First candidate for promotion. A person correcting a legacy form needs to recognize retired fields. Use an accessible localized notice at the applicable location. Multiple applicable true annotations coalesce. Never use this alone to hide, disable or delete. |
| `writeOnly` | Review possible disclosure in table summaries, search, exports, logs, reviewer previews and editor examples. A password widget alone does not control these surfaces. Define explicit host redaction policy and replacement semantics first. The annotation alone supplies no authorization. |
| `examples` and `default` | Offer typed sample insertion in the editor after an explicit choice, including null, false and zero. Avoid automatic enum conversion or changes on load. Check against the selected dialect and preserve existing initialization rules. |
| `$ref` siblings, embedded `$id`, anchors and vocabulary | Preserve resource scope. In 2020-12 apply siblings alongside the reference, including a local description or tighter bound. Do not silently apply these rules to Draft-07. Keep unknown keywords editable in source. Warn on unsupported required vocabularies. |
| `format` annotation versus assertion | Choose an applicable existing widget independently of validation policy. A validator without format assertion provides no evidence that the value is acceptable to a backend. |
| `$comment`, `$defs`, `$vocabulary`, `not` | Keep author documentation and schema organization in tooling. Do not display comments to form users, instantiate definitions as fields or try to synthesize an inverse editor. |

The [Validation vocabulary](https://json-schema.org/draft/2020-12/json-schema-validation)
defines metadata separately from assertions. Start with annotations already
available during dispatch. Cache schema discovery by dialect, resource and
reference context. Recompute applicable annotations only for affected bindings.
Measure cold mount, one keystroke and branch changes with large nested arrays.
Record resolver visits and validator compilations alongside latency. Avoid
walking every possible branch on every edit. Require a supported evaluated
location API and measured benefit before investing in richer unevaluated UI.
See the [dialect cases](../conformance/dialects.json).
