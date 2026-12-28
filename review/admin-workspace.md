# Model-driven workspace proposal

**Design decision:** The owner approved the first workspace slice on December
26, 2026. The review mockup is local in `review/local/rest-demo-admin.html`.
The existing editor layout is the reference for the embedded authoring surface.

## Admin and records

The workspace document describes navigation entries that refer to registered
resource IDs, entry labels, and ordering. A small application shell resolves
authorized entries through its host. An administrator may configure the menu
through a JSON Forms form backed by a workspace schema.

Use JSON Forms definitions for model properties, form bindings, and workspace
navigation. Use the standard remote collection presentation for the Models
and Forms lists, with page, sort and filter delegated to the host. Open a schema
document or a form bundle in its appropriate authoring surface. Reuse the
existing form editor layout when embedding it, with workspace-owned Save
and navigation around it.

A resource keeps its canonical schema identifier and its Browse, Add, View
and Edit form links. The Records area resolves those links at runtime. Adding
a second authorized model and workspace entry should make it available without
a new route, component, or renderer. Keep the initial admin workspace
definitions bundled so administrators can recover from an invalid editable
workspace configuration.

## Editor host boundary

The reusable editor already accepts a document and host-supplied resources.
Reuse document snapshots, guarded document replacement, and exact revision
acknowledgement for Save. Add narrowly scoped discovery interfaces only
where the editor needs a managed-schema or existing-form picker. The host
provides paged discovery, authorized load, and version-checked save by
opaque ID. rest-demo maps these operations to its own APIs. The VS Code host
continues to supply local files and local resolution through the same
source-independent document workflow.

Keep canonical schema references in the authored form. The host supplies
resolved dependencies to the editor and preview without rewriting references
in the saved bundle. Preview data is separate from authored defaults and
persisted entity records. Live previews use a host-supplied authorized
provider and explicit activation.

## First implementation slice

1. Deliver the bundled Models, Forms and Workspace definitions and the admin
   shell. Discover saved models and forms with server paging. Open the
   existing editor for a managed form and save a version-checked revision.
2. Link separate Browse, Add, View and Edit forms to a resource and save a
   workspace navigation entry. Use a second model to show that the same
   Records shell can browse it and open its linked forms.
3. Verify the same form opens and saves locally in the VS Code adapter.
   Exercise stale saves, unresolved references, denied operations and preview
   edits. Keep bundled file documents read-only and provide a managed copy
   action where the host authorizes creation.

The approved preview shows file-backed definitions first. Managed forms and
models also appear in the workspace lists. Bundled form documents can be copied
into managed storage through the workspace-owned Save a copy action.

## Implementation checkpoint

rest-demo provides model and form catalogs, model editing through JSON Forms,
purpose-specific form bindings, and a versioned workspace document. The host
loads and saves form envelopes around the existing editor Web Component.
Records resolves workspace entries and the linked forms by resource. The
standard remote table currently exposes Add and Edit; a View association can
be stored in the admin, with dedicated row presentation still to be verified.

The MongoDB integration tests covered bundled catalog paging and filtering and
stale workspace saves. The live browser test passed on the development host
and the packaged Spring Boot app. It created a second model and form, linked
Add and Edit, saved the workspace, and created and reopened a record from the
generated browse screen. The packaged Customer browse, create, cancel and
edit regression passed as well. The editor and VS Code projects did not
require source changes for this host integration.

The REST Demo admin now declares navigation and screens in a typed workspace
model. Model and workspace edit forms use the TypeScript authoring API. The
Form bindings screen uses headings, notices, links and a read-only table
without an input form. The host retains catalog paging, HTTP operations and
revision checks. English and Bulgarian catalogs cover the admin shell and
forms. Chromium exercised both languages, catalog paging, the bindings
screen and a revision-checked navigation save against mocked API responses.

## JSON Forms workspace layout proposal

Use JSON Forms UI schemas as the source for the admin layout. A workspace
shell schema owns navigation, headings and the active screen. A screen
schema owns the order of text, links, controls and view components. Author
bundled layouts in TypeScript and emit ordinary UI-schema documents. Keep
the current layout for review. Display-only screens use the same layout
and presentation elements with no editable `Control`.

| Workspace piece | Proposed implementation |
| --- | --- |
| Layout, text, navigation links and commands | Reuse portable layouts, `Label`, `Link` and `Button`. Keep text keys in the English and Bulgarian catalogs. |
| Shared shell and screen outlet | Reuse `Template` and `Slot` for the layout. The REST Demo router supplies the active screen and authorized Records links. |
| Model and form catalogs | Reuse the array presentation and remote data provider where they cover the required behavior. Adapt catalog-specific storage choice and row commands in REST Demo. |
| Form designer | A REST Demo element mounts the existing editor Web Component with the host's document, locale and persistence adapter. |
| Confirmation | Keep the actual delete operation and its approval in a REST Demo action handler. |

