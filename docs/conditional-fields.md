# Conditional fields and graphical form authoring

## Runtime contract

Conditional presentation is opt-in: options.conditionalFields on an object
Control or an object-context layout entry overrides
config.jsonformsExtended.conditionalFields, default false. A root VerticalLayout, HorizontalLayout, Group, Categorization, TableLayout, TemplateLayout, Template or Slot can therefore activate presentation
without a wrapping Control. Categories and all nested layout variants participate
in that presentation, including tabs, steppers and accordions. A layout does not
create a data binding: evaluate against the current object schema and data path,
not the document root when rendering a nested object or an array item.

The first layout at an object boundary owns the option for its layout subtree.
Resolve its local boolean before the global default; a local false disables that
projection. Only the owning layout entry's option is read for that layout
subtree: descendant layouts inherit the decision and MUST ignore their own
options.conditionalFields, whether true or false. This applies both to enabling
and disabling projection. Category is structural content of a Categorization
and inherits its owner's setting; its own option is ignored. Configure the
Categorization, not an individual Category. The option is also ignored on
any element that is neither an object Control nor a supported layout entry.
Object Controls continue to own their own projection and detail layouts.
A same-object Control can reuse the inherited projection and reserved inactive
property names; an explicit local false restores its original object schema for
its own detail. Layout filtering must not enter that Control's options.detail.
A whole-value editor bound to the current object (for example, a code editor
at scope "#" or a custom whole-object editor) MUST receive the original authored
object schema and reference context, including conditions and inactive property
constraints. It is not an individual field to omit through layout filtering.
Projection is for object field presentation, not a replacement schema for every
Control dispatched beneath a layout. A same-object Control presenting object
fields may reuse the inherited projection as described above; its local false
still restores the original schema. Scope alone does not distinguish a
whole-value editor from an object field editor. New nested object and array-item
boundaries resolve their options independently.
Ownership is also local to the host form instance. An embedded independent form
must not inherit another form's projection or disabled state merely because
both use the root data path.

TemplateLayout, registered Template containers and Slot outlets may own an
object-boundary projection using the same local/global option precedence. A
registered template's resolved layout inherits its owner's projection; registry
lookup MUST NOT lose the active field set or create a new object boundary.

For templates, conditional omission MUST NOT erase an authored child address.
Resolve names and collision rules against the original authored child list,
including children currently inactive. Unnamed child names use their authored
decimal position. Preserve named and numeric lookup, ordered iteration and
repeated occurrences without compacting inactive positions into another child.
A known inactive slot renders no field, no fallback and no unknown-slot warning.
When an adapter lays out slot fields as siblings, an inactive slot MUST NOT
consume a field row or contribute an extra inter-field gap. Explicit template
wrappers and authored spacing still belong to the template.
Its delegated field renderer MUST NOT be mounted. The authored document and
inactive data remain unchanged; rendering another branch restores the same slot.
A genuinely unknown name retains the profile's diagnostic/fallback behavior.
These rules apply to partials, native Slot components and supported expression
or component-style references. They do not require a profile to support an
otherwise unsupported template language or syntax.

Existing UI rules and validator behavior are unchanged when omitted.

Discovery and projection use the same supported reference context. An opted-in
allOf can contribute properties and required names even without an if; ordinary
constraint-only branches do not introduce a field projection. Object-context
layout entry accepts an absent type, type object, or a type array containing
object. This eligibility does not select a union editor or convert null data into
an object. Original validation remains authoritative for every permitted type.

Evaluate if against the current object using the host validator and original
reference context. Apply then if it matches and else otherwise; do not derive
activity from validation error lists. Conditions still apply in NoValidation.
An absent discriminator may satisfy properties alone: include required in if
when presence is intended. Never mutate data during condition evaluation.

Schema-valued Draft-07 dependencies activate on property presence, including
false, null and empty strings. Array-valued dependencies contribute required
markers, not new fields. Active allOf branches contribute conjunctively.
Base fields remain visible; active branches may change their required markers.
For a base field, the required asterisk appears exactly when the base schema or
an active branch requires it; it disappears when no active constraint requires
it, subject to the existing hideRequiredAsterisk presentation option. Visibility
and requiredness are independent. Explicit layouts never acquire extra controls
from discovery: only authored bindings participate. Generated object details
continue to discover active fields.
Inactive branch-only fields disappear without data deletion or default insertion.
Retained inactive properties are reserved from the additional-property editor.

Moving controls among groups, columns and categories must not change conditional
semantics or introduce frames. Preserve layout options, regions, rules, order and
empty authored containers. Group regions are direct children in `elements`
assigned through `slot`; preserve their assignments before filtering. A Group's
header, footer and cover belong to the same
object boundary as its body: field bindings use the projection and inactive
branch-only bindings are omitted, including a directly bound cover Control.
Layouts inside regions inherit the owner's decision; filtering still stops at
Control detail boundaries. Preserve unbound region content and apply the normal
Group presentation rules when a region becomes empty. Apply ordinary UI rules
after determining active conditional bindings. Project once per owning object boundary, rather than
reevaluating the same conditions for every nested layout. Never traverse a child
Control's options.detail as if it belonged to the parent object.

Filtering a sibling MUST NOT discard a retained editor's focus, draft value or
pending update. The requirement also applies when the projection creates a new
object schema or updates an unrelated property. Use the retained occurrence's
own resolved binding and editor compatibility to decide whether its local
draft still applies. For example, an incomplete numeric draft remains in the
active editor when a sibling field disappears, and the committed number stays
available to other occurrences until the edit becomes valid and commits.
Repeated bindings are separate authored occurrences and MUST retain independent
editing state. A change to an editor's own binding, selected renderer or value type
may require replacement; removing an unrelated binding does not. These are
observable requirements, not a requirement to use a particular component identity
mechanism. They apply to Group regions and splitter panes as well as ordinary
layout children.

