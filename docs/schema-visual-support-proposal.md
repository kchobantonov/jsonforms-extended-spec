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
