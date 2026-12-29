# Authoring schemas

These schemas describe the published authoring subset of [spec.md](../docs/spec.md).
The explicitly provisional input-adornment authoring contract is also validated
here. Schema validation does not establish renderer support or visual behavior.
The accepted optional host styling contracts (`options.part` and
`jsonformsExtended.markup.textParamSpans`) are validated as well; their
platform-specific implementation and verification status is tracked separately.
Other provisional and unimplemented features
belong in [TODO.md](../docs/todo.md), not schema definitions.
They use draft-07 and preserve unknown options and namespaces. Core configuration
settings are also described even when a renderer does not implement their
presentation behavior; their descriptions state that boundary.

| File | Input |
| --- | --- |
| [jsonforms-uischema.schema.json](jsonforms-uischema.schema.json) | Common UI vocabulary |
| [jsonforms-extended-uischema.schema.json](jsonforms-extended-uischema.schema.json) | Published extended UI vocabulary |
| [jsonforms-config.schema.json](jsonforms-config.schema.json) | Common configuration |
| [jsonforms-extended-config.schema.json](jsonforms-extended-config.schema.json) | Extended configuration |
| [jsonforms-rule.schema.json](jsonforms-rule.schema.json) | Standalone serialized rule, also referenced by both UI profiles |
| [jsonforms-scoped-uischema.schema.json](jsonforms-scoped-uischema.schema.json) | Optional composition and resource syntax including experimental overlays. Check registered details separately and enforce runtime policy in the host. |
| [renderer-manifest.schema.json](renderer-manifest.schema.json) | Optional renderer metadata for offline authoring |
| [example-registry.schema.json](example-registry.schema.json) | Ordered JSON matches and named UI schemas in example registries |
| [example.schema.json](example.schema.json) | Example catalog entries |

Register every file by its `$id` before compiling a profile. All `$ref` targets
are bundled, apart from the standard draft-07 meta-schema supplied by validators.
No remote lookup is needed. Use `allErrors: true` for useful authoring feedback;
leave `useDefaults`, coercion and removal of additional properties disabled.

The common UI profile restricts element types to its vocabulary. The extended
profile accepts unknown types for downstream registries while validating all
known elements recursively. Known option types are checked; unknown options are
retained, so spelling checks beyond the declared vocabulary belong in a linter.

Data-schema documents use the standard JSON Schema meta-schema supplied by Ajv.
This package does not publish a copy or an extended replacement. Custom keyword
validation and runtime behavior belong to the chosen validator integration.

Scope resolution, named-child lookup, CSS parsing, expressions, permission
checks and renderer interactions require semantic tests. See the separate
[behavior vectors](../conformance/behavior.json). Deliberate authoring failures in
examples are listed in [expected-invalid.json](../conformance/expected-invalid.json).

`$dynamic` is excluded from the published common/extended schemas as a typed field. Optional profile vectors cover it. The separate `jsonforms-dynamic-uischema.schema.json`
validates the experimental portable descriptor syntax only. Reserved
layout hints and unimplemented options are likewise omitted. Unknown extension
keys remain permitted for interoperability; this is not validation of their
shape or a promise of support. `dynamicValues.enabled` remains because Label
interpolation already uses it to gate access to data namespaces.

## Standalone rules and runtime registries

Validate a rule JSON document directly with `jsonforms-rule.schema.json`, for
example:

```json
{
  "effect": "SHOW",
  "condition": { "scope": "#/properties/enabled", "schema": { "const": true } }
}
```

Both UI profiles reference this same schema.
Nested AND/OR conditions are checked recursively, including embedded draft-07
schemas. Empty AND and OR lists are valid core conditions (true and false,
respectively). The schema includes the READONLY and WRITABLE effects
supported by JSON Forms core 3.9.0.

Core's `validate` condition requires a JavaScript function. A string containing
function source is not a portable JSON rule and is rejected. The [portable registries](../examples/README.md#loading-and-validation)
use declarative JSON matches. Host adapters translate matches into ranked
testers. Do not interpret source strings as executable tester functions.

Known options inside cell overrides are checked as control options. This checks
their shape, not whether every renderer is available as a cell. Monaco and grid
vendor option bags remain open. Global declarations use traced config paths
or an explicitly accepted optional platform contract. The config-consumption
inventory identifies the host and renderer configurations that consume the
styling switch. Keep field-dependent `elementLabelProp`,
`detail`, `summary` and `cells` on their controls; isolated merged-config readers
do not establish a common global default.

## Group child placement

Both UI profiles validate nonempty top-level child `slot` strings. Group uses
the first authored direct child for each of `cover`, `header` and `footer`.
Later matches and unknown slot names are valid and remain in the body, as if
`slot` were omitted. The schemas accept these fallback cases; determining actual
placement requires the parent semantics. All region content is under `elements`.
The removed Group-level region fields are unknown extension keys, not supported
child locations. `slot` and Template `name` are independent.

## Editor associations

Monaco and other local JSON editors can import `uiSchemaEditorSchema` and
`uiSchemaRegistryEditorSchema` from
`@chobantonov/jsonforms-extended-spec/editor-schemas`. Both embed the
published UI schemas and their package-local references. Associate them
with the single UI schema document and the UI schema registry respectively.


The `@chobantonov/jsonforms-extended-spec/editor-schemas` export includes
`configEditorSchema` for offline config validation and
`uiSchemaWarnings(uischema, metadata?)` for contextual authoring warnings
with JSON Pointer paths. Use schema validation for structural errors.
