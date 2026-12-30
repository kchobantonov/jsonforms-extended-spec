# JSON Forms Extended UI Model — Consolidated Specification

**Status:** consolidated v1 specification; future proposals are explicitly marked.\
**Scope:** portable UI-model semantics and runtime/renderer behaviour layered
on JSON Forms.\
**Optional profiles** cover portable editor interoperability (§20), scoped
composition (§31), resources (§32) and remote collections (§33). Concrete
editor design and source organization remain implementation choices.

## About this document

**Published schema scope:** the JSON schemas describe the published authoring
vocabulary. Design proposals and unimplemented requirements are tracked in
[TODO.md](todo.md). Section 11 describes an **experimental** `$dynamic` profile.
Its portable cross-adapter conformance contract remains pending; support for the
published static profile does not imply support for `$dynamic`. Renderer projects
document their own implementation status.

This is the single specification for the package. It consolidates the portable
model, accepted amendments, container indicators, validator extensions, renderer
behavior and host requirements. Historical issue lists and implementation status
reports are not normative. Source hashes and the reconciliation record are in
[provenance.json](../provenance.json).

MUST and MUST NOT state requirements; SHOULD allows a documented reason to
deviate; MAY is optional. A renderer declares its capabilities and validator
profile. A schema-valid document does not prove that any particular renderer
implements it. Unsupported capabilities require a diagnostic or a documented
fallback that preserves data.

Sections 1–28 define the model and renderer behavior. Section 29 defines the
schema artifacts and validation boundary. Section 30 covers host integration,
demo behavior and accessibility. Sections 31–33 cover optional composition,
resource binding and remote collection profiles. Appendix A records proposals that are **not
part of v1 conformance**. Appendix B contains accepted supplemental contracts;
its placement does not make them proposals or certify adapter support. The
examples are portable assets, with explicit host
requirements in [the catalog](../examples/catalog.json).

## Contents

- [1. Purpose and portability](#1-purpose-and-portability)
- [2. Reference type declarations](#2-reference-type-declarations)
- [3. Runtime context and the action contract](#3-runtime-context-and-the-action-contract)
- [4. Reuse before adding types](#4-reuse-before-adding-types)
- [5. Established presentation options and canonical variants](#5-established-presentation-options-and-canonical-variants)
- [6. Layout types and sizing](#6-layout-types-and-sizing)
- [7. Wrap, defaults, splitter and Spacer](#7-wrap-defaults-splitter-and-spacer)
- [8. Group and Categorization](#8-group-and-categorization)
- [9. Internationalizable text](#9-internationalizable-text)
- [10. Markdown policy](#10-markdown-policy)
- [11. Dynamic values and path grammar](#11-dynamic-values-and-path-grammar)
- [12. URL and extension security configuration](#12-url-and-extension-security-configuration)
- [13. ImageView, Separator, Link and templates](#13-imageview-separator-link-and-templates)
- [14. Button, actions and script](#14-button-actions-and-script)
- [15. Read-only, restrict and mutation constraints](#15-read-only-restrict-and-mutation-constraints)
- [16. Adaptive behaviour](#16-adaptive-behaviour)
- [17. External context, visibility and security](#17-external-context-visibility-and-security)
- [18. Renderer behaviour specifications](#18-renderer-behaviour-specifications)
- [18.3a Input adornments](#183a-input-adornments)
- [19. Honest rendering of invalid and out-of-domain data](#19-honest-rendering-of-invalid-and-out-of-domain-data)
- [20. Optional editor and tooling capability catalogues](#20-optional-editor-and-tooling-capability-catalogues)
- [21. Diagnostics](#21-diagnostics)
- [22. Runtime state](#22-runtime-state)
- [23. Reserved portable names](#23-reserved-portable-names)
- [24. Examples requirement](#24-examples-requirement)
- [25. Conformance suites](#25-conformance-suites)
- [26. Normative requirements summary](#26-normative-requirements-summary)
- [27. Verification before implementation](#27-verification-before-implementation)
- [28. Capability declarations](#28-capability-declarations)
- [29. JSON schema artifacts and validation boundary](#29-json-schema-artifacts-and-validation-boundary)
- [30. Host, demo and accessibility contracts](#30-host-demo-and-accessibility-contracts)
- [31. Scoped renderer composition](#31-scoped-renderer-composition)
- [32. External resources](#32-external-resources)
- [33. Remote collections](#33-remote-collections)
- [Appendix A. Proposals outside v1 conformance](#appendix-a-proposals-outside-v1-conformance)
- [Appendix B. Accepted supplemental contracts](#appendix-b-accepted-supplemental-contracts)

## 1. Purpose and portability

This specification defines a portable extension model for JSON Forms, for web
renderer sets and for non-web implementations such as Kotlin Multiplatform or
Dart.

The normative contract is the **serialized UI-model shape and behavioural
semantics**. TypeScript declarations appearing in this document are reference
representations only; other languages may model the same semantics
differently.

The model SHOULD require no changes to JSON Forms core. A wrapper or
resolution layer MAY preprocess extended UI-schema elements before ordinary
tester dispatch.

### 1.1 Portability classes

Requirements involving an optional or experimental capability apply when
that capability is supported and enabled. Its disabled-state and safety
requirements still apply when inactive. References to §11 elsewhere do
not require overlays for static conformance. Label interpolation
(`dynamicValues`) and typed overlays (`dynamic`) are independent.

| Class | Portable? | Example | Other implementations |
| --- | --- | --- | --- |
| Portable model semantic | Yes | `variant: "chips"`, span/weight | MUST reproduce semantics |
| Common JSON Forms behaviour | Desired | `multi`, `dateFormat`, `dateSaveFormat` | SHOULD support when applicable |
| Renderer enhancement | Desired behaviour | Schema-aware date limits | SHOULD strive to reproduce semantics |
| Renderer-contract escape hatch | No | Underlying component props | Preserve; interpret only for the matching renderer contract |
| Platform integration | No | Web `$el: Element` | May define an equivalent, or omit |
| Runtime escape hatch | No | JavaScript `script` | Preserve; execute only when supported and permitted |

A UI-library brand alone does not uniquely identify an escape-hatch contract.
Two renderer families built on the same design system but different frameworks
may share visual intent while exposing entirely different component props.
Each renderer specification therefore declares a sufficiently unique
namespace. Unknown renderer namespaces MUST be preserved and ignored by
non-matching renderers.

### 1.2 Configuration namespacing

The global configuration bag is shared by every extension that reads it, so
placement of a key is decided by **where the option comes from**:

| Origin | Placement in global `config` |
| --- | --- |
| JSON Forms core, or an established convention of a widely used renderer family | **Top level**, under its established name |
| A portable extension — defined in this specification, but not upstream | Under the **`jsonformsExtended`** namespace |
| Implementation-specific, not in this specification at all | Under a **vendor namespace** chosen by that implementation |

The middle tier exists for collision avoidance: an option defined here today
must not clash with an option upstream defines tomorrow under the same name.

The third tier keeps portable extensions separable from things that exist only
because of one product. Anything under a vendor namespace is by definition
outside the portable model and carries no expectation that another
implementation reproduces it. This document does not name any vendor
namespace; an implementation chooses its own and declares it.

**Per-element `options` are not namespaced.** Only the global `config` bag is.
Three reasons, each independently sufficient:

1. **Some names cannot move.** `variant` is a reserved portable name and a
   dispatch input; `type`, `scope`, `elements`, `rule`, `label`, `src`, `alt`
   and `href` are element fields rather than options. A blanket "namespace
   everything" rule is not expressible for them.
2. **The collision risk is already managed for options.** §23 reserves the
   portable option names, and §1.1 requires unknown renderer namespaces to be
   preserved and ignored. The global `config` bag has no equivalent
   protection, which is exactly why it is the one that needs a namespace.
3. **Tester inputs read element options directly.** Renderer selection reads a
   flat option; moving a selection-bearing option into a nested object would
   break dispatch.

Where an extension needs both forms, mirror the confirmation shape: element
`options.<name>` flat, global `config.jsonformsExtended.<name>`.

**Established names that stay at the top level**, whatever their origin looks
like, because this specification places them explicitly:
`showUnfocusedDescription`, `hideRequiredAsterisk`, `disableAdd`,
`disableRemove`, `restrict`, `allowAdditionalPropertiesIfMissing`,
`allowEmptyPropertyNames`, and the fixed tuple dialog default
`showEmptyButton` (§18.13).

The [extended config schema](../schemas/jsonforms-extended-config.schema.json)
defines serialized keys and types. Sections 23 and 31 reserve the
`jsonformsExtended.` prefix for standard actions and runtime Slots.
Examples under `jsonformsExtended` include
`layoutDefaults`, `dynamicValues`, `dynamic`, `security`, `markup`, `confirmation`,
`collapsed` and `showValidationIndicatorCount`. This spec defines precedence,
effective defaults and security. Schema default annotations MUST NOT write
values into authored configuration.

A worked shape:

```json
{
  "config": {
    "restrict": true,
    "disableAdd": false,
    "showUnfocusedDescription": true,
    "hideRequiredAsterisk": false,
    "dateSaveFormat": "YYYY-MM-DD",

    "jsonformsExtended": {
      "layoutDefaults": { "gridColumns": 16, "gap": 16, "wrap": false },
      "dynamicValues": { "enabled": false },
      "security": { "allowScriptEvaluation": false },
      "markup": {
        "markdown": { "enabled": true, "profile": "basic" },
        "typography": true,
        "textParamSpans": false
      },
      "confirmation": { "default": "always" },
      "showValidationIndicator": true
    }
  }
}
```

**Namespace keys are literals on the wire.** An implementation may refer to
them through constants in code, but authored UI schemas, configuration
documents, examples and fixtures spell them out. Renaming a namespace is
therefore a change to authored documents, not merely a constant edit.

**Authors use the declared namespace for each option.** Implementations read
only the locations specified in this document and its schemas.

## 2. Reference type declarations

A TypeScript implementation may import the model's base types from JSON Forms
core: `BaseUISchemaElement`, `Internationalizable`, `JsonFormsI18nState`,
`JsonSchema`, `Layout`, `Translator`, `UISchemaElement`.

These are reference declarations, not requirements on other platforms.

```ts
export type NamedUISchemaElement = UISchemaElement & {
  name: string;
};
```

### 2.1 `name` belongs to the element model

`name` is a **portable element field**, not an option, and not a renderer
concern. It exists so that one element can refer to another — a
Categorization's initial selection naming a Category, a template addressing a
child — and those references are resolved by the model, before any renderer
sees the element.

Three consequences follow, and each has been got wrong:

- **`name` is not `options.name`.** An option is presentation the renderer
  reads; `name` is identity the model reads. Placing it in `options` puts it
  behind the option-resolution order, where a global config default could
  silently rename an element.
- **`name` is not the element's label.** A label is translated and may change
  with the locale; a name is a stable identifier and MUST NOT be translated.
  Deriving one from the other makes references break when the language
  changes.
- **Uniqueness is scoped to the referencing construct**, not to the document.
  Two Categorizations may each contain a Category named `summary`. A reference
  resolves within its own construct; a duplicate *within* one construct is a
  configuration error and MUST be diagnosed. Each referencing construct defines its recovery.

### 2.2 `slot` assigns placement in the immediate parent

`slot` is an optional, nonempty, case-sensitive string field on an element,
independent of its `name`, label and options. It assigns that child to a named
destination supported by its immediate parent. Omission uses the parent's normal
placement. Group destinations and fallback behavior are defined in [§8.1](#81-group).
This field does not rename a Template or change structural Slot lookup.

## 3. Runtime context and the action contract

FormContext is the common logical source for form-wide state and host
capabilities. `external` is the host-provided data member. Derive each
occurrence's local bindings from this source and invalidate affected readers
on changes, including independent updates to errors, additional errors,
external data and locale. A single mutable instance is unnecessary.

Trusted renderers may use the host API. Portable declarative expressions
receive only permitted, read-only JSON projections and registered safe
functions. Exclude credentials, callbacks, getters, provider handles and
private configuration, including through nested values. Apply the same
member restrictions through every supported spelling. No new roots are
implied. In particular:

| Consumer | Access boundary |
| --- | --- |
| Label parameter | §9.1 and §12 gate. Host projects permitted config and context fields, including any custom fields. Locale remains independently available. |
| Translated text | Declared parameters only, with §9 expression rules. |
| Experimental overlay | §11.3 roots. Core errors remain separate from additional errors. No general context access. |
| Template engine | §13 engine trust policy. Enabling interpolation grants no script, action or network permission. |

A reference web context:

```ts
export interface FormContext {
  [key: string]: unknown;
  external?: Readonly<Record<string, unknown>>;
  config?: unknown;
  readonly?: boolean;
  locale?: string;
  translate?: Translator;
  data?: unknown;
  schema?: JsonSchema;
  uischema?: UISchemaElement;
  errors?: ErrorObject[];
  additionalErrors?: ErrorObject[];
  fireActionEvent?: <TypeEl extends Element = Element>(
    action: string,
    params: Record<string, unknown> | undefined,
    el: TypeEl,
    element?: UISchemaElement,
  ) => Promise<void>;
}
```

A web-specific action event:

```ts
export type ActionEvent = {
  action: string;
  callback?: (event: ActionEvent) => void | Promise<void>;
  context: FormContext;
  params: Record<string, unknown>;
  $el: Element;
  element?: UISchemaElement;
};
```

`$el` and the DOM `Element` type are explicitly web-specific. Missing optional
action parameters are normalized to `{}` when constructing the event.

## 4. Reuse before adding types

New element types are a last resort. Each of these UI concepts has an existing
representation, and an implementation MUST use it rather than inventing a
parallel one:

| UI concept | Representation |
| --- | --- |
| Editable or viewable data | `Control` |
| Horizontal or vertical structure | Existing layouts |
| Bounded section | `Group` |
| Collapsible section | `Group` + `collapsible` |
| Tabs, stepper, accordion | `Categorization`; `variant` for stepper and accordion |
| Chips, multi-select, table, switch, slider, code editor | `Control` + options |
| Interpolated rich text | Internationalizable element + text options |
| Image | `ImageView` |
| Visual divider | `Separator` |
| Whitespace or flexible push | `Spacer` |
| Command | `Button` |
| Navigation | `Link` |

Deferred, and deliberately not specified here: progress indicators,
validation-gated wizard semantics, and
richer divider features.

## 5. Established presentation options and canonical variants

Existing JSON Forms conventions MUST be retained where they already express
the intended presentation. This model uses **one** encoding per presentation
and does not introduce equivalent variant aliases.

| Presentation | UI-schema encoding | Applicability |
| --- | --- | --- |
| Multiline text | `options.multi: true` | string |
| Masked string | `options.mask` containing a mask pattern | string |
| Boolean switch | `options.toggle: true` | boolean |
| Radio choices | `options.format: "radio"` | supported enum/oneOf choices |
| Searchable choices | `options.autocomplete: true` | supported finite choices |
| Slider | `options.slider: true` | number or integer satisfying the family's range tester |
| Colour | `options.format: "color"` | string; schema `format: "color"` also selects |
| Password | `options.format: "password"` | string; schema `format: "password"` also selects |
| Date | `options.format: "date"` | string; schema `format: "date"` also selects |
| Time | `options.format: "time"` | string; schema `format: "time"` also selects |
| Date and time | `options.format: "date-time"` | string; schema `format: "date-time"` also selects |

A new variant MUST add a documented capability beyond renaming an established
option.

### 5.1 Schema-driven and UI-driven format selection

Schema `format` and UI `options.format` have distinct responsibilities. Schema
format **describes the data**; UI format **requests a presentation** without
changing the data schema. Supporting both is intentional and does not justify
a third encoding through `variant`.

Password, date, time and date-time controls MUST retain schema-driven
selection, including when the host supplies no UI schema and one is generated.
They MUST also support the corresponding UI `options.format` on a string
schema that has no format.

`password` is a presentation convention, not a JSON Schema validation format.
Password-content constraints are expressed separately from the obscured
presentation.

Display format, stored format and renderer selection are three separate
concerns. A plain string schema may use `options.format: "date"` with a save
format of `YYYY-MM` to edit a month, without claiming the stored value
satisfies JSON Schema's full-date format. **UI options MUST NOT rewrite the
schema or disable its validation.** Where the schema does specify a format, a
custom save format MUST remain compatible with it.

Where schema and UI formats conflict, renderer specifications MUST document
the competing tester ranks and the fallback. No universal conflict policy is
imposed here.

### 5.2 Provenance, and why it must be recorded

Every renderer or option declares one of these origins, because a reader
cannot otherwise tell a portable guarantee from a local convention:

- **Core** — element structure or semantics provided by JSON Forms itself.
- **Renderer convention** — behaviour implemented by a named renderer family,
  not necessarily understood by core or by every family.
- **Extension** — behaviour added by this model.
- **Proposal** — a target contract awaiting implementation or review.

Source availability in a neighbouring fork is **not** proof of upstream
support. Unverified provenance MUST be labelled unverified rather than
attributed to upstream.

`variant` is already used by renderer families and is **not** a core dispatch
mechanism with universally defined values. Use `variant` when it selects one
presentation *mode*, and booleans for independent behaviour *within* that
mode — a splitter selects a split-pane layout, while `resizable` controls
whether its dividers can be dragged. Never provide two equivalent selection
encodings for the same presentation.

### 5.3 Global defaults, local options, and tester selection

For supported renderer options, global config supplies defaults and
UI-schema options override them:

```json
{
  "config": { "showUnfocusedDescription": true },
  "uischema": {
    "type": "Control",
    "scope": "#/properties/name",
    "options": { "showUnfocusedDescription": false }
  }
}
```

The control keeps the local `false`. **Explicit `false`, `0` and `""` are
meaningful overrides** wherever the option accepts those values;
truthiness-based fallback MUST NOT replace them with a global default.

**Renderer selection has a separate input contract.** Testers read UI-schema
options; config is exposed to tester context separately but is not merged into
the element. `config.multi: true` therefore does not select a multiline
renderer, even though a renderer later receives `multi` among its applied
options. Author `format` and `variant` selection in the UI schema unless a
tester explicitly documents config-based selection.

Do not assume one merge policy for every structured option. Each structured
option MUST document its own merge behaviour. Source config and authored
UI-schema objects MUST be preserved rather than mutated during merging.

Dedicated contracts take precedence over this general description — read-only
sources follow their documented precedence, confirmation uses its namespaced
defaults, and validator construction settings are not renderer options.
Listing an option in global config neither establishes support in every
renderer nor authorizes it as a selection key.

### 5.3a Renderer selection and default presentations

Renderer names describe capabilities, not source files or framework components.
Use names such as **String input**, **Array table**, and **Suggested-string input**
in conformance reports; file extensions and component class names are not contracts.
The [renderer selection guide](renderer-selection.md) indexes these capabilities,
selection precedence, and regression examples across the detailed sections below.

Selection MUST inspect the resolved schema at the control's scope, including
references and composition context. An untyped enclosing object does not make
its typed property a mixed-value control. Specialized matches MUST take
precedence over their generic fallbacks. Registration order must not accidentally
select a generic renderer for a supported specialized case. Numeric ranks are
implementation details; the observable selection is the portable contract.

The default array table handles primitive items as one editable value per row
and flat object items as property columns. Primitive rows need no numeric item
heading or redundant value-column heading. Nested object arrays use the
expandable/detail presentation described in §18.21. Explicit supported table,
list/detail, chips, multi-select, tuple, or data-grid selection follows its own
applicability contract and overrides the corresponding automatic fallback.
Array item enums select choice **cells**, not a different outer-array renderer.

### 5.4 Additional presentation variants

| Element | Variant | Applicability | Intended UI | Fallback |
| --- | --- | --- | --- | --- |
| Control | `table` | array eligible for the ordinary array table | Editable array table | Automatic array |
| Control | `expandable` | homogeneous array eligible for ordinary item editing, including finite-choice primitive items | Expandable item forms | Automatic array |
| Control | `composed` | homogeneous array under §31.2 | Author-placed item details and actions | Ordinary array selection |
| Control | `tuple` | positional schemas or equal non-negative integer array bounds under §18.11 | Positional item editors | Tuple configuration feedback for incompatible schemas |
| Control | `chips` | array of string values | Removable tokens | Automatic array |
| Control | `multi-select` | array + finite choices | Multiple-choice dropdown | Automatic array |
| Categorization | `stepper` | Categorization | Ordered steps | Family default |
| Categorization | `accordion` | Categorization | Expandable sections | Family default |

For an array Control, select an explicit presentation through `options.variant`.
Without it, use the automatic selection rules. Selecting `"table"` or
`"expandable"` does not replace the schema-defined tuple or specialized file
editors. Report an inapplicable portable request and use the appropriate
automatic renderer. An applicable `expandable` request overrides the automatic
checkbox group for a finite-choice array. `options.detail` sets the expanded
row content when supplied; otherwise resolve the ordinary item editor. The
separate `ListWithDetail` UI element retains its
selection rules. Renderer specifications MAY add variants but MUST NOT
rename canonical ones.
`variant: "auto"` is not canonical output. A canonical variant is static in the
published static authoring profile. The experimental §11 overlay profile supports
dynamic tester inputs, including `options.variant`, in the reference
integrations, with resolution before selection and the immediate
replacement policy. This does not promote `$dynamic` into static v1 conformance.

**The two array-choice variants outrank the automatic checkbox group**, because
explicit selection takes precedence over automatic presentation.

What separates chips from a multi-select is **the item schema, not an
option**: finite items make the adder a chooser, free string items make it a
text box. No separate free-entry option is introduced. `uniqueItems` is
required for `multi-select` and optional for chips, where its absence is
precisely what permits repeated tokens.

**Repeated tokens force an implementation constraint.** Where an array admits
duplicates, removal MUST take the occurrence that was acted on. A component
that keys its tokens by *value* cannot express this — two equal tokens become
one entry and removing either removes both — so a conforming chips
presentation identifies tokens by **position**. A failed lookup MUST return
the array untouched and MUST NOT be reinterpreted as an index identifying
another item.

**Distinct values remain distinct choices even when their translated labels
are identical.** Choices MUST therefore be keyed by value, never by label: two
values whose titles translate to the same string in some locale must still
render as two choices.

### 5.5 Choice searchability

A family MUST document its default for searchable finite-choice dropdowns.
Resolve Boolean `options.autocomplete` first, then Boolean
`config.autocomplete`, then the family default. An explicit local `false`
overrides a host `true`. Effective `true` enables search. For radio
presentation the option has no effect (§18.5).

The consequence is worth stating plainly: **a UI schema written against a
family that defaults to searching renders a plain dropdown in a family that
does not.** `autocomplete` is portable; its absence is not.

A searchable renderer MUST define how displayed choices respond to the query:

- **Labels, not stored values.** A case-insensitive substring of the displayed
  label. For a constant-based `oneOf` that is the branch title, so searching
  for the stored constant finds nothing.
- **Locale follows the labels**, because they come from the translator.
- **Empty results** show a localized empty-result message.
- **Searching filters and never creates.** A search query is not itself a new
  permitted value.

### 5.6 Orientation of choice groups

`options.vertical` is the **only** orientation encoding for a choice group,
and behaves identically on radio groups and checkbox groups. Read it from
the current element first. Radio groups then use
config.jsonformsExtended.radio.vertical, then false. Explicit false overrides a
true default. Checkbox groups retain local-only orientation. Global config.vertical
and tuple.vertical MUST NOT affect choice groups.



| Effective `vertical` | Behaviour |
| --- | --- |
| `false` | Choices in a row, wrapping when the row runs out of space |
| `true` | Choices stacked in a column |
| Accessibility | Expose radio-group orientation through the native accessibility API. Expose checkbox-group labels and individual choices in display order. |
| Not introduced | No `horizontal` alias, no `variant` for orientation, no per-family divergence |

Only an effective `true` stacks. Group the choices under an accessible name
and keep keyboard order consistent with the displayed order. On web hosts,
expose `aria-orientation` on the named `radiogroup`. Each radio's accessible
checked state must reflect the displayed selection and update when it changes.
Independent checkboxes use a named `group` or fieldset with their native
checkbox semantics.
See [WAI-ARIA orientation](https://www.w3.org/TR/wai-aria-1.2/#aria-orientation)
and the [checkbox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/).

### 5.7 Host styling markers

`options.part` supplies stable, authored names that a host can select when
styling an element. It applies to any element type, including registered custom
types. It adds no default appearance, behavior, role or accessibility state.
Renderers MUST NOT assign built-in styles or actions based on these names.
The host supplies any styling separately.

```json
{
  "type": "VerticalLayout",
  "elements": [
    { "type": "Label", "text": "Membership summary", "options": { "part": "summary prominent" } },
    { "type": "Label", "text": "Membership can be changed at any time.", "options": { "part": "supporting-note" } }
  ]
}
```

The authoring value is a string of whitespace-separated tokens. Each token
matches `[A-Za-z][A-Za-z0-9_-]*`; names are case-sensitive. Empty and
whitespace-only strings are allowed and supply no marker. Authoring validation
rejects other tokens and non-string values. As defensive handling of unchecked
input, a renderer MUST ignore a non-string value, discard invalid tokens,
remove duplicates while preserving first-occurrence order, and join remaining
tokens with a single space. No remaining tokens means no marker.
Whitespace here means the `\s` character class used by the published schemas.

For an HTML renderer implementing this capability, the normalized value MUST
be emitted as `data-part` on the child's layout slot: the existing wrapper
through which its parent layout assigns space. A nested layout's own marker
belongs on its slot in its parent, not on its children. Use token selectors:

```css
[data-part~="prominent"] { font-weight: 600; }
[data-part~="supporting-note"] { font-size: 0.875em; }
```

The marker's location is a wrapper contract, not a promise about internal
widget structure. Hosts may need to target descendants to reach a widget.
No extra wrapper is required solely to supply a marker. A root element, or an
element dispatched without a layout slot, has no marker under this contract.
This includes Group regions and Category dispatch where no such slot exists;
renderer-specific extensions MUST document any additional placement.
A hidden element MUST NOT gain layout space because it has a marker.

Only an explicit `options.part` supplies names. They MUST NOT be inferred from
`i18n`, `name`, `scope`, type, translated text or data, and are not interpolated.
There is no global default or enable switch for `part`. This option does not
author arbitrary HTML attributes, CSS classes, inline styles or a web
component's `part` attribute; `::part()` does not select `data-part`.

These hooks and the parameter markers in §9.4a are **platform integrations**
(§1.1). HTML output can expose them to page CSS within the applicable DOM or
Shadow Root styling boundary. A non-HTML renderer, including a Kotlin renderer
that paints to a canvas, MAY expose names through native styling callbacks or
annotated text ranges, or treat both hooks as a no-op. The language alone does
not decide applicability: a Kotlin renderer producing HTML can implement the
HTML contract. A no-op MUST preserve content, accessibility, interaction and
data, and MUST be documented as a platform fallback rather than claimed as
implemented marker support. Capability declarations distinguish partial,
unsupported and unverified support; acceptance vectors alone certify no port.

## 6. Layout types and sizing

```ts
type Dimension = number | string;

interface LayoutItemOptions {
  span?: number;
  colSpan?: number;     // TableLayout body cell
  rowSpan?: number;     // TableLayout body cell
  weight?: number;
  width?: Dimension;
  minWidth?: Dimension;
  maxWidth?: Dimension;
  height?: Dimension;
  minHeight?: Dimension;
  maxHeight?: Dimension;
  responsive?: Record<string, Omit<LayoutItemOptions, 'responsive' | 'colSpan' | 'rowSpan'>>;
}

interface LayoutContainerOptions {
  gap?: Dimension;
  wrap?: boolean;
  minItemWidth?: Dimension;
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' |
    'space-between' | 'space-around' | 'space-evenly';
  resizable?: boolean;
}

interface HorizontalLayoutOptions extends LayoutContainerOptions {
  gridColumns?: number;
  breakpoints?: Record<string, number>;
}

interface VerticalLayoutOptions extends LayoutContainerOptions {}
```

Validation: `gridColumns` and `span` are positive integers; `weight` is finite
and greater than zero; dimensions are non-negative where appropriate. On web a
numeric `Dimension` means CSS pixels; other platforms define equivalent
logical units.

### 6.1 Two halves, on two different elements

This distinction makes the rest readable, and confusing the two is the most
common authoring error:

| Where | Configures | Shape |
| --- | --- | --- |
| `options.layout` on a **child** | How that child participates in its parent | `span`, `weight`, `width`, `height`, `minWidth`/`maxWidth`, … |
| Flat `options` on the **layout** | The container itself | `gap`, `wrap`, `align`, `justify`, `minItemWidth`, `gridColumns` |

Direct TableLayout body elements also use `options.layout` for placement.
Their parent reads `colSpan` and `rowSpan` as defined in §13.6.

### 6.2 Modes and precedence

Primary modes: **Auto, Span, Weight, Fixed**. Conflict precedence is
**Fixed > Span > Weight > Auto**. Min and max are constraints, not modes.

Horizontal Auto behaves as weight 1. Vertical Auto means natural content
height. Vertical weight distributes remaining height **only when the parent's
height is definite or resolvable**.

That qualifier is load-bearing and asymmetric. Mapping weight to a zero main
basis on both axes satisfies it in a row and breaks it in a column: a zero
basis in a column collapses the child to nothing whenever the parent's height
is indefinite, which is the ordinary case for a form on a page. A conforming
column therefore starts each child at its **content height** and divides only
the remainder — nothing when the height is indefinite, the leftover when it is
definite. A row keeps the zero basis, where the qualifier does not apply.

### 6.3 The span formula

For usable row width `W`, `G` grid columns and gap `g`:

```text
c = (W - (G - 1) * g) / G
spanWidth(n) = n * c + (n - 1) * g
```

Clamp a span above `gridColumns` and diagnose. Span widths are deterministic;
cross-row column positions align only for pure-span rows.

Where the layout engine cannot measure `W`, the same formula rearranges to one
that does not need it:

```text
spanWidth(n) = (n / G) * W - g * (G - n) / G
```

which a percentage-of-row expression states exactly, because the percentage is
of `W`.

### 6.4 Resolution order for a mixed row

Effective children → gaps and chrome → Fixed → Span against the complete
logical grid → Weight and Auto over the remainder → min/max redistribution.

The final step MAY be delegated to the platform's own layout engine where that
engine performs the same redistribution; computing it explicitly would mean
measuring the row and re-running on every resize to reach the same answer.

### 6.5 Only effective visible children participate

Hidden children **leave layout entirely**. They do not hold a column or its
gap open. Visibility MUST be resolved *before* sizing, and the count that
feeds the arrangement is the count of children that remain.

Comments, framework markers, fragments and placeholders MUST NOT affect
sizing, gaps or splitters.

Structural layouts have **no implicit outer padding**. Gap applies only
between effective visible immediate children, so deep single-child nesting
does not accumulate whitespace.

Unsupported hints are ignored with a diagnostic — a `span` under a Group or
VerticalLayout does not create a horizontal grid.

### 6.6 Options excluded from the portable model

Two kinds of hints fall outside the portable model. An adapter that recognizes
an implementation-specific spelling SHOULD diagnose unsupported use:

- **A boolean "narrow this control" option.** Controls are full width;
  narrowing is the layout's job, through `options.layout.width` or `maxWidth`.
- **An integer column count on the child** against a fixed grid. The portable
  equivalent is `options.layout.span` against a configurable `gridColumns`.

The second exclusion has a real cost worth recording: a family that reads a
fixed column count and a family that implements this model **do not agree on
layout authoring**, and a UI schema written for one sizes wrongly in the
other. Conformance here is a deliberate choice of this model over the older
convention, not an oversight. An implementation MAY keep the older renderer
available for a host that wants it, but MUST NOT register it at a rank that
outranks the conforming layout — at a higher rank the sizing model could never
take effect.

### 6.7 Container breakpoints

An ordinary `HorizontalLayout` may declare named minimum sizes in
`options.breakpoints`. Names begin with an ASCII letter and may contain
ASCII letters, digits, hyphens and underscores. Thresholds are finite,
non-negative numbers. On the web these numbers are CSS pixels measured
against the layout container's **content-box inline size**. This follows
the CSS `inline-size` container query feature, including in vertical
writing modes. Viewport width, padding, borders, device pixel ratio and
transforms do not determine the breakpoint.
[CSS Containment Level 3](https://www.w3.org/TR/css-contain-3/#inline-size)
· [Resize Observer](https://www.w3.org/TR/resize-observer/)

An immediate child may supply partial sizing overrides under
`options.layout.responsive`, keyed by the parent's breakpoint names.
At each size, start with the base child sizing and apply all matching
overrides in ascending threshold order. A threshold matches inclusively.
Names at the same threshold apply in ascending ASCII order. Later values
override earlier values for the same property. A matching override that
supplies a valid `width`, `span` or `weight` replaces the inherited main-axis
mode. Clear the inherited values for those three properties before applying
that override. If the same override sets competing modes, use §6.2
precedence. Invalid values leave inherited sizing intact, including cross-axis
dimensions and min/max constraints. Valid cross-axis sizing and min/max
constraints continue to merge by property. Apply normal constraints,
gap and wrap rules to the resolved sizing.

Ignore unknown names when rendering. Authoring tools that check a child
against its immediate ordinary HorizontalLayout SHOULD report an unknown
breakpoint as a warning with the name and the path to the override. Matching
overrides and base sizing still apply. Equal thresholds are valid. When size
is unavailable, apply the base sizing.

Sizing affects the child's layout slot. Preserve authored child identity,
order, data path, focus and draft across breakpoint changes. Recalculate
the matching breakpoints when the container resizes, including when the
viewport stays fixed. Other layout types and splitter variants use their
ordinary sizing rules. See the
[responsive horizontal layout example](../examples/responsive-horizontal-layout/README.md).

## 7. Wrap, defaults, splitter and Spacer

When a form exceeds a fixed-height viewport, the host or renderer must
provide a way to scroll to its interactive controls and collection actions.
Scrolling the form alone does not change its data or current collection page.

### 7.1 Defaults and their resolution order

- `gridColumns`: explicit → `jsonformsExtended.layoutDefaults.gridColumns` → **16**.
- `wrap`: explicit → `jsonformsExtended.layoutDefaults.wrap` → **false**.
- `gap`: explicit → `jsonformsExtended.layoutDefaults.gap` → **16 CSS pixels**, for both rows and columns.

These defaults are portable requirements, not renderer-family preferences. Explicit `gap: 0` remains zero. Schema defaults document fallback behavior; renderers MUST apply it even when the config object or property is absent, without relying on a validator to insert defaults.

Layouts own spacing between their children. Renderers MUST avoid adding native
field outer margins on top of the layout gap. Container children such as arrays
and objects receive the same gap as ordinary fields. Internal control spacing
remains the renderer's responsibility.

A platform limitation that prevents compliance MUST be documented with its reason and observable fallback; visual preference alone is not a reason to change these defaults.

### 7.2 Wrapping

Wrapping uses resolved fit and minimum constraints. Weight and Auto children
shrink first. With wrap enabled, non-fitting children move to the next row;
without wrap, Span and Fixed children may shrink to their minimum and then
overflow or scroll.

Moving an already mounted child between lines preserves its authored identity,
data path, focus, and pending edit. This applies to ordinary wrapping as well
as wrapping driven by a named breakpoint.

`minItemWidth` is the parent's default minimum. Auto-fit requires `wrap: true`.
Fixed children remain fixed subject to constraints; flexible Span and Weight
arrangements may degrade to equal flexible shares and wrap.

`justify` addresses the main axis; `align` the cross axis.

### 7.3 Splitter

Split-pane selection uses `options.variant: "splitter"` on a HorizontalLayout
or VerticalLayout; the layout type determines the direction.

- Initial sizes come from **normal sizing**, not equal shares.
- **`span` SHOULD NOT be used.** A pane asking for one falls back to Auto
  rather than being sized against a grid a draggable pane does not have.
- Dragged sizes are **runtime state**, not authored data.
- Vertical splitters require a definite height.
- **`wrap` with a splitter is unsupported** and MUST draw a diagnostic: panes
  divide a single axis with separators between neighbours, so there is no
  second row to wrap onto.
- `resizable` defaults to **true**. `false` leaves the separator in place as a
  visual boundary but makes it neither focusable nor draggable.
- Hidden panes leave layout, as elsewhere.
- The splitter layout itself honors ordinary UI rules. A hidden layout omits
  its panes and separators. A disabled layout disables its pane controls
  and keeps its separators visible as inert boundaries.

Interactive splitters require platform-appropriate keyboard, focus and
separator accessibility. In browsers, expose each interactive handle as a
focusable separator with its accessible name, orientation and current
position within its range. Orientation describes the boundary: a vertical
separator moves left and right, and a horizontal separator moves up and
down. Match the keyboard movement to that physical axis in either text
direction. Home and End go to the minimum and maximum of the range.
Apply keyboard steps and pointer deltas to the displayed pane position,
including after a layout change clamps an earlier position. A resize action
with a non-finite numeric target leaves the current position unchanged.

### 7.4 Spacer

```ts
interface SpacerElement extends BaseUISchemaElement {
  type: 'Spacer';
  size?: Dimension;
}
```

A Spacer matches on `type` alone; no JSON Schema type or data binding is
required. Top-level `size` supplies intrinsic spacing independently of parent
layout support, defaults to **32**, and uses the shared non-negative
`Dimension` type.

**`size` applies to the parent's main axis** — width in a row, height in a
column — and it is the **parent layout that resolves which**, reading the
Spacer's top-level `size` as a Fixed main-axis fallback only when the effective
`options.layout` supplies no applicable main-axis sizing mode. A valid weight
takes precedence over that fallback even when `size` is omitted. Where
there is no recognized directional parent, the axis falls back to height,
which is the standalone case.

A Spacer is an ordinary visible layout child, so surrounding gaps apply
normally. It is non-interactive, hidden from assistive technology, and neither
reads nor modifies form data. `options.layout.weight` still applies, so a
Spacer can be a flexible push:

```json
{ "type": "Spacer", "size": 0, "options": { "layout": { "weight": 1 } } }
```

Top-level `size` describes the Spacer itself; `options.layout` controls its
participation in a supporting parent.

## 8. Group and Categorization

### 8.1 Group

An ordinary Group presents related controls as a labelled section. By default,
it has a themed outer border with the title in the heading area inside that
border. The renderer family chooses the border, typography and spacing tokens.

All Group children are authored in `elements`. A direct child may declare the
optional top-level `slot` field: `"cover"` places it before the heading,
`"header"` supplies the authored heading, and `"footer"` places it after the
body. Children not selected for a region form the body in authored relative
order, including children without `slot`. Group
orders the regions as cover, heading, body and footer regardless of their
positions in `elements`. There is no Group-level `slots` mapping or activation
switch. With no slot assignments, the Group is an ordinary body-only Group.

Each region uses the **first direct child in authored `elements` order** whose
`slot` exactly matches that region. Later children with the same slot name remain
in the body, as if their `slot` were omitted. Unrecognized slot names likewise
use ordinary body placement. There is no dedicated `body` slot; `slot: "body"`
is an unrecognized name and uses the same fallback. These are valid fallback cases, not configuration
errors; no child is discarded or rendered twice. Body fallback children follow
ordinary body collapse, data-presence and validation-indicator behavior.

Renderers or authoring tools SHOULD warn the author about an unknown
Group region, an unsupported requested region or an excess assignment to
a single-child region. Omission needs no warning. Preserve body order and
the same fallback even when diagnosing an assignment.

Authors SHOULD assign only one child to each recognized slot. To intentionally
compose multiple elements in a region, put them in one ordinary layout assigned
to that slot. Group does not automatically combine repeated assignments.

`slot` is placement metadata read by the immediate parent, independent of `name`.
For example, a Template can have `name: "partner-summary"` and `slot: "header"`:
its name still selects the registered template. A child named `header` without a
`slot` remains body content. Nested assignments do not fill an ancestor Group's
regions. Other parent constructs define their own slot support; parents without
such support retain ordinary child placement.
`slot` is not `options.slot`, a styling part, or a structural `Slot` element.

Dispatch every region child through the normal registry with the Group's schema,
data path and enabled state. Generic child traversal uses `elements` for all
regions. Determine placement and occurrence identity from authored children
before conditional or rule filtering. Hiding or conditionally omitting the first
matching child does not promote a later match from the body. A hidden region
stays assigned and never falls into the body; filtering must not remount surviving body editors. An empty
region renders nothing. Renderer families choose native components and styling;
slot assignments require neither a Card component nor identical pixels.
The former Group-level `cover`, `header` and `footer` child fields are no longer
part of this contract; migrate their content into slotted `elements` children.
Open authoring schemas may preserve those unknown keys without validating their
contents or implying support.

An authored header supplies the heading instead of repeating the Group label.
When no header content is visible, use `label` as the visible title and accessible
name. For the header child's own Label, or Labels within its authored layout
children, the first visible Label in depth-first authored order supplies the
resolved accessible name. Do not search Control details, registered Template
expansions or other independent content contexts for a title; when no eligible
Label exists, use the Group label as the accessible name. Resolve effective Label
text and recompute after locale, dynamic-text or visibility changes. Use the
rendered text of a Markdown Label, including link captions. An empty resolved
heading falls back to the Group label. A header
layout may contain a title Label followed by a supporting Label; renderers SHOULD
give the supporting Label a smaller, muted treatment.

For a collapsible Group, the existing status and chevron stay at the far right of
the heading row. The cover and one heading area remain visible when collapsed;
only the body and footer hide. Keep authored interactive header and footer content
outside the disclosure trigger. Group visibility hides every region. Enabled,
read-only and rule behavior apply to dispatched children as usual. Group data-presence
and validation indicators aggregate bound Controls across **all** children in
`elements` and their descendants, including cover, header, footer and body
fallback children. Placement does not change binding participation. Labels,
images and other presentation-only elements do not contribute data or errors
merely by displaying content or carrying a `scope` field. This presentation boundary does not change document validation.

For Groups that declare regions, keep the authored content in one card frame.
In a collapsible presentation, the cover and one heading area stay inside the
card frame and remain visible. The disclosure control uses the renderer's
existing chevron, without a separate text button. Keep the title and authored header
content in one heading area, with a row that can wrap at narrow widths. Keep footer
elements in one area after the body, likewise wrapping instead of
distributing each element across the full width or stacking them by default.
The renderer supplies spacing on both sides of the body/footer divider; authors
do not need to add a layout solely for that gap.
Both presentations order cover, heading, body and footer. In the collapsible
presentation, only the body and footer are inside the hidden content. Renderers use
their card library's sections where available, or its documented composition pattern.

```json
{
  "type": "Group",
  "options": { "collapsible": true, "collapsed": true },
  "elements": [
    { "type": "ImageView", "slot": "cover", "src": "/hotel.jpg", "alt": "Hotel courtyard", "options": { "width": "100%" } },
    {
      "type": "VerticalLayout",
      "slot": "header",
      "elements": [
        { "type": "Label", "text": "Hospitality partner" },
        { "type": "Label", "text": "Verified member since 2018" }
      ]
    },
    { "type": "Control", "scope": "#/properties/name" },
    { "type": "Button", "slot": "footer", "label": "View partnership", "action": "viewPartner" }
  ]
}
```

This example initially shows the image and one heading area with a title,
supporting text, and disclosure control. Expanding it reveals the
name control and footer button.

`ImageView` retains its URL policy and alternative-text rules (§13.1); `Button`
retains the action, disabled and pending rules (§14). Authors can place any
supported UI-schema element in any region, including editable fields. A field
in the footer, header or cover participates in Group indicators just as a body
field does. Collapse and ordinary visibility rules do not exclude bindings from
aggregation; conditional omission still removes inactive presentation bindings.

| Option | Default | Behaviour |
| --- | --- | --- |
| `showBorder` | `true` | Shows the themed outer border around the Group. `false` removes the outer stroke, including a ring used as the border. |
| `labelPlacement` | `"inside"` | `"inside"` positions the title in the heading area above the body. `"legend"` positions the Group label across the top border in fieldset style. |
| `collapsible` | `false` | Enables an accessible disclosure control |
| `collapsed` | `false` | Initializes expansion and synchronizes it when the effective boolean changes. Ignored unless `collapsible` is true |
| `showDataIndicator` | `false` | Shows a data-presence indicator when at least one bound descendant in any region contains data |
| `showValidationIndicator` | `false` | Shows an aggregated descendant-error indicator. See §8.3 |

These options apply to authored and generated Groups. Resolve `showBorder`
and `labelPlacement` locally, with the table defaults. Resolve `collapsible`,
`showDataIndicator` and `showValidationIndicator` from a local Boolean,
then the same-named Boolean in `config.jsonformsExtended`, then the table
default. For `collapsed`, use the local Boolean, then
`config.jsonformsExtended.group.collapsed`, then
`config.jsonformsExtended.collapsed`, then false. Skip invalid candidates
without coercion.

`"legend"` applies when the outer border is visible, the Group has a visible
resolved label, and there is no visible cover or authored header. Otherwise
use the normal heading area and region order. An untitled Group needs no empty
legend or interruption in the border. A footer alone does not prevent a legend.
Render the title once. On the web, use a fieldset and legend when suitable for
the content, or provide equivalent accessible group naming and placement.

Keep the same Group boundary, child dispatch, accessible name and heading
controls with either option. A collapsed Group keeps its title and disclosure
visible. Removing the border also applies to Groups with authored regions,
which remain in one frame and retain their internal dividers. A change to
either option preserves the mounted fields, focus, validation feedback and
manual expansion state. When a Group supplies an object detail's frame, the
object renderer must honor that Group's border choice.

```json
{
  "type": "Group",
  "label": "Additional contact details",
  "options": { "collapsible": true, "collapsed": true, "showDataIndicator": true },
  "elements": [
    { "type": "Control", "scope": "#/properties/alternatePhone" }
  ]
}
```

Collapsible groups preserve field data and validation when closed.
When a Group header displays both validation and data-presence indicators,
the data-presence indicator follows validation in reading order.

#### Presentation recommendations (non-normative)

Prefer the renderer family's standard disclosure or collapsible component.
Make the heading area a keyboard-operable disclosure trigger, with the title
at the leading edge and a state-dependent chevron at the trailing edge.
Keep authored actions independently operable outside the trigger.
Place data-presence and validation indicators in a separate trailing status
area beside the chevron, with enough spacing to distinguish them from the
title. Mirror this arrangement for right-to-left layouts.

Give the data-presence marker a localized tooltip using the same text as its
accessible name (§8.2). Keep the disclosure's accessible name based on the
group title so status text does not become part of the title.

A rounded, subtly filled panel with content beneath the header is one suitable
presentation. Colors, spacing and icons should follow the consuming
application's theme and UI framework.

Renderer families may have their own presentation options for a Group. Those
are family conventions, not additional portable variants, and belong in that
family's own specification.

### 8.2 The data-presence indicator

Data presence is defined over descendant Controls' **bound values**, including
Controls nested in structural layouts. Resolve each scope in the current data
context, including the current item path when the Group occurs inside an
array. Unrelated form data does not count.

**What counts as data:** `false` and `0` count. Missing and `null` values,
empty or whitespace-only strings, and recursively empty arrays and objects do
not. A container counts if any nested value counts.

**Hidden descendant Controls participate.**

The indicator means **only that data is present**. It does not imply validity,
completion, required-field satisfaction, or unsaved changes — and the wording
must not claim otherwise. "Contains data" is correct; "contains edits" is not,
because the marker is computed from current data and therefore appears for
server-supplied values nobody has touched. An "edited since load" indicator is
a *different* indicator needing a baseline to compare against, and MUST NOT be
built by relabelling this one.

The indicator MUST carry a **localized accessible name**; a visual marker
alone is insufficient. One string serves both the accessible name and any
tooltip, so the two cannot drift apart.

### 8.3 The container validation indicator

An aggregated descendant-error indicator on a container's header. It is a
**navigation aid** — "there is something to fix in here" — not a replacement
for the messages themselves.

| Option | Type | Default | Behaviour |
| --- | --- | --- | --- |
| `showValidationIndicator` | boolean | per container type, below | True shows the aggregated indicator; false hides it |
| `showValidationIndicatorCount` | boolean | `false` | Explicit true requests a count; omitted or false shows the marker and skips counting |
| `showValidationDetails` | boolean | `true` | True opens a structured summary. False shows a localized short notice for descendant errors. |

Checking for descendant errors uses the validation index. Counting them needs
a pass over the errors.

Enabling the indicator does not enable counting. Counts require explicit
`showValidationIndicatorCount: true` locally or through the namespaced global
configuration; an explicit local false overrides a global true.

Resolve `showValidationDetails` from the container's own Boolean option, then
`config.jsonformsExtended.showValidationDetails`, then `true`. A non-Boolean
value falls through. This option changes only aggregate descendant feedback.
With details off, the notice can include the count when
`showValidationIndicatorCount` is enabled. Keep direct errors on the container
and inline feedback on individual fields. When the notice is the only feedback
for an error without an available editor, use the detailed mode or provide
another accessible explanation.

When the validation marker opens a dialog, move keyboard focus into the
dialog. Closing or dismissing it returns focus to that marker if it still
exists. The marker remains operable from the keyboard. Opening or closing
feedback does not select or expand the owning section or write form data.

**Nested sections and implementation guidance (non-normative).** A parent
includes eligible errors in its descendant sections even if a child's indicator
is disabled or its content is unmounted. Count each matching error entry once
within a container, even when multiple controls or child sections cover its path.
Do not simply sum child counts: their covered errors may overlap. An error can
correctly contribute to both a parent indicator and a child indicator.

An implementation can cache bound scopes by UI-schema identity and share an
error-presence index across containers, keyed by validation-result identities.
Parent and child presence checks remain independent and may short-circuit on
the first matching scope. Explicit counting scans eligible errors against the
container's scopes. No additional validation run is needed.

A proposed optimization is to cache underlying presence results by UI-schema
identity, current data path, and validation-result identities, combining direct
bindings and child results with boolean OR. Such reuse must be independent of
component mounting and indicator visibility, include additional errors, honor
validation visibility, and invalidate when relevant inputs change. Benchmark
before introducing this bookkeeping. Counting may instead reuse sets of matching
error entries, provided overlaps are not counted twice. These are suggestions,
not required algorithms: implementations may use more efficient or more correct
approaches that preserve the specified semantics.

Scope collection includes scoped `ListWithDetail` elements as well as Controls.
A nested `scope: "#"` refers to the current data path without an extra separator.
**Deliberate boundary: bound data, not inferred editor coverage.** Structural
containers aggregate through bound scopes, including hidden descendants. The
broader proposal to narrow these scopes by resolving actual editor layouts is
deferred; its absence is intentional, not an oversight.

Indicator aggregation does not independently resolve the `uischemas` registry,
invoke renderer selection, or inspect mounted controls to infer which fields can
be edited. Repeating resolution could disagree with the renderer's selection
because resolution depends on the schema, path, registry order and host context.
It also duplicates resolution work, introduces recursive-layout/cycle handling
and more cache-invalidation inputs, and makes correctness harder to preserve.
Inspecting mounted controls would additionally miss inactive or unmounted tabs.
These are correctness and performance risks, not a claim of measured overhead.

For example, a container containing a Control bound to `contact` includes eligible
errors under `contact`, even if a registered editor exposes only `contact.email`.
An error in `contact.phone` still belongs to the parent indicator. Containers
inside the selected registered layout aggregate their own descendant scopes;
they do not narrow the ancestor's coverage. Thus an aggregate marker does not
promise that every reported error has an editor in the currently selected view.

Label-cell filtering is a limited, separate rule: it examines Control scopes in
an explicitly supplied detail layout. It does not resolve registered/generated
layouts to infer coverage and must not be treated as a general container algorithm.
Any future editor-coverage design would need a reliable shared resolution contract
and performance evidence before replacing the bound-scope behavior.


**Resolution order:** the element's own `options.showValidationIndicator` →
global `config.jsonformsExtended.showValidationIndicator` → the container
type's default. An explicit `false` at a more specific level overrides `true`
at a less specific one.

**Defaults differ per container type, deliberately:**

| Container | Default | Why |
| --- | --- | --- |
| Array toolbars (table, expandable items, list-with-detail, data grid) | `true` | Matches the existing "show unless hidden" convention for array summaries |
| Array item header | `true` | Item error indication is already required |
| Tuple complex-position summary | `true` | Already required |
| Group | `false` | No indicator existed; a `true` default would change every existing form's appearance |
| Category, tab and step headers | `false` | As above |

A single uniform default would either remove an indicator that is required, or
add indicators to every Group and tab in every existing form. An author who
wants uniformity sets the option once in global config, which is the case this
option exists to serve.

**Applicability.** Any container that renders a header, label row or
navigation entry capable of carrying an indicator. It does **not** apply to
ordinary Controls, which follow the shared control error presentation, nor to
layouts without a header, which have nowhere to put it and MUST NOT grow one.

**What belongs to a container.** An error belongs to a container when its
normalized instance path identifies a descendant of that container's data
scope, **by path segment, not by textual prefix**: `employees.10.name` MUST
NOT count as an error for `employees.1`. For a structural container with no
data scope of its own, resolve each descendant Control's scope in the current
data context — the same resolution the data-presence indicator uses. Mapped
additional errors participate on the same terms as schema errors.

**Setting it to `false` hides only the aggregated indicator.** It MUST NOT
remove or hide the container's **own** errors, hide field-level error text on
descendants, change validation execution or form validity, or affect array
restrictions, mutation guards or any data.

**Hidden descendants count.** Hiding an element preserves its data and does not
exempt it from validation, and eligible errors must remain discoverable
without forcing hidden controls visible merely to show them. An indicator on
the enclosing container is one of the few places such an error can surface.

**Interaction with display policies:**

- Under a validate-and-hide mode, schema errors are hidden from ordinary
  control presentation and the indicator follows; it does not reveal them.
  Under a no-validation mode there are no computed schema errors to aggregate.
  Host-supplied additional errors remain available in all modes.
- The indicator summarizes displayable section errors independently of a
  descendant Control's pre-touch text filter. It can show a quiet navigation cue
  before the Control has been touched, while inline required-field feedback
  remains hidden until blur.
- A locale change refreshes the accessible name and any count without a data
  edit.
- A shown count counts the errors the indicator is permitted to represent
  after validation-mode filtering, not the raw validator error count. A
  Control's pre-touch text filter does not reduce the section count.

For arrays, `hideArraySummaryValidation: true` also suppresses the child-error
summary. If it and `showValidationIndicator` are supplied together, either request
to hide wins. Neither hides the array's own error explanation.

#### Object and array cell summaries

Compact object and array cells MUST expose eligible errors on the cell value
and its descendants beside the summary, even while the detail editor is closed.
This is cell-level validation feedback, separate from an enclosing collection's
header indicator. Suppressing that header indicator does not suppress cell
feedback. A single-error tooltip and multi-error summary interaction can
provide the explanation, including a localized error count in the expanded
summary. A permanent numeric badge beside the cell is not required.

For example, when `rows[0].contact.city` is required but missing, the Contact
cell in row 1 shows an error indicator. An Experience array cell aggregates
errors from its items. Use normalized control paths, including relocation of
`required` errors to the missing property, and match complete path segments:
errors in row 10 must not appear on row 1. Include mapped additional errors and
follow the validation display policies above. Opening details shows the
individual field errors; the compact indicator does not replace those messages.

Object-valued cells using `oneOf`, `anyOf`, or `allOf` follow the same rule.
Include errors on the composition itself as well as eligible descendant errors;
for example, a oneOf value matching two alternatives still needs an indicator
even if neither alternative has a field error. Detail dialogs dispatch the
composed schema through the normal renderer registry. The container-validation
example includes invalid and valid rows for all three combinators.

Keep the summary or scalar editor and its error indicator on the same line.
Reserve space for the indicator rather than wrapping it below the control.
Object/array cell renderers provide this feedback,
including when those cells are hosted by AG Grid.

### 8.4 Computing container indicators

This is specified because the obvious implementation does not scale and the
correct one is also the fastest.

**Never scan the error list per container.** That is O(containers × errors) on
every render. Measured over 242 containers in an 880-field form, a per-container
scan costs 3.7 ms at 200 errors and 9.0 ms at 1000 — over half a frame — while
an index stays at 0.067 ms and 0.334 ms.

**Build an ancestor index once per validation revision.** Use exact segments
or [JSON Pointer](https://www.rfc-editor.org/rfc/rfc6901) internally.
For `/emergencyContact/phone`, index the root (empty string),
`/emergencyContact` and `/emergencyContact/phone`. Preserve validator
instance paths. When an error is attributed to a missing or additional
property, append that exact property as one escaped segment. Count a
displayable error once per covered container, even with overlapping bindings.

`/a.b` differs from `/a/b`, `/` from the root and `/employees/10` from
`/employees/1`. Resolve numeric tokens in their parent object or array.
Apply the same lossless addressing to mutations and lookups while retaining
public JSON Forms scope and path contracts. When core has already lost
boundaries, do not infer them by splitting dots. Document limitations,
avoid ambiguous writes and report unresolved errors at a known ancestor.

Share indexes within a form for unchanged inputs. Invalidate on relevant
error or display-policy changes. For scope-less containers cache static
discovery, then resolve effective bindings for the current occurrence,
including registered details and conditional or overlay changes (§11.7).
Do not assume authored object identity establishes runtime identity.

### 8.5 Runtime expansion is not UI-schema state

Runtime expansion MUST NOT mutate the UI schema. A renderer initializes
expansion from the effective `collapsed` option and synchronizes when that
boolean changes, including changes from §11 resolution in an enabled
overlay implementation.

Header interaction may change local expansion between those updates.
Unrelated re-renders, or replacement UI elements carrying the same effective
boolean, MUST NOT reset the user's local expansion.

Dynamic resolution of `collapsed` is **one-way**. Header interaction does not
write back to the source property: after the bound value becomes true the user
may reopen the Group locally while it remains true, and a later change of the
effective boolean synchronizes expansion again. The header remains an
accessible disclosure control reflecting the current local state.

Undefined resolution falls back to the ordinary static value; an absent
effective `collapsed` defaults to false. **A non-boolean value, including
`null`, is invalid and produces a configuration diagnostic.** Ignore that
candidate and continue with the next applicable boolean. A failed or generically invalid overlay retains the accumulated setting
under §11. A successfully resolved string or null replaces the local
setting, so skip that level and consult the applicable config defaults. Never coerce
strings or numbers to booleans. Disabling dynamic resolution leaves ordinary static
values, subject to the same synchronization behaviour.

### 8.6 Categorization

Category headers use the data-presence rules in §8.2. An explicit Category
`options.showDataIndicator` overrides `config.jsonformsExtended.showDataIndicator`.
The default is false. When both validation and data-presence markers are
visible, the data marker follows the validation marker in reading order.
Apply this placement in tabs, steps, and accordion headers.

Ordinary Categorization selects tabs without a variant.
Expose the selected tab and its visible panel to assistive technology. In
horizontal navigation, Left and Right follow visual order. In vertical
navigation, use Up and Down. Move among visible headers only and keep
keyboard focus reachable when the header strip scrolls. Support either
automatic panel activation or explicit activation from the focused tab.
On web hosts, follow the [ARIA tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)
for the tab list, sequential focus and panel relationships. Make an active
panel a sequential focus stop when it has no focusable content or its first
meaningful content cannot receive focus. If its first meaningful content is
already focusable, Tab can go directly to that element. Users can continue
through or past the panel without changing the selected category.
If the active panel disappears while focus is on it or inside it, move focus
to the newly selected visible tab. A visibility change must leave focus
alone when the user is outside the categorization.

| Option | Default and behaviour |
| --- | --- |
| `variant: "stepper"` | Ordered step presentation |
| `variant: "accordion"` | Vertically stacked disclosures, one open at a time |
| `showNavButtons` | False when absent; true shows Previous/Next actions for the stepper |
| `vertical` | False when absent; true requests vertical category or step presentation |
| `initial` | Optional direct Category `name`; fallback below |

`vertical` is the single Categorization orientation encoding.

Resolve enabled and readonly state at both the Categorization and its
active Category before rendering the Category's children. Apply the
permission precedence in §15.1. A disabled Category disables its editors.
An effective readonly state blocks mutations and allows inspection in
separate readonly mode. Category navigation and disclosure remain available
for inspection, including when all category content is readonly.

Previous and Next operate on **visible** categories and stop at the first and
last visible one. Visibility rules MUST NOT leave navigation pointing at a
hidden or missing category. Hiding the navigation buttons does not itself
require linear navigation or disable header navigation. **Neither stepper
presentation nor `showNavButtons` implies any requirement to validate the
current step before moving.** These actions change runtime selection, not form
data and not the UI schema.

When a horizontal stepper scrolls, bring the selected step header into view
on initial selection and after Previous or Next. Show its complete label and
step marker when they fit within the navigation viewport. Scroll the header
strip without also moving the surrounding form solely to reveal the header.

`options.initial` references a direct Category `name`. Sibling names SHOULD be
unique. Check for ambiguity among authored direct siblings before applying
visibility. Diagnose an ambiguous initial reference and treat it as missing.
For initial selection, a missing or unavailable target falls back to the first
visible category, when one exists. The author diagnostic identifies the
reference problem without claiming a category opened when none is visible.
It is reported to the author and stays out of the end user's form.

### 8.7 Container visibility and hidden children

A container's own visibility follows its rule and the applicable rendering
context; it is **not** inferred from how many descendants are visible. A
hidden ancestor suppresses its subtree even where a descendant's own rule
would show it.

A rule on a child hides only that child. To hide a whole Category, put the
rule on the Category element. A Category needs no data scope of its own; its
rule evaluates in the current rendering context.

Hidden immediate children consume no layout space or gaps. **A visible Group
or Category retains its heading, container presentation and navigation entry
even when all its children are hidden.** Such containers MUST NOT be hidden
automatically, and no "hide when empty" option is introduced — this also
preserves categorization for presentation-only sections with no data-bound
controls.

When the selected category becomes hidden, select an available visible
category per the navigation contract. If none remain visible there is no
active category and no stale active panel. A visible but empty category
remains eligible for selection. Visibility and navigation changes preserve
data and do not suspend validation.

### 8.8 Accordion categorization

Matches a Categorization with direct Category children and
`variant: "accordion"`; this explicit match takes precedence over the generic
Categorization renderer. Selection has no JSON Schema type requirement, no
Control scope and no array binding — categories are structural sections and
may contain unbound content or be used with an empty data object. Expandable
array item forms remain a separate, data-bound presentation.

**At most one visible category is open.** Initially open the one named by
`initial`, otherwise the first visible one; an unavailable target produces a
diagnostic. Opening another closes the previous one. Activating the open header
closes it. An explicit all-closed state persists through unrelated updates. If
an active category becomes hidden or is removed, open the first remaining
visible one; when none are visible, no panel is open. **Preserve the selected category's identity across reordering.**

`initial` sets initial selection only. Expansion is runtime UI state and
modifies neither data nor UI schema. Closing a category preserves its data and
validation.

Track a unique authored name when available, otherwise the surviving
runtime occurrence. Names remain optional. If a replacement leaves active
identity ambiguous, use the same fallback as removal.

When the effective `collapsed` setting changes to true, remember the open
category by identity and close all panels. The visible headers remain
available. On a change to false, keep an already open visible panel or
restore the remembered category if still present and visible. Otherwise
open the first visible category, or none if all are hidden. Never replay
`initial` on this transition. Reordering must preserve the remembered identity.
Discard it on removal, ambiguous replacement or when the instance ends.

A manual selection supersedes the remembered choice. A manual close clears
it and survives unrelated updates. With no remembered choice, an explicit
transition to expanded uses the first-visible fallback. Keep this state
local to the mounted accordion occurrence, including within repeated rows.
Hiding the whole accordion by a rule is a separate visibility operation (§8.7).

Accordion expansion uses `options.collapsed`, then `config.jsonformsExtended.accordion.collapsed`, then `config.jsonformsExtended.collapsed`; the default is false. Without an explicit `initial` selection, true starts all panels closed. Explicit initial selection takes precedence on mount. Changing the effective collapsed setting updates expansion; unrelated updates preserve user selection. Tabs and steppers ignore collapse settings.

Accordion panels are stacked vertically; the `vertical` orientation option and
the stepper-only `showNavButtons` do not alter this presentation.

## 9. Internationalizable text

```json
{
  "type": "Label",
  "text": "Welcome, {firstName}",
  "i18n": "profile.welcome",
  "options": {
    "interpolate": true,
    "markup": "plain",
    "textParams": { "firstName": "there" }
  },
  "$dynamic": {
    "options": { "textParams": { "firstName": { "bind": "data.firstName" } } }
  }
}
```

Use `textParams`, never action `params`. `interpolate` defaults to `false`;
`markup` is `plain` or `markdown`, default `plain`.

Static `textParams` and expression evaluation work **even when dynamic
resolution is disabled**; only the dynamic namespaces are gated, and only a
parameter's value can reach them (§9.1).

### 9.1 One expression language, and two scopes

Placeholders are **expressions** in the existing text-interpolation profile.
The experimental §11 overlay profile does not change that profile. A single `{` opens a placeholder,
`{{` emits a literal `{`, `}}` emits a literal `}` — which is inverted from
the most widely known templating convention, so `{{data.firstName}}` is
literal text and an implementation SHOULD warn when it sees that shape.

Text continues to use this interpolation language and its failure behavior
(§9.5). Proposed §11.5 `template` leaves share the brace escaping convention,
but restrict substitutions to paths; they are not a replacement for message
interpolation. Do not reinterpret existing text expressions as restricted paths
or silently enable overlay expressions through the interpolation gate.

**The text and the parameters see different things, and that is the point.**

| | may reference |
| --- | --- |
| a `textParams` **value** | `data`, `item`, `config`, `context`, subject to the interpolation gate; `locale` |
| the **text** | only the declared `textParams` |

The text scope MUST NOT inject `locale` or any other ambient variable. To
show the host locale, declare it explicitly, for example
`"textParams": { "language": "{locale}" }`, then use `{language}` in the text.
`locale` remains available to parameter expressions even when the interpolation
data-access gate is closed; this does not enable data namespaces. A parameter
may itself be named `locale`: `"textParams": { "locale": "{locale}" }` reads
the host locale on the right and exposes a declared parameter on the left.
Parameter evaluation does not read the text scope, so there is no self-reference.
Undeclared `{locale}` in text follows the unknown-variable diagnostic rule (§9.5).
Locale-aware formatting functions still use the active host locale (§9.3).
A parameter value containing exactly one placeholder and no surrounding text
retains the expression result's type. Interpolation with surrounding text or
multiple placeholders yields a string.

This replaces the earlier implicit text variable. Migrate existing messages by
adding an explicit parameter; renderers MUST NOT retain an undeclared-locale
exception in the canonical text scope.

A translated string MUST NOT be able to name a data path. `{data.customerName}`
written in the text resolves to nothing and is reported, however open the gate
is. The reason is translation, not security: a catalog that names data paths is
coupled to the schema, so renaming a field invalidates every translation in
every language, and a translator is shown a path instead of a name for the
thing being talked about. `You are subscribed to {product}.` is the unit of
translation; `product` is declared once, in the UI schema, where knowledge of
the data model belongs.

Expressions still work **in the text**, over those parameters. That is what
keeps a plural in the catalog, where each language writes its own
(`{seats == 1 ? "seat" : "seats"}`), rather than in the UI schema where only
the authoring language can reach it.

**Where an expression belongs follows from one test: does its shape differ by
language?**

| | belongs in |
| --- | --- |
| a plural or gender conditional | the **text**, because each language branches differently |
| reading data, looking a key up, formatting a number or a date | the **parameter**, because the call is identical in every language |

`{translate("plan." + data.plan)}` and `{currency(data.amount, "EUR")}` are the same
expression in English and in Bulgarian, so they belong on the right-hand side.
Put them in the text and every translator has to reproduce them correctly in
every language — and one who drops the `translate(...)` wrapper silently
renders the untranslated key. A catalog entry should carry the words and the
grammar, not the plumbing.

Evaluate substitutions once. Repeating, reordering or omitting declared
parameters in a translation is permitted. Never evaluate braces in a result
again, even when they resemble an expression, path or action.

Parameters see the namespaces and **not each other**; a reference from one
parameter to another would need an evaluation order and a cycle check for a
capability an extra parameter already covers.

`interpolate` governs the whole feature: with it, the text is a template and
parameter values are expressions; without it the text is literal and
`textParams` are inert. A parameter value with no placeholder is simply a
literal, so static parameters need nothing extra.

An expression MUST NOT be able to act: no assignment, no statements, no host
function calls beyond those the implementation registers (§9.3), and
own-property lookup only. The binding path grammar in §11.3 is narrower than
the expression grammar: it forbids operators and prototype-related path segments.
CEL may read an explicitly owned JSON key named `constructor` without accessing
an object prototype (§9.7). An implementation whose
evaluator satisfies this needs **no script-evaluation gate**, because there is
nothing to execute. One that compiles expressions into host code does need it,
and is gated like a template engine (§13).

### 9.2 Plural and gender in CEL

An expression language is not a message format, and the difference is a real
cost that a specification should name rather than hide.

**Plural and gender selection are written as a conditional:**

```
{seats} {seats == 1 ? "seat" : "seats"}
```

This English example assumes nonnegative whole counts. Even languages with
two categories differ on zero and decimals. Translate the entire sentence so
each language can supply its own condition and word order. See the
[optional ICU catalog profile](#910-optional-icu-messageformat-catalog-profile).

The canonical expression profile is CEL. ICU message patterns are not part of
this profile. A host offering another message system must identify it as a
separate extension; it cannot interpret canonical expressions differently.

### 9.3 Locale-aware formatting is supplied as functions

A locale decides more than which words are shown. `148.5` is `148,50 €` in
German and `€148.50` in English; `2026-10-01` is `Oct 1, 2026` in English and
`1.10.2026 г.` in Bulgarian.

An implementation MUST make locale-aware number, currency and date formatting
reachable from an expression, and SHOULD do so as **functions the author
calls** rather than by formatting values implicitly on their way into the
text. An implicit rule cannot tell a price from an order number, a year or an
identifier — it would render `2026` as `2,026` — and there is no way to opt
out of it. There is nothing to opt out of with a function.

These functions are part of the implementation's published contract: a
parameter expression containing `{currency(data.amount, "EUR")}` depends on them, and
removing one breaks that string in every language.

A date-only value is a **calendar date**. Formatting it in the viewer's time
zone renders the previous day for readers west of the meridian, which is a
one-day error that appears for some readers only; such a value MUST be
formatted as UTC.

Numeric formatting MUST accept both CEL `int` and `double` values. In
particular, JSON data numbers and integer-valued literals or computations MUST
not require different authoring expressions. The portable signatures are
`number(int|double): string`, `number(int|double, int): string`,
`currency(int|double, string): string`, and `percent(int|double): string`;
`int|double` denotes two separate overloads. The second `number` argument fixes
both minimum and maximum fraction digits. CEL integer precision MUST be retained
until formatting, including values outside JavaScript's safe integer range.
For a currency with an ISO 4217 minor unit, use its fraction digits for both
numeric overloads. The formatting locale controls digits, separators and
currency symbol placement. See [ECMA-402 CurrencyDigits](https://402.ecma-international.org/13.0/#sec-currencydigits).

The temporal functions `date`, `time`, and `dateTime` MUST also accept CEL
`google.protobuf.Timestamp` values, including a value produced by
`timestamp("2026-10-01T12:30:00Z")`. A JavaScript host may supply its `Date`
representation of that type. Format timestamps as instants in the viewer's time
zone, using medium date, short time, or both respectively. The string overloads
keep their existing calendar-date, clock-only, and timestamp semantics. This does
not introduce numeric epoch overloads: a number's units cannot be inferred from
its CEL type. Unparseable temporal values follow the expression-failure policy.

### 9.3a Portable URL-component and date-time helpers

Hosts evaluating the canonical CEL text-expression profile MUST expose these
case-sensitive signatures, including hosts consumed through HTML or JavaScript.
They are registered CEL functions, independent of JavaScript globals.

| Signature | Behavior |
| --- | --- |
| `encodeUriComponent(string): string` | Encode a single URL path segment or query value using the UTF-8 percent-encoding semantics of JavaScript `encodeURIComponent`. Encoding is locale-independent. |
| `dateTime(string): string` and `dateTime(google.protobuf.Timestamp): string` | For an RFC 3339 date-time with `Z` or an explicit offset, format its instant using the active form locale, a medium date and a short time in the viewer's time zone, equivalent to `Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' })`. |

`encodeUriComponent` MUST encode reserved delimiters such as `/`, `?`, `&`, `#`,
and `=`, spaces as `%20`, and a literal `%` as `%25`. It MUST retain the same
unescaped characters as `encodeURIComponent`, including `!`, `~`, `*`, apostrophes,
and parentheses. It does not detect previously encoded text: `a%2Fb` becomes
`a%252Fb`. An unpaired UTF-16 surrogate fails the expression. The CEL overload
accepts only strings. A numeric argument fails overload resolution. Use
`encodeUriComponent(string(id))` when CEL's conversion yields the required
identifier text. Keep identifiers whose exact spelling matters as strings.

For example, with declared `name` and `id` text parameters:

```md
[{name}](#/users/{encodeUriComponent(id)})
```

Component encoding MUST NOT replace the substitution escaping in §9.4 or the
resolved-destination URL policy in §12. Parentheses and apostrophes left by
component encoding still pass through the renderer's normal markup escaping.
When substituting the result of an explicit `encodeUriComponent` call into a
destination, preserve its percent escapes through the markup escaping step.
An unencoded literal `%` in an ordinary substituted component still requires
encoding. The complete resulting destination remains subject to URL policy.
When one expression supplies the entire link destination, preserve its URL
structure through markup escaping and apply the policy to that complete URL.
For `[{member}]({url})`, an allowed `https://` destination retains its scheme;
a disallowed `javascript:` destination is refused. An expression inserted into
a larger authored destination instead supplies a URL component. Verify both
forms independently, including with text-parameter markers enabled.

`dateTime` preserves the instant represented by an offset; equivalent timestamps
MUST render identically for the same locale and viewer time zone. Switching the
form locale re-formats the value. The viewer's zone is a host environment input,
so adapters MUST control it when comparing acceptance output across platforms;
localized strings may also vary with locale-data versions. Use `date` for calendar
dates and `time` for clock-only values. Values the formatter cannot parse, wrong
CEL argument types, and encoding errors follow the existing expression-failure
policy in §9.5. They MUST NOT take down the surrounding form.

The JSON cases in `conformance/cel-helpers.json` are portable adapter inputs,
not evidence of execution by a renderer.

### 9.4 Substitution, escaping and order

**Pipeline:** effective `textParams` → translation and message lookup →
expression evaluation → escaping → safe markup rendering.

The last two are ordered and both are required when the result will be parsed
as markup:

- **Substituted values MUST be escaped before parsing.** A value containing
  `[click](javascript:…)` renders as those characters, never as a link.
- **Only the substituted values are escaped**, never the surrounding text. The
  author's own markup has to keep working, and escaping the finished string
  breaks it.

Escaping after parsing is too late; escaping everything is too much. An
implementation that cannot distinguish the two has not split the template into
literal and expression segments, which is the structure this requires.

Escaping means protecting the value as literal content in its actual
position. A parser can isolate substitutions as opaque tokens before
parsing and insert text into the resulting tree. A fixed punctuation list
alone cannot ensure that a substituted entity, newline, list marker,
reference definition, autolink or code delimiter stays literal. Preserve
authored formatting around substitutions in text, code and link labels,
including punctuation and legitimate bidirectional text. Substitutions
cannot supply markup structure, attribute names or reference identifiers.
Line breaks inside a substituted value remain text within the authored
heading, paragraph, or emphasis. They do not end that construct or start
a new Markdown block.
Within authored code spans and fences, substituted backticks and line
breaks are code text. They cannot terminate the authored code construct.
Diagnose unsupported positions and render safely as plain text.
Keep reference identifiers literal in both definitions and links, including
shortcut and collapsed references whose visible label also identifies the
target. A full reference with an authored identifier may interpolate its
visible label.

In authored link and permitted image destinations, resolve only the URL
value. Apply §12 component encoding where required, then check the complete
destination against policy. Keep a complete authored URL parameter intact
for that check. Never let a closing parenthesis or quote escape the
destination into surrounding syntax. Sanitization remains independently
required (§10).

A reference definition can place its destination on the next line, including
inside a supported blockquote. Apply the same whole-URL and component
handling there, including when the authored document uses CRLF line endings.

### 9.4a Styling named substitutions

`options.textParamSpans` is an optional boolean on a Label. Resolve its effective
value from the Label's own option, then
`config.jsonformsExtended.markup.textParamSpans`, then `false`. Explicit local
`false` overrides a host default of `true`; local `true` enables markers even
when the host default is absent or `false`. The host setting is a default,
not a permission gate. Omit the local option to inherit that default; a schema
validator MUST NOT insert a local `false` for an omitted option. This option
does not cascade from a parent layout to its descendants. As defensive handling
of unchecked input, a renderer MUST ignore a non-boolean local
`options.textParamSpans` and resolve the effective value as if it were omitted.

When the effective value is true, an HTML renderer implementing the capability
wraps each nonempty substitution of a bare declared parameter name in a
`span` with `data-text-param` equal to that name. This applies to interpolated
**Label** text only; it adds no requirement for Control captions, Button labels
or Link text. Neither this setting nor `options.part` enables interpolation,
Markdown or data access.

```json
{
  "type": "Label",
  "text": "{member} selected the {plan} membership.",
  "options": {
    "interpolate": true,
    "part": "membership-summary",
    "textParamSpans": true,
    "textParams": { "member": "Morgan", "plan": "Studio" }
  }
}
```

With the setting enabled, the text content can be represented as:

```html
<span data-text-param="member">Morgan</span> selected the <span data-text-param="plan">Studio</span> membership.
```

A host can use `[data-text-param="plan"]` to style the substituted plan name.
The attribute uses the declared parameter name, never its expression, data
path or resolved value. Set attributes through a safe attribute API or escape
them correctly when serializing HTML. Repeated occurrences receive the same
name; translated messages may reorder them without changing their names.
Expressions such as `{seats + 1}`, undeclared identifiers and escaped literal
braces receive no marker. Eligibility is determined from declared `textParams`
keys, not from whether an expression is a bare identifier. A declared parameter
named `locale` is eligible just like any other parameter; an undeclared
`{locale}` is an authoring error (§9.1), not an implicit substitution. Missing
or empty substitutions produce no span; rendered `0` and `false` are nonempty values. Existing failure
handling and diagnostics (§9.5) remain unchanged.

Markers MUST preserve text content, accessible reading order, link targets,
and all existing formatting and security decisions. They add no default style,
role, ARIA state or focus target. When the effective value is false, the renderer
MUST skip marker-specific processing, including any additional Markdown parse.
Changing either setting recomputes the effective value without changing content
or data; removing the local override restores the current host default.

For Markdown, retain §9.4's escape-before-parse order. Insert spans only around
substitution text in the parsed output, inside the author's formatting nodes;
`**{member}**` can produce a strong node containing the member span. Never
insert spans into attributes, including link destinations. A substitution split
across parsed text nodes may receive several spans with the same name.
Removing only these generated spans from the result MUST yield the same
rendered structure and text as rendering with the setting off. This includes
code, whitespace, punctuation, links and both Markdown profiles.

If the implementation cannot preserve that equivalence for a Label, it MUST
render that Label without parameter spans. This safe fallback is permitted even
with the switch on. Boundary-tracking techniques MUST NOT change Markdown
parsing, leak internal markers into displayed or fallback text, alter URLs
before §12 checks them, or remove characters belonging to the original content.
For example, `word**{member}**word` with a punctuation-leading value can change
emphasis parsing if a sentinel is inserted near a delimiter; emitting unmarked
content is preferable to changing the message. Native equivalents and no-op
fallbacks follow §5.7.

### 9.5 Absent data is not an authoring error

Two failures look alike and are not:

- **An authoring error** is wrong however the form is filled in — a name the
  text does not declare, a namespace that does not exist, a function that does
  not exist, a type mismatch. It MUST be reported.
- **Absent data is normal.** An optional field nobody has filled in, a missing
  list entry, an object not yet created: the expression is correct and the value is
  not there *yet*. It MUST render as empty text and MUST NOT be reported.

A form being filled in is mostly empty, so reporting absence would put a
developer-facing message beside much of a fresh form, and a diagnostic that
appears when nothing is wrong is one people learn to ignore.

The line is drawn at the **namespace**: the root of an expression must
resolve — `data`, `item`, `config`, `context`, or a declared parameter — and
anything reached *through* it may be missing without complaint, at any depth,
including an index past the end of a list.

Distinguish successful values (including null, false, zero, empty strings
and empty collections), missing valid lookups and evaluation errors at the
resolver boundary. Absence does not create a new CEL value or silently
coerce to null, zero or false. Preserve CEL presence, short circuit and
error semantics. A failed operation is not itself evidence of absence.
Typed bindings use §11.4's accumulated fallback. Guard optional fields in
authored expressions where the supported CEL subset permits it.

Text and templates still differ in what they do with the result:

- **Text** renders the rest of the string, the unresolved placeholder
  contributing empty text.
- **A `template` leaf** (§11.4) makes the **whole value** undefined, which
  falls back to the static value. A half-resolved `href` is a broken link, not
  a partial one.

An implementation MUST NOT throw out of either path. An expression resolving
to an object or a list has no text form; that is an authoring error, not
`[object Object]`.

### 9.6 Host functions are registered, never passed in

An expression may call only functions the implementation **registers**. A
function placed in `context`, or anywhere else in the data, MUST NOT be
callable — and SHOULD NOT even be readable.

This is what keeps §9.1's "an expression cannot act" true in practice. If a
callback in the data were callable, every host that exposed one would widen
the sandbox without meaning to, and the guarantee would depend on what each
host happened to put in `context` rather than on the model. It is also why
The interpolation `context` carries **values, not functions**.

Registering a translator is recommended, because a value out of the data is
often a key rather than a word — a plan or a status is the same string in
every language. With `translate` available, a catalog entry can localize such
a value itself, without the UI schema knowing the set of possible values.

### 9.7 A property named `constructor`

Any string is a legal JSON property name, including names that mean something
to the host language. An implementation MUST read such a property like any
other, and MUST NOT let its presence affect the readability of its siblings.

Worth stating because it is easy to fail by accident: an evaluator that
identifies a plain object by inspecting `value.constructor` is defeated by a
data property of that name, and typically rejects the **whole object** rather
than the one field — so an unrelated field becomes unreadable because a
sibling was called `constructor`.

### 9.8 Renderer-owned strings

**No renderer renders a user-visible literal in any single language.** Every
string a renderer produces *itself* — tooltips, dialog buttons, accessible
names, placeholders, empty-state text, index markers — resolves through the
form's translator with a documented default as its fallback.

This covers only strings the **renderer** owns. Labels, descriptions and
titles authored in the UI schema or JSON Schema have their own precedence
(element `i18n`, then schema `i18n`, then the path-derived prefix), and an
unbound element needs an explicit `i18n` prefix because none can be derived.

**Keys, not text, are the lookup.** A key is a dotted identifier in a
namespace. Looking a string up by its own English text makes the catalog key
change whenever the wording does, and gives translators nothing stable to key
against. A renderer set's complete default set SHOULD live in one place, so it
is enumerable and a missing translation degrades to a sensible default rather
than an empty element.

A portable locale catalog MAY spell a dotted key as one literal property or
as nested JSON objects. Resolve an exact own property first, then traverse the
dot-separated segments through own properties. The final value must be a string.
For example, `"static-text": { "English": "English" }` supplies
`static-text.English`; a literal `"static-text.English"` wins if both exist.
This lookup concerns catalog keys, never data paths.

**Interpolation belongs to the translator.** Core performs none: a default
like `Delete {name}` renders literally unless the translator substitutes. A
message showing a raw placeholder to the user is the symptom of a renderer
that skipped this.

**Always supply the default for a renderer-owned string.** A translator that returns `undefined`
for an absent key renders an empty control. A renderer MUST therefore pass its
localized default from §9.9 with each such lookup. Optional validation probes must preserve a missing result so that later fallbacks can run. For a CEL-interpolated Label return the translated template unchanged to §9.4 to avoid double substitution. For explicitly marked ICU catalogs use §9.10.

The same lookup applies to renderer-owned text supplied by a UI library, such
as the page-size control and the accessible names of icon-only pager buttons.
Use the active form locale and the framework's per-instance label hooks. A
translated wrapper label does not supply the accessible name of a nested button.

### 9.9 A missing translation falls back to the locale, then to the default

Resolve each key independently. A form catalog contains translations supplied
by the author or application. A renderer bundle supplies built-in messages
such as file actions and accessible names. For a renderer-owned key, the
host and renderer MUST apply **locale before source**.

1. Start with the requested locale. At each locale try the form override,
   then the renderer bundle for that same locale, using §9.8 key lookup.
2. If both miss, repeat for progressively less specific language tags
   following [RFC 4647 lookup](https://www.rfc-editor.org/rfc/rfc4647.html#section-3.4).
   Compare locale tags case-insensitively. Keep message keys case-sensitive.
   A partially populated bundle cannot stop lookup for a missing key.
3. Repeat for the host's fallback locale (English `en` by default), skipping
   already visited tags. Never select a sibling region or silently insert
   the platform's locale.
4. If no source supplies the key, use its documented default. Keep the
   requested formatting locale for dates, numbers and currencies.

For example, with `fr-CA` and the default fallback, look up each key in
this order.

| Locale | First | Second |
| --- | --- | --- |
| `fr-CA` | Canadian French form override | Canadian French renderer bundle |
| `fr` | French form override | French renderer bundle |
| `en` | English form override | English renderer bundle |

A Canadian French renderer message therefore wins over a general French
form override. A French renderer message wins over an English form override.
For authored text use only the applicable form sources and its authored
fallback. Preserve the key precedence in §9.8 and the separate validation
probe sequence, including intentional empty error messages.

A Label may omit `text` and a Category may omit `label`. Import either
element directly and resolve its authored translation key when present. A
missing translation uses the supplied string or empty text when that string
was omitted. A supplied fallback must be a string.

When a host sets a fallback locale, use that locale in lookup. The default
fallback locale does not become an additional candidate. For example, with
French as the configured fallback, a missing French Label translation uses
its authored string or empty text even if the catalog has an English entry.

Coordinate lookup in the locale-aware host integration. A renderer supplying
a default to the JSON Forms translator uses the best available bundle
message, then the documented default. The integration must preserve the
matched locale so a less specific form hit cannot mask that message. For
example, the host can merge the two sources at each locale before searching
less specific locales. No new UI-schema setting is needed. An opaque callback
that performs its own fallback cannot establish this ordering by itself.
Test with partial catalogs, with no form translator and after a locale change.
Format the selected message once. A missing optional validation probe must
remain missing. See the [locale cases](../conformance/localization.json).

Whether these bundles load synchronously or asynchronously is a family
decision, but strings that are on screen the moment a control mounts SHOULD
resolve synchronously: an asynchronous load shows one language and replaces it
in front of the user.

### 9.10 Optional ICU MessageFormat catalog profile

A host MAY supply a catalog explicitly identified as `icu-messageformat-1`.
This profile uses a portable subset of classic
[ICU MessageFormat](https://unicode-org.github.io/icu/userguide/format_parse/messages/).
It is separate from MessageFormat 2 and the default CEL text syntax.
The host pairs a locale and catalog with the profile identifier outside
the UI schema. Use a separate catalog for another dialect. No new UI
option or inferred brace detection is involved. Existing catalogs and
translator callbacks keep their current behavior.

A portable exchange record for a catalog has this shape. Hosts may keep
the same metadata separately from the message map. Only `messages` enters
key lookup. Keys and locale matching follow §§9.8–9.9.

```json
{
  "locale": "en",
  "profile": "icu-messageformat-1",
  "messages": {
    "review.matches": "{count, plural, =0 {No reviewers found} one {# reviewer found} other {# reviewers found}}"
  }
}
```

- Accept plain text, simple named arguments, cardinal `plural`, `select`,
  nested branches, exact nonnegative integer selectors and ICU `#` within
  a plural branch. Use classic ICU apostrophe quoting. Require a unique
  `other` branch and unique selectors per choice. Exact matches win before
  locale plural categories. Use the winning catalog's locale for grammar.
  Use the requested formatting locale for displayed numbers, including
  `#`. Preserve the catalog locale during cross-language fallback.
- For this baseline, names are ASCII identifiers beginning with a letter
  or underscore and continuing with letters, digits or underscores.
  Simple substitutions and `select` take strings. Plural counts take
  nonnegative integers up to 9007199254740991. Never coerce strings to
  counts. Offsets, ordinal or fractional selection, date or number skeletons,
  rich text, markup interpretation and custom formatters are outside this
  baseline. Advertise extensions separately.
- For a plain interpolated Label, evaluate declared `textParams` once
  under §9.1 and preserve their types. Only the selected ICU translation
  replaces the normal CEL **text** pass. A Label with interpolation off
  cannot activate a parameterized ICU pattern. For renderer messages the
  renderer supplies documented named arguments, including numeric `count`
  for count messages. Existing translator APIs may implement the profile.
  Keep validation probe precedence unchanged.
- Validate the pattern and names against the argument contract. Reject
  unsupported constructs, missing required values, incompatible types and
  unsafe access. Bound pattern size, nesting, work and output. On a failed
  or unsupported entry, diagnose without exposing values, skip the entry
  and continue §9.9 lookup. Use a safe authored or documented fallback
  in its own dialect when exhausted. Never parse a rejected ICU entry as
  CEL. Never process formatted output as a template, Markdown, URL or
  code. Treat angle brackets and braces in argument values as literal text.
- The editor preserves the original catalog and dialect through import,
  editing and export. When supported, show typed arguments, source locale,
  diagnostics and branch previews. Unknown dialects remain editable as
  source without execution. Verify [the portable cases](../conformance/icu.json)
  before claiming this optional profile. Record formatter and locale-data
  versions separately from renderer and editor evidence.

## 10. Markdown policy

The **basic** profile supports paragraphs and line breaks, bold, italic,
strikethrough, inline code, links, and ordered and unordered lists.

Use [CommonMark 0.31.2](https://spec.commonmark.org/0.31.2/) conventions
for the included constructs, plus [GFM](https://github.github.com/gfm/)
strikethrough and, in extended mode, tables. Links include reference links
and angle-bracket autolinks. A reference definition inside a supported list
or blockquote applies to the whole Markdown document. The first matching
authored definition determines the destination. Apply the URL policy to that
destination without falling through to a later definition on refusal.
Do not auto-link bare URLs or enable thematic breaks. Preserve hard breaks
and treat a soft break as ordinary whitespace.
Neither profile enables indented code blocks. These profiles
select grammar features and do not require an entire parser implementation.

Basic **excludes** raw HTML, images, media, iframes, tables, blockquotes,
headings and fenced code. An implementation MAY offer an extended profile
adding headings, blockquotes, tables and fenced code while retaining every
security rule below.

- All Markdown output MUST be sanitized **after** parsing.
- Markdown link targets MUST pass the URL policy (§12).
- Both portable Markdown profiles exclude images and raw HTML.

**No unsanitized markup may reach the page**, which is what the first rule is
for. An implementation whose parser exposes a token stream MAY build its
output from that stream directly rather than rendering to markup and
sanitizing; doing so satisfies the requirement, because nothing unsanitized is
produced. The set of elements that can be drawn is then an explicit allowlist,
and authored attributes other than link targets are dropped. Renderer-generated
`data-text-param` spans (§9.4a) are permitted without accepting raw HTML or
arbitrary attributes from authored text.

**Excluding a construct means excluding its grammar, not filtering its
output.** In a profile without headings, `# Title` renders as those
characters. Parsing the heading and then discarding the node consumes the `#`
and silently promotes the line to a paragraph, which hides an authoring
mistake instead of showing it. A caveat implementations should not promise
around: excluding one construct can leave its characters to a different rule —
with fenced code excluded, a fence is typically claimed by the inline-code
rule rather than surviving as literal backticks.

**The URL policy is authoritative for link targets.** Markdown parsers
commonly carry a scheme allowlist of their own. Where one does, it MUST NOT be
left in front of the URL policy: two checks in series make the effective
policy their intersection, so a host that widens `allowedSchemes` silently
gets nothing for the schemes the parser dislikes, and a target refused before
parsing produces no node and therefore no diagnostic. A refused target keeps
its text and loses its link.

### 10.1 Requesting markup, and being refused

`options.markup` is set on the element whose text it governs; it is an
**option**, never a distinct element type. An unknown option is preserved and
ignored (§1), so a renderer set without this capability still shows the text;
an unknown *type* renders nothing at all, and the same document would lose its
text entirely.

A request that cannot be honoured — an unknown `markup` value, or Markdown
switched off by the host — MUST report a diagnostic **and** still render the
text. This is deliberately unlike a refused template (§13.4), which renders its
diagnostic alone: a template is a program whose output is the content, while
text is the content, and is readable unparsed.

Markdown MAY default to enabled, unlike the gates of §12. Those admit
something that acts — a compiler, a data-path resolver, an inline payload that
bypasses the host's CSP. A profile-restricted parser admits only a grammar.

### 10.2 Typography

`options.typography`, defaulting to the host-wide
`jsonformsExtended.markup.typography` and then to `true`, controls whether
rendered text is wrapped in the host UI library's own text components so it
inherits the theme. It MUST be switchable, because those components carry
their own margins, which collide with a form's own spacing (§7). It governs
the wrapper only: turning it off still parses.

A library's text component MUST be told whether it is being handed block
content or a single run. One that renders a true `<p>` cannot wrap block
content, since `<p>` accepts phrasing content only.

### 10.3 Configuration

```json
{
  "jsonformsExtended": {
    "markup": {
      "markdown": { "enabled": true, "profile": "basic" },
      "typography": true,
      "textParamSpans": false
    }
  }
}
```

`textParamSpans` supplies the default for optional Label substitution hooks
(§9.4a). A Label's `options.textParamSpans` overrides it in either direction.
`part` remains local to each element (§5.7).

`profile` is `basic` or `extended`. An unrecognized value falls back to
`basic` without a diagnostic: a profile name is a host setting rather than an
authored one, so there is no author on the page to tell, and the safe
direction for an unknown one is the smaller grammar.

## 11. Dynamic values and path grammar

**EXPERIMENTAL — reference adapters implement this design; portable conformance is pending.**
This section consolidates the dynamic design and UI architecture discussions.
The overlay shape, retention of `bind`, and immediate replacement policy are
design decisions; the feature is not yet an approved portable runtime API or
current conformance requirement.
The published common and extended UI schemas and executable conformance
vectors still exclude this feature. Experimental TypeScript authoring types
are available without promoting the runtime contract. The separate
`jsonforms-dynamic-uischema.schema.json` checks experimental portable descriptor
syntax and is used for the catalogued dynamic playground asset; it does not
certify full runtime or lifecycle conformance. See [implementation status and remaining work](todo.md#experimental--dynamic-ui-element-overlays).
Existing Label interpolation and its `dynamicValues.enabled` gate remain separate.

### 11.1 Overlay shape and boundaries

Agreed shape: top-level `$dynamic` mirrors the UI element. Both an unconditional
object and an ordered array of `{ when?, overlay }` rules are supported by the
design. In either form, overlay keys target element properties: `src` updates an
Image source, while `options.width` updates its width option. `when` controls
whether an overlay applies; it does not restrict its targets to options. There
is no implicit options-only shorthand.

```json
{
  "type": "ImageView",
  "src": "/default.svg",
  "alt": "Organization logo",
  "options": { "width": 200 },
  "$dynamic": {
    "src": { "bind": "external.branding.logo" },
    "options": {
      "width": { "expression": "external.compact ? 100 : 200" }
    }
  }
}
```

```json
{
  "type": "Control",
  "scope": "#/properties/companyName",
  "options": { "readonly": false },
  "$dynamic": [
    {
      "when": { "expression": "data.personType == 'company'" },
      "overlay": { "options": { "readonly": true } }
    },
    {
      "when": { "expression": "external.canEditCompany" },
      "overlay": { "options": { "readonly": false } }
    }
  ]
}
```

Subject to §32.3, overlays can target UI-element properties including `type`, `scope`,
`elements`, `rule`, `i18n`, `name` and deeply nested extension keys. The current
element's own `$dynamic` is resolver metadata: strip it before dispatch and do
not allow an overlay to replace that same metadata. Descriptors on nested
UI elements remain for those elements' own resolution. A changed `type` or
`elements` value can replace the affected subtree; a changed `scope` changes
which data the effective renderer addresses. The editing lifecycle and inherited
permission rules in §11.7 still apply.

There is one own `$dynamic` key per authored UI element, never a recursive
search for dynamic blocks in arbitrary options. During overlay traversal, a
nested key named `$dynamic` is opaque metadata: copy it without evaluating its
descriptors or including its dependencies in the parent's environment. This
applies equally to children in `elements` arrays and object-valued UI-schema
slots such as `options.detail`, including custom extension slots. Only dispatch
of that nested object as a UI element activates its own metadata. Copy nested
metadata atomically, rather than merging fragments of two descriptor programs.
Trusted metadata may retain functions only under the explicit trusted profile.

Do not introduce generic `visible` or `enabled` properties through this proposal:
JSON Forms rules continue to control visibility and enablement. An overlay may
overlay the authored `rule` using the ordinary deep-merge rules, or replace it
atomically with a descriptor such as `{ "literal": value }`. Use replacement when changing condition
shapes (for example AND to a schema condition), to avoid retaining obsolete keys.
The effective rule still goes through ordinary
JSON Forms rule evaluation; `$dynamic` does not directly set visibility. An effective
`readonly: false` follows §15.1 exactly like a static option. It cannot
override the form-wide lock, a read-only rule decision or a disabled ancestor.
The same option can override a later schema or inherited read-only annotation.

Unlike the older proposal, allow `options.variant` when integration proves that
resolution precedes normal renderer selection. A changed selection can remount an
editor under the immediate replacement policy in §11.7. Unchanged selections must
retain component identity. Layout presentation options may change through their
existing canonical paths; overlays do not invent a second sizing vocabulary.

### 11.2 Value descriptors and trusted functions

Recommended portable leaves:

| Descriptor | Meaning |
| --- | --- |
| `{ "bind": "external.branding.logo" }` | Restricted path lookup, retaining the value's type. |
| `{ "expression": "external.compact ? 100 : 200" }` | Typed computation using a defined CEL profile. |
| `{ "template": "/assets/{data.imageId}.svg" }` | String interpolation using the restricted path grammar. |

Each `bind`, `expression` or `template` descriptor has exactly one recognized
key with a string value. A `literal` descriptor instead accepts any JSON value.
An authored nested object is a patch: recursively add/update its supplied keys
and retain unspecified keys. A descriptor result (`bind`, `expression`, `template`,
`literal`, or an opted-in trusted function) is a complete value: install it at
that target without merging old object keys. Check the complete result for generic JSON safety before
installation; invalid results preserve the accumulated fallback. `literal` copies
its payload without interpreting descriptor-shaped descendants. Nested UI elements'
own `$dynamic` metadata remains available for their later dispatch. There is no
separate replacement keyword. This distinction is generic, including
`rule.condition`, `options.detail` and custom extension objects.
Literal strings remain literal. Never interpret arbitrary strings as JavaScript.
The design retains `bind` alongside CEL expressions and templates.
Descriptors can occur in nested objects and array entries. Use
`{ "literal": value }` to preserve descriptor-shaped data, for example
`{ "literal": { "bind": "ordinary data" } }`. The escaped value is copied as
JSON without interpreting descriptor-shaped descendants. The authoring schema
still checks the syntax of an own `$dynamic` on nested UI-element-shaped objects
(objects with a string `type`), including inside literal payloads. This is a
static metadata check, not descriptor evaluation or target-option validation.
Objects without that UI-element shape remain opaque data with respect to
`$dynamic`. Runtime activation still occurs only at a UI-element dispatch. An object with a
recognized descriptor key and other keys is ordinary data. A one-key descriptor
whose value has the wrong type is invalid rather than silently treated as data.

Trusted TypeScript authoring may additionally use synchronous function leaves
and boolean-returning conditions. Functions and JSON descriptors may coexist in
that local profile; functions are not serializable portable JSON. Reject promises,
never compile function strings, and do not infer trust from a JSON feature flag.
The trusted profile requires an explicit in-process opt-in; portable JSON never
enables callbacks.
Typed helpers should share option contracts across ports; framework lifecycle
adapters need not share implementation code.

CEL is the preferred expression language, not a selected TypeScript dependency.
Its [language specification](https://github.com/cel-expr/cel-spec) defines portable
expression semantics. Selecting a library still requires compatibility and cost
checks. The experimental example profile requires CEL presence checks (`has`),
equality/inequality for strings, booleans and null; integer ordering comparisons
(such as `size(errors) > 0`); boolean conjunction and negation; conditional
expressions; string and safe-integer literal results (such as `? 8 : 24`);
and `size` on lists.
An absent map member makes `has(data.name)` false; an explicitly present null
makes it true. Direct access to an absent member fails that descriptor rather
than producing null. Null, empty string, false and zero remain distinct values.
Failed expressions preserve the accumulated fallback (§11.4). The playground
uses only this profile. Additional CEL functions and collection operations require
adapter documentation and compatibility tests before being claimed portable. Do not substitute JavaScript truthiness or numeric semantics. No host
methods, network access, writes or arbitrary callbacks are exposed to portable
expressions. Bound input, compilation cache and evaluation work. CEL integer
results become JSON numbers only when they are safe integers. An out-of-range
integer fails its target without rounding or forwarding a `bigint`.

### 11.3 Environment and path grammar

Recommended explicit environment:

| Root | Proposed meaning |
| --- | --- |
| `data` | Full form document, including in nested/detail renderers. |
| `item` | Current data at the nearest enclosing array-detail occurrence; missing outside such a detail. |
| `value` | Value at the authored Control scope at the start of evaluation; missing for unbound elements. A scope overlay does not change `value` during that evaluation. |
| `path` | Current dispatcher data path, using the adapter's documented encoding. |
| `locale` | Current locale. |
| `external` | Immutable host-exposed values; the reference integrations receive them through `external`. |
| `config` | Permitted application configuration, excluding `jsonformsExtended`. |
| `errors` | Read-only current core schema-validation errors. Additional host and editor-owned errors remain outside this initial portable root. |

Sections 31–32 define separately gated extensions for scoped consumers.
Section 33 uses a separate host registration for remote collection providers.
This is an environment contract, not unrestricted access to FormContext.
Recommend `external` for new host bindings. Label `context` bindings use the §12 gate and §3 projection.
The reference integrations expose `external` as
`context.external` to templates, including TemplateLayoutRenderer. Replacing the
host-owned external object updates both environments without changing form data.
Only external values are exposed: activation and trusted-function settings are
not copied into template context. `settings` is a playground convention, not a
reserved or required namespace; hosts may use keys such as `branding` or `session`.
Where the host API also accepts `context.external`, a defined
`external` takes precedence, including an empty object; omitting it or
setting it to undefined restores the host context value. Neither source is mutated
by the bridge. Template security and the interpolation gate remain unchanged.

Keep UI navigation state in host-owned `external` initially. The resolver reads
snapshots and never writes back. A separate mutable `state` API is deferred.
For workflow panels, preserve a preferred stable section ID separately from the
currently available fallback section; fallback does not overwrite preference.

Restricted `bind` paths retain dot/bracket access, numeric array indexes, quoted
literal keys, and string/array `.length`, for example:

```text
data.customer.name
data.items[0].price
data.metadata['field.with.dots']
external['help host']
locale
```

Own-property lookup only; reject `__proto__`, `prototype` and `constructor` at
every path/merge depth. No calls or operators in `bind`. Computation belongs in
`expression`. Do not pass host objects with getters, methods or mutable capabilities
into the portable environment. Missing data is distinct from JSON null; absence makes a direct expression lookup fail, while CEL `has` returns false
for an absent map member and true for a present member, including null.

### 11.4 Evaluation, merge and fallback

Recommended evaluation algorithm:

1. Start each evaluation from the original static element, not the prior result.
2. Evaluate rules in order against one immutable environment snapshot. Rules do
   not observe earlier overlays. Omitted `when` means true; otherwise require a
   boolean literal, CEL result or trusted-function result. False skips the rule;
   a missing, non-boolean or failed result skips it with a diagnostic.
3. Resolve matching overlays and merge valid results. Later matching values
   win. Resolution is independent of UI-element field names: any key can be
   overlaid except the current element's own `$dynamic`, `$resources` and
   `$resourceActions` metadata and the protected targets in §32.3. The selected
   renderer or UI-schema validator owns the meaning and applicability of each
   effective field. Reject unsafe keys, getters, functions, cycles and values
   outside JSON rather than forwarding them to a renderer.
4. Recursively merge authored plain objects; replace arrays as whole values.
   Install descriptor results as complete values, including objects: no old
   target keys survive. Check descriptor results and array replacements for
   generic JSON safety as complete units before installation. If a descriptor
   anywhere in a replacement array fails or is missing, retain the entire
   accumulated array.
5. A missing/undefined, failed or generically invalid value preserves the value
   accumulated **in this evaluation**. Generic invalidity includes malformed
   descriptors and unsafe or non-JSON results from step 3. It does not retain a
   previous evaluation's successful result. JSON null, false, zero and empty
   strings are forwarded as values; whether a target accepts them is decided by
   the selected renderer or UI-schema validator. There is no deletion operator
   in v1.
6. Strip only the current element's `$dynamic` before dispatch, preserving nested
   children's descriptors for their own resolution. Never mutate authored schema,
   form data or external context.

Unknown static and dynamic extension fields survive resolution. No central
allowlist or registration is required to forward an element key or option.
Renderers remain responsible for interpreting and validating effective fields;
generic resolution cannot certify that a custom value is semantically valid.
Except for the structural Control scope check in §11.7 and the pre-install
target check in §32.3, a renderer's semantic rejection does not cause the
resolver to restore a prior overlay or static value. The renderer follows its
ordinary invalid-field behavior
and reports a diagnostic where its contract requires one. Apply existing URL,
markup, validation and permission policies after resolution as for static values.
Failure diagnostics identify the element, rule
and target without exposing form values or secrets; repeated failures should not
flood logs. No `otherwise`, priority or `stop` feature is needed initially.

Rebuilding from static values is especially important for permissions: a rule
that stops matching must not leave an old overlay in place. UI restrictions are
not a substitute for host authorization.

### 11.5 Templates and internationalization

`$dynamic.template` has its own restricted interpolation language. A single
`{` opens a placeholder containing exactly one §11.3 `bind` path, including its
quoted-key and numeric-index forms; the closing `}` is the first brace outside
a quoted key. Whitespace, expressions and calls are not allowed inside the
placeholder outside quoted literal keys; whitespace inside a quoted key is part
of that key. `{{` and `}}` emit literal braces. A single unmatched `}` is
literal; an unclosed `{` fails. A path resolving to a string, number or boolean
is converted to text; missing, null, array and object values fail the entire
template and preserve the current evaluation's fallback. This is separate from
§9.1 message interpolation, which evaluates expressions. CEL is confined to
`expression`; it does not silently expand the existing Label grammar.

Translated messages continue through §9 catalogs and interpolation, including
English, Bulgarian and arbitrary host locales. Resolving an overlay does not
translate the literal fragments of a `template`; the selected renderer still
applies its normal message lookup to the effective element. Prefer catalog
messages with interpolated values for labels, descriptions and placeholders;
dynamic templates are useful for non-message strings such as URLs, which still
pass the normal URL policy. An externally bound visible string is host-supplied
text and must be localized by that host if localization is required. Do not add
a second ICU/catalog system or hardcoded locale branches as part of `$dynamic`.

An `i18n` prefix is a lookup key, not a translation-disable flag. In particular,
`i18n: ""` is not a portable opt-out: core may look up `.label` for a Control
or the text itself for a Label. Host-supplied text in the playground uses explicit,
nonempty dedicated prefixes absent from its bundled catalogs, with the supplied
`label`/`text` as fallback. Hosts may intentionally translate those keys. This
prevents accidental lookup by the supplied text, but does not promise a universal
verbatim mode. When a dynamic state changes a message key, overlay its matching
fallback `label` or `text` too, so missing translations never describe the old state.

### 11.6 Integration and reactivity

Integration may use a dispatcher hook before selection or a high-priority
**aspect renderer and redispatch** around the same resolution service.
Its tester detects `$dynamic` on the current element or its structural descendants;
the aspect resolves that structural view before redispatching through the normal
registry. Redispatch must bypass the same aspect only for that resolved root,
without disabling independent descendant occurrences. Reusable object/array
details remain unresolved until their actual dispatch context is known.
A numeric rank is not a universal guarantee: registry installation must establish
precedence and detect competing aspects. The portable contract specifies behavior,
not one framework's dispatcher or HOC implementation.

Registry wrappers applied after selection cannot support dynamic tester inputs.
A root-only dispatcher wrapper may be bypassed by official nested layouts. Prefer
a pre-selection hook or aspect with coverage at every dispatch boundary, and verify it before
calling it supported. Cover official layouts, generated details, arrays, table
cells, templates and registered UI schemas, including separate cell registries.
Forward schema, root schema, path, registry and inherited permissions unchanged;
avoid stale connected-renderer props or altered rule behavior through redispatch.

Activation is config-only: `config.jsonformsExtended.dynamic.enabled === true`
enables `$dynamic`; omission or `false` disables it. The separate host `external`
prop supplies immutable values to both the resolver and template `context.external`,
even while overlays are disabled. Supplying `external` alone never enables overlays.
There is no `dynamic` form prop. `external.settings` is an example namespace, not a
reserved field.

Trusted synchronous function leaves additionally require the exact adapter-exported
`TRUST_DYNAMIC_FUNCTIONS` unique symbol at
`config.jsonformsExtended.dynamic.trusted`. A boolean, string, JSON value, or another
symbol with the same description cannot grant trust. The token does not activate
overlays by itself. Export it from one shared adapter module so all public import
paths refer to the same identity. JSON config may set `enabled`, but cannot encode
`trusted`; the config schema rejects every JSON value for that key.

The existing `dynamicValues.enabled` interpolation gate and template script permissions
remain independent; neither enables CEL overlays or trusted callbacks. Disabled
integration performs no resolution and delegates the authored element to normal
renderer selection. An adapter may retain a transparent aspect shell to avoid
remounting the editor on activation changes, but it must not execute descriptors.
Enabled integration preserves recursion safety even for malformed descriptors and
reports the failure. Live activation changes must recompute from the authored base;
external values and committed form data must remain intact.

An adapter may load its evaluator lazily. If it does, an initially enabled form
must not mount editable static-fallback renderers while preparation is pending.
A live activation should preserve already mounted editors and their local drafts,
blocking editing until effective permissions and selection are known. Report a
loading failure rather than silently treating it as disabled integration; support
an explicit retry, such as a later activation. Ignore asynchronous completion for
an obsolete activation or disposed form. Loading the evaluator itself must not
execute authored expressions or write form data.

Pure result reuse may be shared within a form when the authored element, referenced
immutable inputs, trust setting and evaluator readiness match. Retain
occurrence-local element stabilization, isolate forms, and bound retention rather
than accumulating a history of input generations. Sharing solely by authored
element identity can leak one row's values into another. This cache does not imply
field-level dependency tracking.

Start with immutable namespace snapshots and namespace-level invalidation.
External-only and locale-only changes trigger reevaluation without data writes.
An implementation may conservatively identify the roots that authored descriptors
can read and snapshot only those roots. Trusted function leaves can read every
environment root and therefore require the full available environment. A shared
snapshot must be immutable, checked for generic JSON safety before reuse, and invalidated when its
source namespace is replaced; evaluation limits still apply across all roots
used together. This avoids copying an unrelated form document once per dynamic
occurrence while preserving the environment boundary.
Memoize compiled definitions by source element identity plus evaluator/profile
configuration; bound expression caches. Preserve the effective element reference
when results are unchanged and share unchanged children. Do not promise automatic
tracking of deep mutations, exact dependencies for trusted callbacks, or cheap
structural comparison of arbitrarily large objects. Path-level subscriptions are
an optimization after profiling, not a v1 requirement.

### 11.7 Renderer lifecycle and parent consumers

The following is the experimental integration contract. Each adapter must verify
its coverage before claiming support; one adapter's implementation does not
establish cross-adapter conformance.

Use one pure resolution service shared by dispatchers and parent consumers.
An aspect is a nonvisual adapter around that service, not a new visual Control.
Resolve before testers inspect the effective element. Install equivalent coverage
for renderer and cell registries. A parent tester that reads children receives
their effective structure even when the parent has no overlay of its own.
Parents that consume child labels, sizing or
presentation metadata before child dispatch must read the same effective result.
This includes a Group reading its header Label for the title and accessible
name. Resolve that Label in the Group's current occurrence context before using
its text, including when the header has no overlay of its own.
Resolving only inside a child aspect leaves those parent consumers stale.
This also applies to descendant scopes used for conditional filtering, error
summaries and data/validation indicators, tuple placement, card content types,
and child properties exposed to templates. An effective structural view may
resolve `elements` in the current occurrence context, but must not eagerly resolve
reusable details in arbitrary option objects. Resolve those when their actual
object or collection-item context is known. Dispatching a parent's filtered view
must preserve that filtering, without reapplying overlays to an already effective
result. Template slot lookup names remain the authored names; effective child
properties must not silently change those lookup identities.


Cache results per authored **occurrence and context**, not just per UI-schema
object: a registered detail may be reused for several array items. Compilation
may be shared, but item values and effective elements must not leak across rows.
Keep occurrence identity independent of evaluated label/format/variant. Preserve
stable item identity through reordering and invalidate removed occurrences.

| Effective change | Required outcome in a supported adapter |
| --- | --- |
| No change | Retain effective references and mounted renderer identity. |
| Activation toggles with the same effective element and selected component | Retain the mounted renderer; activation alone is not an editor replacement. |
| Label, placeholder or readonly with the same selected component | Update reactive props; preserve compatible drafts, focus and selection. |
| A tester input selects a different component | Replace only the affected renderer subtree after the editing policy permits it. |
| An option changes an internal editor within the same renderer | Apply the same editing policy if that internal replacement would lose state. |
| Parent-consumed label or sizing | Update parent presentation without treating the child as a new authored occurrence. |
| Effective Control scope changes while the component stays the same | Begin a new editing session for the new data target; discard the old draft and cancel pending work without committing it to either target. |

A bound table cell keeps the row and column path supplied by the table when
its compact editor changes. Reject an overlay that attempts to retarget that
cell and apply independent supported presentation changes from the same overlay.

For an ordinary Control that supports dynamic rebinding, reject a non-string
scope before installing the effective element. Report the rule and the
`scope` target. Keep the scope accumulated in the current evaluation and
apply independent supported targets, including permission restrictions.
A string scope whose schema target is unavailable follows the ordinary
unavailable-control behavior.

Preserve committed form data, unrelated renderer instances and external settings
through all presentation changes. Do not key the whole form by the effective UI
schema or serialize it as a remount key. Renderer changes do not convert data,
apply defaults or clear validation errors as a side effect of the resolver.
The normal renderer may still perform its documented data-editing actions.

Selection-changing targets use immediate replacement. Uncommitted local drafts,
including invalid numeric text and IME composition, are discarded with the old
editor; the resolver does not flush them into form data. Committed form data and
other mounted renderer occurrences remain intact. A host should make this
consequence clear when it offers configuration controls that switch editors.
An internal editor replacement inside one selected component follows the same
policy; that component owns the local transition. Permission restrictions take
effect on the same update. When focus was inside the
replaced subtree, move it to the corresponding supported editor or an accessible
fallback after replacement; leave focus elsewhere untouched. Cancel obsolete
async work and owner-scoped resources; late completions must not write through a
disposed occurrence. An adapter without this lifecycle support must report
selection-changing targets as unsupported rather than claim full `$dynamic`
support. The reference integrations implement adapter-specific focus
handoff and cancellation with focused lifecycle tests. A universal protocol and
complete coverage across renderer families, internal editors and other adapters
remain unverified; those tests do not establish portable conformance.

### 11.8 Worked example: preview and configuration forms

The [dynamic playground](../examples/dynamic-playground/README.md) combines basic
presentation controls and advanced renderer, structure, binding and context cases
in one catalog entry. The host enables `dynamic-uischema.json`; `uischema.json`
is a static fallback. The ordinary host helper demonstrates only the basic Plan
presentation and is not an implementation of the advanced overlays.

The configuration form edits `external.settings`. An External JSON editor exposes
the same host-owned object, preserves additional namespaces, and retains invalid
JSON drafts without replacing the last valid external value. Configuration edits
and External edits must stay separate from business Data and renderer Config.
Switching examples resets the external state. Example controls have visible
consumers; arbitrary unused extension payloads remain resolver-test cases.
The number/slider switch exercises immediate disposal of unfinished drafts.
Collection detail, inserted children and catalog status labels demonstrate the
context roots without hard-coded English template prose. Trusted functions remain
in-process TypeScript examples, because portable JSON cannot carry callbacks.

The host renders two independent forms next to each other (stacked on a narrow
screen). Configuration form changes replace `external.settings` for the preview;
they never become preview business data. Editing the preview updates only its own
data. The configuration form is not made readonly by the preview's setting.

For example, the plan Control keeps a translated default and switches to a
host-text prefix only while a custom label is supplied:

```json
{
  "type": "Control",
  "scope": "#/properties/plan",
  "label": "Plan",
  "i18n": "dynamicPlayground.plan",
  "$dynamic": [
    {
      "overlay": {
        "options": {
          "readonly": {
            "bind": "external.settings.readonly"
          }
        }
      }
    },
    {
      "when": {
        "expression": "has(external.settings.label) && external.settings.label != null && external.settings.label != ''"
      },
      "overlay": {
        "label": {
          "bind": "external.settings.label"
        },
        "i18n": "dynamicPlayground.boundPlanText"
      }
    },
    {
      "when": {
        "expression": "external.settings.presentation == 'radio'"
      },
      "overlay": {
        "options": {
          "format": "radio"
        }
      }
    }
  ]
}
```

Changing label or readonly updates the existing selected renderer. Choosing radio
reruns ordinary selection: if the registry selects another component, only this
Control is replaced under §11.7. Returning to automatic presentation starts from
the static Control, so `format: "radio"` disappears. There is no invented
`format: "select"` or `variant: "auto"`. A registry may use one component for both
presentations; acceptance measures actual component identity, not an assumed
number of mounts. The stored plan and the neighboring name editor are preserved. The static `dynamicPlayground.plan` prefix localizes the default. A nonempty
custom label switches to `dynamicPlayground.boundPlanText`, with no bundled
translation; clearing the setting restores the localized default (§11.5).

For a host-owned playground, deriving an ordinary UI schema from configuration
is sufficient and avoids an expression runtime. `$dynamic` adds value when that
mapping must be portable authored JSON. Both paths need the same lifecycle
behavior. Do not run both transformations over the preview at once.


#### Object patches and complete descriptor values

Authored nested objects patch their supplied keys; descriptor results replace
only the target where the descriptor appears. The playground's **Replace whole
member detail** toggle demonstrates both behaviors while preserving member data.
See its [patch versus whole-object examples](../examples/dynamic-playground/README.md#patch-a-few-keys-versus-supply-a-whole-object)
for the maintained JSON examples and instructions.

### 11.9 TypeScript authoring boundary

The experimental typed Control, Label, Category and layout helpers declare
portable `$dynamic` overlays. `DynamicSpec<T>` retains known field and option
types while permitting extension keys; `TrustedDynamicSpec<T>` is a separate
in-process function profile. The helpers do not activate runtime resolution.
Use `withTrustedDynamic(form.control('plan'), { label: (environment: Readonly<Record<string, unknown>>) =>
String(environment.locale) })` to attach that profile to an otherwise typed
element. Portable helpers continue to reject executable leaves, including under
unknown extension keys. Known numeric targets reject string templates. Object
patches may be partial; objects inserted into replacement arrays must be complete.
Because arbitrary extension keys are allowed, the fixed `DynamicSpec<T>` type
cannot enforce the exact own-key-count distinction for every object. In
particular, `{ literal: x, extra: y }` is allowed as ordinary patch data even
when `extra` is not a known target key. This permissiveness can also admit an
incomplete one-key literal through the patch branch. To check a complete literal
value statically, annotate it explicitly as `DynamicDescriptor<T>` (or use
`satisfies DynamicDescriptor<T>`) before including it in an overlay. The JSON
schema checks descriptor syntax; runtime generic safety and renderer-owned
semantic validation still apply. Do not claim full JSON/TypeScript equivalence.

The published portable JSON schemas remain separate from the experimental
descriptor schema, and a raw element or unchecked cast supplies no validation.

Typed support uses a recursive overlay type for UI-element fields, descriptor
leaves and boolean conditions. Extension packages may add narrower contracts
for their own fields. Reserve the
current element's own `$dynamic` as resolver metadata, not an overlay target. Distinguish portable
JSON authoring from the explicitly trusted local function profile; JSON export
must reject functions rather than silently drop them. TypeScript cannot prove
that a string expression has the promised runtime type, so runtime generic JSON-safety
checks still apply; semantic target validation
remains with the selected renderer or UI-schema validator (§11.4).
Cache/invalidation must account for trusted function
identity: JSON serialization is not an equality test for that profile. Include
compile-time positive and negative cases alongside runtime integration coverage.

### 11.10 Proposed acceptance cases and remaining decisions

Activation acceptance: missing/false `dynamic.enabled` leaves authored values in place;
`true` enables overlays; toggling back restores authored values without data writes.
Passing `external` alone must not activate overlays and must remain available to templates
while disabled. Trusted functions execute only with both activation and the exact exported
token; test booleans, strings and a lookalike symbol as rejected capabilities.

These are design acceptance cases, **not executed renderer tests**:

- Ordered matching rules, omitted conditions, false conditions and invalid booleans.
- Patch a detail object's children while retaining its type/label; then supply a
  complete object through `literal`, `bind`, `expression` or a trusted function
  and verify old keys disappear only at that target. Return to the static value.
- Descriptor results with unsafe/non-JSON descendants fail atomically; safe but
  semantically unsupported fields remain the renderer's responsibility.
- CEL `has` is false for an absent map member and true for present null; direct
  missing access fails. Empty string, zero, false and null stay distinct.
- Switch a message key together with its fallback text; missing host translations
  must describe the current state. Independent host-text roles have distinct keys.
- Validate malformed child `$dynamic` syntax equally in authored patches and
  literal UI elements, without interpreting descriptor-shaped literal data.
- A real `literal` field alongside another key is ordinary patch data; a one-key
  `literal` object is a descriptor and requires its complete target type.
- Missing, null, false, zero and empty values; nested merge and whole-array replacement.
- A matching rule becomes false: restore static values, not yesterday's overlay.
- One valid rule followed by an invalid override: retain the earlier valid value.
- External-only changes and separate array-item instances, including reorder/delete.
- The two-form playground: configuration changes preserve preview data, and preview
  edits do not reset configuration; automatic/radio/automatic restores static UI.
- Parent-consumed child labels/sizing and same-component internal editor replacement.
- Immediate draft and IME discard, permission revocation and stale async completions during swaps.
- A dynamic variant changes normal selection without redispatch recursion; unchanged
  results preserve focus, caret, pending drafts and component identity.
- Effective options follow §15 precedence and preserve the form-wide lock and disabled-ancestor state.
- Nested/generated/registered details, templates and compact cell dispatch paths.
- A child introduced through an overlaid `options.detail` retains its own
  descriptors just like a child introduced through `elements`; its `item` comes
  from the child's occurrence, not the parent that introduced it.
- Cell `value` reads the already-bound cell path, without appending its scope a
  second time; ordinary Control resolution combines the parent path and scope.
- Replacing a compact editor keeps its table-owned binding and affects only
  the matching row. Exercise an attempted scope override in the same overlay.
- Disabled integration, malformed descriptors, prototype keys, unsafe URLs, evaluation
  limits and diagnostic deduplication without data disclosure.
- Catalog text remains localized in English, Bulgarian and a host-provided locale.
- Trusted functions and portable descriptors obey the same target/fallback contract;
  serialized input cannot introduce executable functions.

The reference integrations have resolver and lifecycle tests;
the experimental descriptor schema, TypeScript helpers and runnable playground
are available. This acceptance list is a coverage checklist, not a claim that
every case has run across every renderer family or adapter.

Before portable promotion, establish a recorded coverage matrix and settle broader
CEL function/cost portability, a common activation and namespace-permission
contract, and any additional environment exposure. The current `errors` root
contains core validation errors only; `external` remains a separate host input.
Semantic extension-target validation belongs to its renderer or UI-schema
validator, not to a future resolver registry. Verify focus handoff, draft disposal
and cancellation for each supported editor boundary and test each additional
adapter before claiming support. Track these remaining decisions separately from
implemented behavior in [the status backlog](todo.md#experimental--dynamic-ui-element-overlays).

## 12. URL and extension security configuration

Recommended configuration:

```json
{
  "restrict": true,
  "jsonformsExtended": {
    "layoutDefaults": { "gridColumns": 16, "gap": 16, "wrap": false },
    "dynamicValues": {
      "enabled": false
    },
    "security": {
      "allowScriptEvaluation": false,
      "urlPolicy": {
        "allowedSchemes": ["https", "http", "mailto"],
        "allowRelative": true,
        "allowImageDataUrls": false
      }
    },
    "markup": {
      "markdown": {
        "enabled": true, "profile": "basic"
      }
    }
  }
}
```

Only `jsonformsExtended.dynamicValues.enabled: true` opens Label parameter
access to the four §9.1 namespaces. The portable config has no per-member
`namespaces` switch. Do not rely on such a key to withhold values. Apply §3
projection before exposing any host values. This switch does not activate
§11, and §11 activation does not open Label access.

**Defaults when extension config is absent:** `restrict` true unless explicitly
false; dynamic values disabled; script evaluation disabled; schemes
https/http/mailto; relative URLs allowed; image data URLs disallowed; Markdown
enabled on the basic profile with images and HTML off; 16 grid columns, a gap of 16 CSS pixels in both rows and columns,
no wrap. Explicit `gap: 0` disables spacing.

`restrict` resolves from element `options.restrict`, then global
`config.restrict`, then this model's preferred default of **true**. It is not
duplicated under the extension namespace, is unrelated to any validator's own
strict mode, and no separate renderer `strict` option is introduced.

Only JSON booleans participate in boolean option precedence. Ignore a
non-boolean value and continue to the next applicable source or default.
For example, `options.restrict: "false"` leaves an authored
`config.restrict: true` in effect.

Hosts must resolve this default from the authored config before a core integration
seeds its own defaults: an injected `restrict: false` is not an author choice.
The extension namespace does not define a second `restrict` key.

**URL-bearing targets:** `Link.href`, `ImageView.src` including
scope-resolved sources, and Markdown link destinations.

Allow a relative destination only if it inherits the host's authority.
Reject a scheme-relative authority, including a slash and backslash sequence
that the browser interprets as the start of an authority. [WHATWG URL parser](https://url.spec.whatwg.org/#relative-slash-state)

A URL template is an interpolation that supplies a destination in one of
these URL-bearing positions. One substitution supplying the entire destination
retains URL structure. In a larger destination, encode each substitution as a
single component with semantics equivalent to `encodeURIComponent`, regardless
of its source. For Markdown, an explicit `encodeUriComponent` call at the
destination substitution boundary supplies the encoded component already
(§9.3a). Values passed through a text parameter remain ordinary values at that
boundary. Apply URL policy to the complete destination after interpolation.
A generic `$dynamic.template` targeting a top-level Link `href` or ImageView
`src` uses the same positional rule for its restricted path substitutions.
The standard URL target supplies the context. Other dynamic templates retain
ordinary text semantics. Keep path components distinct from path delimiters
and reject dot-segment traversal contributed by an interpolated path value.

**A declared flag must be consulted.** An option such as `allowImageDataUrls`
that appears in the policy type but is read by nothing is worse than an absent
one: setting it produces no effect and no error. Image data URLs, when
enabled, accept image MIME types only. This includes SVG image data URLs; a host
may apply a narrower MIME policy. The image-data flag must not permit other
media types or bypass the host's content security policy.
Only the JSON boolean `true` enables image data URLs. Listing `data` among
allowed schemes does not enable image data URLs. Compare the scheme and MIME
type case-insensitively.

## 13. ImageView, Separator, Link and templates

```ts
interface ImageViewElement extends BaseUISchemaElement, Internationalizable {
  type: 'ImageView';
  src?: string;
  scope?: string;
  alt: string;
}

interface SeparatorElement extends BaseUISchemaElement {
  type: 'Separator';
  options?: BaseUISchemaElement['options'] & { vertical?: boolean };
}

interface LinkElement extends BaseUISchemaElement, Internationalizable {
  type: 'Link';
  label?: string;
  href: string;
  target?: '_self' | '_blank' | '_parent' | '_top';
  rel?: string;
}
```

### 13.1 ImageView

An ImageView with an explicit `i18n` prefix resolves alternative text using
`<i18n>.alt`, with the authored `alt` as fallback.

A display-only element, not an editable Control. `src`, `scope` and the
required string `alt` are **top-level fields**, not options.

At least one of `src` or `scope` MUST be supplied; both may coexist. If the
effective `src` is defined it is used — **including an empty string, which
intentionally displays no image**. Otherwise `scope` resolves against the
current schema and data context using Control scope semantics, including the
current array-item path.

- The scoped schema must permit strings.
- Empty or missing source data displays no image.
- A non-string value produces a **diagnostic**, and is never coerced to a URL.
- An invalid defined `src` does **not** silently fall through to `scope`.
- `alt: ""` explicitly denotes a decorative image.

The experimental §11 overlay profile may override top-level `src`, `alt` or `scope`.
An undefined resolved `src` retains the authored `src` fallback if supplied;
otherwise the effective `scope` is used. **The URL policy applies
equally to direct, dynamically resolved and scope-bound sources** — no source
precedence depends on how the effective property was produced.

### 13.2 Separator

A display-only element that visually separates sections without reading or
modifying form data. No JSON Schema type or scope is required.

`options.vertical` defaults to false. Parent layout sizing determines the
available extent; a vertical separator requires usable height from its layout
context. It is static: no dragging, resizing or keyboard interaction. Expose
separator semantics and orientation where applicable.

### 13.3 Link

`href` is the static fallback. An **empty `href` is allowed** and renders
non-navigating plain semantics rather than inventing a destination.
Portable targets are `_self`, `_blank`, `_parent` and `_top`.
`target="_blank"` MUST enforce `noopener` and SHOULD add `noreferrer`
according to host policy.

**Every URL-bearing attribute passes the policy**, not merely the one a
renderer happens to think of as "the link". A refused URL renders as plain
text rather than as a navigable target.

### 13.4 Template and Slot

Template and Slot compose UI-schema elements **structurally**. They are
distinct from the restricted `$dynamic.template` interpolation grammar, and
structural composition alone requires no script permission.

- **Template** resolves a reusable named UI schema from the registry. The
  top-level `name` is required; the lookup finds the first registry entry
  whose `entry.uischema.name` exactly matches (case-sensitive), rather than a
  name on the registry entry itself. **This is name lookup, not ranked tester selection** —
  testers are not evaluated for it. Diagnose duplicate registry names and retain
  the first matching entry. A missing template renders no substituted content and SHOULD
  produce a diagnostic.
- **Slot** dispatches supplied named content, or a fallback, in the current
  template context.

For the reserved runtime Slot prefix under §31.3, use that section instead of structural lookup and fallback.

`Template.elements` supplies named slot contents, merged over inherited
contents with local names taking precedence. Unnamed supplied children do not
fill slots. Diagnose duplicate supplied names and use the last child with each name. Slot fallback
is its first `elements` child; further fallback children are not dispatched.
An unfilled slot without fallback renders nothing. `Slot` does not search the
UI-schema registry itself. Wrap several fallback controls in one layout.
See [Templates and slots](../examples/template-slots/README.md) for complete
registry and caller models. Named reuse **preserves the
caller's schema and data path** and does not create a new data object.
Recursive named references MUST be guarded against unbounded expansion.

The same registry also serves ordinary ranked detail selection, combinator
branches and mixed-type forms; these lookup modes MUST NOT be conflated.

### 13.5 TemplateLayout

`template` is the required source string; `elements` contains child UI-schema
elements; optional top-level `lang` selects the engine.

Resolve the language from explicit `lang`, then a configured default, then the
default web profile. **An unknown or unsupported language MUST be diagnosed**
rather than interpreted as another engine.

| Profile | Scope |
| --- | --- |
| A shared web profile | Available independently of the surrounding renderer family's own framework |
| A framework-specific web profile | Uses that framework's template syntax and registered components; not portable across all web renderer sets |
| Native or other profiles | Require a separately declared engine and contract. Web template strings are not directly portable to native renderers. Preserve unsupported documents and report unsupported capability |

A profile exposes to the template: whole-form `data`, core schema `errors`,
`context`, `elements` and `translate`. These are **engine bindings**, not new
core condition fields. `context` may expose additional errors and application
capabilities; **`errors` alone MUST NOT be described as combined validity.**
Live data, error and context changes MUST refresh the bindings without leaving
stale slot editors.

**Children are addressed by name.** Each named child is available to the
template as a placeholder that mounts its delegated renderer. Unnamed children
receive their authored decimal index as a fallback name; explicit names are recommended.
Conditional projection MUST preserve the authored address set and collision
resolution. Known inactive slots render nothing, without unknown-slot diagnostics
or fallback activation. Ordered child views MUST NOT alias a later child into an
inactive numeric address, even when the numeric name was explicit. Iteration
renders only active content while retaining slot identity. A profile that supports
component-style child references applies the same rule to those references;
unknown names and unsupported syntax retain their diagnostics. See
[conditional fields](conditional-fields.md) for object-boundary ownership.


Two requirements that are easy to satisfy incorrectly:

- **A name collision must not silently steal a slot.** An index fallback MUST
  NOT take a name another child declared, and a child that cannot be addressed
  MUST be reported rather than silently left off the form.
- **A placeholder resolves to the child element itself.** Wrapping it in a
  descriptor object and handing that to the engine breaks any binding that
  iterates the children.

TemplateLayout delegates children **at the original schema and data path** and
preserves normal validation, rules, enabled and read-only behaviour, and
dynamic resolution. Mount and unmount slot content cleanly as template
structure changes, retain correct ownership for repeated placeholders, and
release engine resources on disposal. Report compilation and rendering errors
accessibly — and **distinguish a failure to load the engine from a failure to
render the template**, because they send the reader to entirely different
places.

Template-local UI state MUST NOT inadvertently become form data.

**Markup and executable template profiles are runtime escape hatches**, not
the sanitized Markdown profile and not a security sandbox. Where JavaScript
string compilation or execution is involved they follow the host's trust
policy and the script-evaluation permission. **Enabling `$dynamic` MUST NOT be
treated as permission to execute templates.** Profiles MUST document their
expression, event, raw-HTML and data-write capabilities, and engine two-way
binding MUST NOT bypass read-only, `restrict`, or normal change dispatch.

### 13.6 TableLayout

`TableLayout` lays out authored UI schema elements as a semantic table.
`columns` MUST be a positive safe integer or a nonempty array of column
definitions. An integer declares that many columns without headers and
is equivalent to an array of that many empty definitions. Each array
definition may supply a `header` UI schema element, `rowHeader` (Boolean),
`width` (a §6 dimension), and `align` (`"start"`, `"center"`, or `"end"`,
default `"start"`). Omit `header` for an authored column without one. A null
header is an internal projection marker. Set `caption` on the TableLayout
to a UI schema element that describes the table, typically a Label.
`rows` MUST be an array of positional
rows. Each row MUST contain exactly one entry per column. An entry is a UI
schema element, `null`, or a spanning cell descriptor. To put several
children in one cell, use an ordinary layout as the cell element.

For a direct body element, use `options.layout.colSpan` and
`options.layout.rowSpan` to set how many table columns and rows it occupies.
These keys belong to the immediate TableLayout parent. A nested child and
the contents of a column header do not set body cell geometry. HorizontalLayout's
`options.layout.span` and its sizing precedence do not apply to TableLayout.

A spanning descriptor remains supported. It contains `element` (a UI schema
element or `null`) and optional `colSpan` and `rowSpan`. A descriptor always
supplies its cell geometry, including the defaults for omitted spans.
Use `element: null` in a descriptor to span an intentionally empty cell.

A span defaults to 1. Use integers
from 1 to 1000 for `colSpan` and from 1 to 65534 for `rowSpan`, within the
remaining columns and body rows. All positions covered by the span other
than its upper-left origin MUST contain `null`. An uncovered `null` is an
ordinary empty cell. A covered `null` produces no separate cell. Apply spans
to body cells and use native `colspan`
and `rowspan` on the origin on the web. Header positions remain one per
column. [HTML table span limits](https://html.spec.whatwg.org/multipage/tables.html#attributes-common-to-td-and-th-elements)

Render native table semantics on the web. Dispatch a visible caption inside
`caption` before the table's columns and rows. Omit the caption element while
its content is hidden by a rule. Use a column header for each
authored header and reserve the remaining header positions when a header row
is present. Omit the header row when every column omits its header. A body
cell originating in a column with `rowHeader: true` is a row header
(`th scope="row"` on the web). A column's width applies to the entire track,
including when a body cell spans that track. Its logical alignment applies
to the column header and to body cells originating in that column. Omitted
width uses the renderer's normal table sizing. Dispatch each caption,
header and body element with the enclosing schema and data path, normal
renderer selection, i18n, enabled and read-only state, rules, and validation.
When a rule hides a child, its cell retains its position. Table-level rules
apply to the whole table. The layout does not derive rows from array data or
introduce an array item scope.

Conditional field projection at the enclosing object boundary visits the
caption, headers and cells in the same object context. A projected-out
caption is omitted. A projected-out body element
leaves an empty cell. A projected-out header leaves an empty column header,
including when it was the table's only authored header. Dynamic presentation
visits the caption, headers and cells at the enclosing data path and carries unchanged
cell positions forward when content updates. A spanning cell retains its
footprint while its content is hidden or projected out. In particular,
retain the resolved geometry when removing a direct child that supplied its
span through `options.layout`. A runtime projection may represent that
position with a spanning descriptor containing `element: null` without
rewriting the authored UI schema.

The authoring schema checks the structure. A malformed column, header, caption
or row structure also invalidates the table at runtime. A row length that differs from the
column count, overlapping or out-of-bounds spans, or an occupied covered
position makes the table geometry invalid. Implementations MUST show an
accessible, localized layout diagnostic that remains readable in each
supported theme and recover the valid children in a vertical sequence without
table semantics. This recovery does not make the
authored table valid.

Dispatch the independently valid caption first, followed by header elements
in column order and body elements in authored row order. In recovery, a
spanning descriptor contributes its `element` once. Ignore its span and
include a valid element in a formerly covered position at its authored
position. Skip null entries and entries that do not supply a valid UI schema
element. Dispatch each authored occurrence once with the original enclosing
schema and data path. Apply normal rules, translation, validation and enabled
and read-only state. A table-level rule applies to the diagnostic and the
recovery content together. Recovery does not write to the UI schema or data.
See the examples for [authored cells](../examples/table-layout/README.md)
and [spanning cells](../examples/table-layout-spans/README.md).

## 14. Button, actions and script

```ts
type ButtonSemanticColor =
  | 'primary' | 'secondary' | 'alternative'
  | 'success' | 'warning' | 'error';

type Script = string; // async function body

interface ButtonElement extends BaseUISchemaElement, Internationalizable {
  type: 'Button';
  name?: string;
  options?: { fullWidth?: boolean; [key: string]: unknown };
  label?: string;
  icon?: string;
  color?: ButtonSemanticColor;
  params?: Record<string, unknown>;
  action?: string;
  script?: Script;
}
```

**The action, script, label, icon, color and params fields are top-level fields, not options.** A renderer that
reads them from `options` leaves a conformant button with no action name and —
worse — **no `params` at all**, because that field has no option spelling.
`params` is what lets one command serve several buttons:

```json
{ "type": "Button", "label": "Deutsch", "action": "setLocale", "params": { "locale": "de" } }
```

Without it, two languages require two action names and the host grows a branch
per language.

`action` and `script` are mutually exclusive. **Where an element carries both,
`action` wins** — it is the portable half, and the one a host can intercept.
Carrying both is an authoring error, and a diagnostic SHOULD say so.

In a scoped profile §31.1 governs reserved identifiers, including script calls and name fallback.

When neither `action` nor `script` is present, a stable element `name` supplies
the command identifier. Without `name`, the host receives an empty action name.
A translated label never becomes a command identifier. An explicit `script`
runs when `action` is absent, even if the element has a `name`.

Button invokes commands; Link performs navigation. A renderer may offer a
link-like Button appearance through its documented styling options while
preserving button semantics, keyboard activation, disabled behaviour and
pending handling. No portable Button variant is defined for that appearance,
and an action MUST NOT be turned into navigation merely to obtain a visual
treatment.

**Colour names are semantic, not literal.** Each family maps them to its own
palette, which is the point of naming them this way rather than by colour.

### Button width

`options.fullWidth` is a portable boolean component option, default `false`.
When `true`, the button MUST fill the available inline width of its containing
layout cell. It MUST NOT change that cell's size, grid span or flex allocation.
Omitted or false retains the native button's normal intrinsic sizing.
This option does not introduce a universal layout property or a `block` alias.

Child sizing remains in `options.layout`: `width` sets an explicit allocation,
`span` selects grid columns, and `weight` allocates relative flex space.
For example, two buttons filling equal halves of a twelve-column layout:

```json
{
  "type": "HorizontalLayout",
  "options": { "gridColumns": 12 },
  "elements": [
    { "type": "Button", "label": "Save", "action": "save", "color": "primary", "options": { "layout": { "span": 6 }, "fullWidth": true } },
    { "type": "Button", "label": "Cancel", "action": "cancel", "color": "secondary", "options": { "layout": { "span": 6 }, "fullWidth": true } }
  ]
}
```

Use the native full-width option or set the width on the button itself.
Preserve focus, disabled and pending behavior.

A Boolean `options.disabled: true` makes the Button unavailable. An explicit
false does not override form read-only state, disabled ancestors or rules.

### 14.1 The action path

A Button action calls the context's action-firing function and **awaits it**.
It does not call a host handler directly.

- **Pending covers the complete promise**, not the dispatch.
- **Duplicate activation SHOULD be prevented while pending.** The guard must
  not be the pending *state*: a second activation can arrive before the
  re-render that records it, leaving a window in which both get through. A
  synchronous flag, reset in a `finally`, is what closes it.
- **Rejection clears pending and propagates** through ordinary platform error
  handling. It MUST NOT be swallowed.

### 14.2 The script path

`script` is a string containing an **async function body**, with top-level
`await` supported. It is invoked with the action event as `this`, so the body
reads `this.context`, `this.params`, and the platform fields. No positional
argument or wrapper function expression is required.

String evaluation requires `security.allowScriptEvaluation: true`. Enabling it
means the host treats the UI schema as **trusted executable code**. A platform
content-security policy may prohibit runtime evaluation; a renderer MUST NOT
weaken that policy and MUST instead report evaluation-disabled behaviour.

Await completion using the same pending and duplicate-activation rules as
actions.

**A function-valued script is a build-time convenience outside the wire
format.** A platform MAY accept one. Where it does, two rules are forced by
experience:

- **Pass the event as an argument *and* as `this`.** Binding only `this`
  is a trap, because a lambda's `this` is lexical and cannot be bound — such a
  script compiles, runs, and reads the wrong thing with no diagnostic. Passing
  both means neither idiom can be got wrong and a body moved over from the
  string form keeps working.
- **The script permission gates the string form only.** A function the build
  already compiled needs no evaluation permission, and requiring one would be
  theatre.

A function-valued script MUST NOT be stringified into a function body. Doing
so turns a closure expression into something created and immediately
discarded: the button is clicked, nothing happens, and nothing is reported.

Script is a last-resort, non-portable runtime escape hatch. Other platforms
may define another representation, or ignore and preserve unsupported scripts.

### 14.3 Shared destructive-change confirmation

Confirmation is **separate from mutation permission and from validation**. It
never bypasses `restrict`, read-only, disabled state or schema constraints.
Ordinary typing, navigation, adding a new value, and selecting the
already-selected type or branch do not prompt. Picker staging is a separate
interaction contract.

| Policy | Behaviour |
| --- | --- |
| `always` | Confirm covered destructive actions against existing values. No prompt where there is no value to discard. **`false`, `0`, empty strings and empty containers are existing values.** |
| `never` | Perform the otherwise-permitted action without prompting |
| `complex` | Confirm when the value being discarded is a non-empty object or array. **Inspect the old value, not the destination type.** |

**Covered operations:** `typeChange` (mixed-type selection), `branchChange`
(combinator selection), and `delete` (removing a property, item or subtree).
Removing an object or array value from a composite table cell follows `delete`
with catalog ID `compositeCell` and fallback policy `complex`. Empty objects and
arrays clear immediately under `complex`; `always` still prompts for them and
`never` skips confirmation. Cancellation preserves the value. Confirming must
recheck mutation permission and the target so a replacement value is not removed.

Clearing a mixed type follows `typeChange`; clearing a combinator selection
follows `branchChange`. Ordinary input clearing follows the shared clear-value
contract and does **not** become a confirmation on every edit.

For batches, one confirmation covers the operation, and `complex` applies if
any discarded value qualifies. Evaluate the data **actually discarded**,
excluding enclosing properties preserved during a branch change. A non-empty
object has at least one own key; a non-empty array has at least one item,
independently of whether its nested values are empty.

**Resolution order:**

1. Element `options.confirmation[operation]`
2. Config `jsonformsExtended.confirmation.renderers[catalogId][operation]`
3. Config `jsonformsExtended.confirmation.default`
4. Documented fallback: mixed type change and all delete operations use `complex`; other covered
   operations use `always`

**Catalog IDs are stable semantic identifiers, not component names.** For a
delete or rename control hosted inside another renderer, use the **owner of
the action** — a dynamic-property delete belongs to the additional-properties
catalog even when drawn inside a tree. Hosts may register their own catalog
IDs, so configuration preserves custom IDs. Use the exact standard names
below for portable operations.

| Catalog ID | Operation owner |
| --- | --- |
| `additionalProperties` | Dynamic object property deletion |
| `additionalItems` | Trailing tuple item deletion |
| `arrayTable` | Array table row deletion |
| `arrayLayout` | Expandable or composed array item deletion |
| `listWithDetail` | List item deletion |
| `agGrid` | Grid row deletion |
| `mixed` | Mixed value type changes and tree node deletion |
| `compositeCell` | Composite cell deletion |
| `oneOf` | Branch switch and branch clear |

Additional-property deletion MUST use catalog ID `additionalProperties`;
deleting a tuple trailing item MUST use `additionalItems`. Both use operation
`delete` and fallback `complex`: scalar values (including null, false, zero and
empty strings), empty objects and empty arrays delete without a prompt. Nonempty
objects and arrays require confirmation. Explicit policy overrides still apply. Resolve element `options.confirmation.delete`, then the corresponding
`config.jsonformsExtended.confirmation.renderers` entry, then the global default.
This applies equally to paginated and unpaginated collections. Adding an item or
property does not prompt. Fixed tuple positions cannot be deleted by the trailing
items action. Confirming MUST recheck current permissions, bounds and the target;
replacing, reordering or rebinding the collection invalidates a pending delete.
A renderer may conservatively invalidate the pending delete on any collection
replacement. Use the renderer family's native dialog with translated delete text.
An explicit document replacement invalidates a tuple's pending trailing-item
delete even when the host reuses the same array. An update to an unrelated
field may keep the dialog open when the tuple occurrence is retained.

Cancellation leaves committed data, selection and expansion unchanged.
Confirmation performs the operation **once**, after rechecking mutation guards
and its target. A stale confirmation MUST NOT be applied to an unrelated
replacement item. Dialog text is localized and action-specific, with
accessible focus handling.
Portable dialog catalog keys are `confirm.delete.title`/`message`,
`confirm.typeChange.title`/`message`, `confirm.branchChange.title`/`message`,
and `confirm.accept`/`confirm.decline`. Example catalogs may supply
action-specific wording through these same keys.

The runtime resolves configuration into one shared policy; individual UI
libraries MUST NOT give these values different meanings.

## 15. Read-only, restrict and mutation constraints

### 15.1 Read-only sources and precedence

| Source | Spelling and role |
| --- | --- |
| Component property | `readonly: true` establishes form-wide read-only state; element settings cannot override it |
| Global config | `readonly` supplies a default, subject to core precedence. **Not** an unconditional form-wide lock |
| UI-schema options | `options.readonly` requests read-only behaviour independently of schema annotation |
| JSON Schema | `readOnly` is the standard spelling. Lowercase is **not** the schema keyword |

JSON Forms core integrations also preserve core's compatibility spelling
`options.readOnly` and `config.readOnly`. Within either source, a boolean
`readonly` takes precedence over a boolean `readOnly`; the normal source
precedence below still applies. Adapters MUST NOT silently strip these options
before core resolves them. Use lowercase `readonly` in portable UI/config
examples; other integrations MAY support the compatibility alias. This does not
change the JSON Schema keyword's spelling.

JSON Schema `readOnly` is an **annotation**. Standard validation does not
compare previous and new values, nor enforce immutability because the
annotation is present. The rendering integration enforces editing
restrictions.

Portable precedence: form-wide `readonly: true` wins
first, then applicable read-only rules, then explicit UI options, then
explicit config values, then schema `readOnly: true`, then inherited renderer
read-only. **An explicit `false` at an earlier level overrides a
later source, including schema and inherited annotations.** These decisions
apply only to read-only state. A disabled ancestor independently prevents
descendant mutation even when a local rule or option requests editing.

`separateReadonlyFromDisabled` distinguishes effective read-only state from
enabled state. With the default `false`, disable controls for the effective read-only
decision. Core 3.9.0's stock enabled mapper can evaluate local read-only
options or schema annotations even when a WRITABLE rule takes precedence in
its separate readonly mapper. It can also return enabled for a READONLY rule
or short-circuit before checking a disabled parent. To implement the portable
contract, resolve rule-based enablement independently of read-only state
(use core's separated mode for this calculation), retain a disabled parent,
then apply the effective read-only decision to both mutation guards and the
default-mode presentation. With `true`, the integration and renderer
MUST honour read-only separately from enabled, **including guarding
mutations**. Setting it alone does not prove every renderer supports
inspection without disabling. A family that does not support the separation
MUST declare the capability unsupported rather than let it be assumed.

Do not conflate a disabled widget with a different precedence for read-only
sources, and do not infer precedence from how a widget visually represents
read-only state.

### 15.2 Rules and effective state

| Effect | Condition matches | Condition does not match |
| --- | --- | --- |
| `SHOW` | Visible | Hidden |
| `HIDE` | Hidden | Visible |
| `ENABLE` | Enabled | Disabled |
| `DISABLE` | Disabled | Enabled |
| `READONLY` | Read-only | Writable |
| `WRITABLE` | Writable | Read-only |

`READONLY` and `WRITABLE` are **two-way decisions**, not conditional additions
to an underlying value. They take precedence over element, config and schema
read-only settings; a form-wide `readonly: true` still wins.

**An enabled state does not grant permission to mutate a separately read-only
value.** Read-only and enablement remain distinct wherever the integration
supports separate state.

Serialized rules support schema conditions, `LEAF` equality conditions and
recursive `AND`/`OR` conditions. Empty `AND` is true; empty `OR` is false.
A schema condition contains a valid data-schema document. Core function-valued
`validate` conditions belong to trusted host code: a string containing function
source is not an executable core condition and is not part of the JSON profile.

`failWhenUndefined: true` makes an unresolved condition value fail explicitly.
Without it, the condition schema is validated against the resolved value
**including `undefined`** — so missing data does not necessarily make every
schema condition false.

**Schema-based conditions evaluate data**, not collected additional errors and
not pending editor validation state. A valid-form command guard MUST use the
combined-validity integration rather than assuming a rule observes those
errors.

Hiding an element preserves its data, does not remove its schema constraints,
and does not exempt it from validation. Rule evaluation mutates neither data
nor the authored UI schema.

**Conditional validation and conditional presentation are separate
mechanisms.** A schema condition does not itself define a show or hide rule,
and an implementation MUST NOT infer conditional layouts from validator
support for `if`/`then`/`else` or dependency keywords.

### 15.3 Validation execution and error visibility

| Mode | Automatic schema validation | Schema-error display |
| --- | --- | --- |
| `ValidateAndShow` | Runs; default | Show the errors |
| `ValidateAndHide` | Runs and retains results | Hide schema errors in ordinary control presentation |
| `NoValidation` | Does not compute results | Nothing automatically computed to display |

**Additional errors remain available in all three modes.** `ValidateAndHide`
does not suppress host-supplied additional errors or participating renderer
summaries. Renderer-owned publication options control their own contribution
independently; the validation mode is **not** a universal switch for external
or language-service validation.

Schema-based rules still validate their condition schemas independently of the
mode. A separate validation invocation is not evidence that automatic
validation is enabled.

**An empty error array under `NoValidation` does not prove the form passed.**
Consumers of cached validity MUST distinguish unvalidated, pending, stale,
valid and invalid. Error *visibility* does not determine validity either:
`ValidateAndHide` may retain failures while showing none.

`restrict` remains independent. `NoValidation` does not disable preventive
constraints, mutation guards or action permissions; `restrict: false` does not
disable schema validation. Changing the mode MUST update presentation and
notify integrations **without requiring the user to edit data**.

### 15.4 Change events, context errors and combined validity

| Interface | Error information |
| --- | --- |
| Base change event | Data and core schema errors. **Does not automatically include additional errors** |
| Extended form context | Separate `errors` and `additionalErrors` collections |
| Control error selectors | Combine applicable schema errors and additional errors for that control, subject to display policy. **Mapped display text is not an authoritative validity collection** |

Supporting additional errors for display and context access does **not** imply
the change event's `errors` field includes them.

A host checking only the change event's error count can therefore observe no
schema errors while a renderer-published error still blocks validity. **A host
requiring complete validity MUST consider** current schema results, host and
renderer additional errors, and participating pending validation. Presentation
filtering, hidden messages and translated control strings MUST NOT become the
validity source.

**Notify combined-validity consumers when additional errors or pending state
change, even without a data edit.** Do not rely on a data-change event, and do
not assume an additional-error update triggers one.

### 15.5 Additional-error ownership and changing data paths

Associate renderer-generated errors with their **owning editor and logical
data target**, not with the current array index. Keep ownership and version
metadata in runtime state, outside business data and the authored UI schema.
Publish the instance path using the current pointer to that target. No
business-data identifier is required merely to support ownership.

Where an owner's target moves — deleting an earlier array item shifts the rest
— update the published path. **Leaving the old path associates the error with
another item.** Deleting the owning target removes its owned errors. Identity
MUST NOT be inferred from an index or a display label alone.

Discard asynchronous results for obsolete targets or data versions. Where a
target cannot be reliably matched after external replacement, invalidate stale
renderer-owned results and evaluate the current target rather than guessing a
relocation. **Clear only errors belonging to the affected owner**; preserve
unrelated renderer and host errors.

Host-supplied errors remain under their producer's ownership. Renderers MUST
NOT rewrite arbitrary host error paths, nor clear host errors merely because
their own target moved.

Core data updates recalculate schema errors but **do not** automatically
relocate or remove additional errors.

Participating asynchronous validation MUST expose pending state to validity
consumers during reassociation. **Do not report confirmed validity solely
because stale errors were removed while their replacements are pending.**

### 15.6 Renderer-published additional errors

Additional errors supplement JSON Schema validation with errors supplied by the
application or an integrated service. For example, an application may publish
field errors returned by a server after submission, and a Monaco integration
may bridge complex document diagnostics from its language service into the form.

Constraints handled by the JSON Schema validator, including registered custom
formats or keywords, MUST use the normal schema-validation channel. Duration
format failures and cron failures from a registered validator MUST NOT be
republished as additional errors by their controls. Selecting a renderer through
`options.format` alone does not install a schema constraint.

A renderer that obtains diagnostics outside that validation channel may publish
an additional error against its own path.

Three requirements make this usable rather than a source of collisions:

1. **Optional diagnostic publication is opt-in per renderer.** Uncommitted
   invalid drafts that affect form validity use their documented editing
   contract independently of diagnostic publication, including invalid JSON
   in mixed code and `convertJson` editors. Resolve optional publication through a documented option
   resolved per element then per config. A renderer that finds a problem does
   not thereby acquire the right to invalidate the form. For Monaco,
   `propagateErrors` optionally controls whether editor diagnostics reach the
   form: disabling it keeps diagnostics in the editor and retracts only that
   editor's published errors. It MUST NOT suppress schema-validation errors or
   application-supplied errors, such as server responses.
2. **Each published error is uniquely owned.** Several renderers, and several
   instances of the same renderer, may target one path; an owner clearing its
   own error MUST NOT remove another's. Ownership is per instance, not per
   renderer type.
3. **An owner's errors are cleared when its subject changes**, and the
   mechanism must survive the host replacing the whole error collection.

**A renderer cannot publish by itself.** Additional errors are a form-level
input, and a renderer has no channel to it. A conforming integration provides
one — a store the renderers write to and the form reads. Two failure modes are
worth naming because both look correct:

- **Observing changes without re-dispatching them does nothing.** A passive
  observer of the form's own updates is never invoked when a renderer
  publishes, because publishing is not a form update.
- **Re-dispatching the whole core state from a stale snapshot reverts
  edits.** A renderer publishes during render, before the enclosing
  component's change handler has run, so a dispatch carrying that render's
  data overwrites the newer value. The publication must be merged into the
  form's state, not replayed over it.

Where no such integration is present, a publishing renderer MUST report the
absence as a diagnostic rather than fail silently.

### 15.7 Pre-touch error filtering

| Option | Default and behaviour |
| --- | --- |
| `enableFilterErrorsBeforeTouch` | False when absent. True enables filtering |
| `filterErrorKeywordsBeforeTouch` | A non-empty array names keywords to suppress before touch. When filtering is enabled, an absent or empty array suppresses **all** otherwise displayable control error text before touch. Ignored when filtering is disabled |

**Touch is blur, not focus.** Receiving focus alone is insufficient, and
leaving the control counts even if the user changed nothing. Touch state is
runtime interaction state, not form data and not an authored value.

**The form remains invalid while a required error is hidden.** Filtering MUST
NOT remove structured errors, suspend validation, modify data, or alter the
collections used by validity consumers. It does not make a rule observe errors
it would not otherwise inspect. Disabling the filter restores ordinary
presentation subject to the validation mode; it does not force errors to
appear under a hiding or non-validating mode.

Apply filtering to the **complete** set of errors eligible for the control,
including mapped additional errors. A non-matching additional error MUST NOT
be lost merely because a matching schema error was suppressed. Matching
additional errors may have their text suppressed; their structured entries and
validity contribution are unchanged.

Pre-touch filtering applies to inline Control error text. Group and Category
validation indicators summarize displayable structured errors independently of
Control touch state, so they may guide navigation before a child is blurred.

### 15.8 Read-only interaction and restrictive editing

Read-only prevents mutation of form data but does not disable every
application command. Renderer-owned mutation actions — add, remove, move,
clear — MUST obey read-only and enabled state.

With `restrict` enabled, supported interactions **prevent** invalid committed
edits rather than reporting them afterwards. Explicit `false` disables
prevention without disabling schema validation or read-only rules.

| Control family | Constraints enforced through interaction |
| --- | --- |
| Arrays, checkbox groups, multi-selects, chips | `minItems` and `maxItems` govern removal and addition |
| Additional-properties editor | `minProperties` and `maxProperties`, counting **all** properties including declared ones |
| Date, time, date-time | Supported inclusive and exclusive bounds constrain picker selection and Apply; complete typed range violations may commit with validation feedback (§18.19) |
| String input | Supported `maxLength` prevents excess entry, accounting for displayed versus stored representation |

**This is a renderer-aware policy, not a promise to turn every schema keyword
into an input filter.** A `pattern` does not imply a mask. Each catalog entry
identifies preventive support separately from validation-only support.

For arrays with restriction enabled:

- Disable or reject additions that would exceed `maxItems`, including add
  buttons, new selections and token creation.
- Disable or reject removals that would fall below `minItems`, including
  deselection, token removal, and clearing a non-empty array.
- **Evaluate batch edits against their resulting size.** A replacement
  preserving the count MUST NOT be blocked merely because the array sits at a
  boundary.
- Apply the same checks to mutation handlers as to visible action state;
  keyboard interaction MUST NOT bypass them.

**Already-invalid data must remain visible and repairable**, never truncated,
padded or rewritten on mount. Allow repairs toward validity in both
directions. Moving an item does not change array size and is not blocked by
count constraints alone.

The same applies to property counts. Renaming without changing the count is
not prohibited by count constraints alone; name and value constraints remain
separate.

For temporal entry, keep partial text as a **local draft** so it can be
completed or corrected. When restricted, picker selection and Apply must obey
supported bounds. Complete typed or pasted range violations may commit with
validation feedback under §18.19. **Do not silently clamp or replace the user's
input.** With restriction disabled, out-of-range picker edits may also commit.
Masking guides syntax independently of `restrict`.

Renderer specifications MUST declare which constraints and interaction paths
support prevention. Validation remains necessary for external data,
unsupported constraints and cross-field conditions.

### 15.9 Data schemas, rules and validator profile

For example, the form schema can make email required when contactByEmail is true:

```json
{
  "type": "object",
  "properties": {
    "contactByEmail": { "type": "boolean" },
    "email": { "type": "string", "minLength": 1 }
  },
  "if": {
    "properties": { "contactByEmail": { "const": true } },
    "required": ["contactByEmail"]
  },
  "then": {
    "required": ["email"]
  }
}
```

An explicit UI rule separately controls the email input's visibility:

```json
{
  "type": "VerticalLayout",
  "elements": [
    {
      "type": "Control",
      "scope": "#/properties/contactByEmail"
    },
    {
      "type": "Control",
      "scope": "#/properties/email",
      "rule": {
        "effect": "SHOW",
        "condition": {
          "scope": "#/properties/contactByEmail",
          "schema": { "const": true },
          "failWhenUndefined": true
        }
      }
    }
  ]
}
```

At the form root, contactByEmail true shows the email control and activates the
schema's required constraint. False or missing hides the control and does not
activate that required constraint. The rule does not create, clear, or transform
email. Existing email values remain subject to their property schema: for
example, {"contactByEmail":false,"email":""} still fails minLength even though
the control is hidden. Hiding is not a validation exemption. Applications must
coordinate schema constraints and presentation so users can resolve errors;
do not silently remove hidden values to achieve validity.

Without the explicit UI rule, conditional required validation alone does not
request that the control be hidden. Automatic UI generation and schema lookup
must not be advertised as a complete conditional-form presentation mechanism.
Properties declared only inside conditional branches require documented renderer
or generation support, or an explicitly authored UI schema with supported scope
resolution. Validator acceptance of those schemas alone does not establish that
an editor will be generated. This distinction introduces no new UI-model option
and does not change the established combinator renderer contracts.

#### Property dependencies: presence, validation, and clearing

In draft-07, an array-valued dependencies entry requires other properties when
its triggering property is present:

```json
{
  "type": "object",
  "properties": {
    "purchaseOrder": { "type": "string" },
    "billingAddress": { "type": "string" }
  },
  "dependencies": {
    "purchaseOrder": ["billingAddress"]
  }
}
```

With draft 2019-09 or later, express the same dependency as
`"dependentRequired": { "purchaseOrder": ["billingAddress"] }`, using a validator
configured for that dialect. Dependency activation tests property presence,
not truthiness or whether a string is nonempty. Dependencies are directional:
billingAddress alone does not require purchaseOrder in this example.

| Data | Result for this schema |
| --- | --- |
| `{}` | Valid; the dependency is inactive. |
| `{"purchaseOrder":"PO-123"}` | Invalid; billingAddress is missing. |
| `{"purchaseOrder":""}` | Invalid; the empty string still occupies the triggering property. |
| `{"purchaseOrder":"","billingAddress":""}` | Valid; both properties exist and neither string has a minimum-length constraint. |
| `{"billingAddress":"Main Street"}` | Valid; the dependency is inactive and the address is preserved. |

Dependencies do not automatically create, show, hide, or delete controls. Use
the ordinary property editors and explicit UI rules where conditional visibility
is wanted. Missing-dependent-property errors SHOULD appear beside the affected
control when it exists; provide discoverable object-level feedback when no such
control is rendered. Apply the shared validation-display rules and retain error
feedback for hidden or otherwise unavailable fields.

Removing the triggering property deactivates that dependency but must not remove
dependent properties or their values. Clearing follows the existing context's
semantics: if an ordinary control unsets purchaseOrder, its dependency becomes
inactive. If a dynamic additional-property string editor clears it to an empty
string while retaining the key, the dependency remains active. Only its explicit
property Delete action removes that key, subject to the shared deletion rules.

A schema-valued draft-07 dependencies entry, or dependentSchemas in newer drafts,
applies an additional schema to the whole containing object when the triggering
property is present. It does not apply only to the triggering property's value,
merge schemas by overwriting constraints, or inherently request another form.
The complete original schema remains authoritative for validation.

See the [JSON Schema conditional-validation reference](https://json-schema.org/understanding-json-schema/reference/conditionals)
for dependency semantics and dialect differences.

#### Rule data scopes and current-form schema references

Ordinary JSON Forms conditions resolve scope in the current rendering context.
At the form root, scope # selects the entire form value. Within an array item's
detail form it selects that item; #/properties/locked selects the item's locked
property, not the root form's locked property. The inspected core also treats
#/ as the current context. Condition scopes are combined with the supplied data
path, not appended to the target Control's own property value.

For example, consider:

``` json
{
  "locked": true,
  "contacts": [
    { "name": "Alex", "locked": false, "notes": "Call in the morning" },
    { "name": "Sam", "locked": true, "notes": "Email only" }
  ]
}
```

A root-level condition with scope #/properties/locked evaluates true. The same
condition on notes inside each contact detail evaluates that contact's locked
value: false for Alex, true for Sam. A READONLY rule therefore permits editing
Alex's notes and prevents editing Sam's, absent a form-wide override:

``` json
{
  "type": "Control",
  "scope": "#/properties/contacts",
  "options": {
    "detail": {
      "type": "VerticalLayout",
      "elements": [
        { "type": "Control", "scope": "#/properties/name" },
        {
          "type": "Control",
          "scope": "#/properties/notes",
          "rule": {
            "effect": "READONLY",
            "condition": {
              "scope": "#/properties/locked",
              "schema": { "const": true },
              "failWhenUndefined": true
            }
          }
        }
      ]
    }
  }
}
```

To validate the whole current item instead, use scope # with a condition schema
such as {"type":"object","properties":{"locked":{"const":true}},
"required":["locked"]}. Required prevents an absent locked property from
satisfying the properties constraint by omission. Reordering items must update
context paths so rules continue to evaluate the correct data.

This scope grammar is distinct from $dynamic paths: data.locked explicitly reads
the whole form's flag, while item.locked reads the nearest array item's flag.
Using $dynamic.options.readonly supplies an effective option, still subject to
read-only precedence; it does not redefine rule scope or override a read-only rule.

**Current-form schema reference — project extension.** The integration makes the
current form schema available to rule validation under the reference /#.
This uses standard JSON Schema $ref with an integration-provided schema resource
identified by /. It avoids duplicating the form schema in each condition:

``` json
{
  "type": "Button",
  "label": "Submit",
  "action": "submit",
  "rule": {
    "effect": "ENABLE",
    "condition": {
      "scope": "#/",
      "schema": { "$ref": "/#" },
      "failWhenUndefined": true
    }
  }
}
```

Placed at the form root, this enables Submit when the form data validates against
the current form schema. Scope selects the data; $ref selects the validation
schema. Inside an item detail, the same scope selects the item even when $ref
references the entire form schema. Do not mistake /# for a root-data escape.

Register/update the schema reference when the schema or validator changes,
preserving original reference bases, IDs, and internal/external reference
resolution. Ensure the alias belongs to the current form: forms sharing a
validator must not replace one another's schema registration. Use isolated
validation contexts or equivalent integration-managed resolution as needed.
Unresolved references must produce a diagnostic, not imply valid data.

This condition checks schema validity only. Host additionalErrors, published
editor diagnostics, and pending validation do not automatically participate.
Use the separate combined-validity integration when a command must also wait for
or reject those states. The /# alias is an extension guarantee, not something
ordinary JSON Forms rule evaluation provides without schema registration.

#### Reusable schema fragments and function conditions

Use schema-based conditions for the portable rule representation. In addition
to the current-form root reference /#, reference a fragment without copying its
schema definition into the rule:

``` json
{
  "effect": "ENABLE",
  "condition": {
    "scope": "#/properties/address",
    "schema": { "$ref": "/#/properties/address" },
    "failWhenUndefined": true
  }
}
```

A shared definition can instead be referenced as
`{"$ref":"/#/$defs/address"}` (or the schema dialect's definitions location).
The data scope and schema fragment must describe the intended validation target.
Reference reuse avoids schema duplication and may reuse compilation; it does not
inherently reuse the form's previous validation result. Validating a fragment
alone also does not test constraints on that value defined elsewhere in the
whole form schema. Do not introduce a new VALIDATION condition type: portable
conditions retain existing JSON Forms syntax and evaluation.

The supported JavaScript/TypeScript core integration also accepts a synchronous
condition.validate function returning a boolean. Its context contains data
(scoped value), fullData, path, uischemaElement, and config. It does not supply
errors, additionalErrors, or pending validation directly. Config access is part
of the inspected core callback contract, not an additional project-only context
field. Keep the current callback context aligned with core. This runtime capability
is not a portable executable representation for Kotlin or other platforms.

A future integration adapter may expose a read-only validation-state snapshot
without modifying core, using the existing function-adaptation mechanism. Such
an extension would need explicit semantics for errors, additional errors,
pending/current state, and reevaluation when validation changes independently of
data. This is a future design possibility, not a currently supported context field
or required implementation. No new validation-state injection is defined here.
For now, use portable schema-reference conditions or application-owned TypeScript
callbacks as described below.

A host can use a closure to read already-computed validation state, avoiding a
second schema validation. For example, in application-owned TypeScript:

``` ts
import { RuleEffect, type Rule } from '@jsonforms/core';

type ValidationSnapshot = {
  current: boolean;
  pending: boolean;
  errors: readonly unknown[];
  additionalErrors: readonly unknown[];
};

function submitRule(
  getValidation: () => ValidationSnapshot | undefined
): Rule {
  return {
    effect: RuleEffect.ENABLE,
    condition: {
      scope: '#',
      validate: () => {
        const state = getValidation();
        return state !== undefined && state.current && !state.pending &&
          state.errors.length === 0 && state.additionalErrors.length === 0;
      }
    }
  };
}
```

Attach the returned rule to the Button. ValidationSnapshot/getValidation are
host-owned application interfaces in this example, not new core context fields
or serialized UI-schema options. additionalErrors must include the host's and
participating renderers' published errors. Pending/current must reflect the latest
data and validation configuration; unavailable or stale results must not count
as valid. The host must arrange rule reevaluation when this state changes, even
without a data edit. Reading a closure alone does not establish that subscription.
The same requirement applies if a host exposes validation state through config.

A function supplied directly by trusted application code needs no string
compilation. JSON cannot carry that function. Where the JavaScript integration
supports serialized condition.validate strings, the string is a complete function
expression accepting context, not the async body syntax of Button.script:

``` json
{
  "effect": "ENABLE",
  "condition": {
    "scope": "#",
    "validate": "(context) => context.data !== undefined"
  }
}
```

This serialized extension requires
jsonformsExtended.security.allowScriptEvaluation true before compilation or
execution and must respect the existing CSP/security contract. No executable
string is portable merely because it is stored in JSON. Disabled/unsupported
execution must be diagnosed and must not be silently treated as a satisfied
condition or dropped to leave a guarded action enabled. The integration must
handle the affected action conservatively for either rule polarity. The callback
must return a boolean synchronously; promises are not valid condition results.

#### Validator profile and default assignment

The web reference integration uses Ajv with the following selected defaults.
These are **Ajv-specific validator construction options**, not UI-schema fields,
JSON Schema keywords, or jsonforms.config properties, and their names are not a
cross-validator API.

| Ajv option | Default | Intended capability |
| --- | --- | --- |
| `allErrors` | true | Collect multiple validation failures rather than stopping at the first. |
| `verbose` | true | Provide richer error metadata for mapping and presentation. |
| `strict` | false | Disable Ajv's strict schema checks; this does not disable instance validation and is unrelated to UI restrict. |
| `addUsedSchema` | false | Avoid automatic registration of schemas supplied to compile/validate; explicit registration remains available. |
| `useDefaults` | true | Assign supported schema defaults to missing properties/items during validation. |
| `$data` | true | Enable supported data-dependent keyword values using Ajv's $data reference extension. |
| `discriminator` | true | Enable Ajv's supported discriminator handling for tagged oneOf schemas. |

The first four settings come from the core validator factory; the extended
profile enables the last three. The profile also registers formats through
ajv-formats and extended formats/keywords and error localization/customization.
Those plugins and project keywords are capabilities, not additional core JSON
Schema guarantees. A host-supplied validator must have its capabilities documented
rather than being assumed to inherit the default factory's setup.

Each UI technology should select a validator offering comparable capabilities
where possible and enable equivalent defaults. Where an engine uses different
APIs, reproduce the observable behavior rather than copying Ajv option names.
Declare unsupported formats, keywords, default assignment, data references, or
discriminator behavior explicitly. A platform need not execute JavaScript to
provide equivalent validation. Compatibility tests should exercise the selected
schema dialect and supported extensions; permissive handling must not silently
claim validation of unsupported constraints.

Distinguish three default mechanisms:

- Renderer display fallbacks, such as a provisional slider thumb position, do
  not themselves write data.
- Explicit Add or permitted type/branch changes initialize values through the
  schema/default-generation mechanism.
- Validator default assignment may change missing properties during validation,
  independently of renderer initialization.

For example, validating {} against
{"type":"object","properties":{"name":{"type":"string","default":"Anonymous"}}}
with useDefaults true can insert name: "Anonymous". Clearing that property to
undefined may therefore cause subsequent validation to restore it. The renderer
must not independently reapply the default during clearing, but permanent absence
cannot be promised when the configured validator assigns defaults. Under this
profile an empty string is not missing; Ajv's separate useDefaults: "empty"
behavior is not enabled. Dynamic string properties cleared to "" retain that
value and key under ordinary default assignment.

Default assignment is nonstandard validator behavior; JSON Schema default alone
does not mandate data mutation. Ajv cannot replace the root argument directly,
and default assignment has supported-location limitations, including combinator
contexts. Do not promise that every default in every schema is applied. See
[Ajv data modification and defaults](https://ajv.js.org/guide/modifying-data.html).

Rule evaluation must leave live form data unchanged even when the form's ordinary
validation profile assigns defaults or uses other mutating keywords. Use a
nonmutating rule-validation profile or validate an isolated value as appropriate,
with matching schema-reference/format support. This includes /# schema-reference
conditions. Clearly distinguish validation of the supplied value from validation
of a normalized copy if normalization is retained. Prevent hidden mutations caused
merely by rendering or evaluating a button condition. Validator-driven mutations
in the ordinary form pipeline must be reflected consistently in form state and
change notifications.

#### Optional validator-specific schema extensions

| Feature | Location | Effect |
| --- | --- | --- |
| `useDefaults: true` | Validator construction | Enables supported default assignment; it is not a schema keyword. |
| `transform` | Schema extension keyword | Applies ordered string transformations that can modify stored values during validation. |
| `dynamicDefaults` | Schema extension keyword | Supplies computed defaults using registered providers. |

For example, this schema requests normalization of a nested string:

```json
{
  "type": "object",
  "properties": {
    "name": {
      "type": "string",
      "transform": ["trim", "toUpperCase"]
    }
  }
}
```

With the registered transform implementation, validating
`{"name":" Alice "}` can change the value to `{"name":"ALICE"}`.
This is a data transformation, not presentation formatting or a renderer action.
The web integration also supplies project transformations
such as capitalize and startCase; their registration does not make them standard
JSON Schema behavior.

Computed defaults are likewise validator behavior, separate from generic
UI-element overrides through $dynamic. Provider availability, evaluation timing,
arguments, and environment dependencies belong to the validator integration's
capability documentation. Do not assume a provider computes a fresh value for
every initialization unless its documented semantics guarantee that behavior.
Browser URL access and JavaScript execution are not required of native ports.

Where a provider compiles or executes a supplied JavaScript string, the existing
jsonformsExtended.security.allowScriptEvaluation policy applies before compilation
and execution. Enabling a validator keyword must not bypass that policy. Other
platforms may offer native providers without supporting JavaScript strings.

The data-mutation and rule-isolation requirements above also apply to these
keywords. Their use must not silently mutate live data during rule evaluation.

#### Extended validator capabilities

The extended validator profile enables registered keywords and authored error
messages by default. Its keyword inventory is the declared compatible
`ajv-keywords` profile, supplemented by `capitalize` and `startCase` transforms.
`capitalize` uppercases the first character and lowercases the rest; `startCase`
splits supported word boundaries and capitalizes words. Transform order is
significant, including normalization before `enum` comparisons.

Computed-default providers include `date`, `time`, `datetime`, `dateUnit`,
`searchParams` and `dynamic`, alongside the keyword plugin's providers. Date/time
providers may accept a format and duration offset; `searchParams` reads an
explicit query parameter in a browser host. These values initialize missing
properties once and never become reactive derived fields. Provider arguments
and environment access must be declared by the host. A non-browser runtime may
omit browser providers and must report that limitation.

`dynamic` compiles a function from its arguments and therefore requires
`jsonformsExtended.security.allowScriptEvaluation` before compilation. Cached
validators must not allow a privileged form's compiled expression to execute in
an unprivileged form. Separate the compilation cache by policy or otherwise
recheck the permission at the execution boundary.

When `errorMessage` wraps underlying validator errors, restore their original
keywords and instance paths for per-field routing and pre-touch filtering, while
applying the authored message. Resolve that message through
`error.errorMessage.<message>` and use its literal text when no translation is
available. Localize validator wording at presentation time so a locale change
refreshes errors without requiring a data edit. Do not assume validator-time
message mutation alone supplies that behavior.

#### Error-message customization and translation

For example, a control can supply an explicit translation prefix:

```json
{
  "type": "Control",
  "scope": "#/properties/name",
  "i18n": "profile.name"
}
```

The existing default core pipeline uses the following precedence when the
control has errors:

1. `profile.name.error.custom`, if resolved, replaces the combined error text
   for that control. Its translation context includes schema, uischema, path,
   and the matching errors.
2. Otherwise, each error is translated separately. For a minLength error, try
   `profile.name.error.minLength`, then `error.minLength`.
3. If neither resolves, try translating the error's message itself, then use
   the fallback message. Core also simplifies its recognized default English
   required-property message for presentation beside the affected control.
4. Combine the resulting per-error messages using the core presentation helper.

The keyword minLength is illustrative. For `required`, core first looks up
the containing object's schema i18n prefix when deriving the schema-based
keyword key. For example, use `profile.error.required` when the object prefix
is `profile`. The affected field still owns the displayed message. The UI-schema i18n prefix takes precedence over schema i18n metadata;
without either, core derives a prefix from the data path, omitting array indices
and using root for the empty path. A host-supplied translateError callback can
replace the default per-error translation behavior. Missing translation lookups
must preserve the undefined/fallback semantics expected by this pipeline.

For example, a locale catalog for the Control above can provide:

```json
{
  "profile.name.error.minLength": "Enter a longer name.",
  "error.required": "This field is required."
}
```

The first key overrides minLength only for that control prefix. The second is a
global fallback for required errors. To replace every displayed error for the
name control with one message, add `profile.name.error.custom`. Use that key
only when intentionally replacing all its error details. Catalogs are passed
through the form's i18n translator, not through UI options or JSON Forms config.

A minimal TypeScript host using flat catalog keys can use core's createTranslator:

```ts
import { createTranslator } from '@jsonforms/core';

const messages: Record<string, string> = {
  'profile.name.error.minLength': 'Enter a longer name.',
  'error.required': 'This field is required.'
};
const i18n = {
  locale: 'en',
  translate: createTranslator((key, fallback) => messages[key] ?? fallback)
};
// Supply i18n to JsonForms; replace the catalog/translator when locale changes.
```

Return the supplied fallback for an unknown key, including undefined when no
fallback was supplied. Returning the key itself for every miss would stop the
error lookup chain prematurely. Translators may use the context's error.params
for parameterized messages; interpolation syntax belongs to the translator, not
JSON Forms core. An empty-string translation is an intentional resolved value,
not a missing key, and does not clear the underlying validation error.

**AJV localization versus control overrides.** The extended web validator profile
uses ajv-i18n to localize generated AJV messages after failed validation. It reads
the current i18n locale, first tries an exact supported locale, then its language
subtag (for example bg-BG falls back to bg). If no localizer is available, it
leaves the generated messages unchanged. The integration includes Bulgarian
localization. This is validator-adapter behavior, not a portable UI-model option
and not automatic behavior of a caller-supplied AJV instance.

Control translation happens after this validator localization. Thus a localized
AJV message is the fallback, while field-specific and global keyword keys can
still replace it. Prefer stable keyword keys to keys made from raw error text:
AJV message text may change with locale or validator version. ajv-i18n localizes
validator messages; it does not translate labels, buttons, or arbitrary host
additionalErrors. Its wrapper reads the locale when validation runs; refreshing
already-produced messages on a locale change requires the host's localization
or revalidation lifecycle, not a change to form data.

A render-time AJV localization adapter must preserve this precedence too: localize
a copy of the generated error, then apply the normal per-error translation
lookup with that localized message as fallback. Do not return the localizer's
message before checking field-specific and global keyword overrides, and do not
mutate errors stored in form state. Preserve intentionally empty translations.
For example, `reviewers.error.contains` may say “Select Lead for at least one
reviewer.” even when an AJV localizer is active. Verify both a resolved override
and a missing override; the latter must retain the localized AJV fallback.

**Scalar-composition summaries.** These use the same combined-message and
per-error override pipeline. For a Control with `i18n: "quantity"`, supported
overrides include `quantity.error.custom`, `quantity.error.oneOf`,
`quantity.error.anyOf`, and global `error.oneOf` / `error.anyOf`.
`composition.multipleMatches` and `composition.noMatch` customize the renderer's
summary fallback, distinguishing multiple matching oneOf alternatives from no
matching alternative. The ordinary control/keyword/message overrides still take
precedence. Without an explicit composition override, preserve messages already
localized by ajv-i18n or supplied by ajv-errors; do not replace them with an
English summary. More explanatory summaries may replace stock English AJV text.
A custom i18n.translateError callback replaces the default per-error pipeline;
the control's error.custom override still takes precedence over that callback.

The extended validator profile also accepts the optional schema extension
`errorMessage`, provided by ajv-errors. For example, a property schema may be:

```json
{
  "type": "string",
  "minLength": 3,
  "errorMessage": {
    "minLength": "nameTooShort"
  }
}
```

The extended adapter translates the custom message through
`error.errorMessage.nameTooShort`, falling back to `nameTooShort`. A translation
such as "Enter at least three characters" therefore supplies the readable text;
a literal readable message may also be used when no translation is provided.
The adapter unwraps the ajv-errors wrapper into its underlying errors, preserving
their keywords and paths while assigning the custom message. Subsequent core
control-level or keyword-level translations can still override that message.
One custom message may cover several underlying errors; it does not imply a
single error object or erase their individual validation meaning.

**Combined error summaries.** Array and container indicators must retain structured
error boundaries rather than concatenate messages into a sentence or split an
already formatted sentence heuristically. Show each message on a separate list
item with translated field context and one-based array row numbers. Identical
messages from different rows remain separate. Include the total number of
eligible validator errors, including host additional errors, using the same
validation-mode rules as the indicator. Counts describe errors, not visible
controls or rendered list items; intentional empty-string translations must not
change validity or counts.

The count inside an open summary follows this rule even when
`showValidationIndicatorCount` is off. That option controls the compact marker
and its short preview. Activating a marker in a tab, step, accordion header,
or collection item opens feedback without changing selection or disclosure.
With `showValidationDetails: false`, show the localized notice under §8.3
in the collection header and its aggregate item indicators. Field-level
feedback and direct array messages continue to use their normal translation
pipeline.

Use the ordinary control `error.custom`, per-error translator, field keyword,
global keyword, and schema `errorMessage` pipeline described above. Do not invent
a parallel business-message dictionary or replace localized/schema messages
with generic English. Authors should supply actionable domain text through those
existing mechanisms. Resolve field labels through the same i18n keys as the
field; preserve a readable path when a label cannot be resolved. For a table
field displayed only in whole-row details, use the Control from the effective
detail layout for the errored item's path. Apply the authored, registered, or
generated layout precedence in §18.21.1. For a composite cell, resolve the
label and message from its effective cell detail at the cell's binding path.
A row-scoped cell resolves its detail from the row. A property-scoped cell
resolves it from the property. Use the same message in the compact preview
and disclosed summary. Summary formatting does not open the editor, change
row selection, or change which errors the container owns.

Initially show at most three entries. Longer summaries offer translated
`validation.showMore` (with remaining `count`) and `validation.showLess` actions.
Expansion affects presentation only. Bound expanded content to the viewport and
allow vertical scrolling, wrapping long messages instead of widening the form.
Interactive actions belong in a keyboard-accessible popover or equivalent
native disclosure, not an interactive ARIA tooltip. A noninteractive hover/focus
preview may accompany the focusable summary trigger. Opening, closing, and
expanding the summary must not modify form data or hide field errors.

The errorMessage keyword is a validator-specific schema extension, not a
UI-schema field, jsonforms.config option, or standard JSON Schema keyword.
Other validator integrations must declare equivalent support or its absence.

Renderer-generated additionalErrors participate in the core control-message
pipeline when mapped to the control's path. They do not automatically pass
through the Ajv validator-message localization wrapper. Participating renderers
must provide meaningful fallback messages and support translation, including
Monaco's single error summary and file-selection failures. Preserve error
ownership, paths, and validity independently of the displayed translation.
Preserve empty JSON Pointer segments when routing and resolving authored
messages. The empty pointer identifies the root, `/` identifies its empty-name
property, and `//a~1b~0c` identifies that property's `a/b~c` child. Escaped
property and dependency names remain literal when looking up messages.
An isolated value editor MUST display host-provided errors owned by its exact
document location. Translate their paths into the isolated editor's local
coordinates for presentation and keep the host's original errors and document
paths intact. This applies when host validation supplies the errors separately
from the renderer's validator.
Changing locale should refresh displayed messages without requiring a data edit;
this applies to validator errors and renderer-generated additionalErrors alike.

## 16. Adaptive behaviour

This model supports **adaptive layout**, not separate arbitrary UI-schema
branches per device class.

Portable mechanisms: horizontal and vertical layouts; the span, weight and
fixed sizing model; `wrap`; `minItemWidth` auto-fit; natively responsive
widgets; and documented family capability behaviour.

A renderer on a small screen SHOULD use platform-appropriate controls while
preserving semantic intent — a date Control may present a platform date picker
on one device and a desktop picker on another; both are the same Control.

Deeply nested structural layouts remain spacing-neutral.

Named [container breakpoints](#67-container-breakpoints) adapt child sizing
inside a horizontal layout. Use content- and container-driven layout before
selecting different UI schemas for genuinely different workflows.

A host MAY select a different UI schema where a product genuinely requires a
substantially different workflow. That is **composition outside the portable
element language**, not a hidden automatic branch inside a Control.

## 17. External context, visibility and security

Rules remain the portable mechanism for data-driven visibility and enablement.

External application state — role, feature flags, entitlements, workflow mode
— may influence which UI schema, config or context the host supplies. A host
may also expose safe values through the permitted Label parameter `context` namespace
for non-sensitive presentation options.

> **UI visibility is never an authorization boundary.**

An administrative UI may include controls a restricted UI omits, but the
service MUST independently reject unauthorized operations. Hiding a Button or
Control is presentation, not enforcement.

Recommended patterns, in order:

1. The host selects or composes the authorized UI schema for the current user.
2. Ordinary rules handle conditions based on form data.
3. In the experimental §11 profile, safe external context may drive dynamic UI values.
4. Renderer and platform escape hatches are **not** an authorization system.

The published static authoring profile does not imply `$dynamic` support. The
experimental §11 profile permits structural changes such as `elements`, `rule`, `name` and
`variant`, but they remain presentation only. Where authorization requires a
different UI, the host still enforces permission independently of resolution.

## 18. Renderer behaviour specifications

The portable model defines semantics. Each renderer set SHOULD carry its own
behaviour specification documenting: canonical variants supported; established
options and their encodings; schema keywords honoured; default and fallback
behaviour; visual and usability behaviour; accessibility; invalid and
out-of-domain data behaviour; read-only, enabled and constraint behaviour;
internationalization support; useful underlying-library enhancements; and its
escape-hatch namespace.

### 18.1 Catalogue structure and provenance

A catalogue entry describes **runtime behaviour**. Suggested renderer names
are descriptive identifiers, not new serialized types or variants.

Every entry MUST state its provenance (§5.2), including option-level
exceptions to the entry's own origin, and MUST identify:

- Suggested name, visual presentation and interactions.
- Exact selection conditions, including selection with a **generated** UI
  schema, tester rank, and competing renderers.
- Supported options with types, defaults and precedence — **separating
  selection, display, storage and underlying-component properties**.
- Schema keywords used for selection, widget constraints and validation.
  **Validator support alone does not establish widget support.**
- Missing, null, invalid, read-only, disabled and fallback behaviour.
- Applicability per family and version.

Entries MUST include a concrete schema and UI-schema selection example, and at
least one **incompatible-schema** example where selection could otherwise
mislead. Examples supplement applicability rules; they do not replace them.

**A feature present in one family MUST NOT be described as supported by all.**
Package membership and upstream provenance are separate facts.

### 18.2 Separating the effects of a keyword

Every entry must separate these. A keyword may have more than one effect, and
listing it as "supported" is insufficient:

| Effect | What must be explained | Example |
| --- | --- | --- |
| **Selection** | Eligible types, resolved scope, required schema/UI combinations, competing presentations | A date control accepts a string with a schema or UI date format |
| **Presentation** | Changes to the visible widget or available interactions | A meridiem option changes time-picker interaction |
| **Input restriction** | Which edits are prevented, and on which input path | A temporal format bound limits restricted picker choices; complete typed range violations retain validation feedback |
| **Conversion and commit** | Parsing, formatting, stored value, and when edits reach form data | A save format changes serialization; staged actions defer commits |
| **Validation only** | Errors reported without changing the interaction | A `pattern` does not imply a mask or character filter |

### 18.2a Temporal pickers and `views`

`options.views` names the panels a temporal control offers. It is **not
date-only**: a date control takes calendar views, a time control takes time
columns, and a date-time control takes both.

| Control | Admissible views |
| --- | --- |
| Date | `year`, `month`, `day` |
| Time | `hours`, `minutes`, `seconds` |
| Date-time | all six |

The **finest date view named** is where the calendar lands. The time views
name the columns drawn.

Two rules make it safe to author:

- **`views` never changes the save format.** A year/month picker storing a
  full date is a legitimate request, and asking for hours and minutes does not
  stop seconds being stored. An implementation MUST NOT infer one from the
  other — inferring picker granularity from the stored format makes storage
  decide the interaction, which is backwards.
- **An array naming no view of a kind the control uses leaves that half to the
  display format**, rather than blanking it. This matters because a date-time
  control's natural default array contains date views that a time panel must
  not read as "no columns".

A view the control cannot use is accepted and ignored.

**A separate option for whether selecting a value closes the picker is not
introduced.** Some renderer families spell that as its own boolean; here it is
the staging behaviour of `showActions`, and two encodings for one presentation
are forbidden (§5.2).

### 18.3 Shared control behaviours

These apply across the catalogue and are specified once.

**Placeholder hints.** `options.placeholder` supplies a hint shown in an empty
control. It is a hint, never a value, never a default, and never a substitute
for a label.

**Input composition and string length.** Text entry MUST NOT break
composition-based input methods. String length constraints operate on the
**stored representation**; a displayed representation may differ, and a
grapheme is not necessarily one code unit.

**Initial focus.** `options.focus` requests initial focus. Authors SHOULD
identify one intended target per active view. When several controls request
focus, the result is not portable; a diagnostic SHOULD report the conflict.
The detailed lifecycle and focusability rules are in §18.28.

**Descriptions and required markers.** `showUnfocusedDescription` controls
whether a description is visible when the control is unfocused.
`hideRequiredAsterisk` hides the visual required marker **without changing
required validation or accessible required-state information** — a renderer
MUST NOT implement it by removing the accessible required state.

**Validation feedback for ordinary text fields.** Expose the invalid state
and associate the visible error message with the editable control for
assistive technology. Keep the field's accessible name as its label. Refresh
the error association when the message changes and remove it when the error
clears or becomes hidden under the ordinary field feedback policy. Apply the
same rules inside detail editors. When a compact table text or numeric
editor has no field label, use the resolved column heading as its accessible
name. Associate field-level feedback with that row's editor independently
of its name, including when the feedback is shown in a tooltip.

**Clear affordance.** Where a control offers clearing, clearing writes the
shared empty representation and is subject to read-only, enabled and
`restrict`. Clearing is an ordinary edit and does not prompt the destructive
confirmation policy.

### 18.3a Input adornments

An applicable input Control MAY declare `options.startAdornment` and
`options.endAdornment`. These are logical start and end edges of the editable
field, following writing direction. Each value is a literal string, one
adornment object, or an ordered array of adornment objects. An empty string or
empty array contributes nothing. Arrays preserve authored order; strings
inside arrays are not part of this grammar (use a text object). A renderer
normalizes the three shapes to an ordered list before presentation.

```ts
type InputAdornment =
  | { kind: 'text'; text: string; i18n?: string; tooltip?: string }
  | { kind: 'icon'; icon: string; label: string; i18n?: string;
      tooltip?: string; decorative?: false }
  | { kind: 'icon'; icon: string; decorative: true };
type InputAdornmentValue = string | InputAdornment | InputAdornment[];
```

A string is literal visible text, retaining the plain-string behavior of JSON
Forms React Material `startAdornment` and `endAdornment`. An object opts into
localization or an icon. For an object with nonempty `i18n`, resolve
`<i18n>.text` or `<i18n>.label` for the visible text or accessible name.
Resolve `<i18n>.tooltip` only when an authored `tooltip` is present. Use each
authored property as fallback. Do not derive keys
from array indices, the Control prefix, or English text. Text is plain text;
markup, HTML, component props, executable expressions, and action handlers are
not adornment content. Missing translation retains the fallback and locale
changes update resolved content without writing form data.

`icon` is a semantic identifier resolved through a renderer/host icon mapping,
not a UI-library icon name or markup. The mapping may render a platform-native
symbol. If the identifier is unavailable, display the localized `label` as
text; an unavailable decorative icon may be omitted. A nondecorative icon MUST
have a nonempty fallback `label`; `decorative: true` removes it from the
accessibility tree and MUST NOT be paired with `label`, `i18n`, or `tooltip`.
A nondecorative icon's localized label is its accessible name. A configured tooltip on either kind of adornment supplements its
visible text or accessible name, is accessible by keyboard focus and pointer,
and does not replace validation or field help. An icon with a tooltip is an information affordance,
not an action; it MUST NOT mutate data. Interactive adornments require a
separate action contract.

Adornment content is display-only. It MUST NOT be stored, parsed as part of the
value, submitted, included in copyable input text, or used to change the JSON
Schema unit or validation. Applicability depends on the rendered editor, not
only its schema type or `format`. An input-like Control with a coherent text-entry
surface SHOULD support adornments where its renderer can attach them without
breaking editing or native controls. This includes ordinary and multiline text,
masked and password inputs, number and integer entry, editable choices, and
text-entry presentations for date, time, date-time, duration, cron, and color.
For password, end placement must preserve reveal and clear; for time, duration,
and cron it must preserve picker and clear actions. A color swatch or picker
trigger remains operable. A slider, checkbox, OTP box group, composite editor,
or code editor is not automatically eligible merely because its value is text or
it contains an internal text field. Such a variant MAY support adornments only
when it defines a coherent outer field boundary and satisfies the same
placement, focus, and accessibility contract. A renderer set MUST declare
support by control/variant and SHOULD diagnose an inapplicable or unsupported
value rather than silently claiming support. A supported renderer MAY use native
input slots or an attached field wrapper. The adornment MUST appear within the
visible input boundary, sharing its field chrome with editable text and native
controls. Placing it beside a separately bordered input is insufficient.
By default, `startAdornment` occupies the outermost logical start position:
it precedes native input parts such as a leading date/time/date-time picker
icon, duration or cron picker trigger, color swatch or picker trigger, password
icon, and search icon. By default, `endAdornment` occupies the outermost
logical end position: it follows native clear/reveal buttons, dropdown arrows,
picker triggers, number steppers, validation indicators, and other built-in end
content. A renderer MAY follow its UI library's established adornment slot or
ordering convention instead. In that case it MUST preserve
the library's familiar control placement and keep both adornments and native
controls visible, operable, and distinguishable.
Leave enough visual space between an adornment and the neighboring value or
control to read them separately, including when a prefix ends next to a
digit. Use layout spacing so the gap does not become part of the stored value
or the accessible label.

Composition MUST preserve input focus, validation, accessible naming, and
narrow-layout usability. Hovering, focusing, editing, and revealing native
controls MUST NOT shift the value or hide an adornment. When a persistent
action or control indicator shares the trailing edge with conditional Clear,
the persistent part MUST come first in logical input order. Space reserved
for Clear MUST sit after the persistent part. Adornments MUST preserve the control's
normal clear-button visibility policy; a clear action that ordinarily appears
on hover or focus MUST NOT become permanently visible because adornments are
present. Native clear, picker, and number stepper controls MUST NOT overlap
adornment content or each other, and a tooltip MUST NOT cause
viewport-width oscillation or horizontal scrolling. An adornment MUST NOT cover
editable text, a picker icon, or another control. Read-only and disabled
states preserve informational content and its accessible explanation.
Tooltips MUST use the renderer family's theme semantics, including dark mode,
and remain legible and operable by keyboard and pointer.

See the [input-adornments example](../examples/input-adornments/README.md).

### 18.4 Pending edits, commit timing and cancellation

A renderer integration may debounce ordinary edits. This is a behavioural
contract, not a core-managed queue and not a debounce option.

Distinguish the **visible draft**, the **committed data and its validation**,
and the **snapshot delivered to host listeners**. These update at different
times. Neither delay makes validation of an earlier value proof that the
latest draft is valid.

- **Blur SHOULD flush** a pending committable edit before presenting its
  validation errors.
- **An action that consumes form data MUST resolve pending edits** and use the
  resulting data and validation state before proceeding. Do not rely on blur
  alone: keyboard-triggered actions may run without moving focus.
- A collection command that flushes a committable edit MUST remain eligible
  when the host acknowledges that exact update and the command still targets
  the same occurrence under the current permissions and constraints.
  Preserve the acknowledgement through renderer wrappers and host adapters.
  Publishing or acknowledging a local edit MUST NOT restore an earlier
  value or its validation after a later local edit has committed.
  A separate or ambiguous replacement invalidates a pending occurrence-bound
  command, even if its JSON is equal to the flushed data (see §31.1).
- **Flushing does not** force incomplete drafts into the data model, bypass
  input restrictions, or accept edits explicitly staged until confirmation.
  An unresolved draft MUST NOT silently be treated as committed.
- **Clear supersedes queued edits**, so an old callback cannot restore the
  cleared value.

A completed commit may equal the value already stored in the current model. In
that case, any pending contribution for that edit MUST settle without requiring
a data-change event or a new data snapshot: there may be no such acknowledgement.
Notify participating validity consumers when this state changes. Preserve newer
queued drafts, unresolved edits and independent pending validation; completing a
no-op write does not make those contributions valid.

**Disposal must leave no stale write callback active**, and there are three
ways a queued write outlives its target — only one of which is disposal:

1. **The control is disposed.** Cancel — **do not flush**: flushing on
   disposal can recreate deleted data or write into a different item.
2. **The control is rebound to another path.** The queued write still carries
   the old path and must be cancelled.
3. **The path stays and what it points at changes.** This is the case
   implementations miss: deleting an array item shifts the rest, and a list
   keyed by path does not unmount or rebind the control at that index — it
   re-renders with a different item's data. Neither of the first two
   mechanisms fires.

**The path alone is insufficient evidence that the original target still
exists.** The evidence for the third case is the value arriving from outside,
which MUST be distinguished from **normal host feedback of the
just-committed data** — otherwise the guard cancels ordinary typing, because
a commit lands mid-word and returns as a property while later keystrokes are
still queued. Recording the value last written is sufficient to tell them
apart.

Recheck mutation permissions and target identity before a delayed commit: a
queued edit MUST NOT bypass a later read-only state or restriction.

### 18.5 Choice and suggested-string controls

These are suggested renderer names, not additional UI-schema element types.
All use `Control`. Searchable finite choices and free-text suggestions have
different data semantics even when their widgets look similar.

| Suggested name | Schema applicability | Typical presentation |
| --- | --- | --- |
| Enum choice control | Resolved schema defines `enum`; core also recognizes `const` as a single-choice case | Select one permitted value from a dropdown or searchable list. Supported value types must be declared per renderer. |
| Named choice control | Supported `oneOf` with `const` on each branch; branch `title` supplies a human-readable label when present | Select a label while storing its corresponding constant value. Arbitrary `oneOf` schemas are not finite-choice lists. |
| Autocomplete choice control | Same finite-choice applicability as above, with searchable presentation requested or selected by default | Type a search query to filter permitted choices, then select a value. Search text is not itself a new allowed value. |
| Suggested string control | String schema with UI `options.suggestion` containing an array of strings | Free-text entry with optional suggestions; values outside the suggestions remain permitted if the schema accepts them. |
| String-or-enum control | Supported `anyOf` containing a string enum branch and a non-enum string branch | Offer the enum values as suggestions while allowing values accepted by the other branch. Additional schema constraints still apply. |

The String-or-enum presentation must not be generalized to every `anyOf`.
Renderer-family specifications must define the accepted branch shapes and
fallback to ordinary combinator rendering for unsupported combinations.

#### Choice options and observable effects

| Option or schema keyword | Effect |
| --- | --- |
| UI `autocomplete: true` | Requests searchable finite-choice selection. |
| UI `autocomplete: false` | Requests a non-searchable choice selector. It does not request radio buttons or imply a platform-native select. |
| UI `autocomplete` absent | Uses a Boolean `config.autocomplete` if supplied, otherwise the renderer family's documented default (§5.5). |
| UI `format: "radio"` | Requests visible radio choices through the existing convention. Interactions with other presentation requests must be documented. |
| UI `suggestion` | An array of suggested strings; does not add an enum constraint or authorize values forbidden by the schema. |
| UI `placeholder` | Input/search/empty-selection hint; does not become a stored value. |
| UI `clearable` | Exposes a clear action where supported, subject to enabled/readonly state and the host's empty-value contract. Clearing may produce a validation error. |
| Schema `enum` / `const` | Supplies permitted stored values, affecting both choice construction and validation. |
| Branch `title` and supported i18n metadata | Supplies choice labels without changing stored values. |
| Schema `pattern`, `minLength`, `maxLength` for free-text strings | Validates the stored string; suggestions do not replace these constraints. Input restrictions, if any, must be separately documented. |

Radio groups may use a segmented presentation with native radio semantics.
Keep every option label readable and the selected option visually identifiable,
including when an animated indicator cannot be positioned.

Use the established `options.autocomplete` encoding. Searchability does not
mean accepting arbitrary
new values. Likewise, a combobox-shaped widget is not sufficient evidence
of search support: a searchable renderer must define how the displayed
choices respond to the query, including labels, locale, and empty results.
Remote lookup and asynchronous suggestions are not implied by this option.

An example of finite searchable choices:

``` json
{
  "type": "Control",
  "scope": "#/properties/department",
  "options": { "autocomplete": true }
}
```

Here the department property defines its permitted values through `enum`
or a supported constant-based `oneOf`. For a plain string accepting other
values, use suggestions instead:

``` json
{
  "type": "Control",
  "scope": "#/properties/department",
  "options": { "suggestion": ["Engineering", "Finance", "Operations"] }
}
```

#### Radio-choice layout and interaction

Suggested renderer names: `RadioGroupControlRenderer` and
`OneOfRadioGroupControlRenderer`. Select supported enum or oneOf/const choices
with options.format radio, using the existing JSON Forms convention. This does
not apply to arbitrary oneOf branch forms. The orientation and interaction rules
below define the project's shared presentation contract.

Resolve radio orientation as in §5.6: local `options.vertical`, then
`config.jsonformsExtended.radio.vertical`, then false. Effective false
arranges choices horizontally and allows wrapping. Effective true stacks
choices vertically. Use one group label with a label beside
each radio, preserving schema choice order. Preserve original choice value types;
labels and internal widget strings must not become stored values. Provide keyboard
navigation and accessible orientation consistent with the displayed arrangement.

Missing data starts with no selection; mounting must not choose the first option.
Activating the selected radio does not clear it. Radio groups default to
no Clear action. When enabled, use the shared clear action,
including focus/hover visibility, enabled/readonly handling, and dynamic-property
clear semantics. Invalid/out-of-domain data remains available for correction and
must not silently map to an unrelated choice. Group descriptions and errors
follow the shared presentation contract.

Format radio determines the presentation; autocomplete has no effect on this
renderer. No additional radio variant or orientation alias is introduced.

``` json
{
  "schema": { "type": "string", "enum": ["Standard", "Express"] },
  "uischema": {
    "type": "Control",
    "scope": "#",
    "options": { "format": "radio", "vertical": true }
  }
}
```

#### Choice-label translation

For example, the department property may have this schema:

```json
{
  "type": "string",
  "enum": ["eng", "fin"]
}
```

Its control can supply a translation prefix:

```json
{
  "type": "Control",
  "scope": "#/properties/department",
  "i18n": "department"
}
```

Core looks up department.eng and department.fin, falling back to eng and fin
as labels. Non-string enum values use their JSON serialization as the initial
label; their stored values retain their original JSON types. The prefix follows
the core precedence described under error-message translation: UI-schema i18n,
then schema i18n, then the data-path-derived prefix.

For constant-based named choices, explicit branch keys make translations
independent of the fallback title:

```json
{
  "type": "string",
  "oneOf": [
    {
      "const": "eng",
      "title": "Engineering",
      "i18n": "departments.engineering"
    },
    {
      "const": "fin",
      "title": "Finance",
      "i18n": "departments.finance"
    }
  ]
}
```

The exact key departments.engineering supplies the first label, with Engineering
as the fallback; selecting it still stores "eng". Without branch i18n, core
uses the control prefix plus the fallback label: department.Engineering in this
example. Without a title, the fallback label is the string constant itself or
the JSON serialization of a non-string constant. Branch i18n is an exact key,
not a prefix to which the title or value is appended.

Core's multi-choice mapper uses the same label helpers for enum or constant-based
oneOf choices in an array's items, with the array control's translation prefix.
These mappings apply to supported choice presentations such as dropdowns,
searchable choices, and radio groups; they do not turn arbitrary oneOf schemas
into finite choice lists.

Locale changes must refresh available and selected labels without modifying
selection or stored data. Distinct values remain distinct choices even when
their translated labels are identical. Labels and translation keys must never
serve as stored-value identity; follow the identity requirements below.

#### Choice identity and existing values

The selected value MUST retain its JSON type. A numeric option `1` must not
be stored as string `"1"`; the two must remain distinguishable if both are
permitted. Widget identifiers and labels are presentation details, not the
identity of form values. Renderers must declare their supported enum value
types, including any limits for null, booleans, objects, or arrays.

Do not treat a permitted empty string or null as absent merely because the
widget uses that value internally to represent no selection. Unsupported
value shapes need a documented fallback. Unknown existing values must remain
unchanged until an explicit edit and be represented according to section 19;
filtering the list must not silently clear or substitute the current value.

Renderer-family specifications must document default searchability, explicit
option support, registry-dependent selection, matching behavior, label/i18n
mapping, and keyboard interaction. Some renderer families use autocomplete by
default and a select when `autocomplete` is false. Other families may have
different defaults or separately registered renderers.
This distinction does not create a new portable encoding.

### 18.6 Shared detail UI-schema selection

For object controls, array item forms, list-with-detail and any renderer using
the shared mechanism, select the form description in this order:

1. If `options.detail` is an **inline UI-schema element with a `type`**, use it.
2. If `options.detail` is `"GENERATE"` (case-insensitive), generate the fallback form
   and **bypass registered UI schemas**. Emit the uppercase spelling; matching
   SHOULD be case-insensitive.
3. Otherwise use the **highest-ranked applicable registered** UI schema.
4. If none matches, generate the fallback form.

Do not invent another registered-form selection string, and do not treat
arbitrary detail strings as registry identifiers.

**Scopes inside a detail form are relative to its object or item schema**, and
the original item data path and root schema reference context are preserved.
UI-schema registry testers select a *form description*; renderer testers
select *components* for the resulting elements. These are separate registries
and separate steps, and MUST NOT be conflated.

Inline, registered and generated detail forms all pass through dynamic
resolution and normal nested dispatch. **Rendering a generated form MUST NOT
initialize or overwrite data.**

**Registry testers** have a different signature from renderer testers. They
MUST be synchronous and side-effect-free, may run more than once during
selection, and MUST NOT mutate data or schema or depend on invocation count.
Return the not-applicable constant to reject; otherwise a finite non-negative
rank, highest wins, first registered wins ties.

**A registry entry that matches an object's own schema can be dispatched back
to itself**, producing an infinite tree that exhausts memory on first render
with nothing thrown — an infinitely deep tree is legal. An implementation
using this registry MUST guard against re-entering the same entry for the same
schema and path, and the guard belongs in the object-rendering path rather
than in any one renderer.

### 18.7 Array add-item initialization

Explicit **Add** initializes a new value. This is separate from validator
default assignment and from provisional display fallbacks.

| Item schema | Initial value |
| --- | --- |
| Explicit default | A **deep copy**, including `false`, `0` or `null` |
| String without a temporal format | Empty string |
| Number or integer | `0` |
| Boolean | `false` |
| Array | Empty array |
| Object without an explicit object default | Populated from declared property defaults; properties without defaults are **not** filled with placeholders |
| Null | `null` |
| String with schema format date, time or date-time | A current temporal value serialized for that format |

**These are initial values, not a guarantee that the item schema is
satisfied.** A missing required property remains an error until supplied;
initializing a number to `0` does not satisfy a minimum of 10.

The temporal case is **schema-driven**. Selecting a date renderer through UI
options alone does not give a plain string schema that initialization
behaviour.

With `restrict` enabled, Add obeys structural constraints, read-only and
enabled state, and the add guard. **A newly added item may still require
completion** — full item validity is not a prerequisite for inserting an
editable item, and this exception does not authorize bypassing ordinary edit
guards or changing existing invalid values.

**Rendering an existing item MUST NOT repeat initialization or replace its
data.** Object and array defaults MUST NOT share mutable instances between new
items, and MUST NOT mutate the schema. Initialization is not a satisfiability
solver: for combinators, do not assume the first usable branch produces a
value valid against the whole schema.

### 18.8 Errors without a rendered target

Schema errors can apply to an object, or to a property with no available
control. Delegating object content to a generated or registered layout does
**not** imply every error can be displayed by a child control.

Provide accessible feedback for object-level errors **near the object
editor**, and make the failure clear even where no corresponding input can be
focused.

Retain field-specific feedback beside available controls. Avoid duplicating
every message at every enclosing level; implementations may combine local
explanations, summary indicators and accessible error lists.

**Hiding a control does not discard its errors or exempt its data from
validation.** Eligible errors must remain discoverable without forcing hidden
controls visible merely to show them.

**Never silently delete, rename or rewrite invalid data to remove an error
that has no rendered target.**

### 18.9 Array-level errors and item summaries

Errors at the array's own path are distinct from descendant errors. A summary
requiring structured array-level errors MUST obtain them from the appropriate
error selector, **not reconstruct them from display text**, and MUST NOT
assume the integration supplies a separate structured array-level property.

Provide an accessible explanation of array-level errors near the array,
**including when it has no items** — `minItems` can fail for an empty array
while a missing property inside an item belongs to that item's detail.

An option that suppresses the child-error summary does **not** suppress the
array's own error explanation. Where a combined summary is used, retain an
appropriate array-level presentation when the summary is hidden.

**Item badges and summaries associate errors by path segment.** An error
belongs to an item when its normalized path identifies that item or a
descendant, not merely a textual prefix: `employees.10.name` MUST NOT count
for `employees.1`. Mapped additional errors follow the same rules. Targeting
must remain accurate after reorder and deletion.

**An indicator that shows only a count communicates nothing to a screen
reader.** Where a marker carries a number, the accessible name carries the
explanation.

### 18.10 Matching constraints: `contains`

`contains` requires matching entries; `minContains` and `maxContains`
constrain **how many entries match**, not the array's total length. Without
`minContains`, `contains` requires at least one match. The count keywords have
no effect without `contains` and require a dialect that supports them.

These constraints do **not** select a renderer, replace items, or prescribe a
schema for every item. They apply across the complete array, including a
tuple's fixed prefix and additional items, without changing positional field
selection. Expose violations through the array-level error contract, including
for an empty array — no item need exist for the error to be discoverable.

Under `restrict`, a family SHOULD prevent a discrete deletion that would take
a satisfied minimum below its required value, **where matching can be
evaluated reliably**. Evaluate each applicable minimum independently when
the schema requires several matches through separate constraints.
An existing violation of one minimum does not release protection for
another satisfied minimum. Evaluate against current data and the validator's own
dialect semantics **without mutating data** through default assignment or
transforms. Where reliable evaluation is unavailable, retain validation
feedback and document the limitation rather than guessing which entries match.
Failures of `contains` inside `anyOf` or `oneOf` alternatives belong to
normal validation. They do not establish independently required matches
for deletion.

This does not require blocking every intermediate edit: incomplete edits and
transferring a status between entries may temporarily violate counts. **Never
automatically add matches, change item values, or delete excess matching
entries.**

### 18.11 Tuple control: positional array fields

Tuple orientation resolves options.vertical, then
config.jsonformsExtended.tuple.vertical, then false. Generic config.vertical and
config.jsonformsExtended.vertical are ignored. Explicit false overrides true.
This default affects only tuples, not choice groups or layouts.

**Extended presentation contract:** `options.showBorder` defaults to `true`
(global defaults may be overridden per control). Enclose the tuple heading,
fixed positions, additional-items section, and array-level error messages in
one subtle visual boundary. Additional items form an inner section with spacing
or a divider rather than a separate card. `showBorder: false` removes the outer
border and its padding for compact embedding, without removing labels, errors,
or the grouping semantics. This remains an array-bound Control, not a Group
layout. `vertical` independently selects a row or column of fixed positions.

For example, coordinates may use
`{"variant":"tuple","vertical":false,"showBorder":false}`; a positional record
with trailing values uses the default border. Array-level validation such as
`maxItems` highlights the tuple heading and error area, not valid Code/Quantity
positions. Child controls retain their own field-level validation feedback.


#### Selection and options

| Schema / UI schema | Selection |
| --- | --- |
| Array with positional schemas (`items: [...]` in older drafts, or `prefixItems: [...]` in draft 2020-12) | Automatically eligible for the tuple control; no variant is necessary. Renderer ranking still applies. |
| Array with a single item schema and equal explicit `minItems` / `maxItems` | Retain ordinary array selection unless tuple presentation is explicitly requested. |
| The same uniform fixed-length array with `options.variant: "tuple"` | Render the specified number of positions using the shared item schema. Bounds must be equal non-negative integers. |
| Uniform array with missing or unequal bounds and `variant: "tuple"`, or a non-array schema | Inapplicable request; report `variant.inapplicable` rather than guessing a positional count. |

`options.vertical` defaults to false: arrange positional fields in a row,
allowing responsive wrapping; true stacks them in a column. Derive labels from
each positional schema's title, with a localized position fallback. Delegate each
value to JSON Forms using its positional schema, array-index data path, and the
original root schema for reference resolution. Do not use a single item schema
for all positions when the schema declares different schemas by index.

There are no Add, Delete, or Reorder actions for the declared positions. Equal
bounds alone do not change the presentation of existing uniform-array controls.
An explicit tuple variant may also be accepted for an already-positional schema,
but editors SHOULD omit that redundant encoding.

#### Labels and internationalization

Tuple support includes labels and internationalization for the whole control,
each positional field, and the additional-items section. Reuse the existing
JSON Forms label, description, error translation, and accessible-name conventions.
The parent Control's label describes the tuple as a whole; it must not be copied
onto every delegated field.

For each field, use its effective delegated Control's explicit label when supplied,
otherwise the positional schema title, otherwise a localized position label such
as "Item 1". Visible position numbering is one-based; data paths remain zero-based.
Use the existing translation-prefix precedence: the delegated UI element's i18n,
then its schema's i18n metadata, then the core path-derived prefix. Resolve labels
through `<prefix>.label` with the readable label as fallback; descriptions and
validation errors retain their existing translation conventions. Schema i18n is
JSON Forms metadata, not a standard JSON Schema validation keyword.

Core's path-derived i18n prefix removes array indices. Consequently, different
tuple positions must not be assumed to receive distinct translation keys merely
because their paths differ. Use explicit positional schema i18n prefixes (or
existing delegated UI-schema i18n metadata) when positions need distinct labels:

```json
{
  "type": "array",
  "items": [
    { "type": "number", "title": "X", "i18n": "coordinates.x" },
    { "type": "number", "title": "Y", "i18n": "coordinates.y" }
  ],
  "minItems": 2,
  "additionalItems": false
}
```

For example, an English translation catalog can contain
`"coordinates.x.label": "Horizontal coordinate"` and
`"coordinates.y.label": "Vertical coordinate"`; another locale supplies translated
values under the same keys. Missing translations fall back to X and Y. This
example uses older-draft positional items syntax; prefixItems carries the same
metadata in draft 2020-12.

Uniform fixed-length arrays share their item schema and its metadata. Localize
the position fallback, but do not infer business-specific names such as X/Y from
indices. Authors needing distinct per-position schema labels can use positional
schemas. No new parallel labels/translations option map is introduced here.

Localize the additional-items heading, position labels, Add/Delete and dialog
edit/open actions, dialog titles, and draft/error feedback through the renderer's
existing translator. Position-label translation accepts the displayed position as
a parameter rather than concatenating a fixed English word with a number. Refresh
labels, descriptions, accessible names, and errors when the locale changes without
changing array values, defaults, selection, or active drafts. Compact complex-value
summaries and their dialog controls must retain the positional field's accessible
identity even when the value is empty.

#### Complex position summaries and dialog details

**Extended contract:** reuse composite-cell summary semantics for complex tuple
positions. Object summaries resolve a Control scope against the position value;
use the same localized object fallbacks as §18.14. Array summaries resolve
against each item, show up to two usable scalar previews and a localized remaining
count, and fall back to the item count. Missing values show localized “Not set.”

Only the Edit icon opens the detail dialog. Summary text remains selectable.
Displaying a summary or opening a dialog must not create or normalize data.

Use the existing ranked UI-schema registry to select a position-specific Control:
its `options.summary` describes the preview and `options.detail` supplies the
dialog UI schema. A registry entry that is already a layout remains usable
directly as the dialog detail. A tuple-wide inline `options.detail` arranges positions (§18.23); position
dialog details come from the selected position Control or registry entry. No separate tuple position-options map is introduced.

For an object position, a selected registry UI schema can be:

```json
{
  "type": "Control",
  "scope": "#",
  "options": {
    "summary": { "type": "Control", "scope": "#/properties/street" },
    "detail": {
      "type": "VerticalLayout",
      "elements": [
        { "type": "Control", "scope": "#/properties/street" },
        { "type": "Control", "scope": "#/properties/city" }
      ]
    }
  }
}
```

For an array of phone strings, summary scope `#` selects each phone string;
detail scope `#` edits the whole position array. Preserve the original root
schema for reference resolution and the actual array-index data path for edits.

#### Coordinate and business examples

A positional coordinate pair needs no presentation variant (draft-07 example):

```json
{
  "schema": {
    "$schema": "http://json-schema.org/draft-07/schema#",
    "type": "array",
    "items": [
      { "type": "number", "title": "X" },
      { "type": "number", "title": "Y" }
    ],
    "minItems": 2,
    "additionalItems": false
  },
  "uischema": { "type": "Control", "scope": "#" },
  "data": [12, 34]
}
```

This presents `X [12]  Y [34]`. In draft 2020-12, replace the positional
`items` array with `prefixItems` and `additionalItems: false` with `items: false`.
The positional-schema count defines the described prefix, not the required data
length: without minItems, missing trailing positions remain schema-valid unless
other constraints require them. Closing the tail prevents extra positions.
See the [JSON Schema array reference](https://json-schema.org/understanding-json-schema/reference/array).

A uniform coordinate pair can request the same presentation explicitly:

```json
{
  "schema": {
    "type": "array",
    "items": { "type": "number" },
    "minItems": 2,
    "maxItems": 2
  },
  "uischema": {
    "type": "Control",
    "scope": "#",
    "options": { "variant": "tuple", "vertical": false }
  },
  "data": [12, 34]
}
```

Uniform schemas use position labels unless a separate supported label mechanism
is configured; use positional schemas when X/Y titles are important. Other uses
include a lower/upper range pair, width/height/depth dimensions, or a business
record encoded as `[productCode, quantity]` with distinct string/integer schemas.
Such presentation does not itself validate relationships such as lower <= upper.

#### Additional items

For positional schemas, show permitted trailing values in an **Additional items**
section below the fixed fields. Label entries by position; there is no property
name input. With an unconstrained tail (the applicable keyword is true or omitted),
use the mixed renderer with type selection. With a tail schema, delegate using
that schema. Older drafts use additionalItems; draft 2020-12 uses items alongside
prefixItems. Renderer sets must declare their supported schema dialects.

**Suggested presentation:** use a distinct section with a heading and an Add
icon button in its header, consistent with the additional-properties control.
Each trailing item has a positional label and a Delete icon button. Use a plus
icon for Add and a trash/delete icon for Delete, with localized tooltips and
accessible names such as "Add item" and "Delete Item 3". Tooltips supplement,
rather than replace, accessible button names. Preserve keyboard and touch access.

Match row action placement for additional properties and additional items
within a renderer set. With a separate label above the editor, put Rename and
Delete at the trailing end of that label row. The item row offers Delete alone.
Keep the editor at full width and reserve enough label space to prevent overlap.
Use the same Delete button size for both rows within the renderer family.
When the control integrates its label, use a compact trailing action column
beside the editor, stacking multiple actions vertically.

Place a separate positional label above the complete item editor. For mixed values,
align the type selector and delegated value input on the same row; the label
must not push only the selector down. Allow responsive stacking where necessary.
Use each renderer set's normal container, spacing, and action presentation;
these recommendations do not prescribe a CSS framework or new UI-schema options.

Tail Add/Delete actions obey readonly/disabled state, disableAdd/disableRemove,
and minItems/maxItems prevention under restrict. They must not remove or reorder
the fixed prefix. Initialize the new trailing item from an explicit default
or a single declared type, resolving local references and treating a
single-entry type array as one type. This includes the current value for
an explicitly appended temporal item without a default. An unconstrained
tail starts as an empty string with an editable mixed type selector. If a
constrained tail has neither a default nor a single supported type, show
local guidance and leave the tuple intact.
Before appending, recheck the tuple occurrence, the document,
and current permission. A queued Add action from before document replacement
must leave the replacement untouched, even if the same tuple array is reused.
Only a successful append should reveal the page containing the new item.
When Add follows an incomplete fixed prefix, initialize missing positions
using the tuple prefix rules below. Insert the initialized positions and the
new trailing item in one update. Under `restrict`, apply `maxItems` to the
resulting length, including the positions that Add initializes. If any
missing position has no supported initial value, identify the first such
position and leave the tuple and its validity intact.
No reorder affordance is required by this contract. If the tail
is forbidden or existing values exceed the permitted count, preserve those values
and expose their errors and an explicit corrective removal action; never truncate
on load. The same preservation applies to an overlong uniform fixed-length array.

#### Missing positions, defaults, and clearing

Render all declared fields even when data is missing, but do not populate the
array merely by rendering it. An explicit edit at a missing index may initialize
preceding missing positions using the shared **Array Add-item initialization**
contract, with one exception for temporal strings without explicit defaults: deep-copy explicit defaults first; otherwise create the supported
unambiguous type's initial value. This includes empty strings, zero, false, empty
arrays, and objects populated from supported property defaults. Preserve existing
preceding values. For date, time and date-time gaps without an explicit
default, retain the edit as a draft until the earlier value is supplied. Commit the filled prefix and the edited value together, without
creating sparse arrays or relying on undefined-to-null JSON serialization.

For schemas `[string, integer]`, editing the second field to 30 while data is []
produces `["", 30]`. For numeric coordinates, editing Y to 34 first produces
`[0, 34]`. These initial values need not satisfy every constraint: an empty string
with minLength 1 remains an error. If a preceding schema has no unambiguous
supported initialization, retain the edit as a local draft and identify the
position needing input rather than inventing a type or null value. The shared
pending-edit and validity contract applies to such drafts.

Absence and emptiness are distinct: [] has no first position; [""] contains an
empty string at index zero. Clearing an existing string preserves that empty
string. Value clearing must never splice the array, shift later positions, or
write undefined into it. For a type without a natural empty value, such as a
non-nullable number, keep a cleared input as a local draft with appropriate
feedback; do not silently replace it with zero or null. Null is an explicit value
only where the schema permits it. Empty objects and arrays remain present values.

#### Validation placement

Apply the shared validation and pending-edit contracts to tuple fields:

- Array-level errors, including minItems, maxItems, and uniqueItems violations,
  appear beneath the tuple as a whole. An array-level error must not automatically
  mark every positional field invalid.
- Position-specific errors appear beside the corresponding delegated field,
  using its array-index data path.
- A forbidden trailing item belongs to the tuple that contains it. If the
  validator reports the failure at the tuple path, keep that association and
  identify the first forbidden position in the feedback when available. An
  invalid prefix and a forbidden tail remain independently visible, including
  when a parent object key is numeric or the tuple is itself an array item.
  Apply the same placement when the trailing-item schema resolves to `false`
  through a local reference. Preserve its original diagnostic and instance
  path for validity and host callbacks.
- Nested errors appear at the relevant fields inside a complex position's detail
  dialog. Keep an accessible error indicator beside the closed summary so errors
  remain discoverable without opening every dialog.
- Feedback for uncommitted input, such as clearing a non-nullable numeric
  position, stays beside that editor and follows the shared pending-edit
  contract. Do not present it as a validator error against a value that has not
  been committed.

This placement applies to validator errors and applicable additionalErrors under
the shared error-display rules. Preserve validation independently of whether a
detail dialog is open.

For example, this older-draft positional schema selects the tuple renderer
without an explicit variant:

```json
{
  "type": "array",
  "items": [
    { "type": "string", "minLength": 1 },
    { "type": "integer", "minimum": 1 }
  ],
  "minItems": 2,
  "additionalItems": false
}
```

| Data | Feedback |
| --- | --- |
| `["Code", 0]` | Minimum error beside Item 2. |
| `["", 3]` | Minimum-length error beside Item 1. |
| `["Code"]` | Array-length error beneath the tuple; Item 2 remains available for entry. |
| `["Code", 3, true]` | Excess-item error beneath the tuple; preserve Item 3 and offer corrective Delete, subject to the shared removal restrictions. |

A missing position does not itself contain an invalid value: in the third
example, minItems fails at the array level. Do not fabricate an integer-type
error for the absent Item 2 or populate it merely to display validation.

#### Complex positional values

Object and array positions SHOULD use compact summaries with an edit/open action,
similar to composite table cells. Open a dialog containing a delegated detail form
for that position. Reuse the existing detail UI schema / ranked registry resolution
and fallback generation mechanisms, retaining the position's schema, data path,
and original root schema. This contract does not introduce a new tuple-specific
per-index detail-option encoding. Apply the shared composite-dialog editing,
readonly, pending-edit, and error-display behavior. Errors must remain discoverable
when the dialog is closed, and opening a missing value must not create it until an
explicit edit requires initialization.

Use a dedicated edit-icon button beside selectable summary text. The detail
dialog uses the renderer set's normal dialog surface, title, content area, and
clearly visible action footer. Edits stay in a private draft until Apply commits
the position once. Cancel, Escape, and other dismissals discard the draft. See
the shared composite-dialog action contract below.

The footer optionally offers **Clear** (empty contents) when `showEmptyButton: true`, reusing the shared composite action,
tooltip, and translation keys (including `composite.empty`); no new tuple option
is introduced. Empty an object position to `{}` or an array position to `[]`.
This draft edit preserves the position and the containing array's length; Apply commits it.
Do not offer **Remove value** for a fixed position or write undefined, create a
hole, or shift subsequent positions. Removing a whole trailing position remains
the Additional Items section's explicit Delete action.

For example, emptying Address in
`[{"street":"Main Street"},["111","222"]]` produces
`[{},["111","222"]]`. Emptying the second position instead produces
`[{"street":"Main Street"},[]]`. Opening either dialog alone changes nothing.

Disable Empty contents when the value is absent or already empty, the control is
readonly/disabled, or `disableRemove` is true. Under `restrict: true`, also
disable it when applicable restrictions forbid the empty value: for example,
object `required` or positive `minProperties`, array positive `minItems`, or
`contains` with a required positive matching count. Evaluate these restrictions
against the position schema, not the containing tuple's length constraints.
With `restrict: false`, allow emptying and report resulting validation errors;
readonly/disabled state and `disableRemove` still apply.


Apply composite clearing according to the positional context: Empty contents
retains {} or [] at the same array index, subject to the shared structural
restrictions. Do not offer Remove value for a fixed position or write undefined
into an array slot. For an additional item, removal belongs to its explicit
Delete action in the additional-items section.

For example, emptying the object in ["Office", {"city": "Sofia"}] produces
["Office", {}]. It must not produce ["Office"], a sparse array, or an implicit
null value. If that object is an additional item rather than a declared position,
its separate Delete action may produce ["Office"], subject to the array's
removal restrictions.

### 18.12 Shared array action options

`disableAdd` and `disableRemove` are booleans, both **false** by default,
resolved from element options over global config, and retained at the **top
level** of config. Only JSON booleans participate. A malformed local value
such as the string `"false"` leaves the global Boolean in effect. A malformed
global value falls through to the default. This also applies to composed arrays
and author-placed actions in §31.

| Option | Effect |
| --- | --- |
| `disableAdd` | Prevents inserting items, independently of current array size |
| `disableRemove` | Prevents deleting items and, for fixed tuple positions, disables Empty contents (§18.11). Ordinary value editing remains available. |

These leave existing item values editable unless another rule disables editing,
and **neither disables reorder**. A `false` value merely removes this option's
prohibition; it cannot override read-only or disabled state, core-derived
action restrictions, or count prevention under `restrict`.

**Hide or disable the affordance *and* guard the handler.** Apply the policy to
toolbar actions, row actions, keyboard shortcuts, context menus, duplication,
paste-driven insertion and deletion, and batch operations. **Recheck
permissions after any confirmation** — a confirmation never grants permission
to add or remove.

### 18.13 Composite cell detail editing

Suggested name: **Composite cell**; a project extension usable by ordinary
tables and the AG Grid control. Object and array cells show a summary and an
edit trigger opening a dialog with a JSON Forms form for that cell's value.
Scalar cells continue to use appropriate scalar cell renderers.

| Cell option | Meaning |
| --- | --- |
| `options.cells.<property>.summary` | A Control-shaped summary descriptor. For an object, `scope` selects a value relative to that object. For an array, it selects a value relative to each item; `#` selects a primitive item itself. This is not an arbitrary inline form renderer. |
| `options.cells.<property>.detail` | A UI-schema element or layout defining the dialog form, relative to the cell schema/data. |
| Detail omitted | Dispatch `{ "type": "Control", "scope": "#", "label": false }` for the whole cell value. |
| Summary omitted or unresolved | Localized generated description: array item count, empty-object description, field-not-specified label, or object title/generic details label when no field summary is available. Reserve the unset-value label for missing values. |

Array cells use a localized item count by default. An explicit summary descriptor
enables a short per-item preview: show up to two resolved, nonempty scalar values
in array order, separated by commas, followed by a localized "(+N more)" suffix
for items not represented in the preview. Preserve false and zero as text; skip
null, missing, empty/whitespace-only, and object/array results. The remaining count
includes skipped items, so the preview does not imply those items are absent.
If no usable value resolves, fall back to the total item count. Empty [] shows
"0 items"; an absent array shows the localized unset-value label.

For example, summary { "type": "Control", "scope": "#/properties/name" }
on an array of people can show "Alice, Bob (+3 more)". On an array of phone-number
strings, summary { "type": "Control", "scope": "#" } can show
"555-0100, 555-0200 (+1 more)". No new template language or summary-limit option
is introduced. Both object and array cells retain independent detail configuration.

**Label summaries and row-bound columns.** `options.cells[key].summary` may be
an existing Control preview descriptor or a Label UI-schema element. A Label
is dispatched through the renderer registry. `data` remains the whole form root;
`item` exposes the current row for both property-bound and row-bound columns.
Label summaries omit object and array type icons even when the column or
form enables type indicators. Existing localization, interpolation and escaping rules apply;
for example, `{"type":"Label","text":"{city} · {phone}","options":{"interpolate":true,"textParams":{"city":"{item.contact.city}","phone":"{item.contact.phone}"}}}`.
Resolve an enabled Label overlay in the current row before translating or
interpolating the effective summary text. A plain Label fallback uses the
same ordering and access gates.
Label summary text remains selectable for copying; clicking the text does not
open an editor. Show a separate edit icon button only when an explicit `detail`
is configured, with a localized tooltip and accessible name. Without `detail`,
there is no dialog-opening action. This applies to normal tables and AG Grid.
A Label summary without explicit details must not display cell validation errors.
With explicit details, its cell indicator includes only errors under the Control
scopes exposed by that detail layout. For example, Full name editing firstName
and lastName must not inherit a Notes error from the same row. Row and collection
indicators continue to include all their errors. A detail Control scoped to `#`
includes errors throughout its bound value.
A virtual Full name column can interpolate `{item.firstName}` and
`{item.lastName}` and supply a detail layout with controls for those two row
properties. A row-bound column must not offer an action to clear the whole row.

Summary rendering is read-only and does not mutate form data. Updates to the
bound value refresh the summary. Label summaries require the corresponding
Label capability; interpolation is provided by the extended renderer set.

By default, `columnDefs[].field` selects a property of each row. Setting
`scope: "#"` binds the column to the entire row instead; `field` remains a stable
column key used to look up `options.cells[field]` and must not collide with
another column key. No data property is created. `headerName` sets its heading.
For example, `{"field":"applicantSummary","scope":"#","headerName":"Applicant","width":260}`
can use a Label summary containing `{name} — {email}`, with declared
`textParams` reading `{item.name}` and `{item.email}`. Dynamic parameter
resolution requires `config.jsonformsExtended.dynamicValues.enabled: true`.
The gate applies equally to `item`, `data`, `config` and `context`; a Label
cannot bypass it. Namespaces are read from declared `textParams`, while the
translated text references only those parameters. Outside a row summary,
no current row is supplied.

AG Grid sorting and text filters on Label summary columns use the resolved Label text,
including declared interpolation parameters, rather than the underlying object.
The same dynamic-value access gate applies to sorting and filtering; neither may
expose data that the Label is not allowed to read. Native value getters, comparators and filter value getters
may explicitly override this behavior. Sorting does not change the cell editor
binding or the source-row identity.

**Row context and updates.** Use the name `item` in both the form context and
expression namespaces. Resolve it lazily on access; outside an item provider
it is undefined. Runtime row metadata belongs in the form context, not in
UI-schema options. Use `item` consistently in normal tables
and AG Grid; `dataItem`, `itemData` and `rowData` are not additional aliases.
For a nested table, `item` is the nearest table's current source item, while
`data` remains the form root. Sorting, filtering and pagination must not
replace source-item identity with the displayed row index. A property-bound
Contact summary therefore reads `item.contact.city`, not `item.city`.
Changing the row or a referenced root value refreshes its summary.

Interpolated Labels must not flash authored template expressions while the
evaluator loads. Show a compact pending indicator until evaluation is ready;
local row lookup itself needs no asynchronous fetch. Failed loading must also
avoid showing raw expressions.

The row context must survive renderer dispatch, lazy loading and package
boundaries. Providing it must not replace the form's root data or grant
additional expression access. Rendering, sorting and filtering use the same
parameter resolution and access policy. Sorting or filtering must not reveal
values withheld by that policy.

For example, a Label can combine a row name and a root-level form title:

```json
{
  "type": "Label",
  "text": "{name} — {formTitle}",
  "options": {
    "interpolate": true,
    "textParams": {
      "name": "{item.name}",
      "formTitle": "{data.title}"
    }
  }
}
```

This requires `config.jsonformsExtended.dynamicValues.enabled: true`.
The existing rules governing `config`, `context`, localization and escaping
continue to apply; a cell summary does not widen their availability.

**Sizing and grid operations.** Long Label text must not impose a content-based
minimum width that prevents column resizing. Honor configured column minimum
and maximum widths. Prefer truncating the summary within its column; allow
horizontal table scrolling when the combined column widths exceed the available
space. Resizing one column must not redistribute its width into unrelated
columns. A drag within the configured limits must preserve its full movement
even if several input events arrive before the next render. Label presentation
does not change these rules.

For the Contact summary `Boston · 555-0100`, AG Grid's Contains text filter can
match either `Boston` or `555-0100`. Ascending and descending sorts compare
resolved summary strings, not the raw Contact object or its property name.
Normal tables share the summary contract; this does not require them to provide
AG Grid's filtering UI.

Summary and detail share the column binding. `detail` defines the editor and
`dialog` defines its geometry, as for existing complex cells. A Label summary
without explicit detail is presentation-only and has no edit action. Row-bound
columns have no clear action, since clearing a presentation must not remove
the whole row. Existing Control-based object/array previews retain their
default detail editor. Custom summaries retain eligible validation feedback.
These rules apply equally to normal tables and AG Grid across renderer sets.

Use translation keys composite.summary.item, composite.summary.items, and
composite.summary.more with count in the translation context. The details and
unset fallback labels use composite.summary.details and composite.summary.unset.

**Generated descriptions and data previews.** Render actual scalar previews in
normal typography. Prefer secondary, italic text for generated descriptions so
users can distinguish them from stored values across renderer sets. Secondary text must remain readable in light and dark themes; wording
must convey the state without relying on color alone.

- A missing/null object or array shows localized "Not set".
- An existing empty object shows "Empty object".
- For a nonempty object with an explicit summary field that is missing, null,
  blank, or not scalar, show "{label} not specified" using the field's localized
  label (for example, "City not specified"). Other fields may still hold data.
- An object without a usable field label may use its title or generic "Details"
  as a generated description.
- An empty array shows "0 items"; an array without usable previews shows its
  total item count. Both are generated descriptions. Usable array previews keep
  normal typography, including their existing count suffix.
- Preserve zero and false as actual data. A city literally named "Contact"
  therefore appears in normal typography, unlike a generated object title.

Use composite.summary.emptyObject for "Empty object" and
composite.summary.unspecified with label in the translation context for
"{label} not specified". Full-text or explanatory tooltips are optional.


Example for an array of employees containing an object-valued address and
an array-valued phoneNumbers property:

``` json
{
  "type": "Control",
  "scope": "#/properties/employees",
  "options": {
    "variant": "table",
    "cells": {
      "address": {
        "summary": { "type": "Control", "scope": "#/properties/street" },
        "detail": {
          "type": "VerticalLayout",
          "elements": [
            { "type": "Control", "scope": "#/properties/street" },
            { "type": "Control", "scope": "#/properties/city" }
          ]
        }
      },
      "phoneNumbers": {
        "summary": { "type": "Control", "scope": "#" },
        "detail": { "type": "Control", "scope": "#" }
      }
    }
  }
}
```

The address dialog edits the original employee's address at its full form-data
path. Detail scopes are relative to the address, not the employee or root form.
Use singular `detail`; per-cell detail is distinct from the array-level
`options.detail` convention used by item-detail renderers.

**Composite cell type indicators.** Object and array cells omit type markers by
default. Set `showTypeIndicator: true` in the cell's options (including
`options.cells.<property>`) to show `{}` for objects or `[]` for arrays.
The top-level `config.showTypeIndicator` supplies a form-wide default. Resolve
`options.showTypeIndicator ?? config.showTypeIndicator ?? false`; an explicit
cell value of `false` suppresses a global `true`.
The marker is separate from the configured Label or Control summary and must not
change that summary's text. It is decorative, hidden from assistive technology,
and independent of edit, clear, and validation indicators. Empty values retain
localized empty-state text rather than relying on the marker. This option has
no effect on scalar cells and defaults to `false` in both normal tables and AG Grid.

**Extended dialog contract:** editing is transactional. Opening creates a private
draft with the original root schema and path context. Apply commits the edited
value once; Cancel, Escape, the close icon, or backdrop dismissal discard it.
Nested dialog acceptance updates only its enclosing draft until that outer dialog
is accepted. Opening and cancelling emit no form-data changes. Unchanged Apply
also emits no change. Flush pending debounced input before Apply; cancel it on dismissal or an explicit
Empty/Remove action so delayed edits cannot restore discarded contents.
Discard late updates and actions from a retired dialog, including after another
dialog opens for the same position. Retire a draft when its target changes or
the host identifies an explicit replacement, including an equal-content
replacement. Preserve the draft during unrelated host updates that retain the
target. Reads of the full document inside an open dialog see the current
containing document with the dialog's draft substituted at its edited path.
For a nested dialog, the containing document is its enclosing draft.
Template parameters and dynamic expressions keep their existing access gates.
Preserve validation feedback, enabled/readonly state, and focus restoration.
Apply is not automatically gated on whole-form validity.

| UI option | Default | Meaning |
| --- | --- | --- |
| `showEmptyButton` | `false` | Show Clear inside the dialog, subject to its usual restrictions. |
| `okLabel` | Apply | Text/translation key for committing the draft. |
| `cancelLabel` | Cancel | Text/translation key for discarding the draft. |
| `emptyLabel` | Clear | Text/translation key for the optional empty action. |

For a table, resolve these options from the selected cell descriptor. For a
fixed tuple position, resolve `showEmptyButton` from its selected position
Control, then the tuple options, then the established flat
`config.showEmptyButton`. Use Boolean values only and continue to the next
source for an absent or malformed value. Use `false` when no source supplies
a Boolean. Resolve the tuple dialog labels from the position Control, then
the tuple options. Non-string values do not supply labels.

Reuse the temporal-action convention for explicit labels: translate the supplied
string as a key, falling back to that same string. Without an override use
`composite.apply`, `composite.cancel`, and `composite.empty`
with the defaults above. These options affect dialog actions; the external cell
clear icon retains its existing `clearable` contract.

Example: `{"showEmptyButton":true,"okLabel":"address.save","cancelLabel":"address.cancel"}`
with translations `{"address.save":"Save address","address.cancel":"Discard changes"}`.
In a table, place these options on the selected cell descriptor; for a tuple,
use the tuple options or the registry-selected position Control options.


#### Dialog action guidance and pending updates

Apply is the default commit label (replacing the earlier Done wording); Cancel
is the discard label. Temporal pickers retain their existing OK/Cancel defaults.
Keep the option names `okLabel`, `cancelLabel` and `emptyLabel`.
Clear means emptying contents. A renderer may offer a native Remove action
where the containing context allows unsetting the property. The proposed
authoring options for that dialog action remain in the [backlog](todo.md).
Apply the existing permissions and confirmation contract. Use
localized tooltips, available on hover and keyboard focus:

| Action | Translation key | Default tooltip |
| --- | --- | --- |
| Apply | `composite.applyTooltip` | Apply changes and close. |
| Cancel | `composite.cancelTooltip` | Discard changes and close. |
| Clear | `composite.emptyTooltip` | Clear contents, keeping the object or array. |
| Remove | `composite.removeTooltip` | Remove this value from the form data. |

Tooltips supplement visible labels and accessible names; do not require a tooltip
for operating the dialog on touch devices. Give Remove destructive styling.
Fixed tuple positions may offer Clear, never Remove.

**Required lifecycle, independent of framework or debounce library:**

1. Open a private draft. Descendant edits and their validation update that draft,
   not the committed form. Retain the root schema and scoped data path.
2. On Apply, flush pending debounced child edits into the draft **before** reading
   its value. Complete any required asynchronous preparation before accepting;
   do not commit an older value while the last edit is still queued. Recheck
   enabled state and target identity, then commit once and close. An unchanged
   draft produces no data update. Flushing is not permission to commit a partial
   or invalidly parsed input; the shared pending-edit contract still applies.
3. On Cancel, Escape, close-icon activation, or backdrop dismissal, cancel queued
   updates, discard the draft, and close without publishing a form-data update.
   Cancel must not flush changes to the committed form or implement rollback by
   first writing edits and later restoring a snapshot.
4. Clear and Remove supersede earlier pending edits in their target. Cancel those
   queued edits before modifying the draft so Apply cannot restore cleared data.
   These actions remain draft-only until Apply; Cancel also discards them.
5. Unmounting or replacing a draft editor cancels its pending work. Ignore late
   timers and asynchronous completions from a discarded session, including after
   reopening the same dialog. Nested Apply writes only to the enclosing draft;
   cancelling the outer dialog discards the nested edits too.

For example, type a street and immediately click Apply, before its debounce delay
expires: the new street must be committed once. Type and immediately Cancel:
no change is committed, even after waiting past that delay or reopening. Type,
then Clear, then Apply: the result is the empty container, not the queued street.
Recheck restrictions at action execution; do not overwrite an externally changed
target using the stale draft. Implementations should test these sequences,
including keyboard dismissal and nested dialogs, without relying on an arbitrary
sleep to make the expected behavior work. No universal debounce delay or new
UI-schema debounce option is introduced.

Composite cell interaction and clearing are part of the project contract:

- Open the detail dialog only by activating a dedicated edit-icon button, including
  keyboard activation. Clicking or selecting the summary text must not open it.
  Render summary text separately from the button so users can select and copy it
  with normal platform actions. Clicking the summary does not automatically copy
  it to the clipboard. Grid selection/focus must not convert that interaction into
  a dialog trigger or prevent ordinary text selection.
- The edit icon is a real focusable button with a localized accessible name such
  as "Edit Address". It may be visually revealed on cell hover or focus-within;
  it must remain discoverable by keyboard and available on touch devices.
- Add a separate clear X for **Remove value**, following the shared clear-button
  visibility contract. It appears only for a present value when the cell is hovered
  or focused, with equivalent touch access. Empty objects and arrays are still
  present values. Give the action its own localized accessible name and keep it
  separate from both summary selection and the edit trigger.
- Inside the dialog, provide **Apply** and **Cancel**. **Empty contents** is available when `showEmptyButton` enables it. Property
  removal uses the separate cell action.
  Empty contents assigns {} for an object or [] for an array, retaining the
  container and its property. Remove value unsets the scoped property through
  the normal change mechanism; undefined is an internal removal instruction,
  not a serialized JSON value. Disable redundant Empty contents on an already
  empty container and do not offer removal for an absent value.
- Respect readonly/enabled state for both mutations. Under restrict, Empty
  contents must respect applicable structural restrictions, including minItems,
  minProperties, and required child properties. Do not use it to bypass protected
  deletion rules. Property removal follows the existing context-specific removal
  and clearing rules; distinguish required child properties from the parent
  declaring the cell property required, which still follows the shared
  required-control clearing contract and ordinary validation.
- In a dynamic additional-property context, clearing contents retains the key.
  Removing the key belongs to the explicit property Delete action; do not expose
  a competing generic unset action that bypasses its restrictions.
- If the cell represents an array element itself, never write undefined to that
  slot. Element removal belongs to the owning array's delete action and obeys its
  restrictions. Unsetting an object-valued property within a table row is a
  different operation and must not remove the row or shift array indices.
- Empty/remove actions change only the dialog draft, like delegated field edits.
  Apply commits; Cancel discards all of them. Apply the existing confirmation
  policy where required.

For the people-table example, an address containing street "Main Street" displays
that street as selectable summary text. Only its edit icon opens the configured
address detail layout; clicking the street must not open the dialog. Empty
contents changes address to {}, while Remove value removes address from that
person and leaves their other properties intact. Emptying phoneNumbers produces
[] (zero items); removing it leaves phoneNumbers absent. These different model
states must not be conflated.

### 18.14 Cells render through one frame

A cell dispatches through the **cell registry**, not the renderer registry.
Dispatching a renderer would select the object renderer and inline an entire
detail form inside a table cell.

Scalar cells are bare inputs that draw no field chrome, so anything shown
around a cell comes from a shared **cell frame**: compact validation state —
an error indication and a message reachable by hover **and** by assistive
technology — and deliberately **no label and no inline message**, because a
column header already labels the cell and an explanation under it grows the
row.

Where a cell is produced by a grid's own cell factory rather than a connected
component, the frame must look its errors up explicitly. Wiring such a slot to
a frame that only carries display mode compiles and renders while silently
losing every cell's validation state.

A hover-only tooltip is unreachable by a screen reader once the inline message
is suppressed. Expose the message with the editor's accessible name, such as
through an associated description or a named validation indicator.

A compact choice editor keeps its column heading as its accessible label.
Expose its current or unsupported value and validation feedback alongside that
label. An initial activation opens the choice menu even if the same
interaction also focuses the field or reveals Clear.

Cell display mode has no effect on a scalar cell, which draws no chrome for it
to suppress. It matters for a **control** dispatched inside a cell, and for a
detail dialog leaving cell mode — so a test asserting "no label" against a
grid of scalar columns passes whether or not the mechanism works.

### 18.15 Combinator controls

Combinator keywords describe validation composition; their presence does not
inherently require a branch selector or multiple forms. **Project presentation
contract:** when composition describes one unambiguous scalar editor, render it
once and preserve the outer Control's label, description, i18n, options, and data
path. Annotation-only branches do not create separate inputs. The branch-form
defaults below apply when distinct editing forms are appropriate; existing
specialized finite-choice renderers retain their selection conventions.

For example, the draft-07 meta-schema defines:

```json
{
  "definitions": {
    "nonNegativeInteger": { "type": "integer", "minimum": 0 },
    "nonNegativeIntegerDefault0": {
      "allOf": [
        { "$ref": "#/definitions/nonNegativeInteger" },
        { "default": 0 }
      ]
    }
  },
  "type": "object",
  "properties": {
    "minLength": { "$ref": "#/definitions/nonNegativeIntegerDefault0" }
  }
}
```

A Control scoped to `#/properties/minLength` renders one integer input labelled
"Min Length", with minimum 0. The default annotation does not describe another
field, and delegating the input at a branch-local scope must not lose the outer
property's label. Default assignment remains subject to the existing validator
and initialization contracts.

Any schema derived for renderer selection or presentation must not replace the
original validation schema or discard its constraints. Do not shallow-merge
arbitrary allOf branches, or collapse oneOf/anyOf alternatives merely because
their types match. Their intersection, exclusive-match, and alternative-match
semantics remain distinct. If a safe single-editor presentation cannot be
established, retain the supported combinator presentation and full validation.

**Validation-only scalar alternatives and native input restrictions.** When an
unambiguous scalar type is established and branches only add validation
constraints, prefer one scalar editor without branch tabs or a branch selector.
For example:

```json
{
  "type": "integer",
  "anyOf": [
    { "maximum": 10 },
    { "minimum": 20 }
  ]
}
```

One integer input accepts 5 and 25; 15 produces a validation error. Do not copy
both branches' bounds onto the input: minimum 20 and maximum 10 would prevent
valid entries. Even choosing just one branch's bound would exclude values that
the other branch permits.

```json
{
  "type": "integer",
  "oneOf": [
    { "multipleOf": 3 },
    { "multipleOf": 5 }
  ]
}
```

Here 6 and 10 are valid, while 15 is invalid because it matches both branches.
A single integer editor retains that exclusive-match validation; no user branch
selection is necessary. Do not derive an input step from an arbitrary branch.

Native min/max/step, length limits, picker restrictions, and other input
prevention must be safe for the complete composition. Enclosing restrictions
remain applicable. Branch restrictions may be used only when their combined
meaning is reliably established; otherwise leave them to full-schema validation
and error feedback. The restrict option does not authorize an unsafe merge or
the exclusion of valid alternatives. Editing does not reset data or invoke a
branch-change confirmation merely because a different branch now validates.

Preserve specialized finite-choice and string-suggestion conventions. Retain
branch-form presentation when alternatives need distinct editors or layouts, or
when a safe single-editor presentation cannot be established. These rules add
no UI-schema option and do not change the schema's validation semantics.

**Visible scalar-composition errors.** A failed composition must provide localized
feedback beside its single input under the shared validation-display rules.
For the disjoint-range example, 15 fails because no permitted alternative
matches. Present that alternative-match failure rather than displaying both
branch bounds as simultaneous requirements. For the exclusive-multiple example,
15 fails because more than one alternative matches; selecting an editor branch
would not resolve that error.

Summarize failed alternatives without hiding independent enclosing constraints.
For allOf, the individual constraints apply together and their relevant errors
can be shown normally. Preserve structured validator errors and form validity;
do not publish duplicate additionalErrors solely to restore visible feedback.
The error-display projection must not mutate the original errors. Support
localized messages, accessible invalid state, validation visibility settings,
and feedback removal on correction. Host additionalErrors retain their existing
ownership and visibility rules.

| Suggested renderer | Default UI | Data and validation semantics |
| --- | --- | --- |
| OneOfRenderer | A dropdown of branch labels with the selected branch's form below it. | Explicit branch changes may replace branch data after confirmation. Exactly one branch must validate. |
| AnyOfRenderer | Tabs selecting the branch form to display over the same bound value. | Tab navigation alone preserves data; one or more branches may validate. These are editor views, not checkboxes enabling schema branches. |
| AllOfRenderer | The enclosing properties followed by all branch forms in schema order, without a branch selector; a matching registered UI schema may supply a combined form. | All editors address the same value, and every branch constraint remains applicable. |

Enclosing property editors, branch details, and registered replacement layouts
inherit the combinator Control's enabled and readonly state under §15.1.
In separate readonly mode, users can inspect those fields without editing
them. Selecting a readonly `anyOf` view changes only the visible editor.

Branch titles supply human-readable labels through the normal combinator label
and translation machinery, with generated labels when titles are absent. Branch
forms use registered/generated UI schemas at the same scoped data path. Outer
properties are presented independently of selected branch content. The configured
validator evaluates the full schema, not merely the currently visible branch.
Some renderers provide `options.variant: "tab"` for oneOf as a local extension.
Additional-property editing, when available, follows the object contract below;
options.allowAdditionalPropertiesIfMissing controls availability, not validation.

**Initialization and data preservation.** Opening the form selects a suitable
editor for the existing value without replacing that value with defaults. If the
value matches a later oneOf branch, display that branch. If none matches, a
fallback branch may be displayed alongside validation errors, while retaining
the incoming data for correction. If multiple branches match, selecting one for
display does not resolve the oneOf validation error. With no value, the dropdown
may initially have no selection. Mounting, remounting, or choosing an initial
view must not itself write generated defaults to form data.

**Explicit oneOf branch changes.** When the user selects a different branch,
apply the shared branchChange confirmation policy (fallback always) before
discarding existing values. Once permitted and, when required, confirmed, initialize from the
selected branch's generated defaults and preserve existing values of properties
declared in the enclosing schema's own properties. A direct property `const`
in the selected object branch takes precedence over both generated defaults
and previous values. This includes a discriminator also declared by the
enclosing schema. On explicit Clear, preserve ordinary enclosing properties
and remove the active discriminator when all branches declare distinct
scalar constants for that property. Resolve branch references before checking
those declarations, and include the removed discriminator in the branch-change
confirmation decision. Use the usual empty-value contract for
the remaining branch data. Other preserved values take precedence over
generated defaults. Replace other branch-specific data; do not
infer preservation merely because two branches contain the same property name.
Cancel preserves both committed data and the previous selection. Disabled or
read-only state prevents data-changing branch switches. Selecting the already
selected branch must not reset it. Branch selection alone does not establish
validity or guarantee all required values have been generated.

``` json
{
  "schema": {
    "type": "object",
    "properties": { "name": { "type": "string" } },
    "oneOf": [
      {
        "title": "Email contact",
        "properties": {
          "kind": { "const": "email", "default": "email" },
          "email": { "type": "string" }
        },
        "required": ["kind", "email"]
      },
      {
        "title": "Phone contact",
        "properties": {
          "kind": { "const": "phone", "default": "phone" },
          "phone": { "type": "string", "default": "" }
        },
        "required": ["kind", "phone"]
      }
    ]
  },
  "uischema": { "type": "Control", "scope": "#" }
}
```

Given `{"name":"Alex","kind":"email","email":"alex@example.com"}`,
initial rendering shows Email contact without changing the data. After an explicit,
confirmed switch to Phone contact, the generated initial value is
`{"name":"Alex","kind":"phone","phone":""}`. Name survives because it is
in the enclosing properties; email is removed, and the phone form is displayed.
A new branch may further constrain name, so preserving it can still leave a
validation error requiring correction. Preservation does not override validation.

Examples for the other default presentations:

``` json
{
  "schema": {
    "type": "object",
    "anyOf": [
      { "title": "Email", "properties": { "email": { "type": "string" } }, "required": ["email"] },
      { "title": "Phone", "properties": { "phone": { "type": "string" } }, "required": ["phone"] }
    ]
  },
  "uischema": { "type": "Control", "scope": "#" }
}
```

Switching tabs does not delete email or phone. A value containing both can satisfy
anyOf; the active tab is presentation state only.

``` json
{
  "schema": {
    "type": "object",
    "allOf": [
      { "title": "Identity", "properties": { "name": { "type": "string" } }, "required": ["name"] },
      { "title": "Contact", "properties": { "email": { "type": "string" } }, "required": ["email"] }
    ]
  },
  "uischema": { "type": "Control", "scope": "#" }
}
```

Both forms are shown by default and edit the same object. Neither branch is
optional. Combining the presentation must not weaken overlapping constraints or
reinterpret allOf as a shallow schema merge.

### 18.16 Object controls and dynamic properties

Suggested renderer name: `ObjectRenderer`. Match a Control whose resolved schema
is an object schema. Basic object dispatch and `options.detail` follow existing
JSON Forms conventions. Additional-property editing and the options below belong
to this project's extended object contract; they are not universal core features.
Dispatch a nested form at the object's data path. An explicit detail UI schema
uses scopes relative to that object; otherwise select a registered detail UI
schema or generate one. A more specific applicable renderer may take precedence.

| Input | Effect on editing |
| --- | --- |
| `options.detail` | Supplies the nested object form using the existing detail convention. |
| `additionalProperties: true` or a schema | Exposes dynamic-property editing; a schema determines additional values' editors and validation. |
| Nonempty `patternProperties` | Exposes editing of pattern-matched properties; apply all matching schemas, not just the first match. |
| `options.allowAdditionalPropertiesIfMissing` | Falls back to top-level `config.allowAdditionalPropertiesIfMissing`, then false. True exposes dynamic-property editing when additionalProperties is absent. This controls UI availability, not whether schema validation permits extra keys. |
| `additionalProperties: false` | Disallows new keys outside declared properties and pattern matches; it does not prohibit keys allowed by patternProperties. |
| `propertyNames` | Constrains key names, including names proposed during add/rename. |
| `minProperties` / `maxProperties` | With restrict enabled, prevent removals/additions that violate size bounds, counting all keys, including declared properties. Follow the common repair behavior for invalid incoming data. |
| `required` | Prevent removal or rename that would remove a required key under the common restrict contract. |

``` json
{
  "schema": {
    "type": "object",
    "properties": { "title": { "type": "string" } },
    "additionalProperties": { "type": "string" },
    "propertyNames": { "pattern": "^[a-zA-Z][a-zA-Z0-9_]*$" },
    "maxProperties": 5
  },
  "uischema": { "type": "Control", "scope": "#" }
}
```

Here additional values use string editors, the name-entry UI validates proposed
keys, and the five-property limit includes title when present. For a schema that
omits additionalProperties, opt into the editing UI explicitly:

``` json
{
  "schema": { "type": "object" },
  "uischema": {
    "type": "Control",
    "scope": "#",
    "options": { "allowAdditionalPropertiesIfMissing": true }
  }
}
```

Rename must reject collisions instead of overwriting another property's value.
A rename preserves the value, changes the key atomically, and reassesses the
applicable value schema and renderer under the new name. It does not change the
property count. Preserve schema-invalid incoming values for correction rather
than dropping or coercing them. Disabled/read-only state prevents all mutations.

Carry the object's enabled and readonly state into the selected detail layout
and each dynamic-property editor under §15.1. A readonly object in separate
readonly mode keeps its values inspectable. Editors for literal property
names follow the same permissions as other additional-property editors,
including when they are dispatched through an isolated form.
If an isolated editor commits successive edits before the outer form
rerenders, each accepted update uses the preceding committed document.
A callback from an explicitly replaced document must never write into the
replacement, even when the literal key still exists.

##### Rename into a different value schema

Name validity and value validity are separate. For example:

```json
{
  "type": "object",
  "patternProperties": {
    "^text_": { "type": "string" },
    "^count_": { "type": "integer", "minimum": 0 }
  },
  "additionalProperties": false
}
```

Renaming text_quantity in `{"text_quantity": "five"}` to count_quantity produces
`{"count_quantity": "five"}`. Accept the rename if the name and permissions allow
it, select the integer renderer, and display the type error at the new location.
Do not convert the string to zero, drop it, or reject the name merely because the
retained value is incompatible.

The renderer may display incompatible data using its native input behavior.
A numeric input may appear blank for a nonnumeric string; the ordinary validator
error explains that the stored value is not a number. Do not force conversion,
erase the data, or require a separate always-visible original-value panel.

When the native widget cannot faithfully represent the stored value, a compact
hint icon beside the input is recommended. Show the original JSON value in a
tooltip on hover or keyboard focus, distinguishing strings such as `"5"` from
numbers such as `5`. Keep the normal validator error in its usual location.
The icon must not add a separate row or push the input away from its label.
Readonly controls may still expose the hint for inspection.

Web numeric controls use `numeric.incompatibleValue` (default: "Stored value")
for the accessible hint label and `numeric.clearValue` for a separate clear
label when needed. Translate labels, not raw values; render values as escaped
text. Link the tooltip to its trigger and input with accessible descriptions.
Only an explicit edit or clear changes data; mounting or switching a renderer
must not coerce the original value.

The Rename dialog reports name errors such as collisions or propertyNames
violations. After successful rename, the value control reports value errors
using the normal validation and i18n pipeline. Do not add a confirmation dialog
solely because the applicable validation schema changes. Existing permissions
and applicable confirmation policy still apply.

Property names must retain their exact identity. Additional Properties accepts
literal dots, brackets, Unicode, leading/trailing whitespace, and the empty
string when explicitly enabled and allowed by the schema. Do not trim names or impose a character
blacklist. Schema name restrictions (`propertyNames` and applicable
`patternProperties`/`additionalProperties` rules) still apply. Existing keys and
schema-owned property names cannot be added again; rename must not overwrite a
different property. Readonly state and object size constraints still govern
which operations are available.

**Empty property name policy.** `allowEmptyPropertyNames` is a boolean option
available at `config.allowEmptyPropertyNames` and in `uischema.options`, defaulting to `false`.
An explicitly supplied UI-schema option overrides global config, including
`false` overriding `true`. A non-boolean UI-schema value leaves the applicable
global boolean or default in effect. It applies to Add and Rename in Additional Properties
and to mixed-tree Rename. When disabled, reject names whose `trim().length` is
zero. When enabled, accept empty and whitespace-only names subject to schema
name constraints and collision checks. Preserve every accepted name exactly;
trimming is only a blankness check. The presence of `propertyNames` does not
automatically enable this option, and schema constraints always apply.
Existing empty or whitespace-only keys remain visible and editable and may be
deleted or renamed to a permitted name regardless of this option. This policy
is independent of empty property-value storage and clearing behavior.

**Empty-name presentation.** In the Additional Properties control, an empty
property name has a visually blank label. Do not display the literal text
`""` as a substitute name. Reserve the label/action space needed to keep
Rename/Delete above the value input without adding a separate action row to
ordinary named properties. A mixed editor's type selector and value input must
remain aligned. This is presentation only: the actual key remains the empty
string, and name validation, exact-key addressing, and accessibility of the
action buttons are unchanged. This rule does not change tree-node naming.

**Empty add-name draft feedback.** An exactly empty name input must not show
inline name-validation errors on initial load or after it is cleared or reset,
including an empty-name collision when `allowEmptyPropertyNames` is enabled.
Suppressing that feedback must not bypass validation: Add stays disabled when
the empty name is disallowed, already exists, or violates schema constraints,
or when permissions or applicable property-count limits prevent adding.
A permitted empty name can still be added when the option is enabled. Nonempty
duplicate or invalid drafts retain their ordinary inline validation feedback.
This feedback rule applies to the Add name input, not the Rename dialog.

**Literal-key editing (extended renderer contract).** Core data paths still use
dots as separators. A literal dotted name or empty name must therefore be edited
in an isolated form rooted at that property's value (`scope: "#"`), with updates
written to the containing object using the exact property key. Never construct
a child data path from such a name. This supports nested dynamic objects as well
as scalar values; clearing a value preserves its dynamic property, while Delete
explicitly removes the key. Use own-property access and safe property creation
so names such as `__proto__` do not alter object prototypes.

The web implementation selects the editing strategy as follows. These are
transport details, not additional schema restrictions:

| Property name | Handling |
| --- | --- |
| `a.b` | Isolated value editor; the dot is part of the key, never a separator in a dispatched child path. |
| Empty string (`""`) | Isolated value editor; its root represents the value of the empty-named property, not the containing object. |
| `test[0]`, `part]name[` | Normal delegation with the supported core range; brackets are literal characters. |
| `15` on an object | Remains an object key; do not create an array merely because the segment is numeric. |
| `  name  `, Unicode, `/`, `~`, or other schema-permitted characters | Preserve the exact name. Slash and tilde need escaping when constructing JSON Pointers, not when storing the key. |
| `__proto__` and other names also found on object prototypes | Treat as own data properties. Use safe property definition/copying, never prototype assignment or inherited-property lookup. |

For an isolated editor, read the value with an own-key lookup such as
`parentData[propertyName]`. Its UI schema starts at `scope: "#"`; do not pass
`parentPath + "." + propertyName` as its editing path. When a changed value is
returned, recheck editability and that the property still exists, ignore an
unchanged value, and replace the parent object with a copy containing the exact
key and new value. Add and Rename use the same literal-key discipline; Delete
removes that own key from a copy of the parent object. Check collisions using
own keys so `toString`, for example, is not rejected merely because it exists on
an object prototype.

When the containing object is itself under a dotted dynamic name, repeat this
isolation at that boundary. Nested editors update their immediate isolated
parent, and parent-object updates propagate outward without ever dispatching a
path containing a literal dotted segment.

For example, editing or deleting `"a.b"` in
`{"a.b": 1, "a": {"b": 2}}` must leave `a.b` inside the separate object `a`
unchanged. The parent update replaces the literal key, not the nested value.

The isolated editor must preserve the property's schema, local and recursive
root references, validation mode, renderer/cell registrations, UI-schema registry,
configuration, i18n, and readonly behavior. Validation errors must remain
associated with the actual property in the parent data. Rebase local schema
references without rewriting JSON values inside `default`, `enum`, or `const`.
Add must flush pending name-input changes before validating and creating the
property, including when the empty string is a permitted name.

Additional Properties and the mixed-tree selected-node editor use this isolation
strategy. Ordinary Controls still cannot address literal dots through a core
data path; unsupported direct-path operations must remain blocked rather than
silently editing a different property.

##### Value schemas for dynamic names matching multiple patterns

Evaluate every regex in `patternProperties` against the exact property name;
matching is not first-match selection, and patterns are not implicitly anchored.
Every matching schema applies conjunctively, as with `allOf`. Use the
`additionalProperties` schema only when the name matches neither a declared
`properties` entry nor any pattern. In particular, `additionalProperties: true`
must never replace a matched value schema.

For a dynamic key without a declared property schema, select its editor using
all matching schemas. Compatible scalar constraints should produce one control
with their combined restrictions: `^price_` specifying a number with minimum 0
and `_total$` specifying maximum 1000 give `price_total` one number editor
bounded by 0 and 1000. Reversing pattern declaration order must not change this
behavior. Multiple lower bounds use the strongest lower bound, and multiple
upper bounds use the strongest upper bound.

Do not perform an arbitrary shallow merge of structural or incompatible schemas.
Retain their conjunction when a safe scalar projection is unavailable. Preserve
incoming values and expose validation errors; schema selection must not coerce
or discard data. The original full object schema remains authoritative for
validation, including constraints not projected into native input behavior.

Recompute the applicable schemas after Add/Rename or schema changes, preserving
the renamed property's value. Regexes may be compiled and cached per pattern set;
all patterns still need evaluation for each new name. A value-only change does
not change which names match, although value validation must run again.

The shared **Additional properties (overlapping patterns)** example illustrates
overlap, reversed pattern order, a single match, fallback schemas, and renaming.

##### Pattern-derived errors on existing property controls

A declared property can also match one or more patternProperties schemas. Those
constraints participate in validation of its value; they do not require a second
control in the additional-properties editor. That editor must reject adding a
name already declared by the schema, as well as collisions with existing data.

```json
{
  "type": "object",
  "properties": {
    "price_total": { "type": "number", "title": "Total price" }
  },
  "patternProperties": {
    "^price_": { "minimum": 0 },
    "_total$": { "maximum": 1000 }
  },
  "additionalProperties": false
}
```

The existing price_total control displays the applicable validation error when
its value is -1 (minimum) or 1001 (maximum); 500 satisfies these constraints.
Errors must be associated with the affected data location even when their
constraint is declared under patternProperties rather than properties.

In the AJV/JSON Forms web pipeline, instancePath identifies the affected value
(`/price_total`); schemaPath identifies the constraint (for example,
`#/patternProperties/%5Eprice_/minimum`). Core maps the data location to the
existing control's path. Do not require a schemaPath under properties to display
an error on that control. Equivalent validator integrations must preserve this
distinction. Shared validation-mode and error-presentation settings still apply.

This validation/error-routing requirement does not require merging pattern schemas
into the schema used to select the declared property's renderer. The earlier
requirement to apply all matching schemas describes their validation semantics;
it must not be interpreted as a requirement to create duplicate property controls.

##### Additional-properties editor: interaction and key ownership

Suggested renderer/component name: `AdditionalPropertiesRenderer`. It is hosted
by an applicable object editor, not selected through a new UI-schema type. Show
an input for the **new property name** and an adjacent Add action. Validate the
proposed name using the object's name rules, applicable pattern restrictions,
and collision checks; display actionable errors alongside that input. Add is
unavailable while the name is invalid or already used, or mutation is disabled.
With restrict enabled, also prevent addition at maxProperties. Validate again
in the handler. Successful addition creates the key with an appropriate initial
value and exposes its delegated value editor; reset the name-entry draft.

The property's name and its value have separate validation schemas. For example:

```json
{
  "schema": {
    "type": "object",
    "propertyNames": { "pattern": "^[a-z][a-z0-9_]*$" },
    "additionalProperties": { "type": "string" }
  },
  "uischema": { "type": "Control", "scope": "#" }
}
```

Entering customer_code in the new-name input permits Add when the name is unused
and the other action restrictions allow it. Entering Customer Code displays a
name-validation error and prevents addition. After addition, the value is edited
as a string according to additionalProperties; propertyNames constrains the key,
not that string value. Apply the same name constraints when renaming.

Build the name-input validation schema from the object's propertyNames constraint
and validate the proposed name before mutation. Keep declared-name reservations
and existing-key collision checks separate from that schema validation. When
additionalProperties is false, a new dynamic name must also match at least one
patternProperties pattern; that admission check does not replace validation of
the value against all applicable pattern schemas. Revalidate in Add/Rename handlers,
not only when computing the enabled state. These checks reuse existing validation
and translation behavior; no new UI-schema option is needed.

List dynamic properties with their names, delegated value controls, and Rename
and Delete actions. These actions apply to existing as well as newly added
dynamic keys. Rename opens a dialog initialized with the current name. Validate
as the proposed name changes, show errors in the dialog, and disable Rename
while errors exist or renaming is prohibited. Revalidate on submission. Cancel
leaves the key/value unchanged; successful rename atomically preserves the value
under the validated new key and refreshes its applicable editor/schema.

Use the same name and collision rules as the object contract. With restrict
(the shared option, not strict), Delete must respect minProperties and required
keys; Rename must not remove a required key or create a disallowed name. Counts
include declared and dynamic keys. Readonly/disabled state prevents all mutations.
Action handlers must enforce these rules as well as the visible button state.

**Clearing a value is not deleting its property.** Dynamic rows are derived from
keys present in data. Therefore, a delegated renderer editing a dynamic property
must preserve that key when the user empties the input or activates its clear X.
For a string, both operations store an empty string instead of undefined:

``` json
{ "customNote": "" }
```

The customNote row remains available for further editing. It disappears only
when the explicit Delete action removes the key (or an explicit enclosing
operation replaces/removes the containing data). Required/minLength and other
schema errors may still be displayed; key preservation is not a validation bypass.
Clearing a value keeps the active property page. When Clear is activated in
an editable row, keep the value editor ready to receive the next input.
Do not substitute a nonempty schema default for a string the user intentionally
emptied. Do not assign undefined, since core update handling or JSON serialization
can remove the property and its dynamic editor.

The rendering integration must communicate dynamic-property context to delegated
value controls, including clear-button handlers and ordinary input-to-value
conversion. Until centralized, each renderer must honor this distinction. A
shared context-aware clear-value/conversion helper is preferred so StringRenderer
and other controls use a consistent policy. This context is runtime metadata,
not a new authored UI-schema option and not related to $dynamic resolution.
Apply it to the dynamic property's own value; nested declared properties retain
their normal semantics rather than inheriting key preservation indiscriminately.

Other value types must use an explicitly defined, JSON-representable clear value
for their editing mode while retaining the key; do not silently choose null or
zero as a universal replacement. Where no suitable empty value exists, retain
the key and current committed value with a local empty draft/validation state
until the value can be committed. Keep the row editable and use Delete for key
removal. These rules specialize the shared clear-control contract in dynamic
property context.

### 18.17 Selection that writes versus selection that displays

A control that selects among alternatives must state whether selection
**writes data** or only **changes what is displayed**:

- **Writes:** a oneOf branch change, a mixed-value type change. These discard
  or replace data and are subject to the confirmation policy, read-only state
  and mutation guards.
- **Displays only:** an anyOf view change, a tab or step change, expanding a
  section. These change runtime selection and **never** touch data.

Conflating the two is how a navigation action becomes destructive. A selection
that only displays MUST NOT be routed through the confirmation policy, and a
selection that writes MUST NOT bypass it.

**An array element's type cannot be cleared.** Where a control offers a type
selector for values inside an array, clearing the type would leave an element
of no type in a typed list; the selector offers the permitted types and no
empty option.

### 18.18 Extended renderer catalogue

These are project extensions. A family that does not implement one preserves
the document and reports unsupported capability.

#### 18.18.1 Data grid array control

**Presentation suggestions (non-normative).** Prefer the renderer family's
standard input and picker components. Let editors fill the available cell
width and height, with compact padding and vertically centered checkboxes.
Use the grid's cell boundaries rather than a second bordered input box.
Avoid doubled focus borders: provide one visible keyboard-focus indication,
owned by either the grid or the editor. Do not suppress both. Empty color
values should show a checkerboard or equivalent empty swatch, rather than
appearing to contain black; the picker's fallback color must not write data.

**Control identity during updates.** Routine data changes, including each
keystroke and validation updates, MUST preserve the mounted editor for the
same logical row and column. They MUST NOT lose keyboard focus, reset the
caret or selection, interrupt IME composition, or close an open picker merely
because form data changed. Keep row identity and cell-renderer component
identity stable across these updates. The same requirement applies to ordinary
form controls in every renderer set. Intentional structural changes (such as
removing the field or selecting a different schema branch) may replace an
editor.

Regression coverage should type several characters into the same input and
verify the DOM element, focus, caret, and committed value after each update,
including validation feedback. Repeat for an ordinary form control and a grid
cell; a static render or a mocked grid alone cannot prove focus preservation.


A grid presentation for arrays, selected by `options.variant: "ag-grid"`. It shares the array contracts above — action
options, item errors, restrict prevention — and adds its own column model.

**Reordering by drag is offered only while the visible order still matches the
data order.** Once a column is sorted or filtered, drag reordering is disabled
and a drop that arrives anyway is ignored: the visible position no longer
identifies the data index, and acting on it moves the wrong row.

Where the grid's own cell factory produces cells, the shared cell frame must
be wired explicitly (§18.14).

#### 18.18.2 Duration control

Selection: a string Control with schema `format: "duration"` or UI
`options.format: "duration"`. **Store a
duration string**, not a number of seconds and not a date-time. Do not imply
that calendar months or years convert to a fixed number of seconds.

The baseline supports non-negative integer years, months, days, hours, minutes
and seconds, or a separate weeks-only representation. Fractional and negative
support must be declared explicitly.

| Option | Default and effect |
| --- | --- |
| `showActions` | True stages picker changes until confirmation; Cancel discards the draft. False commits immediately |
| `okLabel`, `cancelLabel` | Translated confirmation labels |
| `placeholder`, `focus`, `clearable` | Shared behaviours |
| Weeks mode | Cannot be combined with other components in this baseline |
| Zero duration | Serialize zero as `P0D`; clearing is a separate operation |

Each opening owns its picker draft and actions. Cancel, dismissal, host
document replacement, and loss of edit permission retire that opening.
An explicitly replaced document counts even when it has the same value.
A queued edit, Apply, or dismissal from the retired opening MUST NOT affect
the value or a later draft. Check current edit permission before applying
an action. This applies also when `showActions: false` commits immediately.

**Components are quantities, not clock fields.** The grammar bounds none of
them: values far above 59 minutes, 23 hours or 11 months are valid durations
and MUST be accepted. A picker that caps them like a time-of-day widget is
wrong twice over — it rejects valid data, and where the cap is enforced by
clamping it **destroys what the user typed with no message**. The only real
bound is the range in which an integer remains exact.

**Equivalent spellings are not the same data.** Ninety minutes and one hour
thirty are the same length but different stored values, and a zero written in
the weeks form is a legal value distinct in text from a zero written any other
way. **Existing data MUST NOT be normalized merely because the renderer
mounted, or because a picker was opened and confirmed without an edit.** The
canonical form says what to write when the user *means* a value, not what to
do with an equivalent one that arrived from elsewhere. Leading zeros are
likewise valid and MUST survive an unedited round trip.

Support direct text entry as well as the picker, with syntax-aware guided
editing that accommodates **all** valid forms rather than excluding some
through an overly narrow pattern. This assistance is part of the duration
contract, not the portable `mask` option.

Allow partial prefixes as local drafts. **An incomplete or invalid non-empty
draft MUST NOT overwrite the last committed value or be replaced with zero.**
Existing invalid data remains visible with a validation error and correctable
through either text or picker.

Validate committed duration values through the JSON Schema validator's
`duration` format support. The duration control MUST NOT publish additional
errors for duration validation. Uncommitted invalid drafts retain local feedback
and participate in the shared pending-edit validity contract, separately from
additional errors and validation of the committed value. UI format selection
alone does not add a schema constraint.

Do not assume temporal minimum and maximum comparisons can order calendar
durations without a separately defined comparison policy.

#### 18.18.3 Colour control

Selection: a string Control with schema `format: "color"` **or**
`options.format: "color"`.

The **stored serialization** is an explicit option, separate from the picker's
internal model and from what is displayed. A renderer MUST NOT change the
stored format because the picker's internal representation differs.

**A format that cannot carry transparency must say so** rather than silently
discarding an alpha channel: where the selected output cannot represent the
edit, report it and leave the value for the user to resolve.

Text entry accepts the documented notations for the configured output and
keeps an incomplete entry as a local draft. Clearing follows the shared clear
contract.

#### 18.18.4 File control

This project extension selects a `Control` targeting a string with schema
`contentEncoding: "base64"`, `format: "byte"`, or `format: "binary"`.
UI `options.format: "file"` MUST also select the file picker for a string
Control, including when its schema has `format: "uri"`.
The option selects presentation only; it MUST NOT rewrite the data schema or
change the encoding chosen from that schema. It also selects homogeneous arrays of string items (including item references);
it does not select non-string items, tuple schemas or boolean item schemas.
Schema `format: "uri"` alone MUST NOT select a file picker.

For a file picker bound to `format: "uri"`, store the complete data URI, such as
`data:image/png;base64,...`. For raw Base64 storage, use `contentEncoding: "base64"`
or `format: "byte"` without `format: "uri"`. A complete data URI is not itself
a Base64 payload: do not add `contentEncoding: "base64"` merely to select a picker
for URI data. The filename-bearing `format: "binary"` project convention also
stores a complete data URL and must not claim raw Base64 content encoding.
Validators may enforce that keyword against the whole string.
The widget selects one local file, checks supported constraints before reading
it, and converts an accepted file into the representation stored at the scope.
This describes local file attachment, not an implicit network upload.

**Table cells and multiple attachments.** A file cell should use a compact
picker with bounded filename text and accessible select/replace/clear actions.
Follow the same cell framing as other controls: omit repeated field labels
and description paragraphs, retain validation feedback, and avoid large drop
zones or image previews that increase row height. Identify the picker action
and its field in the accessible name, using the resolved column heading when
the cell suppresses its label. Associate visible field errors separately with
that picker. Include errors for individual attachments in a multiple-file
cell, and remove the association when its feedback clears. Descriptions in
ordinary controls follow the shared focus and showUnfocusedDescription rules.
Ordinary and compact pickers inherit the effective permissions in §15.1.
When an enclosing layout or collection makes the field readonly, preserve
the attachment, block picker and removal actions, and retire any pending
read for that field. A late result MUST leave the committed value intact.

Clear removes the attachment. For a generated dynamic property, it MUST keep
the property key and show an empty picker without reapplying the schema
default. Use an empty representation distinct from any supported attachment.
An empty raw Base64 payload can represent a zero-byte file, so a renderer may
use explicit null for the cleared value in that case. Ordinary schema
validation still applies to the stored value.

The file control also selects arrays with a homogeneous items schema resolving
to a supported file string (including an item $ref), or homogeneous string
items when the Control requests UI `options.format: "file"`. A string selects one file;
an array enables multiple selection and appends accepted encoded values in
chooser order. Tuple, boolean-item and ordinary string-array schemas do not
select this renderer.

Array minItems and maxItems govern the total attachment count. With restrict
enabled, reject an addition that exceeds maxItems and disable removal that
would violate minItems. Bounds in applicable references and mandatory allOf
branches constrain the same attachment count. With restrict disabled, allow
count violations and display the normal schema validation feedback. Do not
use string minLength or maxLength as file-count limits.

A mandatory uniqueItems constraint, including one in a reference or allOf
branch, prevents appending duplicate encoded values in both restrict modes.
Compare with stored attachments and earlier accepted files in the same batch.
Without the constraint, duplicates remain separate entries and removal
identifies one occurrence by position. Each file uses the item schema's
encoding and file-size constraints. UI file-size options apply to each
selected file.

Commit an accepted batch once after reading it. A file rejected by the
restricted size check is skipped before reading, and the remaining
eligible files can still be appended in chooser order. If a read fails
or the provider interrupts it unexpectedly, discard the pending batch
and preserve the previous attachments. Do not overwrite externally
replaced data with a pending read.

**Local operation feedback versus validation.** A rejected selection that leaves
stored data unchanged SHOULD produce a local warning in the theme's warning
color. It MUST NOT add a validation error or make otherwise valid data invalid.
A file-read failure is a local operation error, shown in the error color while
preserving existing attachments. Neither message belongs in additionalErrors;
normal schema errors for stored values continue through the validation system.

In table cells, show this feedback as a compact severity icon beside the clear
action, with the message available on hover, keyboard focus, and activation.
When a picker operation reports feedback in a clipped cell, bring the icon and
any adjacent Clear action into the table's visible region together if they fit.
Reveal them through the local scroll regions without changing keyboard focus.
Do not place a feedback paragraph below the cell editor. Outside cells, themed
feedback text below the control is appropriate. Localize the message and icon's
accessible name. Clear stale feedback after a successful operation or external
value replacement. These messages do not contribute to container error counts.

**Preferred presentation: filename pills.** For multiple-file controls, prefer compact filename pills with individual remove
actions, a themed select-files button, and a separate localized clear-all
action. This is a presentation recommendation, not a required component or
layout implementation; an alternative may be used if it preserves the same
accessibility, bounded sizing, and attachment-management behavior.

Pills are preferred because the same presentation can fit ordinary form
controls, normal table cells, and AG Grid cells. In a cell, keep the picker and
actions compact, omit repeated field labels and description paragraphs, and
avoid a large drop zone or preview gallery. Long filenames should ellipsize
rather than widen the column, with the full name available on hover and
keyboard focus. Allow wrapping only within a bounded area; use scrolling or
an accessible overflow presentation when needed so adding attachments cannot
grow the row indefinitely. This applies to ordinary fields as well as compact
cells. Keep select, remove, and clear-all actions reachable when the field
is narrow or its attachment list overflows. Keep the pending read's Cancel
action visible when the picker starts a read, even if some filenames
are outside the visible area.

Clear-all writes an empty array and, when restrict is enabled, must be disabled
if minItems is greater than zero. Readonly and clearable apply to both individual
removal and clear-all. Use localized fallback names when encoding does not
retain filenames. Derive attachment presence from the stored form data so
switching tabs or remounting a table cell does not imply that attachments have
disappeared.

The File control example demonstrates restricted and validation-only arrays
and an array-valued file column alongside a single-file column.


| Schema keyword / UI option | Behavior |
| --- | --- |
| Schema `contentEncoding: "base64"` or `format: "byte"` | Selects the file renderer; the ordinary storage path writes the base64 payload. |
| Schema `format: "binary"` | Existing project storage convention: a data URL including an encoded filename. This is not a general JSON Schema definition of binary serialization. |
| UI `format: "file"` on a string or homogeneous string-array Control | Explicitly selects a file picker without changing schema-driven storage encoding; arrays use item-schema encoding. |
| Schema `format: "uri"` with the explicit file option | Stores a complete data URI; URI alone retains ordinary URI editing. |
| UI `accept` | Explicit file-dialog filter, taking precedence over schema-derived filtering. Supports platform filter syntax such as MIME types and file extensions. |
| Schema `contentMediaType` | Fallback source for the file-dialog filter when UI accept is absent; use it when a meaningful platform filter can be derived. |
| UI `formatMinimum`, `formatMaximum` | Inclusive lower/upper limits on original file size in bytes. |
| UI `formatExclusiveMinimum`, `formatExclusiveMaximum` | Exclusive lower/upper limits on original file size in bytes. |
| Schema-side numeric bounds | Require a separately declared file-size validator profile. Their keyword semantics must be checked by that validator integration. |
| UI `restrict` | Enables preventive file-size enforcement according to section 15. Size validation and error reporting remain active when restriction is disabled. |
| UI `clearable`, `focus` | Shared clear-action and focus behavior. |

Use finite non-negative byte counts for size bounds. Existing adapters also
accept numeric strings; portable examples use numbers. These UI bounds are renderer options, not built-in JSON Schema keywords.
Here the renderer supplies the file-size interpretation. Validator support for
such keywords on an encoded string must not be assumed: it would require
compatible keyword definitions and decoding/size semantics. Do not claim that
ordinary temporal format comparison validates attachment size.

Example schema for an attachment:

``` json
{
  "type":"string",
  "contentEncoding":"base64",
  "contentMediaType":"application/pdf"
}
```

UI schema:

``` json
{
  "type":"Control",
  "scope":"#",
  "options":{"accept":".pdf,application/pdf","formatMaximum":5242880,"restrict":true}
}
```

Resolve the picker filter as explicit UI accept first, then a filter derived
from contentMediaType, otherwise no additional filter. An explicitly empty
accept means no filter; do not treat it as absent and restore the schema
fallback. Derive a bare media type from contentMediaType when the picker
cannot accept MIME parameters. Use selected-file metadata for the media type
in a stored data URL or data URI. Use `application/octet-stream` when the
adapter cannot determine a media type. A chooser hint can differ from the
selected file's type. MIME metadata, file extensions, and chooser filters
alone do not establish content conformance.

Use the selected file's byte-size metadata (File.size on web) before reading
or encoding it. This measures original bytes, not the length of the base64 or
data-URL string. With restriction enabled, reject size-invalid selections
immediately: do not invoke conversion or write the rejected file to form data.
Keep the previous committed value unchanged on rejection, clear the rejected
native selection, and show the local warning described above. A rejected file
has not become form data, so its size must not invalidate an otherwise valid
committed value. With restriction disabled, conversion may proceed; a size-invalid
file that is committed does contribute to validity.

Publish size errors for accepted, size-invalid files through the combined
additionalErrors integration, not solely local control display text. Own those
errors per control instance, preserve host errors, and display one localized
summary beneath an ordinary control or compact feedback in a cell. This
publication is required even when `propagateErrors` is omitted or false.
Include the original byte size and constraint/limit information in params as useful. A
rejected selection and a read/conversion failure that preserves the previous
value remain local operation feedback, not additionalErrors. Remove stale owned
size errors when their attachment is replaced or removed. In a file
array, each accepted size error identifies its file's current item path.
Reconcile retained files when the host changes their order, drop size results
for removed files, and preserve host-owned errors at the paths the host
supplied. Equal encoded values can occupy different positions. Keep size
evidence with the measured occurrence. If a change leaves that occurrence
ambiguous, do not transfer its evidence to an equal attachment. An unrelated
host update preserves size evidence and operation
feedback for unchanged attachments. It also preserves a pending read when
the host establishes that the same attachment target still owns it. A changed
target, an ambiguous indexed occurrence, or an explicit document replacement
retires the read. Explicit document replacement also retires locally learned
size evidence and operation feedback, including for equal encoded attachments.
Opening the chooser or starting a read keeps the committed attachment's
owned errors visible and included in validity until that attachment changes.
Pending reads must participate in the same command-validity integration
described for Monaco. Report pending work independently of confirmed errors
on the current value. Ordinary schema rules do not acquire this dependency
automatically.
This includes files rendered under generated property keys. Their pending
state and owned size errors contribute to the containing form's validity,
with errors addressed to the exact property pointer.
When a renderer exposes progress UI, its open state and feedback MUST belong
to the current file read. Once that read settles, close its progress UI and
settle pending validity. A delayed native dialog or overlay notification MUST
NOT reopen settled progress or cancel a different read.

**Dismissing the file chooser without selecting files MUST preserve the
committed value.** Handle Escape, the chooser's Cancel button and an empty
native selection result the same way. For an array, preserve every attachment
in order. Dismissal settles any pending chooser state without a form write,
a change to attachment errors or operation feedback, or a new file read.
An empty result with no rejection settles as a dismissal. If the chooser
reports a rejected file and no accepted files, show the rejection feedback
and keep the committed attachments.
If the platform reports that it could not open the chooser, settle pending
work, retain the committed attachments and their errors, and show a local
operation error. Keep the chooser available for retry when editing is allowed.
This applies regardless of the clear, restriction and item-count settings.
Use the explicit Clear, Clear all or per-file Remove action to remove committed
attachments, subject to their existing policies.
An action applies to the attachment or set of attachments it targeted.
An explicit host replacement retires an in-progress removal activation,
including when the replacement contains equal encoded values.

While an asynchronous read is pending, provide an accessible Cancel action.
Cancel aborts the operation, closes its progress UI, settles pending validity
and preserves the previously committed scalar attachment or entire array and its
owned errors. This also applies when the user dismisses the progress dialog.
An unexpected platform abort follows the failed-read contract and reports local
feedback. Adapters MUST discard late results from a cancelled chooser or read
and document platforms that cannot report chooser dismissal or interrupt a read.
All mutations remain subject to readonly/enabled state.
If the host makes the form read-only during a read, settle its pending
state and preserve the saved value and its validation. A completion or
removal callback delivered before the control redraws must also observe
the revoked permission. A queued picker activation must leave the chooser
closed after the same permission change.

Previously stored encoded values may lack file metadata. Do not advertise
size validation for those values unless a validator/decoder actually provides
it; selection-time checks are a distinct capability. No conversion is needed
to determine the size of a newly selected file.

#### 18.18.5 Code editor

An embedded editor for string values, selected by a documented option.

- The editor's language may be fixed or supplied per element.
- **Publication of the editor's own diagnostics as additional errors is
  opt-in**, defaults to off, and follows §15.6: one owned error per editor
  instance, unique per instance so it cannot collide with another's on the
  same path, cleared by its owner when the underlying problem clears.
- The editor's accessible name falls back to a translated default where the
  control has no label or associated heading. Use `editor.ariaLabel` with the
  default “Code editor”. Apply the name to the editable field, including in a
  multiline fallback. Hiding the visible label does not require a visible
  replacement. Update the accessible name when the locale changes.
- Loading the editor is asynchronous: **distinguish failure to load the editor
  from failure within it**, and report both accessibly.

#### 18.18.6 Masked string control

Suggested name: **Masked string control**. Presentation: a text field that
uses a mask to guide entry of characters and separators, for example a
reference displayed as `123-456`. The masked string control is a presentation
of the existing `Control` element. Check the active registry for support.

Applicability: a `Control` targeting a string schema, with a mask pattern
in `options.mask`. Schema `pattern` alone does not select this renderer.
The generic mask-pattern option
must be distinguished from the boolean `mask` toggle on temporal controls;
a boolean temporal option must not by itself request a generic masked field.
Exact tester ranks and handling of competing specialized string presentations
belong in renderer-family specifications.

| Option or keyword | Default / supported form | Effect |
| --- | --- | --- |
| UI `mask` | Pattern string, e.g. `###-###` | Guides character entry and inserts mask literals. Additional mask forms require explicit renderer-family documentation. |
| Default mask tokens | `#`: ASCII digit; `@`: ASCII letter; `*`: ASCII letter or digit | Defines accepted characters at each token position in the inspected profile. |
| UI `returnMaskedValue` | Boolean; false | False stores the unmasked value; true stores the value including mask literals. |
| UI `tokens` | Token definitions; absent uses defaults | Customizes accepted characters. The inspected profile accepts regex strings or token objects containing a pattern, and falsy entries remove tokens. Additional token-object fields are masking-library-specific. |
| UI `tokensReplace` | Boolean; true | When supplied, the custom token map replaces the default map if true. When false, merge custom definitions by token name, giving them precedence over the defaults. |
| UI `eager` | Boolean; false | Requests eager insertion of mask literals according to the supported masking-library contract. |
| UI `reversed` | Boolean; false | Requests mask processing from the end according to the supported masking-library contract. |
| UI `placeholder` | String; renderer-family default | Provides an entry hint; document whether the mask itself is the fallback placeholder. |
| UI `restrict` with schema `maxLength` | Input restriction when enabled | May limit input length; implementations must distinguish displayed mask length from stored-value length. |
| Schema `pattern`, `minLength`, `maxLength` | String validation keywords | Validate the stored string. They do not implicitly define mask tokens or mask structure. |

Example: a reference with six stored digits and a display separator.

JSON Schema for the property:

``` json
{
  "type": "string",
  "pattern": "^[0-9]{6}$"
}
```

UI schema:

``` json
{
  "type": "Control",
  "scope": "#/properties/reference",
  "options": {
    "mask": "###-###",
    "returnMaskedValue": false,
    "placeholder": "123-456"
  }
}
```

The field displays `123-456` and stores `123456`. If
`returnMaskedValue: true` is chosen, the schema must instead describe the
stored representation containing the separator. The renderer must not
rewrite the schema when this option changes.

Input masks guide structure; they do not prove completeness or business
validity. Unlike the temporal mask contract, a generic mask does not imply
that partial input is withheld until the mask is complete. Renderer-family
specifications must state commit timing, paste and deletion behavior,
empty-value handling, and treatment of existing values that do not fit.
Shared focus, clearable, readonly, description, and validation presentation
remain applicable. Existing data must not be silently normalized solely
because the renderer is mounted.

Cross-platform implementations must document their mask/token grammar and
regex compatibility. Function-valued masking-library options are not portable
serialized UI-model features. Conformance examples should cover masked versus
unmasked storage, custom tokens, incomplete input, separators versus length
limits, and selection alongside temporal controls.

#### 18.18.7 Null control

Select a Control whose schema is `type: "null"`. A property admitting only
`null` has one legal value and no choice to offer. The control exists so the
property is present and legible rather than silently unrendered, and so its
required state and its errors have somewhere to appear.

Present the value as set or not set. Do not present the absence of a value as
the value `null`, nor the reverse; §18.20 states that distinction and the null
control MUST NOT blur it. Clearing writes absence, not `null`.

When presented as a checkbox, explicit `null` is checked, absence is
unchecked, and a non-null imported value is indeterminate. Use the authored
field label beside the checkbox. The checkbox state and validation message
provide visible feedback. Use a single visible field label. Localized status
text can be exposed as an accessible state description on the checkbox.
Associate the current validation message with the checkbox itself, including
in compact cells. Repairing the value clears the obsolete message. Clearing
a required declaration makes its missing-property message available again
under the normal validation display policy.

A multi-typed schema that merely includes `null` selects the mixed-value
control of §18.20, not this one.

Register the control in the cells registry as well as the renderer registry.
A column dispatches through the cells registry, so a control registered only
as a renderer falls back to a text cell (§18.14).
Apply the resolved permissions to the checkbox in both presentations. A
readonly checkbox preserves its current checked, unchecked, or mixed state.

#### 18.18.8 Signature capture

Signature capture is an optional JSON Forms Extended renderer for a string
Control. A supporting adapter registers it in its extended renderer set.
It matches `options.format: "signature"` after resolving the Control's scope
and schema references. The resolved type must be string.
Image metadata alone leaves ordinary renderer selection in effect. A host
may register a custom schema format as a fallback when the UI Schema leaves
the presentation open. An explicit applicable choice such as
`options.format: "file"` takes precedence over that fallback.

**Stored value.** Save one self-contained PNG data URL
(`data:image/png;base64,…`) as the field's string value. Authors may describe
the string with `format: "uri"` and `contentMediaType: "image/png"`.
The Base64 portion belongs inside the URL. Use a schema that accepts this
representation. File schemas that specify raw Base64 or the filename-bearing
binary format use their own storage contract. PNG URLs describe the captured
image. The host owns any identity verification, signing workflow or audit record.
[Data URL syntax](https://www.rfc-editor.org/rfc/rfc2397#section-3)

| Action | Expected behavior |
| --- | --- |
| Preview | Display the committed image at its aspect ratio within the control. Apply the same host image URL policy (§12) and encoded-size and decoded-dimension limits to every committed signature, including imported values and newly accepted drawings. If policy blocks the preview or the value is unreadable or unsupported, show accessible feedback and preserve the string. Changing the preview policy does not write form data. |
| Sign or replace | Open a blank draft. Keep the committed image until a replacement is accepted. |
| Clear drawing | Clear only the draft. |
| Accept | Enable only for a nonempty draft. Encode and commit once after rechecking that the current target and mutation permissions still match the session. An export failure leaves the draft available and the stored value intact. |
| Cancel or dismiss | Discard the draft and preserve the committed value. |
| Remove saved signature | Use a separate action subject to the shared `clearable` and clear-value rules. Ordinary schema validation still applies to the resulting value. |

In the idle state, show a dedicated signing area with a localized activation
button when the editable field is empty. Show the saved preview in that area
and offer a re-sign action when a value is present. During capture, visually
distinguish the active surface and present Clear, Cancel and Accept as separate
actions. A compact removal affordance still needs an accessible name.
Use the active theme for the control frame, default drawing surface, feedback,
and actions. Keep the default ink visible while drawing in either theme. An
adapter may adjust the draft's on-screen contrast independently of its PNG
encoding. Switching themes must preserve the draft and saved value. At the same
layout size, use the same drawing area for the accepted preview. Fit imported images
within that area at their original aspect ratio. The display may adapt
transparent default ink for contrast. Preserve authored colors and paper in
the preview and keep the stored image unchanged. Fill the width allocated by
the parent layout, including any authored `options.layout.maxWidth` (§6). A
width-only resize keeps the signing frame at the same height. Fit the draft
and accepted image within the frame at their original aspect ratio. The backing
resolution is an adapter choice and can differ from the displayed dimensions.

| UI Schema option | Meaning |
| --- | --- |
| `signaturePenColor` | Opaque ink color as a three- or six-digit hexadecimal RGB string beginning with `#`. Default `#182230`. |
| `signatureBackgroundColor` | Optional opaque paper color as a three- or six-digit hexadecimal RGB string beginning with `#`. Apply it behind the draft and include it in the newly captured PNG. Without a valid override, the exported background is transparent. |
| `signatureStrokeWidth` | Nominal ink thickness from 1 to 12, inclusive, in pixels on a reference surface 240 pixels high. Default 3. Adapters scale ink uniformly with the drawing and may vary the width naturally within a stroke. |

Control options override the top-level `config.signaturePenColor`,
`config.signatureBackgroundColor` and `config.signatureStrokeWidth` for each
setting. Use the defaults for invalid option values. Apply the options when
opening a new draft.
The options influence new captures and leave existing images intact.

A staged draft never writes on blur or form flush. Closing or disposing the
control, rebinding its scope, external replacement of the value, or losing edit
permission invalidates the session and any outstanding export. A replacement
document identified by the host retires the session even when it contains the
same saved signature. Recheck the current target and edit permission when
handling Accept or Remove, including changes that precede the next redraw.
An ordinary resize keeps the draft and its proportions. Read-only and disabled
controls can display the committed image and must prevent mutation.

Use localized actions, an accessible name and status for the drawing surface
and preview, and keyboard access to the session actions. Return focus to an
available control action when closing the session and focus still belongs to
that session. Drawing may require pointer input. Document the platform's
drawing capabilities and support an alternative path when the host supplies
one, such as a separately authored file picker that stores the same PNG data
URL. Follow the host's accessible alternative when a form requires a signature.
The drawing surface, dependency loading and input technology are adapter choices.

Example field schema and UI Schema:

```json
{
  "schema": {
    "type": "object",
    "properties": {
      "signature": {
        "type": "string",
        "format": "uri",
        "contentMediaType": "image/png"
      }
    }
  },
  "uischema": {
    "type": "Control",
    "scope": "#/properties/signature",
    "options": { "format": "signature" }
  }
}
```

An upload-based alternative binds the same field:

```json
{
  "type": "Control",
  "scope": "#/properties/signature",
  "options": { "format": "file", "accept": "image/png" }
}
```

The file filter guides selection. Use the host's image validation when the
contents of uploaded PNG files are a business requirement. See the
[signature capture example](../examples/signature-capture/README.md).

### 18.19 Scalar controls and temporal editing

#### Schema references and renderer applicability

For example, this form schema uses a local reference:

```json
{
  "type": "object",
  "definitions": {
    "birthday": {
      "type": "string",
      "format": "date"
    }
  },
  "properties": {
    "birthDate": {
      "$ref": "#/definitions/birthday"
    }
  }
}
```

```json
{
  "type": "Control",
  "scope": "#/properties/birthDate"
}
```

The resolved string/date schema makes the date control eligible just as an
inline definition would; the registry still determines the winning renderer.
The control edits birthDate, not definitions.birthday. A schema reference
identifies the value's schema and does not relocate its data. This example uses
definitions; use the definition container supported by the selected schema
dialect, such as $defs where applicable.

Referenced schemas participate in renderer selection and schema-driven behavior,
including supported formats and bounds. Nested object, array, detail, and cell
dispatch must retain the original root-schema reference context and the correct
scoped data path. Do not detach a referenced fragment in a way that loses its
reference bases or access to required definitions.

Each integration must declare its supported schema dialects and reference forms.
Do not promise support for external references, anchors, or other reference
mechanisms solely because its validator accepts them. An unresolved reference
must produce a diagnostic without modifying data or silently treating the value
as unconstrained.

Finding a property through a combinator or conditional subschema is a schema
lookup, not proof that a branch is active or that all applicable constraints have
been combined. Likewise, reference lookup must not be described as an automatic
merge of every keyword beside $ref. Apply supported dialect semantics and state
any renderer-resolution limitations explicitly. Whole-form validation remains
authoritative; an editing schema selected for a control does not replace it.


#### Boolean checkbox and switch controls

Suggested renderer names: `BooleanControlRenderer` and
`BooleanToggleControlRenderer`. Match a Control targeting a boolean schema.
Use a checkbox by default; options.toggle true requests a switch through the
existing JSON Forms convention. Do not introduce a switch variant. Present the
boolean widget with its associated label and shared description/error feedback.

True and false are real stored values. Displaying missing data must not write
false or otherwise initialize the value. Distinguish an unanswered value from
false: use an indeterminate checkbox, or an accessible "Not set" indication when
the selected widget cannot represent an indeterminate state. User interaction
commits a boolean; indeterminate is presentation state, not a third stored value.
Null is not a valid boolean unless the schema explicitly permits it; nullable
mixed-type editing follows the mixed-value contract.

Do not use truthiness to interpret invalid incoming values. For example, the
string "false" must not be shown as checked. Preserve invalid incoming data for
correction, expose validation feedback, and do not present it as a valid true or
false selection. Disabled/read-only state prevents changes.

Show the localized validation message once per control. A supplemental Boolean
state description that repeats the type failure is available to assistive
technology without adding a second visible message.
For a switch holding an invalid imported null, show the type error in place of
any visible unset status. An absent optional value may still use the unset
status. Mounting either state leaves the stored value intact.

This feedback also applies to checkbox and switch cells in normal tables and
grids. A field error such as a type failure at `/team/1/active` MUST be indicated
on the second row's Active cell, with its localized validation message available
through the local error indicator. An indeterminate state alone is insufficient.
The array's child-error summary (for example, "Some items contain errors.") is
renderer-generated aggregation, not an additional validator error, and MUST NOT
replace the cell's feedback. Correcting the value MUST clear the local error
when validation succeeds.

In a Boolean column, align checkboxes and switches across rows regardless of
whether an individual cell shows a validation indicator or clear action. Give
these actions their own space so appearing or disappearing feedback does not
shift the editor.

In a normal table, place the collection error indicator beside the table title
when the collection validation policy enables it. Place the descendant notice
after the rows and before pagination when both are visible. A collapsed table
may show that notice beside its header so the navigation action remains
available. When the notice offers navigation, use an icon button with a
localized accessible name and tooltip. Activating it reveals the first
affected item. Previewing validation details must leave the current page,
selection and data intact. Support pointer hover and provide keyboard and touch
access to the same details.

Clearing follows the shared clear-control contract and is distinct from switching
off: switching off stores false. False still counts as a present value for the
clear affordance. In dynamic-property context clearing must retain the key under
the context-aware clear-value policy rather than removing the row; it must not
invent a universal third boolean value.

Required status means the property must be present, not that it must be true.
A required boolean with value false satisfies presence and type requirements.
Native checkbox required behavior must not introduce an unintended true-only
constraint. To require agreement, authors can explicitly constrain the schema
with const true; neither checkbox nor switch presentation implies that rule.

A Boolean schema with a Boolean `const` retains its checkbox or switch
presentation by default. An explicit choice presentation can still be
requested. For example, a stored `false` under `const: true` renders as an
unchecked checkbox with its validation message. A Boolean widget does not add
a separate out-of-choice message for that value.

``` json
{
  "schema": {
    "type": "object",
    "properties": { "notifications": { "type": "boolean" } },
    "required": ["notifications"]
  },
  "uischema": {
    "type": "Control",
    "scope": "#/properties/notifications",
    "options": { "toggle": true }
  }
}
```

Here both true and false are valid answers; absence is invalid. A true-only
agreement field instead uses {"type":"boolean","const":true} as its property
schema, with required on the enclosing object when presence is also required.
Validation remains authoritative independently of the visual widget state.

#### Password control interaction

Suggested renderer name: `PasswordControlRenderer`. Match a Control targeting a
string schema with schema format password or UI options.format password. These
selection paths retain the existing password convention; the reveal behavior
below is a project interaction requirement, not a universal upstream feature.

Start with the value obscured. Provide a keyboard-operable reveal/hide action
with a localized accessible name, "Show password" or "Hide password", reflecting
the action it will perform. Toggling changes presentation only: it must not write
form data, trigger a value-change event, alter validation, or mark the value dirty.
For a regular password field, expose the value to assistive technology only
while the user has it revealed. Hiding it obscures the accessible value again.
Reveal state is local runtime UI state, never serialized into data or UI schema.
An explicitly replaced document starts masked, including when it has the
same password or verification-code value. Edits and host updates that retain
the current field owner preserve its reveal setting.
Do not introduce another portable option solely to disable the reveal action.

Place the reveal action inside the visible field boundary for a regular
password input. Keep reveal and clear actions distinct, with separate
accessible names and hit targets. When they share a trailing edge, place reveal
next to the input and before Clear in both visual and keyboard order. This applies to regular
password fields and segmented verification codes. Clearing follows the
shared clear-control contract, including retaining
an empty string for a dynamic property. Ordinary string constraints and readonly/
disabled mutation rules still apply. Password presentation itself imposes no
complexity rules or additional content validation.

``` json
{
  "schema": { "type": "string" },
  "uischema": {
    "type": "Control",
    "scope": "#",
    "options": { "format": "password" }
  }
}
```

The equivalent schema-driven selection is a string schema with format password
and an ordinary Control; it also works with generated UI schema.

#### Multiline string control

Suggested renderer name: `MultiStringControlRenderer`. Select a Control targeting
a string schema with `options.multi: true`, following the existing JSON Forms
convention. Present a multiline text input with the shared label, description,
validation, focus, and clear behavior. Preserve entered whitespace and line breaks.

| UI option | Default | Behavior |
| --- | --- | --- |
| `multi` | false | True requests multiline entry for a string schema. |
| `rows` | 3 | Positive integer specifying initial visible text rows, excluding labels, descriptions, and validation messages. It does not limit content length. |
| `resizable` | true | Allows manual vertical resizing where supported by the platform. False removes that affordance; overflowing content remains scrollable. |

Rows and textarea resizing are project target options. The positive resizable
name follows the common option vocabulary, with behavior defined by element
context: on this control it affects the textarea, not its parent layout.
Explicit layout height constraints take precedence over rows, and manual resizing
must respect applicable layout bounds. On platforms without manual resizing,
preserve scrolling and access to the full content. Automatic content-driven
height growth is outside this contract for now.

``` json
{
  "schema": {
    "type": "object",
    "properties": { "notes": { "type": "string", "maxLength": 2000 } }
  },
  "uischema": {
    "type": "Control",
    "scope": "#/properties/notes",
    "options": { "multi": true, "rows": 4, "resizable": false }
  }
}
```

Use the shared layout sizing options to control width. The portable contract
introduces no negative no-resize alias.
With restrict enabled, maxLength participates in supported entry prevention;
minLength and pattern retain their validation roles. Clearing follows the shared
contract, including preserving an empty string and its key in dynamic-property
context. Neither sizing nor resizing changes the stored string.

#### Number and integer controls

Suggested renderer names: `NumberControlRenderer` and `IntegerControlRenderer`.
Match a Control bound to the corresponding resolved numeric schema type; numeric-
looking string values do not make a string schema eligible. Render a numeric
input, optionally with increment/decrement actions, using the shared label,
validation, focus, and clear-control contracts. Store numbers, not display text.
These are existing JSON Forms control conventions; the behavior below defines
this project's target numeric interaction contract.

In a compact table editor, reserve space for the numeric value when Clear or
step actions are present. Showing Clear on focus or hover must keep short values
readable. Respect authored column bounds and keep longer values editable through
the text field's normal scrolling behavior.

| Input | Effect |
| --- | --- |
| `options.step` | Explicit stepping increment; takes precedence over multipleOf-derived stepping. Must be finite and positive. It does not redefine schema validity. |
| `multipleOf` | Schema validation constraint; also supplies the default stepping increment when suitable for the numeric type. |
| `minimum` / `maximum` | Inclusive bounds; with restrict enabled, guard step actions and completed typed/pasted commits. |
| `exclusiveMinimum` / `exclusiveMaximum` | Exclusive bounds in the configured schema dialect; preserve exclusivity in input handling, not merely validation text. |
| `restrict` | Shared preferred default true. Applies supported preventive constraints; false does not disable schema validation. |

Resolve number stepping as options.step, then schema.multipleOf, then 0.1.
For integers use options.step, then a suitable schema.multipleOf-derived increment,
then 1. An integer increment must be a positive integer; do not copy a fractional
multipleOf directly into an integer spinner. A fractional explicit integer step
is invalid configuration and needs a diagnostic. An explicitly supplied step
must be a JSON number. A string such as `"2"`, a non-finite or non-positive
value, or an incompatible fractional integer step must not enable increment or
decrement actions or fall through to the schema-derived step. Keep the stored
value and ordinary numeric editing available under the applicable permissions.
If an authored step exceeds the renderer's decimal precision, report the
configuration error and leave step actions unavailable. Check
the original numeric text when available. A value such as
`1.00000000000000001` is fractional even if a runtime converts it to `1`.
When a fractional multipleOf
cannot directly supply an integer increment, use the integer fallback while
retaining the multipleOf validation constraint. Stepping is not a guarantee that
the resulting value satisfies all schema constraints.

``` json
{
  "schema": {
    "type": "number",
    "minimum": 0,
    "maximum": 10,
    "multipleOf": 0.25
  },
  "uischema": { "type": "Control", "scope": "#" }
}
```

This suggests quarter-unit increments. Adding options.step changes the increment
only; it does not change the accepted multiples. Schema multipleOf is measured
against zero, not relative to the input's minimum or current value. Native input
step-mismatch behavior must not silently become a different schema rule.

Integer input must not silently truncate fractional values. Keep incomplete text
such as a sign as a local draft rather than committing NaN or another invented
value. Apply supported bounds to completed typed/pasted commits as well as step
actions; native min/max attributes alone do not establish enforcement. Preserve
out-of-range incoming data for correction and follow the common restrict repair
policy. Do not round or clamp values merely to fit a bound or stepping increment.
Handle decimal arithmetic without exposing binary floating-point artifacts as
user edits. An increment or decrement that would produce a result outside
the supported numeric range or precision is unavailable. Evaluate the two
directions independently. Clearing follows the shared empty-value contract, including dynamic-
property key preservation.

Decimal precision is not a separate portable option here. Renderer-specific
precision settings must document whether they affect display, rounding, or stored
values; no arbitrary rounding or loss of supplied precision is implied by this
contract.

This contract does not define a serializable formatted-number policy. A
JavaScript-authored cell may provide renderer-specific formatting and parsing
callbacks for an integer value, but those runtime functions do not change the
stored numeric type, schema validation, or the portable string meaning of
`options.format`. A JSON-authored UI schema cannot carry such callbacks.

#### Numeric parsing and representation limits

Parse the complete input before committing a number. Do not accept a numeric
prefix while silently discarding the rest of the user's entry. For example,
1.9 must not become integer 1 through truncation. An integer editor may reject
exponent notation as an unsupported entry syntax, but it must not interpret 1e3
as 1. If that syntax is accepted, parse its complete numeric meaning and then
apply integer and other applicable constraints.

Never commit NaN or positive/negative infinity as numeric form values. Preserve
incomplete or unsupported input as an appropriate local draft with feedback,
following the existing commit and restrictive-editing contracts. Do not replace
it with zero, null, or another invented value to make conversion succeed.

Each implementation must declare its supported numeric range and precision.
Detect an input outside those capabilities before committing a silently changed
integer. For example, ordinary JavaScript Number conversion changes the decimal
integer text 9007199254740993 to 9007199254740992, and 1e309 overflows to infinity.
Checking only that a converted value is finite is insufficient to detect the
integer precision loss. Apply documented decimal precision behavior without
silently introducing arbitrary rounding.

Do not work around representation limits by converting a numeric field into a
stored string, or by adding minimum/maximum constraints to the author's schema.
A host may explicitly choose another representation and compatible schema when
its domain requires it. Unsupported numeric entry needs a clear diagnostic or
editing limitation, not a false claim of full numeric support.

Values already rounded by parsing or transport before reaching the renderer
cannot be reconstructed from the received number. Preserve this distinction
between limitations of the incoming data representation and conversion of new
user-entered text. Existing invalid data remains subject to the shared display
and correction contract.

#### Slider control

Suggested renderer name: `SliderControlRenderer`. Select a numeric/integer
Control with options.slider true and the range tester's required minimum,
maximum, and default. Retain this existing JSON Forms selection convention;
a string schema is not eligible merely because its data looks numeric.

Render a labelled horizontal track with minimum/maximum labels and a current-
value indication. Provide keyboard operation and accessible value information.
Use the resolved field label as the accessible name of the focusable thumb.
Use the resolved column heading for a compact table slider without a field
label. Announce the current value or unset state independently of the thumb's
internal position. Refresh the name and value information when the label,
locale, or value changes.
Shared descriptions, validation, readonly/disabled, and clear behavior apply.

Use `schema.multipleOf` as the increment when present. Its multiples are
measured from zero. Intersect them with the integer constraint for integer
schemas, including when `multipleOf` is fractional. Without `multipleOf`, use
integer positions for integer schemas and a UI increment of 1 from the effective
lower bound for number schemas. A native widget may offer an inclusive endpoint
between steps or use continuous movement to keep a short or open interval
editable. The UI increment constrains slider movement only. A stored in-bounds
number between slider positions remains valid and unchanged until the user
edits it. The numeric text input's `options.step` precedence does not apply to
the slider.

Respect inclusive and exclusive bounds when choosing positions. Adapt a native
widget's effective bounds or its position mapping so keyboard and pointer
input commit selectable values. Verify that the full grid can be represented
and committed, including its interior. If the widget or number representation
cannot support the full grid, disable the slider and explain the precision limit,
or offer the ordinary numeric editor under the same schema. Check authored
bounds and increments before rounding them into positions when the original
numeric text is available. An imported value that rounds to a grid position
still needs explicit repair. If just one
position is available, let an editable control commit that
value explicitly, including when the field is unset or contains an invalid
value. Let users also confirm a displayed default or nearest selectable
position on a track with several positions, even when that action leaves the
thumb in place. Keep missing or invalid data unchanged until the user acts.
See [the native slider adapter pitfall](implementation-pitfalls.md#a-sliders-minimum-can-shift-its-step-grid).

``` json
{
  "schema": {
    "type": "integer",
    "minimum": 1,
    "maximum": 6,
    "default": 2,
    "multipleOf": 2
  },
  "uischema": {
    "type": "Control",
    "scope": "#",
    "options": { "slider": true }
  }
}
```

Here selectable valid values are 2, 4, and 6, not 1, 3, and 5. Keep the declared
bounds distinct from the available step positions. If no valid position exists,
diagnose the incompatible range rather than manufacturing a value. No arbitrary
epsilon or rounding may silently weaken an exclusive bound or integer constraint.

Zero is a real current value and must not be replaced by a default through a
truthiness fallback. Missing data may use schema.default as a visual thumb
position, but must be visibly and accessibly identified as "Not set" until edited.
Mounting or rerendering must not commit that default. Invalid incoming values
remain available for correction; do not coerce strings/null to numbers or silently
clamp stored data to the track. If the widget cannot display the incoming value,
show the actual invalid value and associated error separately from its provisional
thumb position, without misrepresenting that position as committed data.

Clearing follows the shared clear-value contract: ordinary controls return to a
missing state, while dynamic-property controls preserve their key under the
context-aware policy. Required validation remains active. A fallback thumb
position after clearing must not immediately recommit a value. Disabling restrict
does not disable validation or require a finite slider to represent every
out-of-range value as a selectable position.

#### Temporal controls: preferred interaction

Date, Time, and Date-time controls SHOULD provide a picker as the preferred
selection interaction: a calendar for dates, a time picker for times, and
combined or coordinated pickers for date-times. The picker should make valid
choices discoverable and apply supported schema bounds to its selections.

Controls SHOULD also allow direct keyboard entry as a complementary path.
A format-aware input mask should guide users through the expected date/time
parts and separators, using the effective display format and locale. Keep
the expected format visible through a placeholder or accessible hint. Hosts
may disable masking with `options.mask: false` where supported.

The mask guides input structure; it does not establish calendar validity or
replace schema validation. Incomplete edits should remain local while being
entered rather than prematurely replacing stored data. Completed typed input
and picker selections must use the same save-format contract and remain
subject to the same schema validation. Native platform pickers may differ
visually while preserving these interaction semantics.

#### Temporal controls: schema-driven behavior

The following is the behavioral contract for schema-aware Date, Time, and
Date-time controls. Renderer-family support must be documented separately;
it must not be inferred merely from validator support.

| Schema keyword | Behavioral meaning for the widget | Validation distinction |
| --- | --- | --- |
| `type: "string"` | Establishes the intended value domain. | A picker still serializes a string, not a native Date object. |
| `format` | `date`, `time`, or `date-time` can select the corresponding renderer without an explicit UI format. | Validation depends on the validator's format configuration. |
| `formatMinimum` | Inclusive lower bound: when restricted, prevent picker selections before the bound. | Complete typed values may commit with range feedback, as described below; external values still require validation. |
| `formatExclusiveMinimum` | Exclusive lower bound: the boundary itself is not selectable. | Exclusivity must be preserved at the picker's supported precision. |
| `formatMaximum` | Inclusive upper bound: prevent picker choices after the bound. | Does not authorize clamping existing data. |
| `formatExclusiveMaximum` | Exclusive upper bound: the boundary itself is not selectable. | Same precision requirements as the lower exclusive bound. |
| `pattern`, `minLength`, `maxLength` | Do not automatically define calendar limits or a date mask. | Validate the serialized string; any additional input restriction must be explicitly documented. |
| Parent `required` | Required indication and clear/empty interaction according to the renderer contract. | Required-property presence and valid string content are separate constraints. |
| `readOnly` | Prevent data-changing interactions when honored by the integration's readonly policy. | This is an annotation, not a value-validity constraint. |

The preventive bound behavior above follows effective `restrict` (section 15).

The four format-bound keywords are extensions supplied by `ajv-formats`,
not built-in JSON Schema keywords. Ajv validation requires a schema `format`
with comparison support; UI `options.format` cannot supply that requirement.
Literal bounds and `$data` references are separate support capabilities.
A renderer claiming literal-bound support must not imply that it resolves
`$data` bounds. When offered, resolve relative references from the exact bound
control's data path, preserving literal dotted, escaped and empty property
segments. The validator comparison and restricted picker must resolve the same
owner and update when the referenced sibling changes. See [Ajv's format
comparison documentation](https://ajv.js.org/packages/ajv-formats.html).

For Date control, bounds operate on calendar dates. An exclusive bound on
2026-09-19 excludes that date; the adjacent selectable dates are September
20 for a lower bound and September 18 for an upper bound.

For Time control, the picker compares time-of-day values at its supported
precision. A minute-resolution picker cannot blindly truncate a lower bound
of 09:30:30 to 09:30: its earliest valid minute is 09:31. Exclusive bounds
must select the next/previous representable value satisfying the comparison,
with midnight and empty ranges handled explicitly. Fractional-second support
must be declared rather than inferred from an accepted parse format.

For Date-time control, compare complete date-time values. Restrict calendar
dates first, and apply time-of-day limits only on the corresponding boundary
date. For a lower bound of September 19 at 14:00, September 19 must exclude
earlier times while September 20 must not inherit the 14:00 lower limit.
Recompute limits using the currently selected date, including uncommitted
picker selection when confirmation actions are enabled. An exclusive bound
may move the earliest/latest available date across midnight.

With confirmation actions enabled, changing the date can make the existing draft
time invalid. Under restrict, preserve that draft, display a translated range
explanation in the picker, and disable Apply until the complete date-time satisfies
all supported bounds. Guard the Apply handler as well as the button state. For
example, changing June 16 at 09:00 to June 15 must not apply June 15 at 09:00 when
the minimum is June 15 at 12:00. Do not silently clamp the time. Correcting the
draft re-enables Apply; Cancel discards it without changing committed data.
With restrict false, allow an out-of-range draft to be committed; ordinary schema
validation and error reporting remain independent of this preventive UI check.

For text entry, a parseable temporal value outside the supported range may be
committed even with restrict enabled. Show the range validation error on the control and let the user
correct the value. For example, typing June 15 at 09:00 with a minimum of
June 15 at 12:00 retains that entered value in the model and reports the violation;
a restricted picker must prevent committing that same selection. The committed
range error must participate in form validity through schema validation or the
established additionalErrors mechanism when renderer-side validation is needed.
Do not silently clamp the typed value. This allowance concerns range violations;
it does not authorize silently normalizing an impossible date or clock value.

Temporal feedback for an unapplied value describes the **local draft**, not a
validation failure of the committed form data. It may use error styling to explain
why Apply is disabled, but must not automatically publish an additionalError against
a still-valid committed value. With explicit Apply/Cancel, Cancel clears the draft
feedback and leaves committed data and its validation unchanged. A form-level action
must follow the host's explicit policy for open confirmation drafts: require the
user to Apply/Cancel, or deliberately operate on committed data. It must never
silently apply the draft.

Close an open date, time or date-time picker when its target is replaced or
ceases to be editable. Invalidate its draft and any queued selection or
confirmation. Restoring edit permission must leave the picker closed until the
user opens it again. A host-declared document replacement counts even when the
stored value is identical. A bound or locale change on the same editable
target keeps the picker open and updates its eligibility or feedback.
Each opening starts a fresh picker draft. A queued selection, confirmation,
or dismissal from a closed picker MUST NOT affect a later opening for the
same field. In a stepped date-time picker, advancing also retires the
previous step's actions.

This feedback is also required when there are no confirmation buttons. If a typed
or picker edit cannot be committed because it is incomplete, invalid, or outside
supported restrictions, provide an associated explanation near the temporal input
or within its open picker. Do not leave the user with an unexplained rejected edit.
Ordinary unresolved input still participates in the shared pending-edit policy so
submission cannot silently consume an older value. A valid committed value and an
unresolved edit are separate states; keeping draft feedback local must not hide
that pending state from the integration. Once an invalid value is actually committed
(for example through text entry or with restrict false), normal validation/error
propagation applies.

Use the existing translator for all temporal draft feedback, including the reason
Apply is unavailable. The DateTime range message uses the key dateTime.outOfRange
with the fallback "Select a date and time within the allowed range." Equivalent
date/time feedback must follow the same i18n conventions. Translate any explanatory
bound labels and format displayed bounds using the active display format and locale;
do not expose raw validator/debug text as the only explanation. Feedback must have
an accessible association with the editor, update when the draft, bounds, or locale
changes, and clear when corrected or discarded. Ordinary partial input need not
produce a disruptive alert on every keystroke.

When multiple schema bounds apply, eligible picker values should satisfy
all of them. An empty intersection must not manufacture a valid-looking
selection. Preserve existing invalid data and expose validation errors;
picker bounds are not a substitute for validating typed, pasted, or
externally supplied values. Renderer-specific limits may affect picker
behavior but never alter schema validation.

Each renderer specification must state its comparison timezone/offset policy,
precision, behavior for invalid bounds, and support for dynamic bounds.
These details are especially important when displayed local time differs
from the stored offset or when daylight-saving transitions occur.

#### Temporal controls: UI options and defaults

The following table defines the option meanings and default profile for
temporal controls. Preserve these effects when implementing another renderer
family. Document any unsupported options and their fallbacks.

| UI option | Domain and default profile | Observable effect |
| --- | --- | --- |
| `format` | `date`, `time`, `date-time`; absent uses ordinary selection | Selects a temporal presentation for a string even without schema format. |
| `dateFormat` | String; localized `L`, fallback `YYYY-MM-DD` | Display and typed-input parsing format; supplies the default placeholder and mask. |
| `timeFormat` | String; localized `LT`, fallback `H:mm` | Display/parsing format; seconds in the format enable seconds interaction in the inspected profile. |
| `dateTimeFormat` | String; localized `L LT`, fallback `YYYY-MM-DD HH:mm` | Combined display/parsing format and seconds interaction. |
| `dateSaveFormat` | String; `YYYY-MM-DD` | Serialization after a successful edit. |
| `timeSaveFormat` | String; `HH:mm:ssZ` | Serialization after a successful edit, including offset under this format. |
| `dateTimeSaveFormat` | String; `YYYY-MM-DDTHH:mm:ssZ` | Serialization of the combined date/time after an edit. |
| `mask` | Boolean; enabled unless false | Derives a temporal input mask from display format; incomplete nonempty masked edits are staged instead of immediately replacing form data. This is distinct from a generic String Mask control's mask-pattern option. |
| `ampm` | Boolean; false, Time and Date-time | Requests 12-hour picker interaction; display and save formats remain separate settings. |
| `showActions` | Boolean; false | False commits picker selection directly; true stages it until OK, with Cancel discarding pending picker edits. This does not defer all text-input commits. |
| `okLabel`, `cancelLabel` | Strings; `OK`, `Cancel` | Translated labels for confirmation actions. |
| `placeholder` | String; defaults to effective display format | Replaces the input hint without changing parsing or storage. |
| `focus` | Boolean | Requests initial input focus where supported. |
| `clearable` | Boolean; defaults depend on presentation (§18.28) | Exposes a clear action; empty-value serialization follows the renderer/host clear-value contract. Required validation remains independent. |
| `views` | Date accepts `year`, `month`, `day`; Time accepts `hours`, `minutes`, `seconds`; Date-time accepts all six. Absent uses the display-format-derived picker defaults. | Selects the finest calendar view and available time columns as defined in §18.2a. A view outside the control domain is ignored. Views never change `dateSaveFormat`, `timeSaveFormat`, or `dateTimeSaveFormat`. |
| `pickerIcon` | Renderer-specific icon representation | Changes the picker trigger icon where supported; icon names are not cross-library portable. |

The inspected JavaScript profile uses Day.js format tokens and expands
localized formats before building the mask. Another platform must document
its compatible token subset or translation; it must not silently interpret
these strings using an incompatible formatter dialect. Accepted input formats
and parser strictness must also be stated. Parsing successfully does not
establish schema validity.

Configuration defaults and per-control options are distinct from tester
selection: merging global configuration into renderer options does not imply
that a tester reads that same merged object. Document the actual selection
path as well as option precedence.


### 18.20 Mixed-value controls and navigation

``` json
{
  "schema": { "type": ["string", "integer", "boolean", "null", "object", "array"] },
  "uischema": { "type": "Control", "scope": "#" }
}
```

Initialize the type selection from the existing value without replacing or
coercing it. An integer is also admissible under number. Preserve out-of-domain
incoming data for correction and display validation errors. Explicitly choosing
a different type initializes its value through the normal default-generation
mechanism. Apply the shared typeChange confirmation policy: fallback complex
confirms replacement of a nonempty object/array, without routine prompts for
simple values. Explicit configuration can require or suppress confirmation.
Selecting the current type must not reset it. Disabled/read-only state prevents
these mutations. Both mixed and oneOf changes use the shared confirmation
policy, with their documented operation-specific fallbacks.

Selecting null writes JSON null; clearing removes the selection/value using the
shared clear-value contract. Empty string, null, and absence remain distinct.
For an array item, do not offer a clear-type action and guard the handler against
unsetting the slot. This applies to ordinary array items, additional tuple items,
and fixed tuple positions. Type changes replace the value at the same index;
selecting null, when allowed, writes actual JSON null and retains its tree node
and type selection. With primitive/leaf nodes visible, a null item remains
selectable and its detail panel must allow changing its type.

Deleting an item is a separate array action that removes the position and obeys
the array's restrictions; fixed tuple positions cannot be deleted. Clearing a
value, such as changing a string to an empty string, remains distinct from
clearing its type. Never create undefined values or sparse array slots: their
serialization as null is not equivalent to storing an actual null value and
must not be used to conceal an invalid internal data state.

The clear X follows shared focus/hover and data-presence rules. Choosing a type
does not guarantee that the remaining schema constraints validate.

**Value schema and delegated rendering.** Resolve references in the scoped
schema and derive an independent rendering schema for each allowed type. Narrow
type to the selected single type and exclude type-inapplicable keywords from the
rendering view so testers choose the appropriate editor. Retain applicable
constraints, formats, annotations, and reference context. A schema default is
usable only when compatible with the selected type; otherwise use normal
initialization for that type. Keep the original schema authoritative for full
validation and never mutate the caller's schema during normalization.

Where dispatch expects the enclosing schema and original Control scope, replace
only the scoped subschema in a copied enclosing schema. Preserve the original
data path and root-reference context. Normalize unconstrained array items into
an editable mixed-type schema when necessary, without weakening constrained or
false item schemas. Select the value editor through normal JSON Forms registry
and UI-schema delegation, rather than hardcoding one widget for each type.

`options["<type>-detail"]` supplies a type-specific detail UI schema (for example,
`object-detail` or `array-detail`), taking precedence over general detail for that
type. Otherwise use ordinary registered/generated UI schemas. This is an extended
option convention; UI schemas and resulting controls still pass through shared
dynamic resolution and normal dispatch.

**Primitive layout.** For string, integer/number, and boolean values, place the
type selector on the left and the delegated value editor immediately to its
right. Align the actual input controls despite differing labels, descriptions,
and validation messages; avoid duplicating labels solely to achieve alignment.
When a shared label identifies the mixed field, keep it above both inputs.
Resolving a translation must not restore the delegated editor's hidden visible
label. Give the selector and delegated editor distinct accessible names.
The value area takes remaining width. Boolean editing follows the same aligned
row. Null or no selection displays the type selector without a value editor.
Responsive layouts may stack controls when necessary while preserving order.

Built-in JSON type names are renderer-owned labels. Resolve them using
`mixed.type.<type>` for both the selected display and the available options.
Fall back to the JSON type name when no translation is available. A locale
change updates these labels without changing the selected type or stored value.

**Object/array layout.** Complex values open a navigation workspace with a
resizable splitter: a searchable tree on the left and the selected node's editor
on the right. This avoids rendering deeply nested structures as progressively
indented, nested forms. Navigation changes the viewed path, not the data.
Provide accessible splitter resizing, tree navigation, selection, and named
controls without depending on a particular component library.
When the host is too narrow for both panes, stack them in navigation-first
order. Retain the search, selected node, and editor through reflow. Restore
the user's pane width when the available space permits it.

The tree represents object properties and array items. The root row displays
the mixed Control's resolved label and includes it in tree search. Search
filters nodes by field label or data path and retains the ancestors needed to
locate matches. A path query can identify a node when several rows share a
label. Name each disclosure action with the action and its node's label so
keyboard and assistive technology users can distinguish it from selecting
that row. Provide a
"Show primitive values" toggle for leaf nodes such as strings, numbers, booleans,
and null; default off so the tree emphasizes objects and arrays. This toggle and
search are local presentation state, not filters on stored data or validation.
Selection and the selected node's detail editor are independent of tree-row
visibility. Preserve the search text and the "Show primitive values" setting
across navigation, rename, and type changes. Apply the active filters normally:
do not force a nonmatching selected row or its ancestors into the filtered
results, and do not clear the search to reveal a selection.

For example, with search "customer", renaming customer to client selects client
and keeps its detail panel open at the new data path. If client does not match
the active filter, its tree row remains hidden while its logical tree selection
is retained. Clearing or changing the search to include client reveals that same
selected row. Similarly, hiding primitive rows, or changing a selected complex
value to a primitive while primitive rows are hidden, must not close its detail
panel or redirect selection to the root. Explicit View navigation may select a
filtered-out node without changing the filters; open its ancestor chain for
when it becomes visible. Reconcile selection to a surviving node only when the
selected data path actually ceases to exist, not merely when its row is hidden.
If the host removes that path, select the nearest surviving ancestor.
Reintroducing the removed path does not reinstate the retired selection.

Hovering or focusing a tree row exposes applicable delete and rename actions.
Keep those actions visible while focus moves among the controls in that row.
Keyboard users must have equivalent access. Rename applies to object-property
keys, not array indices, and follows the additional-property contract: validate
names, reject collisions, preserve values, and reassess the schema at the new
path. Opening an inline Rename moves focus to the name input. Cancel or
Escape discards the draft and returns focus to the row if it is still visible.
Select the renamed node after a successful rename and focus its row if visible.
If the active search hides the row, preserve the search and focus its input
while the renamed node remains selected. Deletion updates the owning object or
array and reconciles selection to a surviving node. Apply the shared delete confirmation policy (fallback complex); cancel leaves
data and selection unchanged.

After an explicit deletion, reconcile selection using complete data-path segments:
- If the selected node or one of its ancestors was removed, select the nearest
  surviving parent.
- Deleting an unrelated object property preserves selection. For example,
  deleting `item` must not affect selection of `itemCode`.
- Deleting an earlier array element shifts the selected surviving item's index
  down by one, preserving any descendant suffix. With
  `["Alice","Bob","Carol"]`, selecting Carol at index 2 and deleting Alice keeps
  Carol selected at index 1. A selected `people.2.name` becomes `people.1.name`.
  Deleting index 1 must not classify index 10 as its descendant.
- Preserve active search and primitive-visibility filters during reconciliation.
  Subsequent edits must use the reconciled path, not the removed or previous index.

For external array replacements without stable item identity or an explicit
mutation description, do not infer identity from equal values or promise to
follow the same item. Reconcile against the new structure, discard stale target
state, and apply the shared pending-edit rules so queued work cannot be redirected
to a different item.

Use the shared `restrict` option (preferred default true), not a new strict
option. Prevent deletion below parent minProperties/minItems and removal of
required properties, and apply maxProperties/maxItems to additions. Enforce
constraints in handlers as well as action availability; count all properties.
Rename preserves property count but must obey required-key and name rules.
Readonly/disabled prevents mutations regardless of restrict. Resolve the
mixed Control's permissions at its own scope under §15.1 and carry them into
the typed editor and tree details. Evaluating the same Control rule at a
selected descendant path would change its meaning. An explicit writable
decision can override the root schema annotation under §15.1. Descendant
`readOnly` annotations still apply to their own branches. Tree navigation
and inspection remain available in readonly mode. Recheck current permissions
in delete/rename handlers and when accepting a previously opened confirmation.

The web integration follows the `@jsonforms/core` peer dependency range in
the package manifest. Its data
paths use dots as separators and treat brackets literally: `test[0]` names a
property, while `test.0` addresses an array element. Additional-property Add and
Rename accept brackets (subject to schema name validation); edit, clear, rename,
and delete must preserve literal keys, including under bracketed parent keys.
This includes a property whose name starts with a bracket. Under `profile`,
the property `[0]` is addressed separately from a top-level key `profile[0]`.
Numeric object keys remain object keys.

**Literal-key tree navigation and editing (extended contract).** Tree node
identity must preserve exact property-key segments. A literal `"a.b"`, nested
`a` → `b`, and an empty key are distinct nodes. Use an unambiguous internal
encoding for keys that cannot be represented by ordinary core paths. Such IDs
are tree state only: never dispatch them to core or persist them in form data.
Show an empty key as `""` so it remains discoverable and searchable.

Selecting a node below a literal dotted or empty key opens an isolated form
rooted at its value, using the applicable value schema and preserving references,
validation, i18n, configuration, readonly state, and renderer registrations.
Translate nested View/drill-in actions back to the parent tree so the existing
tree and selected-node panel remain coordinated. Preserve the selected editor
when filtering or hiding primitives removes its visible tree row.

Write changes through a copy of the mixed renderer's data using exact own-key
segments, then dispatch at the mixed renderer's valid root path. Rename and
Delete similarly copy the actual parent object/array. Do not interpret brackets
or dots inside a property name as nested paths. Recheck permissions and ancestor
`readOnly` constraints at mutation time; apply parent `minProperties`/`minItems`
restrictions when restriction mode is enabled. Rename validates the actual
parent schema's name constraints, preserves whitespace, prevents collisions,
and selects the new node identity. Array deletion must rebase the selected index
without confusing similarly named object keys. An obsolete editor must not
recreate a property that has already been removed.

For example, with `{"": {"asd": {"": "value"}}}`, selecting the innermost
`""` node edits that string without applying the enclosing object's
`propertyNames` constraints at a deeper level. A name constraint belongs to the
object schema that declares it; it is not inherited by arbitrary nested objects.

This support does not change core path syntax for ordinary Controls. A delegated
aggregate object form that would expose schema-declared dotted/empty keys
through ordinary core paths must remain view-only; select the individual tree
node to edit its value through the isolated editor. Other direct-path integrations
must likewise protect unsupported operations rather than mutate a different key.

Resolve the actual
parent schema, including references and applicable patterns, rather than guessing
constraints from the currently displayed child.

**Drilling into complex values.** In a parent's form, a nested object or array
is represented compactly by its type selector followed by a "View" action,
commonly an eye icon. Activating View selects that node in the left tree,
reveals its location, and replaces the right panel with its own editor. It must
not open another recursively nested workspace or copy the value elsewhere.

The selected complex node's right panel places its type selector across the full
width above its delegated object/array form, allowing direct type changes there.
The tree root may use its already-visible workspace type selector instead of
duplicating it. Descendant complex fields in that form again use compact View
references. Breadcrumbs or equivalent ancestor navigation support returning to
parent nodes. All delegated edits operate on the original node path. Reconcile
the tree and detail panel after type changes, deletion, rename, and external
data updates without redirecting an edit to the wrong array item/property.
### 18.21 Expandable arrays and list with detail

When an expandable item's Delete and disclosure icons share the trailing
edge, put Delete before the disclosure icon. A leading disclosure icon
retains the renderer family's placement.

**List overflow.** The list navigation pane SHOULD have a bounded height and
scroll vertically only when its items exceed that height. Scrolling the list
must not scroll or replace the selected item's detail editor. This also applies
when ListWithDetail is nested inside a cell or row detail dialog. A 20rem cap is
one implementation choice; shorter lists should retain their natural height. This bound applies with pagination disabled as well as to an
overflowing page when pagination is enabled. It does not change selection,
item indices, or add/delete restrictions.

**Long list labels (presentation recommendation).** Prefer a single-line label
with an ellipsis over horizontal scrolling caused only by long text. Keep the
item's action buttons visible and let the label use the remaining width. Widening
the list pane should reveal more of the label; typing a longer value should not
keep increasing the list's horizontal scroll range. Selecting the item exposes
the full value in its detail editor, so the navigation label need not display
all of that text at once.

Horizontal scrolling remains appropriate when the pane is too narrow for the
non-shrinking controls, such as the item avatar and action buttons. Keep those
controls reachable rather than clipping them. A tooltip showing the full label
on hover or keyboard focus is an optional enhancement, not a requirement; retain
the full accessible name even when the visible label is truncated. For example,
a long company name may appear as "Northwind…" in the list while its complete
value remains editable in the selected item's Company field.


#### Expandable array-item forms

Suggested renderer name: `ArrayLayoutRenderer`. This is an existing JSON Forms
renderer presentation convention: a Control bound to an object array with nested
item structure normally selects expandable item forms. The reviewed tester uses
isObjectArrayWithNesting at rank 4; exact dispatch still depends on the registry,
including explicit table requests. No accordion variant is needed for this array
presentation. Each panel corresponds to a data item, unlike structural Categories.

**Suggested layout.** Render a bounded section with the array label in a top
toolbar, a child-validation summary indicator, and an Add action at the trailing
edge. Below it, stack item disclosure panels. Each header contains a one-based
index marker, an item label, an indication of item errors, optional Move up/down
actions, a Delete action, and an expansion affordance. Keep action buttons separate
from the disclosure activation target so deleting or moving does not toggle the
panel. Expanded content contains the delegated item form at the item's data path,
with enough spacing for its controls; do not require a particular card library.
An empty array shows a localized empty-state message while retaining the toolbar.

| UI option | Default and behavior |
| --- | --- |
| `collapsed` | False: initially open the first item if present. True: initially close all items. Initialization only, not a continuously controlled expansion value. |
| `collapseNewItems` | False: open the newly added item. True: leave it closed and preserve existing expansion. |
| `elementLabelProp` | Optional item-relative dotted data path for its header label. Follow Shared array item labels for choice translations, first-primitive-property fallback, readable item fallback, and preservation of zero/false values. |
| `detail` | Existing item-detail UI-schema convention; delegate at the item path. Otherwise use registered/generated item UI schemas. |
| `showSortButtons` | False: hide reorder actions. True: show Move up/down, disabled at array boundaries or when mutation is prohibited. |
| `hideAvatar` | False: show the index marker. True: hide that marker, without suppressing accessible item identity or validation feedback. |
| `hideArraySummaryValidation` | False: show child-error summary. True: hide that summary only; retain validation and field/item error feedback. |
| `restrict` | Shared preferred default true: enforce minItems/maxItems and applicable mutation restrictions. |

Default to at most one open item; opening another closes the previous item and
all items may be closed. Categorization accordion also allows an explicit all-closed state. Multiple-open presentation is renderer-specific for now,
not another portable option. Preserve expansion through ordinary rerenders;
collapsing must not clear data or suppress validation. Track the logical item
through renderer-owned reorder operations and host reorders that preserve the
item's identity. Keep the expanded item associated with its new position,
including when it moves to another page. Retire expansion when a replacement
makes item identity ambiguous. Do not inject business-data IDs solely for UI state.

Add initializes an item using its schema/default-generation mechanism, dispatches
the array change, and applies collapseNewItems after insertion. With restrict,
maxItems disables/prevents Add and minItems disables/prevents Delete. Disabled or
read-only state prevents all mutations. Delete follows the shared confirmation policy (fallback complex), using a
localized dialog when required; cancel preserves data and expansion. Recheck guards on confirmation and
ensure the operation still targets the intended item. Keep an open confirmation
during unrelated updates that preserve its target. Retire it when the host replaces
the array without establishing continuity or explicitly replaces the document.
Reordering changes stored
array order, not merely visual sorting. Guard handlers as well as visible buttons.
Apply Move only while its source row and adjacent destination still belong to
the order that supplied the action. Ignore a delayed action when replacement
or an earlier mutation has invalidated that order. Apply the same rule to
Move actions in ordinary tables and ListWithDetail.

Provide keyboard-operable disclosure and actions, localized names/tooltips, and
expanded-state relationships. Index styling is optional; item identity and errors
must remain understandable without color or hover alone.

``` json
{
  "schema": {
    "type": "array",
    "minItems": 1,
    "maxItems": 5,
    "items": {
      "type": "object",
      "properties": {
        "name": { "type": "string" },
        "address": {
          "type": "object",
          "properties": { "city": { "type": "string" } }
        }
      }
    }
  },
  "uischema": {
    "type": "Control",
    "scope": "#",
    "label": "Contacts",
    "options": {
      "elementLabelProp": "name",
      "collapsed": false,
      "collapseNewItems": false,
      "showSortButtons": true,
      "detail": {
        "type": "VerticalLayout",
        "elements": [
          { "type": "Control", "scope": "#/properties/name" },
          { "type": "Control", "scope": "#/properties/address" }
        ]
      }
    }
  }
}
```

Here item headers use contact names, item forms edit name and address, Add is
prevented at five entries and Delete at one when restrict is enabled. Reordering
remains available within boundaries and does not change the item count.

#### List with detail

Suggested renderer name: `ListWithDetailRenderer`. This existing JSON Forms
convention selects `type: "ListWithDetail"` bound to an object-array schema.
No Control variant is needed. Show an array toolbar with label, optional child-
validation summary, and Add action above a selectable item list on the left and
a delegated detail form on the right. Render the list and detail as panes separated
by a draggable vertical divider so users can adjust their relative widths. Use the
renderer family's native splitter/resizable component where available. The default
split MUST be resizable; no extra layout element is required in the UI schema.
The list may scroll independently; avoid requiring fixed pixel widths and adapt
the arrangement to available space. Short item labels and their action controls
MUST stay visible and usable at narrow supported form widths. A stacked
arrangement is valid when the form cannot fit the panes side by side. Resizing
MUST preserve selection, data, pending edits and validation. Ordinary edits
and selection changes MUST NOT reset the user's pane sizes. Apply the keyboard, focus and accessibility requirements in §7
to the divider, including when form data is read-only.
List rows show item labels, selection/error state, and applicable reorder/delete
actions. Keep actions separate from row selection and make them keyboard accessible.

| Option | Behavior |
| --- | --- |
| `elementLabelProp` | Item-relative label path; otherwise use the shared generated item-label fallback. |
| `detail` | Item form UI schema, with scopes relative to the item; otherwise use registered/generated UI schemas. |
| `showSortButtons` | Default false; true exposes Move up/down within array boundaries. |
| `hideArraySummaryValidation` | Default false; true hides the array child-error summary without disabling validation. |
| `restrict` | Shared preferred default true; apply minItems/maxItems and mutation constraints. |

Initially no item is selected, and the detail panel displays a localized selection
prompt. An empty array displays an empty-state message while Add remains available
when allowed. Selection/navigation do not modify data. Add generates an initial
item value and selects the new item for immediate editing. Edits in the detail
panel update that item's original path. Reordering changes stored array order and
preserves selection of the logical item. Deleting the selected item clears
selection; deleting another item preserves the selected item at its new path.
Deletion uses the same confirmation behavior as expandable array-item forms;
cancellation preserves data and selection. Recheck the intended item and mutation
guards when confirming, including after external data changes. Disabled/read-only
state prevents mutations; navigation remains distinct from editing.
An explicit host document replacement clears the local selection, unfinished
editor input and open deletion confirmation, even if the host reuses the array.

``` json
{
  "schema": {
    "type": "array",
    "minItems": 1,
    "maxItems": 5,
    "items": {
      "type": "object",
      "properties": { "name": { "type": "string" }, "notes": { "type": "string" } }
    }
  },
  "uischema": {
    "type": "ListWithDetail",
    "scope": "#",
    "options": {
      "elementLabelProp": "name",
      "showSortButtons": true,
      "detail": {
        "type": "VerticalLayout",
        "elements": [
          { "type": "Control", "scope": "#/properties/name" },
          { "type": "Control", "scope": "#/properties/notes", "options": { "multi": true } }
        ]
      }
    }
  }
}
```


### 18.21.1 Collection pagination and whole-row details

This is a target contract. Schema acceptance does not establish renderer support.
Renderer families MUST publish gaps until implemented. Expandable table rows are
optional family capabilities, not required by this contract.

**Pagination.** `options.pagination` is false, true, or an object with
`pageSize` (positive integer, default 5) and `pageSizeOptions` (nonempty,
unique positive integers, default [5, 10, 25, 50]). True enables the defaults;
false disables pagination. An object enables it. If the initial pageSize is not
in the choices, include it in the rendered selector without rewriting options.
When local pagination is enabled, keep one pager mounted for empty, single-page
and multi-page results. Show the current page and retain previous and next
controls, disabling each at its boundary. An empty collection has no available
page navigation. Keep the page-size selector visible whenever at least two
effective sizes are selectable, even if every current item fits on one page.
With a fixed or automatically chosen size, omit the selector. Crossing a page
boundary updates the footer in place. Do not reserve empty rows to fill a page.

The presentation determines the default.

| Collection presentation | Default |
| --- | --- |
| Ordinary array tables and AG Grid | Enabled |
| Expandable arrays, ListWithDetail, and composed arrays | Disabled |
| Fixed tuple positions, choice/token controls, and mixed trees | No pagination through this option |
| Remote browsing | Provider pages with the default requested size above |

Element options override config.jsonformsExtended.array.pagination, then the
presentation default. Flat config.pagination is not a supported default. Resolve the whole value, not a merge across config levels.

For dynamic object properties use `options.additionalProperties.pagination`,
with the same shape and default true. Its defaults come from
config.jsonformsExtended.additionalProperties.pagination, then true. There is
no flat config.additionalProperties fallback.
It applies only to dynamic entries; declared fields stay outside the paginated
region. This UI option does not change JSON Schema additionalProperties semantics.

For tuple trailing values use `options.additionalItems.pagination`, resolved against
`config.jsonformsExtended.additionalItems.pagination`, then true. This applies to
values after the fixed prefix (draft-07 `additionalItems`, or `items` following
`prefixItems` in newer drafts), including existing disallowed trailing values
that need corrective removal. Fixed positions remain outside pagination and
item labels and edits retain their absolute array indices. Bounds apply to the
whole array. Pagination never permits adding values forbidden by the schema.

All three scoped config pagination settings accept false, true, or the page-size
object. False disables pagination by default for that collection kind; local true
or an object can enable it again. Missing additional-properties or additional-items
settings enable pagination with page size 5. Resolve the whole pagination value,
not a merge of page-size fields across levels. For example:

```json
{
  "jsonformsExtended": {
    "array": { "pagination": false },
    "additionalProperties": { "pagination": false },
    "additionalItems": { "pagination": { "pageSize": 5 } }
  }
}
```

Pagination is a view over the complete collection, never slicing stored data.
Validation, duplicate-name checks, bounds, counts and summaries cover every page.
Provide a way to locate items with errors on other pages. Sorting/filtering precede
paging; edits target original items, not displayed row indices. Paging and page-size
changes never reorder data. Reconcile the current page after deletions; reveal newly
added items. Rename retains logical property identity and focus. Page-size changes
retain the first visible item where possible. Selection survives page navigation;
external replacement must not redirect a pending edit to another item.
Pending editor drafts must be committed, retained or explicitly cancelled under
the shared editing contract; navigation must never silently discard them.
Apply the same pending-edit policy to page-size changes and to both the standard
pager and authored pagination buttons. A size change chooses the new page that
contains the previous page's first visible item, using the effective display
order.
Use localized labels and keyboard-accessible page and size controls.
Place the primary pager in a distinct footer below the current entries, inside
the collection boundary, for tables, expandable arrays, additional items and
additional properties. In expandable arrays, retain the expanded row when the
user pages away and back. Reveal the page containing an accepted new item and
apply the configured new-item expansion policy.
Keep Add in the collection header. When the title and actions cannot share
a line at a readable width, let the actions wrap below the title within the
header. Preserve the reading and keyboard order of the actions when they
wrap. Use consistent end alignment and spacing within each renderer family.
If Add opens a chooser for an item type or schema branch, retire that chooser
when the host replaces the collection or document. A queued choice from the
retired chooser must leave the replacement intact, even if it reuses the same
array. A fresh Add may open a chooser for the replacement.
Keep the page-size picker and navigation controls
on one line when they fit. At narrow widths allow the groups to wrap within
the footer while keeping their keyboard order. If a localized page summary
and its navigation buttons cannot fit together, let them wrap within the
footer while keeping both buttons usable. For unusually tall scrolling
collections, an optional second pager at the top MUST share the same page
and page-size state as the footer.

AG Grid controls MUST support portable `options.pagination`, `options.columnDefs`
and `options.rowDetail`; authors MUST NOT need `agGridOptions` to use these features.
For AG Grid, resolve portable pagination using the same local options, scoped
configuration and defaults as regular tables. Explicit `agGridOptions.pagination`,
`paginationPageSize` and `paginationPageSizeSelector` override only their
corresponding resolved settings. Native false values are explicit overrides.
Do not show two independent pagers.

| Portable setting | Explicit native override under `options.agGridOptions` |
| --- | --- |
| `options.pagination` enabled/disabled | `pagination` |
| Resolved `pagination.pageSize` | `paginationPageSize` |
| Resolved `pagination.pageSizeOptions` | `paginationPageSizeSelector` |
| `options.columnDefs` | `columnDefs` replaces the whole list |

For example, portable page size 6 with native `paginationPageSize: 2` MUST show
2 rows per page. Portable columns Name then Email with native columns Email then
Name MUST use the native order and definitions. An explicit native empty column
list overrides a nonempty portable list. Missing native settings retain the
portable behavior; pagination and column overrides MUST NOT change row-detail
configuration. See the [AG Grid comparison example](../examples/ag-grid/README.md).

**Table columns.** `options.columnDefs` selects and orders the top-level item
properties shown in an array table or AG Grid. Each entry has a `field` property name
and optional positive numeric `width`, `minWidth`, and `maxWidth` in CSS pixels.
Widths are table layout constraints; content must not overflow into adjacent cells.
An inline field editor in an ordinary array table fills the cell's content
width, allowing for padding and visible companion actions such as validation.
Render it with the theme's visible field boundary so users can distinguish an
editor from a text summary.
Automatic widths may give freeform text more room than compact editors.
Respect authored constraints and keep header and editor widths aligned as
the available table width changes.
Regular table data columns support interactive resizing through a visible header
handle. Pointer dragging and keyboard resizing must honor minWidth/maxWidth,
work in both text directions, and preserve data, selection, and pending edits.
Authored width is the initial width, including when the viewport has extra room.
User-resized widths persist through ordinary
row edits and pagination for the mounted table. Selection and action columns do
not need resize handles. Provide an accessible localized name and current/min/max
values for each resize handle. The current value and the first resize step use
the rendered width, including when a column starts narrower than the
renderer’s usual minimum and the author specifies no `minWidth`.
Omitting the option retains automatic columns. An empty list shows only table
selection/actions. Columns with `scope: "#"` bind to the whole row as described
in the cell-summary contract; their field is a stable presentation key. Other unknown fields are ignored; duplicate fields use the first entry.
Authors should specify minWidth <= maxWidth and keep width within these bounds.
Column visibility never removes data or validation, or limits row detail fields.
An unrestricted property declared with schema `true` is eligible for automatic
and authored columns. Use an editor that can address the permitted value types.
An imported value for a property with schema `false` remains subject to
validation and must survive edits to sibling columns.
`options.cells[field]` continues to configure editors and composite cell details.
Inline cells and expandable item editors inherit the array Control's enabled
and readonly state under §15.1. In separate readonly mode, text stays
inspectable while cell and item edits are blocked. Preserve this distinction
in the native table fallback when AG Grid is unavailable.
These portable definitions do not expose arbitrary AG Grid column callbacks or APIs.
Explicit `agGridOptions.columnDefs` replaces the portable column list as a whole,
including its order and widths, and supports native groups and computed columns.
Matching item fields retain their JSON Forms editors unless a native definition
overrides them. Switching to AG Grid alone preserves portable column, pagination
and row-detail settings.

**Whole-row details.** `options.rowDetail` is opt-in on array tables and grids.
It requires presentation `dialog` or `panel`. It is independent of
`options.cells.<property>.detail`, which edits just one cell value.
Resolve the row form from rowDetail.detail, then the existing registered item UI
schema lookup, then generation. Explicit detail is a UI-schema element/layout.
Scopes and rules are item-relative. Preserve root-schema references, i18n,
enabled/read-only inheritance and the selected item's original data path.
Additional errors supplied by the host remain visible at their scoped fields
in either presentation, including an isolated dialog draft. Apply the same
path ownership to cell detail editors.

Dialog presentation adds a localized Edit details action to each row. Give an
icon-only action a localized tooltip and accessible name. Do not make summary
text itself the trigger. Edit a deep isolated draft of the whole item;
Apply commits atomically, Cancel/close discards it under the existing draft and
confirmation contracts. Recheck identity and mutation guards on Apply; stale
external replacements must not be overwritten. An explicit document replacement
retires open row and cell drafts even when the host reuses the same array.
Callbacks from a retired dialog must leave a later opening and its draft intact.
If an Edit action is held while its target row or cell is replaced, releasing
that action must not open the replacement's editor.
Read-only users may inspect details.
Panel presentation shows a selectable table beside a persistent item editor;
placement is right (default) or bottom, and resizable defaults true.
For panel presentation, use the renderer family's native splitter/resizable
component where available: right placement has a draggable vertical divider
between the table and detail; bottom placement has a draggable horizontal divider.
`options.rowDetail.resizable: false` disables interactive resizing while retaining
the two-pane layout. The default MUST allow users to resize both placements.
Resizing MUST preserve row selection, data, pending edits and validation; ordinary
edits and selection changes MUST NOT reset the user's pane sizes. Apply §7's
keyboard, focus and accessibility requirements to the divider. Dialog presentation
does not introduce a table/detail splitter.
`options.rowDetail.collapsed` sets initial visibility: `true` starts with the detail
pane hidden; omitted or `false` starts visible. It applies to both placements.
The localized show/hide action beside Add toggles visibility without clearing the
selected row or changing data.
While the detail pane is visible, the table MUST visually highlight the row whose
details it displays, using the renderer family's selected-row styling and an
accessible current-row indication (for example, `aria-current="true"`). The
highlight follows detail selection and disappears when the pane is hidden; reopening
the pane restores the highlight for its selected row. Detail selection is independent
of bulk-delete checkbox selection: highlighting a row MUST NOT check its deletion
checkbox, and checking a deletion checkbox MUST NOT change the detail selection.
In an editable ordinary table that permits deletion, expose row checkboxes, a
checkbox to select the visible page, and a single bulk Delete action in the
table toolbar. Give the checkboxes and Delete action localized accessible
names. In table and grid toolbars, place the collection's Collapse or Expand
control before Delete and Add. Keep Delete before Add. Follow this sequence
in visual reading order and keyboard tab order when the actions are present.
Preserve checked rows across page changes and apply the same removal
constraints and confirmation policy as for other array deletions. Retain
checks through unrelated document updates and when a surviving row moves
with established identity. Clear a check when the host replaces that row
without establishing continuity, and clear all checks on explicit document
replacement. Revalidate an open confirmation against its original targets.
Clicking a row or its ordinary cells updates detail selection without revealing a
hidden pane. The explicit row Edit details action selects that row and reveals the
pane if hidden. Hiding details leaves the table visible and usable.
This is an initial state, not a controlled visibility value: ordinary data updates
must preserve the user's choice. Placement, resizable and collapsed are invalid
on dialog presentation.

For example, `"rowDetail": { "presentation": "panel", "placement": "bottom", "collapsed": true }`
starts with only the table visible. Panel edits follow ListWithDetail's
immediate update contract; show its selection prompt when nothing is selected.
When the selected row moves and its identity is established, keep the open
editor bound to that row at its new index, including across table pages.
Preserve focus within the visible editor when the move itself does not move
focus.
Preserve unfinished input during unrelated updates to the document. If the host
replaces the selected row at the same position, initialize its editor with the
replacement's saved value. An explicit document replacement clears the local
selection and draft while retaining the pane's visibility and size.
Inline cells may coexist with either presentation.

**Sizing.** Reuse shared layout sizing; do not add pagination-specific height
fields. Pagination bounds item count, not pixel height. Resizable panes require a
bounded containing layout for independent scrolling. Wide tables scroll horizontally
inside their content region; toolbar actions remain reachable. When keyboard
focus moves to an offscreen cell or table action, reveal the focused control
inside that region and keep the header and body horizontally aligned. This
must not require horizontal scrolling of the surrounding form. Dialog bodies scroll
within the viewport while their title and actions remain reachable. Preserve focus
indicators and validation access. Scrolling is independent of pagination.
Virtualization is optional and must preserve identity, drafts and accessibility.

Focused fixtures: collection-pagination, table-row-details, ag-grid, property-pagination, additional-items-pagination.
A future kitchen-sink should use separate domain tabs (for example recruitment
with resumes, booking with dates/times, and inventory with tables), not one
artificial model containing unrelated fields. It complements focused examples.

### 18.21.2 Detail dialog geometry and interaction

Cell editors accept `options.cells[field].dialog` (or `options.dialog` on the composite cell itself). Whole-row editors accept `options.rowDetail.dialog` when `presentation` is `"dialog"`. Both use the same object:

```json
{
  "width": 900,
  "height": "75vh",
  "maximizable": true,
  "draggable": true,
  "resizable": true
}
```

Numbers are CSS pixels; strings are CSS dimensions. Omitted width and height keep the renderer's default sizing. The dialog is constrained to the viewport with a margin. Maximize/restore is available by default; `maximizable: false` hides it. Maximizing preserves the normal geometry for restore. Dragging from the title and resizing from the bottom corner are opt-in and unavailable while maximized. Closing resets position and maximization. Geometry changes never apply or discard form edits; Apply and Cancel retain their existing semantics.

Detail dialogs should initially focus the dialog container rather than selecting the first input. Composite cell edit and remove actions appear on hover or keyboard focus and remain visible on touch devices. The remove icon uses the destructive theme color.

The Table row details: recruitment example demonstrates separate cell and row dialog sizes.

**Recommended presentation behavior.** The following are UX recommendations
(SHOULD), rather than requirements for identical pixels or framework-specific
markup. They apply to both cell and whole-row dialogs, including dialogs opened
from AG Grid.

- **Initial position:** open centered in the available viewport, independently of
  the pointer or invoking row. A framework's slightly higher vertical placement
  is acceptable if the entire dialog remains accessible. Apply drag offsets
  relative to this initial position; do not replace the centering transform.
- **Viewport bounds:** constrain requested dimensions to the available viewport
  with a visible margin. Re-clamp after viewport changes. Keep the title,
  close/restore controls, and footer reachable when moving or resizing.
- **Layout and scrolling:** use a header, a flexible body, and a footer. Keep the
  body immediately below the header, including when maximized; extra height
  belongs to the body rather than gaps between sections. Let only the body
  scroll automatically when its contents exceed the available space. Avoid
  unnecessary scrollbars and competing nested scroll areas. Keep header and
  footer visible independently of body scrolling.
- **Footer:** place Cancel and Apply at the bottom inline end (bottom right in
  left-to-right layouts), in the renderer's usual order and style. Increasing
  dialog height should move the footer to the bottom, not leave it floating
  halfway down the dialog.
- **Move and resize:** when enabled, use the title area as the drag handle and
  provide a discoverable resize affordance. Buttons in the title must remain
  clickable without starting a drag. Enforce a usable minimum size so the
  header and footer cannot overlap. Geometry changes must preserve the current
  editor state, active tab, and unsaved values.
- **Maximize and restore:** place the action next to Close in the header, using
  the renderer's native icon-button styling and a translated accessible label
  and tooltip. Maximize uses the available viewport with a margin; Restore
  returns to the prior normal size and position. Disable moving and manual
  resizing while maximized. Opening a new editing session starts with the
  configured normal geometry.
- **Focus and input:** opening should not select an input's text automatically.
  Prefer initial focus on the dialog container or heading, retain keyboard
  focus within the modal, and return it to the invoking control on close.
  Restore focus to the same row or cell action when it still exists.
  A replacement row at the same index does not inherit this focus request.
  Preserve standard keyboard access to Close, Cancel, Apply, and
  maximize/restore. Pointer dragging must not be necessary to reach content.
- **Embedded hosts:** React and web component hosts should present equivalent
  layout and theme behavior. Portaled content must retain its theme variables
  and styles, including inside a shadow root. Verify normal and maximized
  states on narrow viewports and in light/dark themes.

These recommendations describe the intended interaction contract; they do not
assert that every renderer implements every geometry edge case. In particular,
viewport-change handling, minimum resize bounds, and keyboard alternatives for
manual movement/resizing should be checked when evaluating renderer support.


### 18.21.3 Scroll regions and renderer styling

Scrolling SHOULD preserve the renderer's theme and standard pointer, wheel,
touch, and keyboard behavior. Scrollbars SHOULD appear only when content
overflows; both axes must remain reachable where content can exceed the pane.
Do not hide overflow merely to conceal a scrollbar.

Use independent scroll regions for bounded list navigation and fixed-height
side/bottom detail panes. The collection pane and detail editor must each remain
reachable when the splitter reduces their space. Dialogs keep the header and
action footer outside the scrolling body, as described in §18.21.2. List
navigation retains the 20rem reference height limit described in §18.21.
Pagination and scrolling complement one another: pagination limits item count,
while scrolling handles oversized items or a constrained viewport.

Use the platform’s native or themed scrolling primitives while preserving the
bounded-pane behavior above. See the [web implementation notes](implementation-web-typescript.md)
for reference-library integration choices.

Apply bounds at collection and pane boundaries rather than introducing a
separate scrollbar around every field or ordinary form section. Expanded array
forms may still grow vertically when many items are expanded; pagination or
virtualization remains a possible improvement, not a promise of current support.
These presentation recommendations do not change validation, selection,
pagination defaults, or deletion policy.

### 18.21.4 Suggested collection UX improvements

The following are suggestions for further design and verification across normal
tables, AG Grid, lists with detail, and expandable item panels. They do not
introduce new configuration options or assert reference-renderer support.
Existing normative validation, access, pagination and confirmation rules still
apply.

- **Errors in hidden row fields.** Consider a row-level error indicator that
  includes fields absent from the visible columns. Activating it could open
  the row detail and select the relevant tab or field.
- **Errors across pages.** Consider a collection-wide error count and a
  “Go to first error” action that reveals the affected page and item. Counts
  and navigation should respect the existing error-visibility policy.
- **Stable selection.** Verify that sorting, filtering and pagination retain
  the selected source item's identity. Define a predictable result after
  deleting the selected item, such as selecting a neighbouring item or showing
  the no-selection state. Avoid silently displaying a different item's detail
  because its visible index matches the previous selection.
- **Pending detail edits.** Audit every dismissal or navigation route against
  the staged-edit dismissal contract used by the dialog: Cancel, close button, Escape,
  backdrop click, switching rows and hiding a detail panel. Preserve the
  distinction between staged dialog edits and live panel edits.
- **Markdown summaries in grid operations.** Prefer readable text for sorting
  and filtering, excluding Markdown delimiters such as `**` and `~~`.
  For example, a summary displayed as bold “Boston” should filter and sort as
  “Boston”. Retain the same interpolation access gates; do not extract values
  from hidden or refused content.
- **Keyboard interaction.** Verify that hover-revealed edit and clear actions
  also appear on keyboard focus, dialog closure returns focus to its opener
  or a sensible surviving control, and column/pane resize handles support
  keyboard operation.
- **Empty and filtered collections.** Distinguish “No items” from “No matching
  items”. If an added item is excluded by an active filter, consider explaining
  the result and offering a way to reveal it without silently clearing filters.
- **Combined layout stress cases.** Check narrow panes, long translated labels,
  validation counts, action buttons, nested dialogs and long summaries together.
  Keep actions reachable and apply overflow at the appropriate collection or
  pane boundary.

Reference implementation coverage and optimization notes are recorded in the
[web implementation notes](implementation-web-typescript.md); they are not a
conformance claim for every renderer.

Suggested priorities are readable Markdown sorting/filtering, navigation to
errors in hidden fields, and stable selection through collection changes.
Object/array summary error indicators and bounded expandable collections remain
covered by their respective validation and overflow sections.

### 18.22 Item labels

Use options.elementLabelProp to select an item-relative dotted data path, such
as department or contact.name. This is a data path, not a JSON Schema pointer.
Without an explicit path, use the first primitive property identified by the
shared schema helper. If no usable label is available, provide a readable,
localizable item fallback, such as "Item 1". Preserve 0 and false as meaningful
labels rather than treating them as missing.

For example, the employees property has this schema:

```json
{
  "type": "array",
  "items": {
    "type": "object",
    "properties": {
      "department": {
        "type": "string",
        "oneOf": [
          { "const": "eng", "title": "Engineering" },
          { "const": "fin", "title": "Finance" }
        ]
      }
    }
  }
}
```

```json
{
  "type": "Control",
  "scope": "#/properties/employees",
  "options": {
    "elementLabelProp": "department"
  }
}
```

An item containing {"department":"eng"} displays Engineering, or its translated
choice label, rather than the raw constant eng. Resolve the selected property's
schema and use the existing enum/constant-based oneOf label helpers where
applicable. Ordinary values remain data text; do not treat arbitrary user-entered
strings as translation keys. Unsupported or invalid existing values must not
cause data mutation merely to obtain a label.

Editing the selected property or changing locale refreshes the displayed item
label without changing selection or expansion. A label is presentation, not an
item identifier; duplicate labels must not merge items or redirect actions.
For elementLabelProp, dots remain path separators; this does not establish
literal-dot addressing. The supported core range treats brackets as literal
characters. The Additional Properties isolated-editor contract handles
literal dotted names without interpreting them as paths. Do not introduce an additional authoring alias for elementLabelProp.
### 18.23 Tuple position layouts

An inline `options.detail` layout on a tuple arranges its fixed positions. Its
Control scopes use schema positions, for example `#/items/0` in draft-07 or
`#/prefixItems/0` in draft 2020-12. A uniform fixed-length tuple uses `#/items/0`
for its first synthetic position. Layouts dispatch normally, preserving Group,
visibility, sizing and composition semantics. The supplied layout replaces the
ordinary `vertical` row/column choice. `options.layout` remains the child's
sizing request to its parent; it never contains a tuple form.

A position Control may supply a label, summary and dialog detail. The tuple
position layout must not be forwarded as the dialog layout for every position.
Invalid or undeclared position scopes produce a diagnostic. Omitted positions
remain in data and validation, and their errors remain discoverable in the tuple
summary. Cyclic registry delegation must be diagnosed and stopped; a registry
Control at `#` without a more specific detail must not redispatch itself forever.

### 18.24 One-time password presentation

A string password Control may request `options.variant: "otp"`. Both `minLength` and `maxLength` must be present; `maxLength` gives the box
count. Otherwise fall back to the ordinary password field. Equal bounds describe
a fixed-length code; lower `minLength` permits optional trailing boxes.
Use separate visible character boxes with normal paste and keyboard navigation.
The boxes may share one underlying accessible editor when the platform provides
that presentation. Keep masking, labels, readonly state and string validation.
Reveal and Hide also control the accessible characters. A shared editor
exposes the complete revealed code in order, including characters outside
the current scroll viewport. Hiding masks those characters again.
Size the boxes and their spacing to fit the field's allocated width whenever
the characters are still legible and the controls remain usable. If the boxes
need local horizontal scrolling at smaller widths or for longer codes, keep
reveal and Clear visible. When keyboard navigation moves the active character
outside the visible strip, scroll it into view while retaining editor focus.
Commit partial codes as entered so ordinary `minLength` validation describes the
current value. In table cells, retain ordinary password masking. Preserve all
codes as strings, including leading zeros.

### 18.25 Cron control

Select a string Control with schema `format: "cron"` or UI `options.format:
"cron"`. The value is a six-field string in this order: seconds, minutes, hours,
day of month, month, day of week. Day-of-month and day-of-week constraints are
combined with AND. Do not silently accept five-field Unix cron, seven-field
Quartz cron, or `@reboot` as this dialect. The aliases `@yearly`, `@annually`,
`@monthly`, `@weekly`, `@daily`, `@midnight` and `@hourly` expand to their
six-field schedules; an unchanged value keeps its original spelling.

Support `*`, comma lists, inclusive ranges and positive steps. Field ranges are
0–59 seconds/minutes, 0–23 hours, 1–31 days of month, 1–12 months, and 0–7 days
of week (0 and 7 denote Sunday). The reference profile also supports named months
and weekdays, `?` in the day fields, and the documented `L`, `W` and `#` day
selectors. The reference editor preserves imported cyclic ranges such as
`FRI-MON` as raw text. If the host sends expressions to Spring, validate them
with Spring's parser before scheduling and surface any rejection through the
form's ordinary schema validation. [Spring cron expression reference](https://docs.spring.io/spring-framework/reference/integration/scheduling.html#scheduling-cron-expression)

A host must register a validator for this format. A string format
annotation alone does not establish cron validation or schedule execution.
Register cron validation as a JSON Schema format or keyword extension and report
its failures through normal schema validation. The cron control MUST NOT
republish those failures as additional errors.

The picker asks for a period first: minute, hour, day, week, month or year.
Only the relevant selectors are shown. These are editing views of the same
expression, not separate stored modes. Choosing an upper time unit pins lower
wildcard time units to zero when needed: choosing hour 9 from all wildcards
produces `0 0 9 * * *`. It must not pin day or month wildcards to one.

Keep raw text available for syntax the picker cannot faithfully represent.
Opening and accepting without a semantic edit preserves the original spelling.
Invalid text remains visible with feedback; do not replace it with a default
schedule. `showActions` defaults to true: picker edits are staged until Apply,
and Cancel discards them. False commits picker changes immediately. Text entry
uses the ordinary string-edit contract. Clearing removes the value and does not
create an all-wildcards schedule. Readonly and disabled guards apply to both paths.
The Cron picker follows the opening, cancellation, and live-permission rules
of the [Duration picker](#18182-duration-control).

Example: Scheduled jobs.

### 18.26 Code-editor profile

`options.format: "code"` requests the code-editor profile. `language` is a fixed
language identifier; `:language` is a root-data path and takes precedence.
Language changes update the current editor model. With neither language option
specified, an opted-in string Control infers `json` from
`contentMediaType: "application/json"` when `contentEncoding` is absent.
Adapters may document other supported text mappings. Use plaintext when no
language can be inferred or the explicit choice is unusable. Content annotations
configure an already selected editor and do not select it. An ordinary string
Control or an explicitly requested file picker can bind the same schema.
The code editor works on text and does not decode encoded payloads or render
binary media.

Ordinary code is a string. With `language: "json"` and `convertJson: true`,
serialize the JSON value for editing and commit only successfully parsed JSON.
Keep invalid JSON as an editable draft. Publish an owned parse error and
block consumption of the form until the draft is corrected or discarded.
Preserve the committed value independently of `propagateErrors`.
Keep the original schema and data path for validation and updates.
A read-only change on the same source editor blocks or permits subsequent
edits. It preserves the visible draft, its parse error and the committed
value without writing data.
Associate visible parse or schema feedback with the source editor and
keep its accessible name stable as the displayed error changes or clears.
When one source editor represents a structured value, its schema feedback
includes errors at that value's descendant paths. Apply the same rules
when using a multiline fallback.
Use the validation mode and pre-touch policy for schema and host errors
shown by the source field. Display the current draft's parse error
immediately while the draft is malformed.

Hosts can use a native multiline source editor as a fallback when the named
editor engine is unavailable. The fallback preserves the distinction between
editing a string and parsing a structured value. An explicitly selected code
control with a string value remains a source editor even when the data schema
has a format associated with another control. The format still applies during
schema validation. Schema assistance, editor actions and sizing supported only
by a named engine may be unavailable.
Document those limits separately from source editing and parse-error ownership.
When the renderer displays an engine-availability notice, keep it readable
in every supported theme.

#### JSON stored as a string

For an opted-in string Control in JSON mode with unencoded
`contentMediaType: "application/json"`, use the outer schema's `contentSchema`
as the JSON language service's schema when present. Associate it with the
editor model to provide schema diagnostics and completions for the embedded
document. Resolve references with the original schema resource and dialect
context under the host's reference policy. The code-editor profile recognizes
`contentSchema` as editor metadata in Draft-07 forms as well as in dialects
that define it. Embedded checks are limited to the language service's supported
keywords. If schema assistance is unavailable, retain JSON source editing and
document the limitation.

Keep ordinary string edits and clearing semantics, including malformed JSON
text. The enclosing validator still validates the string under the outer schema.
Content diagnostics follow the existing opt-in `propagateErrors` policy.
This string profile leaves `convertJson` off.

| Option | Meaning |
| --- | --- |
| `monaco.rows` | Fixed height measured in text rows |
| `monaco.autoGrow` | Grow with the model line count |
| `monaco.minRows`, `monaco.maxRows` | Positive integer auto-grow limits |
| `monaco.options` | Standalone editor options for this named web profile |
| `monaco.initActions` | Named editor actions to run after initialization |
| `propagateErrors` | Opt-in publication of one owned summary, default false |

The Monaco profile uses Monaco itself. Its model/worker URIs must isolate
instances; associate JSON schema diagnostics with the intended model only.
Clean up owned subscriptions, models and observers without disposing host-owned
resources. Maximize/restore, Escape, container resizing and independent editor
instances must work. Theme changes must not overwrite a custom host theme or
retarget unrelated editors. Worker loading and styles must work in production
and in a ShadowRoot where that host is supported.

Language-service diagnostics remain inside the editor unless publication is
explicitly enabled. Publish error-level diagnostics only; warnings and hints do
not invalidate the form. Retraction, language switching and target changes
follow §15.6. JSON parse errors and pending language analysis remain distinct.

See the [code-editor example](../examples/code-editor/README.md#expected-behavior)
for embedded JSON and structured-value editing.

### 18.27 File and color profile details

File limits measure the original file bytes, not base64 text length. Numeric UI
`formatMinimum`, `formatMaximum`, `formatExclusiveMinimum` and
`formatExclusiveMaximum` provide these limits. Do not pass numeric byte limits
to an unmodified string-format comparison keyword in the validator.

The color profile writes `hex` (default), `hex3`, `rgb` or `hsb`. Alpha extends
`hex` to eight digits, `rgb` to `rgba(...)`, and `hsb` to `hsba(...)`.
`hex3` refuses transparency instead of discarding it. Hex output includes `#`;
functional output separates arguments with comma-space. HSB is a stored
representation, not CSS; convert it before drawing a swatch.

Accept #RGB, #RRGGBB and #RRGGBBAA, integer RGB channels in 0–255, and
comma-separated HSL/HSB input with optional alpha. HSL is accepted as input but
is not a save-format option in this profile. Reject unsupported input honestly:
no fallback black and no data mutation on mount. Normalize hue into [0,360),
round hue and percentages to whole units, and alpha to two decimal places when
serializing an actual edit. Eight-digit hex uses 8-bit alpha precision.

`options.colorSaveFormat` selects `hex` (the default), `hex3`, `rgb` or `hsb`
for serialization of edits.
`colorTextEntry` defaults to true; false leaves the picker without text entry.
When text entry and a picker trigger are both present, place the trigger
within the same visible field boundary as the editable text. Keep the trigger
independently keyboard operable and reserve enough space for it and for any
clear action so neither overlaps the text.
Honor inherited readonly in both ordinary fields and table cells. In
separate readonly mode, keep any displayed text available for inspection
and prevent edits through the text field, picker, and clear action.
The picker retains a clear action when `clearable` permits it. Its initial
channel view follows the configured save format on each opening. Switching the
channel view alone does not change the storage format or data.

When an explicit picker action accepts a color, synchronize the visible
channels, alpha and swatch with that color. A palette selection or slider
edit supersedes a rejected or incomplete draft in another channel of the
same picker. An external value replacement also refreshes the picker. A
rejected channel draft does not write form data. Preserve the actively typed
text and caret during ordinary entry, and keep the configured save format
through every picker action.

Each picker opening owns its unfinished channel edits and callbacks. Closing
the picker discards unfinished edits and preserves already accepted colors.
Actions from a retired opening cannot write, clear, or dismiss a later one.
Replacing the document retires the picker even when the saved color is equal.
Check current edit permission before processing a picker action. Successive
accepted edits in the active picker still take effect immediately.

### 18.28 Input, clear and required-state details

```json
{
  "type": "Control",
  "scope": "#/properties/name",
  "options": {
    "placeholder": "Enter your full name"
  }
}
```

The string placeholder supplies presentation text only. It never initializes a
value, becomes stored data, or changes validation. An explicit empty string
suppresses the renderer's fallback placeholder. Without a supplied placeholder,
the renderer may use its documented fallback, such as the effective display
format for temporal inputs or a localizable empty-selection prompt.

Replacing a date/time placeholder does not change parsing, masking, or saved
representation. Authors should keep the hint consistent with the actual input
format. A placeholder supplements the label and description; it must not replace
the control's accessible label or be the only persistent source of essential
instructions.

The supplied text is not implicitly a translation key. Existing support does
not establish a universal placeholder lookup under the control's i18n prefix.
Hosts may supply localized text, including changing text through the generic
$dynamic.options.placeholder mechanism. Renderers receive the resulting ordinary
option without interpreting dynamic descriptors. This adds no new translation
syntax; renderer-provided fallback prompts should be localizable.

Only controls with an appropriate hint presentation need display this option.
Passing placeholder to a widget without such presentation, such as a checkbox,
does not establish meaningful placeholder support. Updating the hint must not
change the value, selection, or input focus.

#### Input composition and Unicode string length

Input-method editors may compose text through intermediate stages before a user
accepts the completed input. Preserve that composition session. Masks,
normalization, reactive rendering, and delayed updates must not overwrite the
active draft or prematurely treat it as a finalized value. Apply completed-edit
restrictions without preventing valid text from being composed. An action that
consumes form data must not mistake an unfinished composition for a completed
edit; coordinate it with the pending-edit contract below. Underlying widget
support may satisfy these requirements without renderer-specific event handlers.
When a host update supersedes the composition's target, discard the retiring
session. Its completion and any accompanying composition input must leave the
replacement data intact. A new ordinary edit can still target the replacement.

Restrictive string-length handling must measure the stored string using the
selected validator's supported JSON Schema length semantics. JSON Schema strings
are sequences of Unicode code points; HTML maxlength measures UTF-16 code units.
A direct mapping is therefore not equivalent for all valid input. See
[JSON Schema string model](https://json-schema.org/draft/2020-12/json-schema-core)
and HTML maxlength.

For example:

```json
{ "type": "string", "maxLength": 1 }
```

The value "😀" contains one Unicode code point but two UTF-16 code units. A
native maxlength of 1 can prevent this schema-valid value. Do not equate string
length in UTF-16 code units with schema length, or silently substitute the number
of visually perceived characters: combining sequences can contain multiple code
points. Declare validator compatibility limitations rather than silently changing
schema semantics.

When restrict is enabled, check supported completed edits consistently across
typing and paste. Do not split Unicode characters when enforcing a limit. For
masked or formatted inputs, distinguish display characters from the stored
representation to which the schema constraint applies. A native input attribute
may assist editing only where its behavior is compatible with that contract.

Preserve invalid incoming data for correction; do not truncate it automatically
on rendering. Allow correction toward validity under the existing restrictive
editing policy, and retain validation errors for values that remain invalid.
Composition handling must preserve the user's editing position and must not
introduce duplicate or stale commits when composition ends.

#### Shared initial focus

```json
{
  "type": "Control",
  "scope": "#/properties/name",
  "options": {
    "focus": true
  }
}
```

The boolean focus option defaults to false. True requests initial focus on the
primary input when the control mounts and is visible and focusable. It does not
override disabled state or platform focus constraints. Readonly does not itself
imply that an otherwise focusable input cannot receive focus.

Ordinary data updates, validation results, and rerenders must not repeatedly
reclaim focus. The request must not automatically reveal a hidden category,
expand a collapsed panel, or open a picker or dialog. Do not interpret initial
focus as an instruction to navigate to a currently unavailable control.

The generic $dynamic mechanism may supply the effective options.focus value;
the renderer still receives an ordinary option. Changing that value is not an
imperative "focus now" command and does not introduce a continuous focus binding.
Actual remounting and platform/widget autofocus behavior require integration
coverage, particularly for conditionally rendered controls and repeated items.

When several controls request initial focus, there is no portable guaranteed
winner. Authors should identify one intended initial target per active view.
Dialog focus management and returning focus after closing an editor remain
separate interaction responsibilities.

#### Shared descriptions and required markers

| Option | Default | Behavior |
| --- | --- | --- |
| `showUnfocusedDescription` | false | Show the applicable schema description while the control is focused. True also shows it when unfocused. No description is shown for a hidden control or when no description exists. |
| `hideRequiredAsterisk` | false | True hides the visual required asterisk without changing required validation or accessible required-state information. |

For both options, use the local JSON Boolean, then the host JSON Boolean,
then false. Ignore malformed values, including quoted booleans and null,
at each precedence level. An explicit Boolean false overrides true.
Table and AG Grid headers resolve the visual marker through their cell,
collection and host precedence described in Appendix B.

``` json
{
  "schema": {
    "type": "object",
    "properties": {
      "name": { "type": "string", "description": "Enter your full name." }
    },
    "required": ["name"]
  },
  "uischema": {
    "type": "Control",
    "scope": "#/properties/name",
    "options": {
      "showUnfocusedDescription": true,
      "hideRequiredAsterisk": true
    }
  }
}
```

Here the description remains visible when unfocused and the asterisk is hidden,
but the property is still required. Determine required status from the applicable
schema and form binding, not from the displayed marker. Expose that status to
assistive technology independently of the asterisk.

Description visibility must not suppress validation errors that the active
validation-display contract requires showing. Description and error text may
appear together. Associate visible help and errors with their input accessibly.
Renderer-specific wrapper suppression must preserve accessible naming and error
associations rather than silently discarding them. This section does not define
or revise the behavior of label: false; that remains a separate review topic.

#### Required properties, markers, and clearing

For example:

```json
{
  "type": "object",
  "required": ["name"],
  "properties": {
    "name": { "type": "string" }
  }
}
```

The containing object's required array requires the name key to exist. Here
{"name":""} is valid, while {} is not. Add minLength: 1 to the string schema
when an empty string must also be rejected. Required presence does not itself
require a truthy value or permit a value of the wrong type. See
[JSON Schema required properties](https://json-schema.org/understanding-json-schema/reference/object#required).

The existing core mapper derives a control's required flag by resolving its
parent schema and checking that parent's required array. This is not a complete
evaluation of every conditional or composed requirement. For example:

```json
{
  "type": "object",
  "properties": {
    "contactByEmail": { "type": "boolean" },
    "email": { "type": "string", "minLength": 1 }
  },
  "if": {
    "properties": { "contactByEmail": { "const": true } },
    "required": ["contactByEmail"]
  },
  "then": {
    "required": ["email"]
  }
}
```

With {"contactByEmail":true}, validation requires email, although a simple
parent-required lookup does not infer that active requirement for the marker.
With contactByEmail false or absent, this conditional does not require email.
If email is present, its string/minLength constraints still apply. The required
entry inside if ensures that an absent contactByEmail does not activate then.
This example uses a dialect supporting if/then.

Validation errors must remain available even when a renderer cannot infer the
corresponding required marker. Document conditional/composed required-state
coverage rather than claiming uniform support. Hiding the asterisk does not
change validation or the accessible required state supplied by the binding.

Ordinary required value controls remain clearable under the shared clearing
contract; clearing may produce a required or other validation error. This does
not override structural restrictions on array removal or dynamic-key deletion.
In a dynamic additional-property context, clearing a string retains its key with
an empty string value; it does not implicitly delete that property. Explicit
Delete or Rename must obey the applicable required-key restrictions when restrict
is enabled. Retaining a key satisfies presence only, not constraints such as
minLength. Existing readonly/enabled guards apply to all these operations.

#### Shared clear-control behavior

Editable value controls, including string, integer/number, temporal, choice, and
oneOf dropdown controls, support `options.clearable`. Resolve an explicit
boolean local option first, then the existing form-wide `config.clearable`.
When neither supplies a boolean, the default is false for boolean checkboxes,
switches (toggles), radio groups, finite-choice checkbox groups and choice cards, and true
for ordinary value controls including dropdowns. False opts out of the clear
affordance. Individual choice deselection and switching off remain available
subject to mutation restrictions. Do not reserve a clear-button slot when
clearing is disabled. Disabled/read-only controls must not expose an
operable clear action. Required status alone does not remove clearing: the cleared
value can produce a required or other schema-validation error.

Show the clear X icon only when the control has a value to clear and either the
control contains keyboard focus or the pointer hovers over the control. Keep the
icon available while focus or the pointer moves onto the clear button. Hide it
when there is no value, or neither condition applies. Presence is not truthiness:
false and zero are values. This uses the control's storage/empty-value contract,
not the Group's recursive data-presence indicator. A selected oneOf branch is
also clearable even when its branch fields are empty.

The clear button must have a localized accessible name and keyboard activation;
focus within the control makes it available without requiring hover. Clearing
uses the renderer/host clear-value contract and normal change dispatch, rather
than applying a schema default or selecting the first available choice. It must
not silently turn an absent value into JSON null unless that is the established
storage contract. Existing mutation restrictions still apply where relevant.
When focus is on a Clear button that disappears after activation, return focus
to the surviving editor or choice group. This also applies inside a shadow root.
If clearing requires confirmation, recheck the current clearable and mutation
policy when the user confirms. A pending confirmation cannot authorize a clear
that has since become unavailable. A direct composite-cell clear follows the
same rule. If the host replaces the target occurrence while a direct
composite-cell Clear action is held, releasing it must neither open a
confirmation nor clear the replacement. This includes replacement data with
equal values. Applying edits from an open detail dialog uses the detail
editor's own mutation policy.

For a oneOf dropdown or branch-selection choice cards, clearing returns the
selector to **no selection** and
removes the selected branch form. When branch data would be discarded, use the
same confirmation and cancellation behavior as a branch switch. Preserve values
of properties declared in the enclosing schema under the oneOf preservation
contract; clear the branch-specific value without initializing another branch.
If there are no enclosing properties to preserve, clear the scoped value using
the normal clear-value contract. Clearing must not immediately trigger automatic
selection of the first or a fitting branch. The clear icon disappears once there
is no selection; preserved enclosing properties remain editable independently.

For finite-choice checkbox groups, an enabled clear action replaces a nonempty
selection with an empty array in one change. Under `restrict: true`, a positive
`minItems` prevents that action. Under `restrict: false`, clearing may produce a
validation error. Individual unchecking follows the usual array restrictions.

### 18.29 Array choices and tokens


**Origin:** Automatic enum-array checkbox selection is an existing JSON Forms
renderer convention. `options.variant: "multi-select"` and
`options.variant: "chips"` are project extensions. An editor entry named
"Checkbox group" emits the existing enum-array schema and an ordinary Control,
without a presentation variant.

| Suggested renderer name | Matching schema and UI schema | Behavior-changing inputs |
| --- | --- | --- |
| EnumArrayRenderer | Control for an array with uniqueItems true and string items with enum, or item oneOf branches each defining const; no variant required. | vertical arranges checkboxes in supporting families; restrict applies minItems/maxItems prevention. |
| MultiSelectControlRenderer | Control with variant multi-select for the same finite, unique array-choice shapes. Explicit selection takes precedence over automatic checkboxes. | Compact dropdown/list supporting multiple selections; schema choices supply values and labels. No free-entry values. |
| ChipsControlRenderer | Control with variant chips for homogeneous string items, optionally limited by enum or string-valued oneOf/const choices. | Free token entry when unconstrained by finite choices; finite choices restrict token values. uniqueItems controls duplicate allowance. |

Examples of the two extension encodings:

``` json
{
  "schema": {
    "type": "array",
    "uniqueItems": true,
    "items": { "type": "string", "enum": ["Email", "SMS"] }
  },
  "uischema": {
    "type": "Control",
    "scope": "#",
    "options": { "variant": "multi-select" }
  }
}
```

``` json
{
  "schema": {
    "type": "array",
    "items": { "type": "string", "minLength": 1 }
  },
  "uischema": {
    "type": "Control",
    "scope": "#",
    "options": { "variant": "chips" }
  }
}
```

For finite-choice chips, use the first example's schema with variant chips.
The schema determines whether entry is free or choice-limited; no separate
free-entry option is introduced. Item constraints apply to each stored value,
not the joined display text. Preserve choice value types and constant titles
rather than storing display labels. Chips in this contract store strings;
numeric/object token conversion is not implied.

Apply the common restrict contract to additions/removals and batch changes:
minItems/maxItems bound the array size. With uniqueItems true, prevent creating
duplicate selections; otherwise free-entry chips may retain repeated strings.
Remove the selected occurrence when duplicates exist. Do not silently deduplicate,
coerce, or discard invalid incoming values. Preserve existing value order when
rendering and removing entries; append new selections/tokens in interaction order.
Partial token input remains a local draft until explicitly committed. Validation
of item constraints remains active independently of restrict; token presentation
does not itself imply a mask or automatic prevention for every schema keyword.
Disabled/read-only controls must prevent additions and removals. Provide accessible
selection and token-removal controls. Component-specific styling/search props are
not additional portable options in this contract.

#### Multi-choice identity, applicability, and safe removal

**Origin:** shared typed-choice and mutation requirements applied to existing
JSON Forms multi-choice renderers. This introduces no new option and does not
require every choice widget to support every JSON value type.

A renderer's tester must match only choice value types that its selection,
addition, and removal logic supports. Recognizing item oneOf branches containing
const is not by itself evidence of support for object or array constants. When
a shape is unsupported, leave it eligible for an appropriate alternative renderer
rather than selecting a widget that cannot edit it correctly.

Use consistent value identity across selected-state display, duplicate prevention,
and removal. Preserve distinctions such as numeric 1 versus string "1"; false
and zero are actual choices, not removal signals or absent values. Translated
labels and string-coerced widget identifiers do not establish stored-value identity.
If structured constants are supported, compare their JSON contents consistently
with schema value equality rather than relying on object reference identity.

A removal request for a value that is no longer present must not change unrelated
items. Recheck the target against current data before dispatching or applying the
mutation. Never interpret a failed lookup as an array index identifying another
item. In presentations allowing repeated values, removal must identify the intended
occurrence under the existing token/array identity contract.

For example, a finite choice with const {"code":"eng"} must recognize an existing
selected value with the same JSON contents even if it was loaded as a different
object instance. If the user then removes it, remove that matching value; if it
has already disappeared through another update, do not remove the last item or
another choice instead. A renderer unable to provide these semantics must not
claim structured-constant support.

General editable arrays remain subject to uniqueItems validation, but checkbox-
style duplicate prevention must not be presumed to cover arbitrary object forms.
Document any preventive uniqueness support separately for those renderers. Do
not silently deduplicate, reorder, or discard existing array data to satisfy
uniqueItems. Preserve invalid incoming duplicates for correction under the shared
editing and validation contracts.


## 19. Honest rendering of invalid and out-of-domain data

A renderer MUST NOT silently replace existing form data with a different
allowed value merely because the current value is not among the available
choices.

Where supplied data falls outside the allowed set, **preserve the underlying
value until the user explicitly changes it.** Acceptable presentations
include: showing the unknown value in an invalid state; showing the control
unselected while displaying the actual value with a validation message; adding
a marked non-valid current-value entry; or using a custom-value facility
without implying validity.

**The renderer MUST NOT select the first valid option as a substitute.**

> The UI represents actual form data. It does not invent nearby valid data to
> make the widget look valid.

For a choice control, retain a visible representation of an unsupported stored value
and localized validation feedback even when its clear action is disabled. When
choices come from a resource, distinguish pending membership from a completed
list that excludes the stored value. A refresh must never select a replacement.

The same rule governs repair: existing invalid data stays visible and
editable, never truncated, padded, normalized or rewritten on mount.

## 20. Optional editor and tooling capability catalogues

Capability catalogues describe available presentations for editors and
tooling. They are **not part of the serialized model** and are not required
for runtime rendering or conformance. Runtime selection continues through the
ordinary tester and renderer registry; catalogue metadata neither constrains
nor replaces it.

Tooling may display friendly names while emitting the established encodings —
"Multiline text" emitting `options.multi: true`. Such an identifier is
metadata, **not** a `variant` value, and choosing a display name MUST NOT
silently rewrite the data schema.

Non-normative editor guidance: expose schema format separately from UI
presentation. A schema-format edit changes the data contract; a presentation
edit writes UI options. Selecting a widget should not silently add, remove or
change a schema format. Conflicting schema and UI formats, and incompatible
save formats, should be made visible.

The [authoring profile](renderer-metadata.md) is normative for implementations
claiming its publisher or editor role. Report these independently of renderer
support. Manifest IDs never replace tester selection.

An editor claiming this role MUST support ordinary JSON Forms authoring with
no manifest, extended renderer, or live target. Create and bind fields, arrange
standard layouts, edit labels and rules, preview where available, undo and export
without injecting extension options or requiring renderer changes. Keep unknown
features editable and preserve them on unrelated edits. A target with no
metadata has unknown capabilities. Report what was observed in an actual
preview separately. The common and extended schemas in §29 describe this
package's profiles. Neither is a universal import filter for JSON Forms.

The editor uses a single authored document across Portable, Target-specific
and Advanced perspectives. These filter the authoring choices as described
in the [authoring profile](renderer-metadata.md#authoring-perspectives).
Switching perspective or target MUST preserve authored content, pending
edits, selection and document history. Keep these preferences out of the
form and out of the renderer selection algorithm.

### 20.1 Authoring the model in a typed language

Where a model document is authored in a statically typed language rather than
as JSON, the types can check what the documents themselves cannot: that a
`scope` addresses a property the schema declares.

This is a development-time aid over an **unchanged** document — the output is
an ordinary UI schema, indistinguishable to a renderer — so it may be adopted
per form and never becomes a portability requirement.

Three rules are decisions about the **model**, not about any language, and any
implementation offering this must make them:

- **A dot-delimited authoring helper must refuse ambiguous property names.**
  The `forSchema` helper treats dots in its path argument as segment separators
  and has no escape for a literal dot. The empty path denotes the root, so exclude empty property segments too. Its `control` and `scope` helpers therefore
  refuse a property containing a dot rather than emitting a valid but wrong
  pointer. The property itself remains legal; a JSON Pointer can encode it,
  but JSON Forms core's dotted data-path conversion does not reliably edit it
  through an ordinary scoped Control (§18.16). Section 11.3 `bind` paths can
  read it through quoted keys such as `data['field.with.dots']`. These are
  separate grammars and capabilities.
- **Pointer-reserved characters are escaped, not refused.** A property name
  containing `/` or `~` *is* addressable once escaped per the JSON Pointer
  rules, so it stays available. The general rule: **where a correct pointer
  exists, produce it; where none can, refuse.**
- **A property named like a keyword is unremarkable.** A property called
  `properties`, `items` or `type` addresses correctly, because the keyword and
  the property name occupy different positions in the pointer.

Where such types are **narrower** than the model — a curated set of CSS
lengths, say — the usual risk inverts: a false rejection turns a correct
document into a build failure. Those types must be calibrated deliberately and
kept testable.

## 21. Diagnostics

Runtime diagnostics SHOULD carry stable machine-readable codes:

```ts
interface UIDiagnostic {
  code: string;
  severity: 'info' | 'warning' | 'error';
  message: string;
  details?: Record<string, unknown>;
}
```

Representative codes: `layout.multipleSizingModes`, `layout.spanUnsupported`,
`layout.spanClamped`, `dynamic.invalid`, `variant.inapplicable`,
`variant.unsupported`, `i18n.missingKey`, `i18n.missingParameter`,
`categorization.initialNotFound`, `categorization.duplicateName`, `action.unhandled`,
`action.scopedUnavailable`,
`script.evaluationDisabled`, `script.evaluationFailed`.

The following portable conditions report distinct codes at their owning
boundary. Localize visible explanations. Hosts may include diagnostic details
such as an authored path or the unavailable source name.

| Code | Reporting boundary |
| --- | --- |
| `action.conflict` | Button dispatch diagnoses concurrent action and script declarations and gives action precedence. |
| `template.unknownSlot` | A template-engine slot helper is called with a name that is absent from its child registry. |
| `layout.spanClamped` | Horizontal layout limits a span to the effective grid size. |
| `dynamic.invalid` | The overlay adapter reports invalid descriptors, unresolved paths, forbidden lookups, or rejected template expansions at the affected element. |
| `layout.invalidTable` | A TableLayout rejects its grid geometry before displaying recovered cells. |
| `layout.unknownBreakpoint` | The authoring tool identifies the unknown breakpoint key on a direct child of an ordinary HorizontalLayout. |
| `composition.invalidShell` | A composed array rejects resolved authored placement before default-shell recovery. |
| `composition.pagerRestored` | The collection restores a pager inside an otherwise valid shell. |
| `composition.invalidItemActions` | The collection omits an invalid optional item-action placement. |
| `variant.inapplicable` | A portable variant is incompatible with the resolved schema or control kind. |
| `variant.unsupported` | The active renderer registry lacks a requested applicable variant. |
| `dialect.unsupported` | The form or validator host uses a supported fallback for an unsupported data-dialect declaration. |
| `variant.legacySelector` | The authoring tool identifies a removed array presentation selector. |
| `collection.sourceUnavailable` | The collection boundary cannot resolve the named trusted provider or the source is unavailable to the host. |
| `collection.presentationUnavailable` | The host or dispatch boundary cannot provide the required remote collection presentation. |
| `slot.unavailable` | A reserved runtime Slot has no supported placement in this scope. |

**Diagnostics address the author, not the person filling in the form.** A
misconfigured element is not something the user can act on, so a diagnostic is
reported to the author rather than rendered into the form — with the exception
of failures that leave visible content missing, which need an accessible
explanation in place as well.

**A declared diagnostic that nothing emits is worse than none**, because the
condition it names then appears to be handled.

## 22. Runtime state

Runtime interaction state MUST NOT mutate the UI schema: selected category,
current step, accordion and Group expansion, splitter position, pending action
state, focus and hover, and renderer-internal widget state.

Applications may persist runtime state separately. Template-local and
editor-local state MUST NOT become form data.

## 23. Reserved portable names

All option names defined by this specification and its published UI or config
schemas are reserved at their documented scope. The following names also
illustrate reserved element and layout vocabulary.

```text
variant   layout    span      weight    width     height
gridColumns         gap       wrap      minItemWidth
resizable rows      align     justify   collapsible
collapsed showDataIndicator   interpolate
markup    textParams          textParamSpans       initial   responsive
breakpoints
name      size      fullWidth $dynamic  part
$resources          $resourceActions    layoutTemplate    emptyDetail
```

The case-sensitive `jsonformsExtended.` prefix is reserved for portable
action IDs and runtime Slot names in every profile. Enabling an optional
profile makes its supported commands and placements available within their
scope. When a standard command or slot is unavailable, keep it unavailable
and report the applicable diagnostic. Do not resolve it through an
application handler, ordinary named slot, or slot fallback children.

Renderer-specific namespaces MUST NOT redefine these with incompatible
meanings.

## 24. Examples requirement

An example catalogue MUST accompany this model.

Examples MUST use understandable business domains with realistic names,
labels, descriptions, data and constraints. Placeholder identifiers such as
`aProp`, `x` or `z` are not acceptable.

Recommended domains: person and contact records, employee onboarding, customer
profiles, products and orders, appointments, projects and tasks, invoices and
payments, applications and review workflows.

Each example should include a JSON Schema, a UI schema, realistic data,
dictionaries in at least two languages, validation constraints, the expected
renderer behaviour, fallback behaviour, a description of the intended visual
and usability result, and a stable identifier.

The catalogue must cover **multiple representations of the same schema shape**
— an array of choices as tokens, as a multi-select and as automatic checkboxes
— and must include invalid supplied data outside the allowed set.

Maintain a kitchen sink with representative workflows and a grouped companion
index covering the entire catalog. Prefer separate categories for related
presentations when a single form would be overwhelming. Include optional
profiles with explicit host requirements and unsupported-capability feedback.
When adding or changing a feature, update its worked example, companion index
and applicable acceptance cases together. The demo must expose supported
examples through its own native navigation.

**Every specified behaviour carries a worked example.** An example is not
illustration: writing one is how a contract is discovered to be unimplementable,
ambiguous or already broken. An example that cannot be made to work is a
finding about the specification, not a failure of the example.

## 25. Conformance suites

Each implementation MUST test the applicable [portable conformance cases](conformance.md)
in its own language and test framework. The cases define inputs, interactions
and observable outcomes. Link the implementation's test results to the shared
case IDs and record unsupported and unverified requirements alongside them.
[Visual references](visual-references.md) illustrate semantic relationships,
with no pixel matching requirement.
Report restricted path lookup, path templates, text expressions and overlay
CEL evaluation separately. Pin locale, time zone and locale-data version
where relevant. Allow locale-specific spacing or punctuation differences
when checking semantic formatting, while preserving specified precision,
instant and calendar fields. See [review cases](../conformance/review.json).

Current areas: implemented interpolation namespace access and safety;
undefined, null, false, zero and empty behaviour; template escaping and invalid
templates; URL policy; the expression core
subset; Markdown profiles and security; the span formula; mixed sizing;
vertical Auto; wrap and auto-fit; hidden effective children; Spacer sizing and
gaps; splitter initial sizing; variant applicability and fallback;
out-of-domain value preservation; and interpolation capability and fallback.

Cross-adapter overlay resolution and URL substitution vectors remain in the
experimental backlog; the published static release does not certify them.

**Security conformance is REQUIRED**: prototype protection, URL policy,
script-evaluation gating and Markdown sanitization.

## 26. Normative requirements summary

Implementations **MUST**:

- preserve unknown options, extensions and renderer namespaces;
- preserve actual form data rather than substituting valid-looking
  alternatives;
- protect against prototype pollution;
- apply the URL policy to static, dynamic and Markdown URL-bearing values;
- gate string script evaluation;
- sanitize Markdown;
- keep structural fields, `name` and canonical `variant` static in the current
  published static authoring profile; the experimental §11 overlay integrations
  resolve these fields before dispatch;
- keep runtime state out of the UI schema;
- honour effective-visible-child layout semantics;
- provide safe fallbacks;
- provide platform-appropriate accessibility for interactive variants;
- treat visibility as presentation, never as authorization.

Implementations **SHOULD**:

- support applicable canonical variants;
- preserve useful established options;
- reproduce mature renderer enhancements where semantically useful;
- publish renderer behaviour specifications;
- support business-friendly example and conformance coverage.

## 27. Verification before implementation

Verify against the exact targeted core and renderer versions: core type names
and inheritance; rule effects and read-only behaviour; how the `restrict`
policy maps to renderer mutation paths; native option names and testers;
date and time display and save options; supported temporal schema
constraints; native Categorization orientation and stepper encodings;
translator and key conventions and `textParams` integration; tolerance of
unknown `$dynamic`; resolver coverage for nested, detail and generated
schemas; effective-element caching and identity; content-security-policy
behaviour for string script evaluation; the expression dialect and its locale
data; and
Markdown parser and sanitizer behaviour.

**Verify empirically rather than by inference.** Several rules in this
document exist because a plausible reading of an upstream contract turned out
to be wrong in a way that was silent.

## 28. Capability declarations

Each renderer family publishes its supported element types, canonical variants,
formats, options, validator dialect/extensions, runtime integrations and known
limitations. Registration rank and escape-hatch namespaces belong in that
family's documentation. A native runtime can offer an equivalent grid/editor
without claiming exact compatibility with a named web integration.

Report validator coverage independently of renderer schema resolution, visual
editing, and graphical schema authoring coverage. For `unevaluatedProperties`
and `unevaluatedItems`, reuse ordinary validator feedback. The keyword alone
does not define renderer selection, visibility, or mutation controls. See the
[newer-dialect visual support proposal](schema-visual-support-proposal.md#visual-support-for-newer-dialects)
for candidate cases beyond the existing contracts.

The serialized spec and examples do not depend on a selected component library.
Use the chosen UI library's components when it supports the required interaction.
Reuse parsing, paths, state, validation and serialization logic across adapters;
keep component rendering and library-specific props inside their adapters.

## 29. JSON schema artifacts and validation boundary

The common config schema includes the audited core's `readonly` and
`separateReadonlyFromDisabled` settings. Describing a core
setting does not establish renderer support: separate read-only presentation
needs adapter verification.


The schemas in this package use JSON Schema draft-07. Their `$id` values resolve
under the documentation site's `schemas/` path. Register all the schemas by `$id`
for offline validation; no network resolver is required.

### Default data schema dialect

`config.jsonformsExtended.defaultSchemaDialect` sets the validator dialect for
a data schema that omits its root `$schema`. The setting is a form-wide
meta-schema URI. Supported values are `http://json-schema.org/draft-07/schema#`
(the default) and `https://json-schema.org/draft/2020-12/schema` where the
integration supports Draft 2020-12. The standard URIs also accept an omitted
or empty trailing fragment. An unsupported or malformed setting falls back to
Draft-07.

A host-supplied validator takes precedence. Otherwise an explicit root
`$schema` selects the dialect before the configured fallback is considered.
For an unsupported or malformed explicit root declaration, select the latest
dialect supported by the active validator and report `dialect.unsupported`
with the requested and effective dialects. Preserve the authored schema,
including its `$schema`, and data. The effective schema view supplies the
selected declaration to the validator. Its data errors determine form validity
and appear according to the validation mode. The dialect diagnostic is separate
from data errors. `NoValidation` still skips automatic validation. A change
to the effective dialect must refresh validation for the current data. The
setting governs data validation and does not change the UI schema or config
artifact dialect.

[Default schema dialect example](../examples/default-schema-dialect/README.md)

### Package schemas

| Artifact | Validates |
| --- | --- |
| `jsonforms-uischema.schema.json` | Common UI element profile and shared definitions |
| `jsonforms-extended-uischema.schema.json` | Implemented extended UI vocabulary, recursively through layouts and details |
| `jsonforms-config.schema.json` | Common defaults and shared extension configuration |
| `jsonforms-extended-config.schema.json` | Extended configuration and security blocks |
| `example-registry.schema.json` | Named templates and ranked example matches ([evaluation](../examples/README.md#loading-and-validation)) |
| `example.schema.json` | Example catalog entry and host requirements |
| `renderer-manifest.schema.json` | Optional authoring manifest (§20) |
| `jsonforms-scoped-uischema.schema.json` | Scoped UI vocabulary (§§31–32) including dynamic syntax |
| `jsonforms-dynamic-uischema.schema.json` | Separate experimental `$dynamic` descriptor profile (§11); not static v1 conformance |
| `jsonforms-rule.schema.json` | Standalone serialized rules, shared by both UI profiles |

Unknown options and extension namespaces remain open. Known fields retain their
types and constraints. The common UI profile has a closed element vocabulary;
the extended profile accepts unknown types for downstream registries. Acceptance
of an unknown element is not evidence that it will render.

JSON Schema `default` values in these **authoring schemas** are annotations.
Tools must not enable mutation/default assignment while checking an authored UI
schema or config. This is separate from a form validator deliberately applying
defaults to business data under §15.9.

Structural checks cover option shapes, nested UI elements, mutually exclusive
Button action/script fields. The common and extended static UI profiles do not
define `$dynamic` descriptors; the separate experimental schema validates their
syntax. Structural checks cannot prove
that a Control scope resolves, a named category exists, a CSS length is useful,
an expression is safe to execute, a bound is comparable, or a renderer behaves
correctly. Those require semantic and behavioral conformance tests. Neither a
schema nor an editor grants script permissions.

Example data-schema documents are checked against the standard meta-schema
for the effective dialect. The example checker uses Ajv's bundled Draft-07
and Draft 2020-12 meta-schemas. This package does not republish or extend
those meta-schemas.
Custom keyword shapes and behavior belong to the selected validator integration;
standard meta-schema validation does not check those extensions. Applications
using another dialect must select its corresponding validator and meta-schema.

The test suite validates every example's data-schema document, UI schema, config,
registry UI schemas and catalog metadata. Deliberately malformed authoring cases
are enumerated by exact JSON Pointer in `conformance/expected-invalid.json`;
validation must fail at those locations, and the remaining document must pass.
Runtime diagnostics such as an unknown template language can be structurally
valid and are described in each example's walkthrough. Invalid **data** is not an
invalid example: it is often the subject of the example. This package does not
claim renderer conformance or execute scripts embedded in example documents.

## 30. Host, demo and accessibility contracts

The detailed host and demo acceptance requirements are maintained in
[Renderer and demo guide](renderer-and-demo.md).

### 30.1 Host parity and reusable behavior

Framework-native and web-component hosts use the same data/schema semantics,
renderer and cell registries, configuration, locale, validation mode and action
contracts. Switching hosts preserves current data and settings. Web components
install actual component styles in their ShadowRoot and support styled portals,
workers and overlays there. The host's color scheme must follow the selected
mode, including system-mode changes.

#### Web Component registration

A Web Component distribution MUST provide a JavaScript registration API that
accepts a custom element tag name, default host properties, and an optional
`configureRenderers` callback. The callback receives the built-in
renderer entries in dispatch order and returns the complete renderer registry
for that tag. It can keep, add, remove, reorder, or replace entries. An empty
result is valid. Omitting the callback preserves the built-in registry.
Renderer dispatch uses the framework's ordinary tester ranking and tie
behavior. Cell registrations are independent of the renderer registry.
The form's built-in fallback and explicitly configured host capabilities
continue to apply.

The callback is trusted application code and is called once per customized tag
against a read-only snapshot. The registration snapshots its result. Subsequent
changes to the supplied arrays do not affect existing definitions. A customized
tag, the default tag, and other customized tags have independent registries.
Registering an already defined tag returns its existing definition without
reapplying defaults or calling the callback.

Renderer entry types are framework-specific. A renderer that uses framework
hooks, context or reactive lifecycle APIs MUST use the same framework runtime
as the Web Component. A distribution documents the suitable build or import
entry point. A distribution MAY accept a registered custom element tag as an
entry's `renderer`. It documents the JavaScript properties it assigns to that
element. A renderer implemented as a custom element can be built independently
of the wrapper.

UI schemas may select registered types using ordinary renderer dispatch.
Attributes, data and serialized configuration cannot supply or modify renderer
registrations.

Renderers use the underlying UI library's real controls, pickers, dialogs,
menus, tree and split panes when available. A host may adapt a library primitive
for accessibility or the portable behavior; it must preserve the library's
keyboard, focus and theme contracts. Core logic must not require that library.

An integration that offers server rendering and hydration MUST produce valid
accessible control associations in its server markup and preserve them through
hydration. Repeated occurrences of the same scope and independent forms need
distinct control identifiers. Labels, hints and errors resolve within the
owning occurrence. Hydration preserves the rendered controls and their ability
to edit data; it must not require duplicate global identifiers.

### 30.2 Demo workspace

A demo exposes the example, live data, schema, UI schema, registered UI schemas,
translations and config. JSON editors have Reload and Apply actions; invalid
JSON leaves the active model intact. Apply updates only the edited property.
Reload restores the example asset in the editor and does not apply it implicitly.

The desktop form/data view starts near 75%/25% and uses resizable panes that can
make either side larger. Keep usable minimum sizes and keyboard resizing where
available. RTL reverses the inline direction; narrow screens can stack panes.
Form-only mode hides demo chrome while retaining data, theme, locale, validation
and configuration. Exiting restores the previous workspace.

Expose light/dark/system, LTR/RTL, locale, readonly, validation mode, restrict
(default true), description visibility and required-marker settings. Distinguish
component-library settings from portable config. Example selection has stable
links and groups related features. Display the current validation error count;
keep schema errors, additional errors and pending analysis distinguishable.

### 30.3 Accessibility and testing

Every interactive element is keyboard reachable with a visible focus indicator.
Icon actions have localized names; tooltips also work on focus and supplement
those names. Dialogs manage focus and restore it to a surviving trigger.
Disclosure, selection, disabled, required and error state are exposed through
appropriate platform semantics. Color alone never carries validity or state.

Light and dark modes cover controls, overlays, editors, validation and icons.
Use logical inline layout in RTL; data and schema paths are unchanged.

Test integration through the complete renderer registry where dispatch can
compete. Cover typed values, restrictions, readonly/hidden behavior, empty versus
absent values, localization, pending edits, external updates and target identity.
Verify scalar controls and table cells through their respective registries.
Test JSON shapes and emitted values rather than snapshots of a library's internal
markup. Build packages, demos and web components separately; test representative
light/dark, RTL, narrow-screen and ShadowRoot behavior where applicable.

## 31. Scoped renderer composition

Sections 31–33 define optional profiles. A claim covers the selected
profile and its dependencies. These profiles leave ordinary selection in
place for forms that do not request them. Validate scoped composition and
resource binding syntax with
[the scoped schema](../schemas/jsonforms-scoped-uischema.schema.json).
Remote collections use the extended UI schema and the host contract in §33.
The following rules also apply after resolving registered UI schemas.
Report missing capabilities before enabling a form that depends on them.

### 31.1 Ownership and standard actions

Use the §3 context at each logical renderer occurrence. Keep the root schema,
root data, registry, locale, validation and inherited access through delegated
dispatch. Bind a child to the actual local schema, lossless data path and
current occurrence. Independent forms start a fresh scope. Preserve occurrence
identity through known moves, even for equal values. Ambiguous replacement
invalidates the old target, subscriptions, pending edits and confirmations.
Equal JSON values alone cannot establish occurrence identity or continuation of
a pending destructive command after a host replacement.
A remounted component or a reused source index cannot establish identity.
Internal renderer markers MUST carry trusted runtime-owned provenance. Authored
element types and occurrence strings cannot establish this provenance. A marker
that is no longer active may transiently remain during reconciliation, but it
MUST NOT render former item content, acquire resource subscriptions or execute
commands. Retiring such a marker must not be reported as an unsupported authored
element.

The §23 reservation covers explicit
actions, §14 name fallback, script calls and semantic events. Use §14 dispatch
with a trusted originating occurrence supplied by the runtime. Keep Button
`params`, pending, duplicate activation and error semantics. Hosts may deny a
command. Never route a reserved command to an arbitrary host handler.

Resolve at the nearest owner of that family, including a disabled collection
or pager. An ordinary array presentation is a boundary for array and collection
pagination commands, including in row and item details. If that presentation
has no scoped command for the request, the command is unavailable there.
An item command additionally requires a live item of that owner.
A missing owner, unknown command, unsupported operation, disposed target or
denial disables execution and produces an author diagnostic. Never continue
at an outer owner. No authored path, element, DOM reference or parameter can
select an occurrence. Recheck availability, current target and permissions at
execution and after asynchronous work. Enforce §§14–15 including confirmation,
repair, bounds and read-only semantics even for calls without a visible Button.

| Suffix after the reserved prefix | Operation |
| --- | --- |
| `array.add` | Append using the normal item initialization and reveal rules. |
| `array.remove` | Remove the originating item. |
| `array.moveUp`, `array.moveDown` | Move one place in source order. Disable at the respective end or under view sorting/filtering. |
| `pagination.first`, `pagination.previous`, `pagination.next`, `pagination.last` | Navigate the owning collection, without mutating data. Disable unavailable directions. |

The scoped metadata capability is optional. A renderer may expose read-only `renderer` to §11 with explicit host projection.
Use `collection.count` for the authorized collection length, `item.index` for
the zero-based source index, `item.visibleIndex` for the zero-based position on
the current page, and `item.first` and `item.last` for source boundaries.
`pagination.page` is zero-based, `pageSize` and `pageCount` are counts.
`actions` maps exact full IDs to `available` (provided in this scope) and
`enabled` (currently executable) booleans. Omit inapplicable or unauthorized
metadata. Reuse §11 `item` for the value. Resolve parents and children against
a coherent revision. No overlay evaluator is required for actions or layout.

### 31.2 Composed Array

Use [the customer example](../examples/composed-array/README.md) when the
same editable detail should fill multiple columns with author-placed actions.
Select `options.variant: "composed"` on a homogeneous array Control. It wins
over automatic table, choice or expandable selection. Tuple positions and
specialized file arrays retain their own editors. Diagnose incompatible or
unsupported requests and use normal selection without the composed options.
Use a single `options.variant` for the requested array presentation. Preserve
existing detail lookup and automatic selection when no applicable variant is
selected. An applicable explicit table or expandable request takes precedence
over automatic finite-choice checkboxes.

Use §18.6 `options.detail` for each item and `options.layoutTemplate` for
one collection shell. The latter is a UI element, including a named Template.
Bind the shell to the collection. Dispatch each detail against its item,
including primitive root scope `#` and nested arrays. The default shell
presents a vertical sequence, ordinary permitted collection and item actions,
empty feedback and a pager below. An explicit shell owns action placement.
It gets no implicit Add, Remove or move buttons. Use §14 Buttons, including
in Group regions. In an explicit shell's item details, standard item actions
appear only at an authored `array.itemActions` slot or as explicit Buttons.
Existing disable flags and mutation guards still apply. Composed arrays require
`showSortButtons: true` for both explicit Move Buttons and generated move
actions. When false or omitted, an explicit Move Button cannot reorder the
collection.

### 31.3 Runtime Slots

Only a reserved `Slot.name` selects a runtime region. Unprefixed names
including `items` use §13.4. Lowercase `slot` still assigns immediate-parent
placement. Resolve ordinary Templates within the owner, then expand runtime
regions in authored order before allocating layout. Guard cycles and bound
expansion. Never substitute ordinary fallback children or search ancestors for
an empty, unknown or unavailable reserved region.

| Suffix | Placement and result |
| --- | --- |
| `array.items` | Exactly once per explicit shell. Emit one sibling per visible source item in order, including zero siblings. |
| `array.empty` | At most once per shell. When the array is absent or empty, dispatch `options.emptyDetail` in collection context or show localized empty feedback. |
| `array.itemActions` | At most once per item detail. Place the default permitted item actions here instead of duplicating them. |
| `pagination.controls` | Zero or more per shell, all sharing one pager state. Emit nothing when paging is disabled. |

Default and authored action placements MUST preserve separate operable hit
targets for the item editor and each item action at supported viewport sizes.
Allow the action group to reflow or use the target platform's accessible
overflow pattern when horizontal space is limited. Give short labels enough
width to remain readable without splitting words into individual letters.
A physical pointer or touch activation of a
visible action MUST dispatch the same command and item identity as its keyboard
or accessibility activation.

A parent of `array.items` MUST accept a sequence. The standard sequence
destinations are an ordinary VerticalLayout or HorizontalLayout body, a Group
body, and a Category body. A splitter in either orientation is ineligible,
as are the effective Group cover, header and footer regions. Custom layout
parents can explicitly declare that they can accept the sequence. Resolve
§8.1 placement before expanding the sequence. Never wrap the sequence into
a single grid cell.
Runtime Slot `options.layout` overrides the resolved fragment-root sizing.
A valid Slot mode replaces the inherited mode on the immediate parent's main
axis. Valid cross-axis sizes and constraints merge by property. Responsive
overrides merge by breakpoint name, applying the same mode and field rules
when both sides define a name. Invalid values leave inherited sizing intact.
Do not mutate registered details or change ordinary Slot sizing. Diagnose invalid parent,
wrong scope, unknown reserved name, cycle or wrong cardinality. Recover with
the default shell for an invalid shell and omit invalid optional item placements
without duplicating editors. Check required placement in the resolved authored
shell before filtering by visibility. Re-evaluate placement when the authored
structure changes. A visibility rule on the items Slot or an ancestor of that
Slot hides the item region without invalidating the shell. While the items
region is hidden, keep the authored shell and continue to apply ordinary
visibility and permission rules to independently authored content and actions.
Do not restore item editors, insert default actions, or treat a populated
collection as empty. A visibility rule that hides the array Control hides the
whole shell. Invalid collection data uses §19 repair, never the empty state.

Resolve pagination according to §18.21.1. Count items independently
of columns. Preserve absolute paths, validation, drafts, page reconciliation
and reveal behavior. While the item region is hidden, suppress all pagers for
that collection, including authored pagination regions and Buttons for that
collection's paging commands elsewhere in the shell. Those commands are
unavailable while the region is hidden. Other authored content and actions
continue to follow their own rules.
Retain the current page and reconcile it with the current item count when the
region returns. Hiding or showing the region does not itself write data.
If the items region is visible and pagination is enabled without a reachable
pager, diagnose and restore the standard pager. Keep the same pager placement through
empty, single-page and multi-page results (§18.21.1). Read-only
users must still reach every page by keyboard or equivalent platform input.

### 31.4 Optional object and tuple regions

These are separate capabilities. In object `options.detail`, a single
`jsonformsExtended.object.additionalProperties` places the existing dynamic
entry section, including pattern entries. In tuple `options.detail`, a single
`jsonformsExtended.tuple.additionalItems` places the trailing section. Append
`.pagination` to the respective Slot name to place its pager separately,
sharing state. Without that pager placement keep the section's own pager.
Only a successful section placement suppresses its default position. On
missing, invalid or duplicate placement use the existing section exactly once.
Keep `additionalProperties.pagination` and `additionalItems.pagination`.

Preserve the ordinary entry editor, all matching schemas, literal key and
name-entry flow. A declared key matching a pattern still appears once.
`jsonformsExtended.object.addProperty`, `.renameProperty` and `.removeProperty`
use that flow and its existing constraints, with rename and remove scoped to
the live property. Reject collisions. Preserve value and reselect its editor
after rename. Keep fixed tuple scopes per dialect, outside trailing pagination.
Tail actions use array commands with absolute indices and cannot cross into
the fixed prefix. Preserve correction of imported invalid entries. These
regions grant no new evaluated-property or dialect support.

## 32. External resources

Use §3 `external` for data already supplied by the host. Use a resource for
an authorized read whose inputs, loading state or lifetime follow the form.
A directory picker illustrates the difference. A form stores the reviewer's
ID, while a provider supplies current choices. No provider mutates schema
enums, form data or the submitted collection. The [invoice reviewer](../examples/resource-reviewer/README.md)
uses a fixture-specific renderer contract. There is no universal item shape,
network client or additional Control type.

### 32.1 Declaration and lifetime

On any UI element, `$resources` maps nonblank literal aliases to declarations.
Each requires a nonblank virtual `source` registered by the host. Optional
`params` maps names to §11 JSON values or descriptors. Wrap descriptor-shaped
data with `literal`. The scoped authoring schema checks the same declarations
inside inline details, row and cell details, choice contents, templates and
array shells. Keep choice data and vendor extension payloads opaque to UI-tree traversal.
For example a team picker can declare the following element field.

```json
{
  "$resources": {
    "users": {
      "source": "workflow.assignees",
      "params": { "groupId": { "bind": "data.groupId" } }
    }
  }
}
```

Require `config.jsonformsExtended.resources.enabled: true` (default false)
and trusted host registration, principal authorization and form permission.
For declarative overlay consumption require §11 activation as well. An
overlay-only consumer with overlays off issues no queries. Hosts may separately
register direct snapshot consumers without overlays. No flag grants trust.
Disabled capabilities leave the static UI and issue no requests.

Bind at the declaring occurrence and inherit through its descendants. Siblings
are independent. Resolve the nearest alias. Reject duplicate declarations
before map conversion where possible. A protected alias cannot be shadowed.
Any rejected local declaration blocks that name, even when an ancestor has
an authorized result. Repeated items have separate logical bindings under
§31.1, independently of any shared cache.

Activate when the owner is logically active and visible. Hidden controls,
inactive categories, unused templates and off-page items start no default
requests. A host may explicitly declare authorized prefetch or lazy opening.
Deactivation releases observation and cancels unneeded work. Disposal also
invalidates command targets. Track a generation per binding. Ignore every
obsolete completion, including an earlier A after A → B → A. Never depend on
transport cancellation alone.

Evaluate parameters from permitted §11 roots and independently permitted
renderer metadata. Forbid resource dependencies, including indirect reads,
aliases and feedback through effective UI. Missing required input leaves
the binding idle. Omit missing optional parameters. Explicit null is a value.
Invalid inputs or evaluation errors diagnose and fail before transport.
Provider contracts define types, ranges, permitted transmission and results.
Reevaluate only affected inputs. Compare JSON structurally, disregarding
object member order. Equal inputs in the same authorization and host context
reuse the query. Partition by resolved source and revision, parameters,
tenant, principal, permissions and all result-affecting context. Changing
identity clears prior results before any new publication. Cache sharing never
shares interaction parameters, command targets or authorization.

### 32.2 Atomic snapshots

The authorized provider exposes observation, cancellation and disposal.
Publish a coherent JSON snapshot per transition. All five fields are required.
`data` is JSON, always null when `hasData` is false. A present error contains
a safe string `message` and optional string `code` only.

| Transition | status | hasData | isFetching | error |
| --- | --- | --- | --- | --- |
| Inactive or missing required input | idle | false | false | null |
| First load or retry without data | pending | false | true | null |
| Success, including null | success | true | false | null |
| Refresh or retry with usable data | success | true | true | null |
| Failure without data or authorization denial | error | false | false | sanitized error |
| Refresh failure, same authorized query | success | true | false | sanitized error |

When the provider cancels the current request while its consumer, query and
authorization remain active and unchanged, restore the last settled snapshot
for that authorized query, or idle if none exists. Clear fetching and any
loading-more state. A cancelled refresh retains prior data. A cancelled retry
restores the prior sanitized error. Keep applicable refresh or retry commands
usable and preserve the form data. A superseded request's cancellation cannot
end a newer request, restore obsolete choices or reactivate a disposed
consumer. Revocation immediately removes data and invalidates affected caches,
requests and commands. Never retain data on denial. Reactivation may restore
only currently authorized results. Keep user feedback separate from author
diagnostics. Exclude credentials, raw responses, internal URLs, stack traces
and unnecessary personal data from snapshots, messages and logs.

### 32.3 Binding and target policy

For authorized consumers extend §11.3 with read-only `resources`, keyed by
alias. Where qualified views are offered, `context.resources` and
`context.renderer` MUST use exactly the same projection, provenance,
shadowing and revision as shorthand. This adds no general overlay context
root. Label parameters require §9 and explicit host member permission.
Never expose handles or initiate work by reading a value. Preserve §11
fallback on missing aliases. Guard data with `hasData`, as in the
[ordered rules](../examples/resource-reviewer/uischema.json). Empty lists
apply. Validate a successful null against the actual target. On failure
diagnose and retain this evaluation's accumulated fallback.

In these profiles no overlay may add, replace or remove `$resources` or
`$resourceActions`, even via ancestor replacement. This restriction and
the following rules take precedence over §11.4. Allow resource-dependent
writes only to exact, typed, data-only paths declared by the trusted
selected renderer and allowed by the host. Apply the check to values,
conditions, aliases, indirect expressions and aggregate replacements.
Treat uncertain dependencies as resource-derived. Reject whole-option
replacement, selection inputs, type, scope, elements, detail, shell, templates,
executable text, action IDs, security and mutation policy. A declared path
used by a tester cannot be an allowed target. Keep provider strings inert
through rendering. Update in place without discarding drafts. No resource
result or option change automatically clears a saved selection.

### 32.4 Optional interactions

The [resource interactions example](../examples/resource-interactions/README.md) shows optional
search, accumulation and numbered page navigation in separate categories.
Use §31.1 dispatch without requiring composition. Buttons use top-level
`params`, for example
`{"type":"Button","action":"jsonformsExtended.resource.refresh","params":{"resource":"users"}}`.
The optional `$resourceActions` field maps a renderer's documented semantic
events to commands. An items-only renderer cannot promise remote search.

```json
{
  "$resourceActions": {
    "searchChange": {
      "resource": "users",
      "command": "setParams",
      "args": { "query": { "bind": "event.query" } }
    },
    "endReached": { "resource": "users", "command": "loadMore" }
  }
}
```

Resolve the static `resource` alias at the trusted origin. Evaluate optional
`args` like parameters with the validated JSON `event` root available only
during that invocation. Map to `jsonformsExtended.resource.<command>` with
Button-equivalent `params` containing `resource` and optional nested `args`.
Validate arguments and reauthorize each invocation. Reject unavailable,
stale and unknown targets without host or ancestor fallback.

- `refresh` reloads the current query. `retry` repeats a failed operation.
- `setParams` patches only provider-approved interaction inputs. Never
  overwrite host or declarative inputs. Debounce search as declared by the
  provider, with latest query winning independently of Button pending state.
- `loadMore` serializes or deduplicates appends. Retain the loaded choices during
  an append. Retry a failed append at the same target page or cursor. Cancellation
  restores the last settled cursor along with its snapshot, so a later command
  can request the uncommitted page. Reset accumulation on query change. Providers
  own cursor, ordering and duplicate handling.

Providers may expose `hasMore`, `isLoadingMore` and nonnegative `total`
(unknown means omitted or null). Document accumulation versus page replacement.
Numbered navigation may use §31.1 pagination commands with explicit
`params.resource`. Disable unsupported directions, including last for an
unknown cursor end. Never guess totals. Read-only presentation may allow
authorized navigation and search. For selections outside the page, hydrate
by a separate authorized ID lookup or retain the saved ID visibly. Backend
submission authorization remains independent.

Keep interaction state with the active declaring occurrence and its authorized
query. Committing a choice and receiving the host's acknowledgement MUST
preserve the current page, search input and accumulation when the declaration,
provider identity, authorization and effective inputs remain unchanged.
Recomputing equivalent form configuration during this acknowledgement does not
create a new provider session or require a new request. Relevant input or
authorization changes retain their normal invalidation behavior.

### 32.5 Transport boundary

The host maps virtual sources to providers or independently administered
registry entries. Require timeouts, bounded concurrency, retries, request
budgets per form, response size limits and result validation. No remote
mutations. A trusted provider may optionally support managed connection-relative
locations. Direct URLs require a separate grant. Both are off by default,
regardless of parameter spelling, template trust or §12 URL policy.

Before cache exposure or transport, validate and authorize the normalized
destination, scheme, origin, port, path, method and outgoing parameters.
Default to HTTPS and GET. Reject ambiguous encodings, userinfo, traversal
and absolute or network-path escapes from managed connections. Encode each
component. Attach destination-specific credentials and CSRF handling only
in the host. Disable redirects unless every hop can be authorized before
following. Use a trusted gateway where a client cannot enforce policy.
Server/native hosts must constrain actual connections, DNS changes, proxies
and private, link-local and metadata destinations, allowing only explicitly
approved internal services. Browser CORS and CSP confer no authorization.
Denied operations issue no request and expose no cached data. See the
[OWASP SSRF guidance](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html).

## 33. Remote collections

### 33.1 Paged browsing profile

An array `Control` or `ListWithDetail` with `options.dataSource` reads pages through a host
provider in this optional profile. The declaration requires remote semantics
for that collection. A host that loads a form containing such a collection
MUST verify that the selected renderer registry supports the requested remote
presentation before mounting the dependent form. Check registered or
dynamically resolved details when they become effective and before dispatch.
When support is absent or unknown, show an accessible unavailable state
without mounting a local editor for the collection, requesting a page or
writing form data. The host can determine support from its trusted integration
or a registry capability declaration it trusts.

A renderer outside this profile may ignore `dataSource` if invoked directly.
The guarantee applies to forms opened through a host that performs the
compatibility check. Provider registration is a separate check in a supported
registry. It authorizes browsing for the named source subject to the provider's
access checks. No additional serialized opt-in is required.

The Control's scope resolves to a homogeneous array schema. A standalone
browse view can use an array as its root schema with scope `#` and empty
local data. A nested view scopes to an array property and may omit the
optional property from the owning document. The item schema describes the
columns and labels. The host validates the actual document,
including genuine local arrays and any required properties. Browse rows are
query state and MUST stay outside the owning form document, its change events
and its validation. A renderer may adapt a page into an isolated read-only
presentation with validation disabled.
A projected row does not undergo full record validation.

Apply the same array presentation selection as for the local schema and UI
schema (§5.3a), including explicit choices. A plain flat object array uses the
table, while a structurally nested object array uses the expandable detail
presentation unless the author overrides it. Reuse the selected presentation,
including its cells, detail layout and pagination placement, in read-only
mode. Hide built-in Add, Delete,
move, and mutation-only selection controls when remote mutations are
unavailable. Preserve navigation used to inspect records, such as selecting
a record in ListWithDetail. Disable local pagination and
operations that would sort or filter only the loaded page. A renderer without
support for the selected presentation or scope must display an unavailable
state and issue no request or local mutation. Tuples and other specialized
array editors retain their own data semantics. Omitting `dataSource` retains
ordinary array behavior.

Set `options.dataSource` to a nonblank virtual source name or an object with a
nonblank `source` member. Both forms denote the same source. The object form
accepts only `source`. The host supplies
a trusted registration independently of the UI schema. A declaration without
a matching trusted registration makes no request and shows an unavailable
state. Providers own access checks on every read. Names identify registrations,
never network addresses. Existing resource declarations grant no collection
capability.

For a table, `options.columnDefs` selects display fields by literal field name.
A provider can recommend columns for a host-generated browser. Do not expose
undeclared or unauthorized fields by enumerating an arbitrary row object.
For paged browsing, `options.pagination.pageSize` sets the requested positive
integer size, with the default from §18.21.1. `pagination: false` disables
local pagination only. Remote browsing still uses the provider's pages.
A host and provider may impose a smaller
limit. Pages are numbered internally from zero. The provider returns stable,
unique record IDs, projected data and a Boolean indicating whether a next page
exists. A total is optional. Never infer a total from the number of loaded rows.
Use the existing pager appearance. When the provider omits a total, show the
current page and available navigation without a final page number.
In a composed collection, authored pagination Buttons and the pager Slot
use the same provider page and pending state. These navigation commands
are available in read-only browsing. First and Previous require an earlier
page, Next requires the provider's next-page flag, and Last requires a
known later final page. Keep unavailable directions disabled.

Request the first page when the view is mounted and visible, and request a new
page through its pager. Display loading, empty and retryable failure states.
After the first successful load, preserve the mounted header and navigation
during page requests. Keep the last successful page visible until replacement
rows arrive, and prevent overlapping navigation while the request is pending.
When the requested page size changes on the same source, request its first
page using the new size. Keep the previous page's rows, record IDs and pager
summary together until the replacement arrives. Retry a failed replacement
with the new page size.
If a provider cancels the current request while its view is still active,
settle the loading state and allow Retry for that page, retaining any
last successful page.
Publish the new page number, rows, and provider record IDs together. When
the renderer adapts pages into a separate form state, retain the displayed
page and its pending state until the new rows are available there. Actions
must operate on the displayed page only.
On deactivation or replacement abort obsolete reads and ignore their results,
including when the provider cannot abort. On replacement, retire the previous
source's rows and actions immediately, even while the new source loads.
When a host changes registrations, apply that lifetime change only to the
affected sources. A retained registration keeps its current page, pending
read, and record inspection.
Expose keyboard-accessible navigation inside the collection boundary. Keep
selection and navigation independent of the parent document path. Tie an
open detail or expanded row to the provider's record ID. When that record
is absent from the current page, do not show another record as selected or
expanded because it has the same position or displayed value. If the
renderer retains the inspection state across pages, restore it only for the
same record ID and use that page's current row data. See the
[Companies example](../examples/remote-collection/README.md).

Hosts may opt in to opening separate Add and Edit forms from a supported
browse presentation. Add opens the registered create form with new-record
data. When persistence assigns the identifier, omit that field from the
create form. Edit uses the registered edit form and loads the complete record
using the stable provider ID. The edit form may display the ID as read-only.
The host retains the original ID for the update and refreshes the collection
after a successful save. A form closed without saving leaves the current
page in place. If the operation fails, show a failure message, keep the
current page, and let the user invoke the operation again when permitted.
Keep actions unavailable while an operation is pending, while the visible
page is being replaced, when the host has not registered them, or when
the collection is disabled. Authorization and form resolution are host
responsibilities.

Transport, mutation protocols, parent bindings, coordinated saves, computed
columns and server-side sorting and filtering require the corresponding
contracts and adapter evidence.

## Appendix A. Proposals outside v1 conformance

### A.1 Timezone conversion and selector design

`timezone`, `saveTimezone`, `showTimezoneSelector` and `timezoneChangeMode` remain
proposals. They are not finalized portable options, and permissive schemas must
not be read as promising their implementation. A future profile must settle
source-zone interpretation, fixed-offset syntax and range, daylight-saving gaps
and ambiguities, reference dates for time-only named-zone conversion, selector
versus display/storage precedence, draft cancellation and external replacement.

Display conversion preserves the stored instant; changing an offset while
keeping wall-clock fields changes the represented instant. These are distinct
operations. Date-only values remain calendar dates. Format token `Z` emits an
offset; `[Z]` is a literal and cannot safely label a non-UTC clock as UTC.
Opening, displaying or changing locale must never rewrite incoming values.

### A.2 Capability support versus target requirements

The experimental dynamic overlay profile still requires cross-adapter design
discussion and refinement before portable conformance. Structured diagnostics, complete pending-validity
integration and universal container pre-touch filtering remain implementation
work tracked in [TODO.md](todo.md). They are not claims of current support.
A reference implementation may support only part of them. Implementations must
publish limitations rather than treating a schema definition or a worked example
as proof of runtime support. The optional §32 binding uses §11 without promoting arbitrary overlays to static conformance. Resource graphs, remote mutation, generic event routing, custom property-entry wrappers and a portable HTTP request language remain outside these profiles.

## Appendix B. Accepted supplemental contracts

These sections supplement the model and renderer requirements above. They are
accepted contracts, subject to capability declarations and documented platform
limits; they are not the proposals in Appendix A. Existing section anchors remain
stable for links from examples and implementation guides.

### Array panel collapsing

All array presentations (table, expandable items, list with detail, and AG Grid)
support `options.collapsible` and `options.collapsed`, with the same meaning as
Group. Both default to false. UI options override namespaced config. `collapsed` sets the initial state and resynchronizes only when its
effective value changes. Without `collapsible`, the body is always visible.

Collapse hides the array body, preserving mounted editors, data, selection,
sorting and item expansion. The header, validation indicator and actions remain
visible. A keyboard-accessible toggle exposes `aria-expanded` and `aria-controls`.
Expandable item forms also use `collapsed` to initialize their item expansion. Outer-panel and item expansion are separate runtime states; toggling one does not toggle the other. `collapseNewItems` controls newly added items.
Changing form data must not reset panel expansion.

### Kitchen-sink integration example

The [job-application kitchen sink](../examples/kitchen-sink/README.md) combines
shared controls, normal tables, AG Grid and detail editors with English/Bulgarian
authoring catalogs. It includes valid and deliberately invalid data fixtures.
Phone validation is an explicit international syntax pattern; it does not prove
reachability. Standard email/date/time format validation must be enabled by the
host. Its root layout opts into conditional work-location and relocation fields;
employment cards, skills chips, language selection, adornments and live translated
summaries demonstrate additional portable contracts. Review tools adds composed arrays, scoped pagination and actions, a mock external resource, an invalid imported choice and optional ICU localization. The grouped companion showcase keeps all focused fixtures available in independent forms. A separate Demo guide tab
identifies what to try while applicant-facing captions stay business-oriented.
Named substitution and slot markers require host styling for a visible effect.
See the example for component coverage, adapter limits and library-locale requirements.


### Direct errors on arrays and objects

Normal tables and AG Grid MUST use the same array feedback semantics. Show
translated errors belonging to the array itself (such as minItems, maxItems,
and uniqueItems) first. Below those messages, show a localized notice that
items contain errors. Show the child-error count only when
`showValidationIndicatorCount` is explicitly enabled through the applicable UI
options or configuration; the default notice has no count. This notice helps
users discover errors hidden by pagination. Keep the hover tooltip brief.
Activation may open the structured summary described in §15; apply the same
visibility rules to its entries. Keep navigation to the first invalid item.

Object feedback MUST include only errors belonging to the object itself, without
a child-error notice or count. A required-property error belongs to the missing
property when an active field can present it. If no such field exists, surface
the missing-property message at the owning object. When the object's
resolved detail is a Group, place its direct-error indicator beside the group
title. For a detail without a group header (such as VerticalLayout), place direct
error messages above the fields in the error color. This object feedback is
separate from independently configured validation indicators on other layout
sections. Local field tooltips continue to show their translated validation
messages without a path prefix.

Implementations SHOULD reuse the validation path index and memoize direct-error
formatting. Child summaries need only presence unless counts are requested; they
should not translate or format all descendant errors. Equivalent implementations
with better performance or correctness may be used.


#### Validation in Additional Properties and Additional Items

Errors must be discoverable inside the form, not only in a host's data or demo
panel. Use the established error icon, error color, translated messages and
accessible tooltip behavior. A schema validation error remains part of form
validity; a rejected local operation that preserves valid data remains local
operation feedback as described in the File control section.

**Additional Properties:** show `additionalProperties` rejections beside the
section heading. Use the authored `additionalProperties.title` or the localized
“Additional properties” fallback. Name each offending property and display its translated
validation message. Match these errors to the owning object's validation path;
do not treat them as errors on an unrelated declared field. Preserve literal
property names, including names containing dots or slashes. Show validation of
an individual property's value on its editor. Removing or validly renaming a
rejected property clears the corresponding feedback after validation. Keep
invalid existing properties visible and correctable without silently deleting
them. An error at the object path, such as `minProperties`, remains object-level
feedback under the rules above.

**Additional Items:** distinguish constraints on the whole tuple from errors in
an individual trailing item. Errors such as `minItems`, `maxItems`, `uniqueItems`,
and a forbidden tail (`additionalItems: false` in the supported positional
schema dialect) belong to the tuple as a whole. Show their actual translated
messages at the tuple boundary; do not arbitrarily assign them to one trailing
item or repeat them on every item. A forbidden-tail message SHOULD also be
available beside the Additional Items heading, where corrective removal is
available. A constraint involving both fixed and trailing positions must retain
its tuple-wide meaning.

Errors on a specific item belong on that item's editor. When Additional Items
is paginated, its heading SHOULD include a localized notice that trailing items
contain errors, including those on other pages. Include a count only when
`showValidationIndicatorCount` is enabled; omit fixed-prefix errors from this
tail notice. Navigation should reveal the first invalid trailing item. Keep
errors for omitted tuple positions discoverable at the tuple boundary.

These are presentation requirements and recommendations, not a requirement to
rescan or format all validation errors on every render. Reuse indexed validation
results, format tooltip details on demand, and preserve validation-mode filtering.
The Additional Items header notice and navigation describe the intended behavior;
host implementations may still need to add them even when tuple-level messages
and item-level validation are already supported.


#### Property-name validation and rename drafts

A `propertyNames` violation MUST be associated with the offending property name,
not its value editor or an unqualified message at the object boundary. For example,
`propertyNames: { "pattern": "^sensor-", "minLength": 9 }` rejects `sensor-x`.
Show an error indicator beside that name, with the translated length constraint
in its tooltip. A name error must not imply that the numeric sensor value is
invalid. When the validator supplies both a specific constraint error and the
wrapper “property name is invalid”, prefer the specific explanation and avoid
repeating the wrapper. Preserve key identity for empty and special-character names.

Add and Rename MUST check the full applicable property-name schema, including
length, pattern, enum, composition, and references supported by the validator.
Checking only a pattern is insufficient. An unchanged existing invalid name
must still display its validation error when the rename dialog opens. A proposed
invalid name must show localized feedback beside the rename input and must not
be silently accepted. Associate visible Add and Rename draft feedback with
the corresponding name input in the platform accessibility representation.
Do not mark the saved property's value editor invalid for a rejected name.
The same requirements apply when Rename is inline in a
mixed-value tree. Keep the rejected draft available for correction.
When a mixed-value tree allows sibling changes with an inline Rename still
open, keep the draft with its retained object member across row position
changes. Recheck the member and name against the current object on
confirmation. Explicit document replacement still retires the draft.
Duplicate-name checks must allow retaining the current
name without bypassing its schema constraints. Preserve the original property
and value until a valid rename is committed; cancellation must not mutate data.

Name validation must not depend on whether a host explicitly supplies a validator.
Use the host validator where available, or an equivalent supported validator;
do not silently weaken length or other supported constraints to pattern-only
checks. Keep name errors distinct from `additionalProperties` rejection and from
validation errors in the property's value.


#### Object titles and layout boundaries

A bound object Control represents a data boundary. A VerticalLayout arranging
controls with scopes such as `#/properties/object/properties/field` does not
itself establish an object boundary.

Preserve the resolved detail UI schema: do not replace an explicitly authored or
registered Group with VerticalLayout. Preserve its title, i18n, rules, nested
Groups and layout behavior. Generated nested object details may use Group;
generated root details may use VerticalLayout. Render the object's resolved
title once and respect explicit title suppression.

A bound nested object SHOULD have one visual boundary containing both static
fields and Additional Properties. When its resolved detail is a Group, that
Group supplies the boundary; place the dynamic-property section within it rather
than adding an enclosing object frame. With other detail layouts, the object
renderer may supply the single boundary. Additional Properties inside an object
boundary SHOULD use spacing and share that boundary. Label the name-entry
field with “Property name” and show the Add action beside it. The label stays
visible while the draft contains text, including during validation. A floating
or separate label works with the renderer’s native field style. Show a single
section heading when `additionalProperties.title` supplies a nonempty title or
when the section presents `additionalProperties` rejection feedback. Otherwise
omit the generic section heading and give the name-entry field the available
width beside Add. Independently authored nested Groups keep their own boundaries.

For a dynamic-only object, omit the empty static-fields region, but retain the
object boundary and its title when present. An untitled object still represents
a bound object; a plain VerticalLayout remains unframed. Direct object errors
belong beside its title, or above its content when there is no title.

The Object control example compares titled and explicitly untitled objects for
static-only, dynamic-only, and mixed property schemas in separate feature tabs.
This rule supersedes earlier guidance to unwrap outer object Groups.


### Choice cards

A Control with `options.format: "cards"` selects the choice-card renderer (rank
21) when its resolved schema has `enum` or `oneOf`. Without this explicit format,
normal renderer selection applies. Selection MUST NOT depend on current data
validity or availability of images. An enum takes precedence if both occur.

An enum or a oneOf made entirely of const branches selects a value, retaining its
JSON type and using structural equality. Other oneOf schemas select a branch.
`options.choices` optionally customizes entries; omitted entries use generated
value labels or branch titles. An entry identifies exactly one `value` (value
mode) or zero-based `branch` (branch mode), with optional `label`, `i18n`,
`disabled`, `content`, `selectedContent`, and `detail`. Entries MUST identify
existing choices without duplicate identifiers. The i18n prefix resolves
`<prefix>.label`, falling back to label and then the generated label. Without
an explicit entry prefix, use `<control-prefix>.choices.<index>.label`.

Card content permits Label (including supported markup), ImageView, and nested
VerticalLayout/HorizontalLayout elements. Inputs, links, buttons and executable
templates MUST NOT be placed inside cards. Unsupported content falls back to the
choice label. Existing translation, markup sanitization and image URL policies
apply, including host opt-in for image data URLs. A textual label remains visible
and supplies the accessible name even if an image is blocked or cannot load.

The whole card selects its radio. Native or equivalent radio-group keyboard,
focus, disabled, and accessible-name behavior is required. Selection MUST remain
visible independently of image changes, using a distinct selected border. The radio circle is visually hidden by default; `options.showRadio: true`
shows it. Hiding the circle MUST preserve radio semantics, keyboard interaction,
and a visible focus outline on the whole card. `selectedContent` replaces content when selected; if only one is given,
use it for both states. A disabled choice cannot be selected by interaction.

For schema branches, `choices[].detail` accepts an inline UI schema or the
string modes of §18.6. Resolve an authored card detail in place of the
control's detail option before looking up registrations. If the card omits
detail, apply the control's normal branch-detail resolution. Inline scopes
are relative to the controlled value. Inline layouts and `GENERATE` skip
registry lookup. `GENERATE` uses the resolved branch schema. `REGISTERED`,
`DEFAULT`, and other strings consult the registry before generating a fallback.
Display the detail below the card group, outside the selectable region.
Preserve the selected branch while its form is incomplete or invalid. Switching
uses the existing oneOf branch-change defaults, enclosing-property preservation,
and confirmation policy; clicking the current card does not discard data.
Validation remains visible at the control and detail fields.

The Choice controls example includes automatic cards, typed const choices,
image cards, translated markup, selected content, disabled choices, and branch
forms with explicit and generated details.

Choice-card borders, backgrounds, focus outlines and error colors MUST follow the
active renderer theme. Branch cards accept `options.confirmation.branchChange:
"never"` to suppress the destructive-switch prompt, using the shared confirmation
policy. This changes prompting only; branch data replacement still occurs.


For choice-card branch changes under the `complex` confirmation policy, exclude
schema-defined discriminator values when assessing discarded data. A property
whose branches define distinct primitive `const` values is a discriminator;
exclude its current value only when it matches one of those constants. For
example, switching `{ "kind": "email" }` to `{ "kind": "postal" }` needs no
prompt. Entered detail fields or invalid discriminator values still count as
discarded data. `always` continues to prompt for the existing discriminator;
`never` continues to suppress prompts. This exception changes confirmation only,
not preservation or initialization of branch data.

Choice cards show a separate focus outline for keyboard focus (`focus-visible`).
Pointer selection retains the selected border without adding a second focus
outline. Keyboard focus must remain distinguishable from selection.


### Mixed types and composition delegation

Selecting a mixed type constrains the current value. Implementations must preserve applicable `allOf`, `anyOf`, and `oneOf` constraints rather than delete them. A delegated branch must respect the selected type. Child property and item types are independent.

An explicitly incompatible alternative may be omitted from the editing choices of `anyOf` or `oneOf`. An incompatible `allOf` branch must remain a contradiction. Untyped branches cannot be rejected on the basis of type-specific keywords: `minimum` does not require a number. Number and integer overlap. Do not deduplicate `oneOf` branches or remove a branch merely because the current incomplete value is invalid.

Original document validation remains authoritative. Reference and conditional handling must retain their semantics; preserving those keywords does not certify conditional field discovery. Analysis must terminate, with conservative handling of unresolved cases. Renderer dispatch, recursive editing and performance need independent integration coverage; helper equivalence tests alone do not establish complete visual authoring.

The Type and composition tab in the mixed-control example covers typed alternatives, fields contributed by allOf and overlapping oneOf branches. The initial overlapping value is deliberately invalid.


### Numeric mixed editor selection

When both number and integer are available, an explicit numeric editor selection must persist while editing numeric values. Changing between these editors preserves the value, without a destructive-change prompt. Selecting integer for a fractional value reports a local whole-number error without rounding existing data. The integer editor must not commit new fractional values. This editor-local error does not imply that the original union schema rejects the number. JSON does not record the selected editor: a fresh mount may infer integer for a whole number.

### A single applicable composition branch

When an anyOf or oneOf editor has exactly one branch to display, including after mixed-type narrowing, render that branch directly without a tab or branch selector. Preserve its label, help, enclosing object fields and validation feedback. This is a presentation rule and does not change the original schema or oneOf match counting. Multiple alternatives retain their navigation controls.


### Configuring active-branch validation

`validateActiveBranch` is a boolean in global config and Control `options`, defaulting to `true`. An explicit control value takes precedence, including `false`. This applies to displayed anyOf/oneOf branches, including a sole branch and branches reached through mixed-type delegation.

Document validation remains authoritative. A value may satisfy a different alternative while violating the displayed editing branch. With this option enabled, the renderer additionally validates that branch and exposes its errors through normal field styling, accessible feedback, tooltips and inline messages outside cells. These local errors must not change document errors, host onChange validity, stored data, branch selection or submission validity. Hosts must decide submission validity from document validation, not from local editor styling.

Resolve each branch error's relative instance path against the editing value's
literal path segments. Preserve empty property names and JSON Pointer
escaping when assigning feedback to fields. A property named `a.b/~` and the
nested path through `a` to `b/~` have separate error ownership.

With `false`, only document errors are displayed; additional branch compilation and validation must be skipped. This is useful when document-only feedback is preferred or large branch schemas make repeated validation expensive. Native input constraints are independent and may still restrict input or provide library-specific feedback. Disabling this option does not disable AJV document validation.

Only the active branch is validated. Compiled validators should be reused while their schema and validator instance remain unchanged. Data changes can trigger an extra validation pass per nested active branch; no universal performance guarantee is implied. Hidden/disabled validation modes continue to suppress local validation feedback. Unresolvable branch references must not crash the editor; independently compiling a branch is not a guarantee of complete reference support.

For local JSON Pointer references, retain the original schema resource and its
effective dialect when testing branch fit or compiling branch feedback. A
reference can target a schema under `properties` or another schema-valued
keyword as well as `definitions` or `$defs`. Evaluate that branch against its
bound value and apply unrelated enclosing constraints only in document validation.

Example: `{ "validateActiveBranch": true }` globally, overridden on one Control with `{ "options": { "validateActiveBranch": false } }`. The mixed-control Branch feedback example demonstrates both against the same data, with English and Bulgarian explanatory text.


### Recursive editing and reference ownership

A recursive schema describes potentially nested values, not an instruction to create an infinite document. Editors must preserve finite input data and must not instantiate descendants merely because a referenced schema exists. An empty child collection stays empty until an explicit creation action. A required recursive path with no terminating alternative may admit no finite valid JSON instance; an editor must not attempt infinite default generation to satisfy it.

For a discriminated `oneOf`, the required property with distinct `const` values can identify the branch even while other fields or descendants are invalid. Branch selection is an editing decision, not evidence that the document is valid. An empty node with no fitting branch must allow an explicit first selection; merely displaying the first alternative is not a substitute for initializing it. Branch labels with an explicit schema `i18n` prefix use `<prefix>.label` with the branch title as fallback. Do not fall back to the first branch merely because a referenced alternative cannot be compiled outside its root schema. Selecting a different branch initializes that branch under the existing preservation and confirmation rules, including when both branches are objects.

Render only the active alternative. Descendant editing should follow finite data and explicit user expansion/creation; references must not be eagerly expanded into an unbounded schema tree. Cache reference work by schema identity and resolution context, and keep ordinary schemas on the existing path. Ordinary data edits MUST reuse the resolution context for an unchanged explicit schema. Regenerate an inferred schema only when its inputs change. A reference-resolution cycle at one schema/data location is different from visiting the same schema at successive child data locations: the latter is normal recursion.

The [recursive tree example](../examples/recursive-tree/README.md) illustrates populated folders, child creation and nested errors with local references. It does not certify all recursive schemas or external reference combinations.

External document loading is a host responsibility unless a separate resolver contract is provided. Validation and rendering must see the same schema documents and URI bases. A `$ref` URL alone must not trigger renderer network requests. A future optional resolver needs cache invalidation, pending/error states, cancellation and a defined URI policy; a boolean `resolveExternalRefs` flag alone is insufficient. No such configuration option is introduced by this example.

### Form-wide detail-dialog defaults

`config.jsonformsExtended.dialog` accepts `width`, `height`, `draggable`, `resizable` and `maximizable`. Each local rowDetail.dialog or cell dialog property overrides the corresponding default, including explicit false. Defaults retain existing behavior when absent. Dialog frames must fit the viewport with the header and action footer visible; long forms scroll inside the body.


### Required table column labels

Table and AG Grid column headers show an asterisk when the represented property is required by the item schema. Resolve hideRequiredAsterisk from cell options, then collection options, then global config; explicit false overrides true. Hiding this marker does not change required validation. Optional columns and unbound summary columns do not gain a marker merely because the collection itself is required.


The shared global expansion default is `config.jsonformsExtended.collapsed` (false). Group, mixed, accordion and array presentations may override it through their own `options.collapsed`. Per-component defaults are `jsonformsExtended.group.collapsed`, `mixed.collapsed`, `accordion.collapsed`, and `array.collapsed`. Precedence is local `options.collapsed`, component default, shared `jsonformsExtended.collapsed`, then false. Component defaults have no schema default: omission means inherit, and explicit false overrides true. Array items read it on initialization. Group, mixed, categorization and array outer panels also react to changes in the effective setting.


For example, `{"jsonformsExtended":{"collapsed":false,"mixed":{"collapsed":true},"accordion":{"collapsed":true}}}` starts mixed frames and accordion categories collapsed while Groups and arrays inherit expanded. The demo exposes shared expansion and an Inherit/Collapsed/Expanded choice for each component type. Array item expansion remains initialization-only; outer panels react when their effective collapse setting changes.

### Finite tree depth

A maximum tree depth can be expressed portably through a finite chain of node definitions. The [five-level tree example](../examples/tree-max-depth/README.md) counts the root as level 1, references the next level for children, and uses maxItems: 0 at level 5. This is a data constraint, independent of collapse or tree navigation. Renderers must honor the collection limit for Add and still expose errors in imported deeper data.

Defaults in referenced alternatives may be applied by a mutating validator while probing a branch. Do not put an empty children default on a Folder alternative if it can leak into a File that forbids children. Test branch creation using the host's actual validator options, not only a non-mutating validator.

### Mixed structured-value presentation

Mixed controls support `options.structuredLayout`: `nested`, `code`, or `tree` (default). Resolve the local option before `config.jsonformsExtended.mixed.structuredLayout`, then fall back to `tree`. Nested presentation dispatches the selected object or array schema through the regular renderers, preserving detail and registered UI schemas. Tree presentation uses tree navigation and a selected-node editor. Both retain type selection, collapse settings and validation feedback. Presentation must not modify data or validation semantics.

When a generated tree detail uses the selected node heading as its label,
the value editor's accessible name uses that heading. A separate type picker
also identifies that node in its accessible name. Preserve any authored
detail labels and the names of descendant fields.

Mixed object and array frames use the same `collapsible` and `collapsed`
options as Group. Resolve expansion from local options, then
`config.jsonformsExtended.mixed.collapsed`, then
`config.jsonformsExtended.collapsed`. Mixed frames default to collapsible
and expanded. A non-collapsible frame stays open without a collapse action.
Changes to the effective `collapsed` setting update expansion. Unrelated
data changes preserve user expansion. Tree nodes and array items own their
expansion independently.

### Authoring mixed values as JSON code

Set `options.structuredLayout: "code"` on a mixed Control, or `jsonformsExtended.mixed.structuredLayout: "code"` in config. Tree remains the default. Code mode edits the entire value, including scalars and null, without a separate type selector. Use a code editor with an owner-scoped additional-error provider. The
reference web integration uses the extended Monaco registry and
`ExtendedJsonForms` or its additional-error store integration. Other hosts
may use native equivalents. Report language-service limitations separately.

The selection applies to a mixed Control backed by an unconstrained schema
as well as one with an explicit list of types. A schema can stay unconstrained
while carrying a title, description, or translation key. A locale change
updates the parse feedback while preserving the visible draft, committed
value, and submission status.

Validate the bound section in the document schema context, including local references. Invalid JSON text stays in the editor and contributes an owner-scoped additional error; it must not overwrite the last parsed value. Parsed values update normally and the form validator reports schema errors. Do not duplicate language-service schema diagnostics into additional errors. Hosts must gate submission on additional errors as well as schema errors, because an invalid draft is newer than the stored value. Multiple editor models must retain independent schema registrations and clean them up on unmount.


Check JSON syntax across the complete source before converting a draft. A later
object member with the same name cannot make an earlier malformed value valid.
Unescaped characters U+0000 through U+001F in quoted keys or values are
invalid. Their JSON escape sequences remain valid.

### Recursive node tree presentation

A Control can opt into a tree with a selected-node detail pane using
`options.recursiveTree: { childrenProperty: "children", labelProperty: "name" }`.
Both properties name direct members of each node, not dotted paths. The tree
omits intermediate collection and scalar-property entries. Unnamed nodes use
an index label. The optional `detail` UI schema is relative to the selected node;
it must not enable recursiveTree again. Branch layouts from the UI schema
registry remain available. Without this option, recursive controls retain their
existing nested presentation. This differs from mixed `structuredLayout: "tree"`,
which navigates arbitrary JSON structure.

The selected node's child collection retains native add/delete behavior and
uses links to child editors rather than recursively expanding their fields.
The tree initially opens the root. Branch disclosure controls show or hide
descendants without editing the document. They remain operable in read-only
forms and have accessible names that identify the branch and the action.
Following a child link reveals the selected node in the tree.
Expose the node shown in the detail pane as selected or current in the
sidebar's accessibility semantics. Update this state with detail selection,
independently of keyboard focus and branch disclosure. If a collapsed branch
hides the selected node, do not mark another visible node as selected.
Tree rows also expose rename and delete actions. Rename edits the configured
label property's value, not an object key, and validates the new value against
its schema. Opening Rename focuses its name input. When a rename dialog closes
after Cancel or Apply, restore focus to its originating Rename action if the
same row still exists. Keep the current detail selection. Delete removes the
node from its parent's child array and respects read-only ancestors and
deletion confirmation (the mixed catalog). Under `restrict: true`, both
the sidebar and the selected-node child editor enforce the active collection's
minimum count and preserve satisfied mandatory `contains` constraints.
With restriction off, the usual collection validation reports violations.
The displayed root cannot be deleted. Confirmation rechecks the current target
and permissions to avoid deleting a replacement node at a reused array index.
Editing a node preserves sibling data. Node error indicators include descendants
and follow the container-indicator and validation-visibility settings, including
count and summary options in §8.3. Opening validation feedback preserves the
selected node. After a selected node is removed, select its closest remaining parent even if a sibling
now occupies the same array index. When a reorder or removal moves a surviving
selected node or expanded branch, keep its selection or disclosure with that
occurrence if the renderer can establish its identity. Navigation remains
available in read-only forms; mutations remain disabled.

When a tree row's Delete action removes that row, return focus to its closest
remaining parent in the sidebar. Cancel or dismiss a delete confirmation
without changing selection, and return focus to the original Delete action
when its row still exists. A host-initiated change must not pull focus from
an unrelated editor.

The recursive-tree example includes a Tree editor tab for comparison. See the
[implementation guide](implementation-guide.md#recursive-node-tree-presentation)
for acceptance guidance; renderer projects record their own executed coverage.

### Array detail resolution

Array controls support these case-insensitive string modes:

| detail | Behavior |
| --- | --- |
| Omitted or DEFAULT | Keep normal array presentation. Schema nesting may still require a nested editor. |
| GENERATE | Use a nested editor and generate its detail UI schema without consulting the registry. |
| REGISTERED | Use a nested editor; consult the UI-schema registry, then generate if no entry matches. |
| Other strings, including GENERATED | Same registry-first behavior as REGISTERED, matching JSON Forms core. |
| Inline UI schema | Use that layout for the item, with scopes relative to the item schema. |

GENERATE is the canonical upstream implementation spelling. The upstream controls
webpage says GENERATED, but that spelling does not bypass the registry in core.
An applicable explicit `variant: "table"` takes precedence over
automatic selection of an expandable editor from `detail`.
Registry lookup and detail rendering are separate from renderer selection:
DEFAULT does not force a table for structurally nested items.
Use the existing detail mechanism for custom layouts instead of inventing a
second generated/registered switch.

The array-detail-modes example demonstrates a matching registry entry, generation,
inline layout, DEFAULT, and registry fallback.

### Editor detail modes and mixed type overrides

The detail resolver is also used for object and mixed editors. Explicit editor
details in composite cells, tuple-field editors, recursiveTree.detail, and row
editors accept the same string modes or inline layout. GENERATE bypasses registry
lookup and preserves that intent through a fallback Control. REGISTERED and other
strings use the registry before the context-specific fallback. DEFAULT preserves
normal presentation; it does not mean table outside array selection. An omitted
option retains the editor's existing default, which may already be a registered
layout. Scopes in inline layouts are relative to the edited value's schema.

Tuple container detail remains a position layout scoped to the whole tuple.
Do not apply an array-item editor layout to each tuple position.

Mixed controls accept object-detail, array-detail, string-detail, number-detail,
integer-detail, boolean-detail, and null-detail. For the current mixed value,
the selected type's option takes precedence over detail, including string modes.
This is a project extension, not a new upstream detail mode. It does not change
structuredLayout (tree/nested/code). Tree mode uses it for that mixed value's root
detail pane; it does not impose a root-specific layout on every descendant.
Code presentation edits the whole value and does not use these field layouts.
Null retains the existing no-value-control presentation.

See the editor-details example.

### Conditional fields

See [conditional field presentation and graphical authoring](conditional-fields.md).
Use `options.conditionalFields: true` on an object Control or an object-context
layout entry (VerticalLayout, HorizontalLayout, Group, Categorization, TableLayout, TemplateLayout, Template or Slot), or use
`config.jsonformsExtended.conditionalFields` as the default. Local false opts out.
The entry owns the projection for descendant layouts and Categories at that
object boundary; their local options are ignored in both directions. Group
regions participate in the same filtering. Whole-value editors retain the
original schema. Nested object, array-item and independent host form boundaries
resolve independently.
An unrelated conditional projection change MUST preserve a compatible retained
editor's focus, local draft and pending update, including incomplete numeric
text. Repeated Controls for one binding keep separate local drafts.
Filtering the last child from a Group region MUST preserve compatible body
editor instances, focus and local drafts. Choose a stable enclosing frame from
the authored layout, or use an equivalent reconciliation strategy. Render only
active region contents; retaining identity must not expose inactive controls.
Projection diagnostics belong to the boundary that evaluated the projection.
Descendants reusing it MUST NOT emit or display its failures again. Independent
object paths and forms retain their own diagnostics even when messages match.
Explicit layouts preserve placement and update conditional required indicators
without generating extra controls. See the conditional-fields contract for
ownership, validation, examples and platform support limits.
