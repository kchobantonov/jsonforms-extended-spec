# Specification examples

The catalog examples share the portable [specification](../docs/spec.md). Each includes a walkthrough and portable JSON assets. Localized fixtures include English and Bulgarian catalogs.
The [catalog](catalog.json) lists files and required host capabilities.

## Kitchen sink

Begin with the [job application kitchen sink](kitchen-sink/README.md), which
combines the common field, layout, collection and review workflows in five
steps. Use its [grouped companion index](kitchen-sink/showcase.json) to explore
the focused examples for every remaining feature.

## Field editors

| Example | Primary spec section |
| --- | --- |
| [Boolean controls](boolean-controls/README.md) | [18.19](../docs/spec.md#1819-scalar-controls-and-temporal-editing) |
| [String controls](string-controls/README.md) | [18.18.6](../docs/spec.md#18186-masked-string-control) |
| [Numeric controls: numbers and integers](numeric-controls/README.md) | [18.19](../docs/spec.md#1819-scalar-controls-and-temporal-editing) |
| [Password control](password-control/README.md) | [18.24](../docs/spec.md#1824-one-time-password-presentation) |
| [Color control](color-control/README.md) | [18.27](../docs/spec.md#1827-file-and-color-profile-details) |
| [Temporal controls](temporal-controls/README.md) | [18.19](../docs/spec.md#1819-scalar-controls-and-temporal-editing) |
| [Cron control](cron-control/README.md) | [18.25](../docs/spec.md#1825-cron-control) |
| [Null control](null-control/README.md) | [18](../docs/spec.md#18-renderer-behaviour-specifications) |
| [File control](file-control/README.md) | [18.18.4](../docs/spec.md#18184-file-control) |
| [Signature capture](signature-capture/README.md) | [18.18.8](../docs/spec.md#18188-signature-capture) |
| [Code editor](code-editor/README.md) | [18.26](../docs/spec.md#1826-code-editor-profile) |
| [JSON editor: any JSON type](json-editor/README.md) | [18.20](../docs/spec.md#1820-mixed-value-controls-and-navigation) |
| [Input adornments](input-adornments/README.md) | [18.3a](../docs/spec.md#183a-input-adornments) |
| [Choice controls](choice-controls/README.md) | [18.5](../docs/spec.md#185-choice-and-suggested-string-controls) |
| [Array choices and tokens](array-choices/README.md) | [18.29](../docs/spec.md#1829-array-choices-and-tokens) |
| [Presentation elements](presentation/README.md) | [13](../docs/spec.md#13-imageview-separator-link-and-templates) |

## Layouts and navigation

| Example | Primary spec section |
| --- | --- |
| [Categorization: tabs, stepper, accordion](categorization/README.md) | [8.6](../docs/spec.md#86-categorization) |
| [Group layout](group-layout/README.md) | [8.1](../docs/spec.md#81-group) |
| [Layout sizing](layout-sizing/README.md) | [6](../docs/spec.md#6-layout-types-and-sizing) |
| [Split layout](split-layout/README.md) | [7.3](../docs/spec.md#73-splitter) |
| [Container validation indicator](container-validation-indicator/README.md) | [8.3](../docs/spec.md#83-the-container-validation-indicator) |
| [Pre-touch error filtering](pre-touch-errors/README.md) | [15.7](../docs/spec.md#157-pre-touch-error-filtering) |
| [Destructive-change confirmation](destructive-confirmation/README.md) | [14.3](../docs/spec.md#143-shared-destructive-change-confirmation) |

## Collections and schema structure

| Example | Primary spec section |
| --- | --- |
| [Additional items pagination for courses](additional-items-pagination/README.md) | [18.21.1](../docs/spec.md#18211-collection-pagination-and-whole-row-details) |
| [Additional properties](additional-properties/README.md) | [18.16](../docs/spec.md#1816-object-controls-and-dynamic-properties) |
| [AG Grid: portable options and native overrides](ag-grid/README.md) | [18.18.1](../docs/spec.md#18181-data-grid-array-control) |
| [Array controls](array-controls/README.md) | [18.21](../docs/spec.md#1821-expandable-arrays-and-list-with-detail) |
| [Array detail modes: generated and registered](array-detail-modes/README.md) | [18.6](../docs/spec.md#186-shared-detail-ui-schema-selection) |
| [Collection pagination: recruitment](collection-pagination/README.md) | [18.21.1](../docs/spec.md#18211-collection-pagination-and-whole-row-details) |
| [Property pagination: booking](property-pagination/README.md) | [18.21.1](../docs/spec.md#18211-collection-pagination-and-whole-row-details) |
| [Responsive horizontal layout](responsive-horizontal-layout/README.md) | [6.7](../docs/spec.md#67-container-breakpoints) |
| [Table layout: release readiness](table-layout/README.md) | [13.6](../docs/spec.md#136-tablelayout) |
| [Table layout: sales dashboard](table-layout-spans/README.md) | [13.6](../docs/spec.md#136-tablelayout) |
| [Table row details: recruitment](table-row-details/README.md) | [18.21.1](../docs/spec.md#18211-collection-pagination-and-whole-row-details) |
| [Tuple control](tuple-control/README.md) | [18.11](../docs/spec.md#1811-tuple-control-positional-array-fields) |
| [Combinators and schema conditions](combinators/README.md) | [18.15](../docs/spec.md#1815-combinator-controls) |
| [Conditional fields: generated and authored layouts](conditional-fields/README.md) | [Appendix B](../docs/spec.md#conditional-fields) |
| [Object control](object-control/README.md) | [18.16](../docs/spec.md#1816-object-controls-and-dynamic-properties) |
| [Mixed control](mixed-control/README.md) | [18.20](../docs/spec.md#1820-mixed-value-controls-and-navigation) |
| [Recursive tree: files and folders](recursive-tree/README.md) | [Appendix B](../docs/spec.md#recursive-node-tree-presentation) |
| [Tree: maximum five levels](tree-max-depth/README.md) | [Appendix B](../docs/spec.md#finite-tree-depth) |
| [JSON inference: paste data without a schema](json-inference/README.md) | [18.20](../docs/spec.md#1820-mixed-value-controls-and-navigation) |
| [Editor details: objects, mixed types, and cells](editor-details/README.md) | [18.6](../docs/spec.md#186-shared-detail-ui-schema-selection) |
| [Default schema dialect](default-schema-dialect/README.md) | [29](../docs/spec.md#default-data-schema-dialect) |
| [Draft-07 metaschema](draft-07-metaschema/README.md) | [29](../docs/spec.md#29-json-schema-artifacts-and-validation-boundary) |

## Composition, templates and resources

| Example | Primary spec section |
| --- | --- |
| [Composed customer cards](composed-array/README.md) | [31](../docs/spec.md#31-scoped-renderer-composition) |
| [Composed object and tuple regions](composed-regions/README.md) | [31.4](../docs/spec.md#314-optional-object-and-tuple-regions) |
| [Conditional template slots](conditional-template-slots/README.md) | [Appendix B](../docs/spec.md#conditional-fields) |
| [Template layout: string and native profiles](template-layout/README.md) | [13.5](../docs/spec.md#135-templatelayout) |
| [Templates and slots: named UI schema reuse](template-slots/README.md) | [13.4](../docs/spec.md#134-template-and-slot) |
| [Invoice reviewer from a directory](resource-reviewer/README.md) | [32](../docs/spec.md#32-external-resources) |
| [Remote collection browsing](remote-collection/README.md) | [33.1](../docs/spec.md#331-paged-browsing-profile) |
| [Resource interactions: search and paging](resource-interactions/README.md) | [32.4](../docs/spec.md#324-optional-interactions) |
| [Dynamic playground: preview and configuration forms](dynamic-playground/README.md) | [11](../docs/spec.md#11-dynamic-values-and-path-grammar) |

## Text, host and validation

| Example | Primary spec section |
| --- | --- |
| [Label interpolation](label-interpolation/README.md) | [9](../docs/spec.md#9-internationalizable-text) |
| [Markup labels](markup-label/README.md) | [10](../docs/spec.md#10-markdown-policy) |
| [Button actions](button-actions/README.md) | [14](../docs/spec.md#14-button-actions-and-script) |
| [Additional errors: server and editor](additional-errors/README.md) | [15.6](../docs/spec.md#156-renderer-published-additional-errors) |
| [Validator profile (Ajv)](validator-profile/README.md) | [15.9](../docs/spec.md#159-data-schemas-rules-and-validator-profile) |
| [Custom fonts in a form](web-component-fonts/README.md) | [Custom fonts](#custom-fonts) |
| [Job application](job-application/README.md) | [24](../docs/spec.md#24-examples-requirement) |

## Custom fonts

[Custom fonts in a form](web-component-fonts/README.md) provides a shared form
fixture for loading a custom face. Its browser example can run with any of the
listed React, Svelte or Vue custom elements. Compose hosts can reuse the fixture
with their typography APIs.

## Dynamic playground

The [two-form dynamic playground](dynamic-playground/README.md) demonstrates `$dynamic` independently of external resources. The [reviewer](resource-reviewer/README.md) uses ordered overlays in the scoped profile. It combines basic presentation settings with
advanced context, structural and renderer-selection cases. Its External editor
and configuration form share host state independently of business data.
The static UI schema and host helper remain a basic fallback for hosts without
the experimental resolver; they do not implement the advanced cases.

## Loading and validation

Pass the supplied `schema.json`, `uischema.json` and `data.json` to the form host. Preserve absent documents. An example marked `profiles: ["scoped"]` uses the optional scoped authoring schema. Apply
`config.json` and `translations.json` where present. Create a translator for the
active locale and rebuild it when that locale changes.
The example package check validates each data schema against its declared
meta-schema or the configured [default dialect](../docs/spec.md#default-data-schema-dialect).

Registered UI schemas live in portable `uischemas.json` ([registry schema](../schemas/example-registry.schema.json)). Each entry has a
`uischema` and an optional declarative `match`. A named template omits `match`
and is looked up by `uischema.name`. A ranked detail entry uses these fields:

- `rank`: score returned when all conditions match (otherwise -1).
- `schemaPointer`: RFC 6901 JSON Pointer into the candidate data schema.
  The empty string selects the root. Decode each segment once. Read only own
  object keys and existing canonical array indices. Missing differs from null.
  A string has no addressable child keys.
- `equals` or `exists: true`: compare the pointer value by JSON content or
  require it to exist. Object order is immaterial, array order matters and
  scalar types stay distinct. If both checks are present require both.
- `schemaPath` and `notSchemaPath`: optional exact path filters.

The generated JavaScript examples export converts these JSON match objects to
JSON Forms tester functions. Other language hosts can evaluate the same fields
without JavaScript. Button and template examples offer optional native hooks in
`host.mjs`; string template engines and script evaluation are separate
capabilities and permissions.

Invalid initial data demonstrates validation and preservation. The portable
package checks schema/UI/config authoring; the renderer adapter suite checks
interaction and business-data validation with its chosen validator profile.
The [negative authoring cases](../conformance/expected-invalid.json) are explicit.
CI validates example data against its schema and effective dialect. Examples
that use `$data` declare it in the catalog's `dataValidation` settings. For
fixtures that start invalid, [expected data errors](../conformance/expected-example-data-errors.json)
records the exact instance paths and validation keywords, including repeated
pairs from distinct schema branches. These are checks of the supplied data
and schema constraints. Host transforms, dynamic defaults and localized error
messages require the renderer or validator profile tests.
The static site displays documentation and assets; it never executes the examples.

## Consuming the catalog

`@chobantonov/jsonforms-extended-spec/examples` exports every catalog entry with
its JSON assets and optional UI-schema registry. `pnpm generate:examples` rebuilds
that module, and test/build/pack run generation automatically. Consumers add the
`spec-` ID prefix at registration; no framework-specific per-example list is needed.

English example titles should begin with the feature named by the stable example ID. Add a domain or further explanation after a colon when useful. IDs remain stable when titles are clarified.

## Generic JSON and inferred forms

- [JSON editor: any JSON type](json-editor/README.md) starts without data and uses an explicit `{}` schema.
- [JSON inference: paste data without a schema](json-inference/README.md) omits schema and data; apply JSON in the Data editor to generate a form.

Catalog assets are optional. Preserve omitted schema/data rather than replacing them with `{}`/`null`; those values have different meanings.

- [Array detail modes](array-detail-modes/README.md): default, generated, registered, fallback, and inline layouts.

- [Editor details](editor-details/README.md): object generation, per-type mixed layouts, and registered cell editors.

- [Templates and slots](template-slots/README.md): named registry lookup, fallback and nested overrides.

## Conditional fields

See [conditional field presentation and graphical authoring](../docs/conditional-fields.md).
Use `options.conditionalFields: true` on an object Control or an object-context
layout entry (VerticalLayout, HorizontalLayout, Group, Categorization, TemplateLayout, Template or Slot), or use
`config.jsonformsExtended.conditionalFields` as the default. Local false opts out.
The entry owns the projection for descendant layouts and Categories at that
object boundary. Nested object and array-item boundaries resolve independently.
Explicit layouts preserve placement and update conditional required indicators
without generating extra controls. See the conditional-fields contract for
ownership, validation, examples and platform support limits.