Renderers SHOULD cache immutable-schema discovery and reuse unchanged presentation
structure. Editing an ordinary value need not rebuild the presentation when branch
decisions, dependency presence and effective constraints are unchanged. Equal
visible field names alone do not establish equal presentation: requiredness and
constraints can still differ. Always evaluate active conditions against current
data. Do not remove data-mutation protection from host validator evaluation as a
performance shortcut. Disabled projection MUST NOT evaluate conditional predicates
or filter authored layout content; lightweight ownership bookkeeping may remain
to preserve nested override rules and live configuration behavior.

Only the presentation schema is projected. Original document validation remains
authoritative, including additionalProperties and branch constraints. Projection
must retain overlapping property constraints rather than replace earlier ones.
Do not flatten the original schema or save the projection as the authored schema.
If a condition cannot compile, diagnose it and activate neither alternative.
Keep fields declared by independent constraints available and preserve all data,
including stored values for inactive bindings. Original validation remains
authoritative. Recursive schema traversal must terminate.

## Placement and reuse

Generated object details include active properties. Explicit detail layouts and
registered layouts keep their authored order and containers; ordinary Control
scopes bind against the active object schema. Inactive branch-only bindings are
omitted. Group fields wherever desired, including tabs and columns. No special
additional-properties collection is required. Empty authored containers are kept:
conditional filtering MUST NOT prune a Group, Category, Categorization or plain
layout merely because its children were filtered out. An empty HorizontalLayout
or VerticalLayout may have no visible interior, but retains its existing parent
layout slot and applicable options, including a slot's styling marker (§5.7 of
the specification). This does not require an extra wrapper, minimum size, fixed
gap or identical pixels across platforms. Ordinary UI rules may still hide a
container; styling markers MUST NOT give hidden elements layout space.
Standard detail GENERATE/REGISTERED/inline semantics remain in effect.

The initial discovery scope covers properties, required names, if/then/else,
allOf and Draft-07 dependencies at each rendered object boundary. It does not
infer fields from not, contains or alternatives inside anyOf/oneOf. Arbitrary
remote references, nested $id rebasing and contradictory editor constraints
are not certified. Template/Slot ownership and inactive-slot address preservation
are part of the accepted contract above. The [conditional template example](../examples/conditional-template-slots/README.md)
and `conditional-template-*` vectors describe acceptance cases; their presence
does not establish that an adapter implements them.

## Graphical editor contract

These requirements describe authoring behavior; no graphical editor is shipped
by this feature. Keep JSON Schema validation and UI-schema placement separate.

- Drag/reorder controls between groups, columns and tabs by changing layout
  elements only. Preserve scope, options, rules, name and unknown properties.
- Present a field palette with schema-pointer origins (base, then, else,
  dependency). A property may have several origins; do not duplicate its data.
- Allow selection of an inactive branch for layout editing. Branch preview is
  editor state, never a mutation of runtime data, config or validation results.
- Store explicit positions as ordinary detail layouts. Bind to the property
  scope, not a then/else schema pointer which would change the data path.
- Distinguish conditional requiredness from visibility; base fields need explicit
  UI rules if authors want them hidden. Do not copy a schema condition into a UI
  rule automatically and create two independently editable sources of truth.
- Preserve unknown JSON during round trips. Provide an advanced JSON panel for
  unsupported keywords rather than discarding them.
- Stable selection/undo identities belong to editor state until a portable
  identity contract is adopted. Do not repurpose name: Template/Slot use it for
  runtime lookup. Do not serialize editor-only identifiers into validation data.
- Expose container capabilities for drop validation: layouts accept elements,
  categories belong to categorizations, detail layouts use the edited value's
  scope, and a Slot fallback uses one layout to hold multiple controls.

## Acceptance and implementation status

The conditional-fields example demonstrates both object-Control and direct-layout
entry points. The conditional-layout behavior vectors are portable acceptance
inputs, not executed renderer tests. This package does not certify current React
or other adapter support for direct-layout entry, Group regions, whole-value
schema preservation, template slots, editor continuity or diagnostic ownership.
Record real registry test results and the tested revision in each renderer
repository. The dated source audit below has its own narrower evidence boundary.

### Svelte source audit (2026-12-03)

Inspection of the Svelte checkout at `d7ae9954` found object-Control conditional
projection, but did not establish direct-layout entry support. Its discovery
helper rescans conditional/reference/allOf structure; its layout filter recreates
containers and traverses `elements`, without filtering the separate Group region
fields used at that revision. This audit predates the child `slot` contract and
does not establish support for it. Portable
layout and region child keys use positions, so conditional removal before a
retained editor presents the same identity risk described in the pitfalls.
The object-detail path passes its projected schema onward; whole-value editor
restoration needs component-level verification. These are source audit findings,
not claims that renderer interaction cases were executed or that the port has
adopted the clarified layout contract. Existing projection/dynamic-tree helper
tests do not establish focus, draft or performance behavior in native components.

## Follow-up priorities

1. More conditional compositions and named-template placement coverage.
2. contains matching-item feedback and property-dependency explanations.
3. not as forbidden-combination guidance and a condition-builder operator, never
   positive field discovery from a negated schema.
4. Explicit default/example actions and false-schema explanations.

See [conditional-fields](../examples/conditional-fields/README.md). Each renderer
project records its own support and acceptance evidence.