The packaged shadcn Web Component has a fixed renderer registry. For the
workspace shell, a native Svelte JSON Forms host can register the few REST
Demo elements alongside the shadcn renderers. The existing editor Web
Component remains the embedded designer. The registered actions own Spring
requests, permission checks and versioned saves. Those operations do not
belong in serialized models.

Keep REST Demo-specific elements private in the first implementation. Review
portable heading semantics or catalog row-action placement separately if the
existing elements leave a gap that another host can reproduce. Carry those
cases into the spec, React and Svelte only after agreeing on the shared contract.

For example, the bindings screen has its own display-only UI schema. Its
router supplies `modelHref` and `recordsHref`; the TypeScript authoring
function inserts those links when it creates the screen model.

```ts
const ui = forSchema(bindingsSchema);
ui.layout({
  type: 'VerticalLayout',
  elements: [
    { type: 'Label', text: 'Form bindings', i18n: 'formBindings' },
    { type: 'HorizontalLayout', elements: [
      ui.raw({ type: 'Link', label: 'Schema', i18n: 'schema', href: modelHref }),
      ui.raw({ type: 'Link', label: 'Records', i18n: 'records', href: recordsHref }),
    ] },
    ui.raw({ type: 'RestDemoBindingsTable' }),
  ],
});
```

`RestDemoBindingsTable` illustrates a private renderer for the loaded binding
data and host commands.

## Single Admin document

The implemented workspace uses `rest-demo-ui/src/admin.html` as its only
HTML entry. Native Svelte JSON Forms renders the shell and route schemas
in `src/admin/layout.ts`. The shared Shadcn entries render the standard
layouts, labels and links. Workspace UI schema keys use the JSON Forms
translator with the English and Bulgarian catalogs. REST Demo elements
provide page landmarks, editor commands and outlets for catalogs, forms,
and the embedded designer.
TypeScript models also describe catalog filters, table columns, actions, and
confirmation text. The renderer and action registry stay local to REST Demo.

The designer opens at `admin.html#editor?id=<form-id>`. Opening it, saving a
managed copy, and returning to the catalog all use the same document. The
Records application remains available at `index.html`.

Chromium tests with mocked API responses passed for English and Bulgarian
catalogs, paging, model bindings, workspace saves, deletion, and the editor
round trip in the same document. The editor test also verified nested
schema resolution and preservation of authored references on save.

For apps that use a Web Component host for their own workspace, the
[registration contract](../docs/spec.md#web-component-registration) provides
tag-specific default properties and renderer registry selection.

## Workspace renderer reuse

REST Demo now registers its own tag on the Shadcn Web Component. Its UI
models use existing layout, label, link, button and native template entries.
The catalog and bindings use a read-only table template with delegated
Link and Button elements. The same Button renderer handles pagination and
the designer Save command. The private surface renderer mounts the embedded
designer, separately validated forms and the native catalog filter toolbar.

Precompiled templates supply semantic landmarks, headings and table markup.
The host keeps the template script-evaluation policy disabled. Translations
remain in the English and Bulgarian workspace catalogs.

One candidate for a separate spec decision is a read-only record table with
per-row navigation and host actions. The workspace inserts real text cells
and an action column without editing or writing form data. Portable array
tables already cover browsing scenarios where those collection controls are
appropriate. Keep the workspace table template private while assessing
whether another renderer host needs the same read-only presentation.

## Bundled Admin workbench model

REST Demo authors the Admin shell, full-width editor shell and seven screen
layouts as JSON-serializable UI schemas. The workbench data schema describes
command availability, and the English and Bulgarian message catalogs
supply translations. A local adapter resolves the private UI elements to
semantic templates, standard JSON Forms elements and REST Demo surface
renderers. The router supplies the selected screen, live data and links.
Host handlers continue to execute the registered commands.

The implementation keeps the admin entry at `admin.html` and uses the
existing screen layout. The bundled workbench model is distinct from the
versioned workspace document an administrator edits to configure Records
navigation. This slice models the existing screen-based workbench.

The REST Demo UI build and Chromium checks passed against the packaged UI
with mocked API responses. The checks covered both languages, desktop and
mobile layout, catalog paging, bindings, workspace saves, deletion and the
editor round trip.

## Shared TableLayout

The Admin catalog and Form bindings use the shared
[`TableLayout`](../docs/spec.md#136-tablelayout) renderer. REST Demo
materializes the current rows from loaded data and dispatches standard
labels, links and buttons in the authored cells. The existing host handles
catalog queries, pagination and action execution.

The packaged Admin also exercises a standalone authored `TableLayout` with
both span attributes. The catalogs and Form bindings continue to use their
existing cell placements.
