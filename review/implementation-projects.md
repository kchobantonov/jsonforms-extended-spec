# Implementation projects

Each project owns its plan, current status and tests. Reports are generated
locally or by CI. The spec supplies the
[portable case definitions](../docs/conformance.md), [verification criteria](../docs/conformance-verification.md)
and [evidence template](../docs/conformance-report-template.md).

| Project | Plan and status |
| --- | --- |
| React | [Status](../../jsonforms-react-renderers/docs/conformance/status.md) · [Plan](../../jsonforms-react-renderers/docs/conformance/implementation-plan.md) |
| Svelte | [Status](../../jsonforms-svelte/docs/conformance/status.md) · [Plan](../../jsonforms-svelte/docs/conformance/implementation-plan.md) |
| Vue | [Status](../../jsonforms-vue-renderers/docs/conformance/status.md) · [Plan](../../jsonforms-vue-renderers/docs/conformance/implementation-plan.md) |
| Kotlin | [Plan](../../jsonforms-kotlin/docs/conformance/implementation-plan.md) · [Status](../../jsonforms-kotlin/docs/conformance/status.md) |
| Lit | [Plan](../../jsonforms-lit/docs/conformance/implementation-plan.md) · [Status](../../jsonforms-lit/docs/conformance/status.md) |
| Editor | [Plan](../../jsonforms-editor/docs/conformance/implementation-plan.md) · [Status](../../jsonforms-editor/docs/conformance/status.md) |
| Shared TypeScript core | [Plan](../../jsonforms-extended-core/docs/conformance/implementation-plan.md) · [Status](../../jsonforms-extended-core/docs/conformance/status.md) |
| Camunda | [Status](../../camunda-jsonforms-plugin/docs/conformance/status.md) |

Target full support for the applicable spec in React, Svelte and Vue, including
the opt-in `$dynamic` profile. Track gaps until each renderer set verifies the
relevant behavior through its own registry. Kotlin and Lit follow this phase.
Track the [validator pilot](validator-pilot/README.md) separately.

## Active release preparation

- [x] Audit the spec, schemas, examples and tests for consistency with each
  other and with upstream standards. Package the framework-neutral
  [JSON suite index](../conformance/suite.json) and fixtures with the spec.
- [x] Measure duplication in one Fallow run across React and Svelte. Resolve
  duplicated implementation logic and shared type definitions in the
  TypeScript core, under the feature that owns each contract. Run each
  project's own Fallow checks as well.
- [x] Review source files in the 400–600 line range and above. Split files
  around distinct responsibilities where that improves readability. Review
  folder placement, file names, public exports and function names.
- [x] Run the ordered suites, linked behavior checks, delivery rehearsals
  and production coverage gates for React and Svelte. The reports retain
  the [single deferred Ajv failure](README.md#draft-2020-12-validator-follow-up)
  and the physical OS IME evidence limit.
- [x] Run the same release gates for Vue Ant Design, shadcn and Vuetify.
- [ ] Prepare renderer changes for commits using the released spec and
  TypeScript core.

Run `node review/audit-renderer-duplication.mjs` from the spec checkout.
The script snapshots the current tracked and unignored source files from
both sibling projects, including uncommitted edits. It carries over their
existing clone exclusions, runs Fallow once on the combined tree, and writes
the full clone report and a source file list sorted by length to a temporary
directory. The combined scan measures source duplication. Use the original
projects with installed dependencies for dead-code, health and build checks.
Add `--check` to fail when the combined scan finds clone groups.

The combined baseline counted 145 clone groups, including 134 that
crossed the React and Svelte boundary. It measured 42 sources at 400 lines
or more and 12 at 600 lines or more. The strict release-candidate run
passed with zero clone groups and zero duplicate lines across 1,734 files.
The run used the existing clone exclusions from both projects. Its source
inventory counted 36 files at 400 lines or more and zero at 600 lines or more.

The core now owns policies and types used by both renderers, including
dynamic binding and projection, Monaco schema registration, font
registration, array choices, validation diagnostics and control
presentation. The React grid separates its frame, column binding and row
details. Svelte separates form initialization, dynamic readiness and
result publication, and delegates grid columns, cells and row navigation.
The file review also covered demo stylesheets, locale dictionaries and
public export lists.

The individual React and Svelte Fallow clone checks passed. React's
dead-code scan passed. Svelte's scan flags `RadioClearFrame`, which Flowbite,
Skeleton and shadcn render through the common package export. Both projects
have Fallow health advisories.

## Group border and title placement

The spec and authoring assets define the [Group presentation options](../docs/spec.md#81-group).
React Ant Design and shadcn have mounted tests for the legend and preserved
field identity and focus. Svelte Flowbite, Skeleton and shadcn and Vue Ant
Design, shadcn and Vuetify passed browser cases that change Group presentation
with the field focused. The Vue cases also measure the stroke in all four
combinations. Before the changes, the existing builds were audited with the Contact object in
**Additional errors**, with the server tab selected before submit, in light
mode on a plain page in Chromium. This audit measures the existing default.

| Existing standalone build | Observed Contact frame |
| --- | --- |
| React Ant Design and shadcn | Visible border with the title inside |
| Svelte Flowbite and Skeleton | Visible border with the title inside |
| Svelte shadcn | Title inside, card ring computes to no shadow and border width is zero |
| Svelte shadcn Sketch | Title inside, card border computes transparent and shadow computes to none |
| Vue Ant Design and Vuetify | Visible border with the title inside |
| Vue shadcn | Visible border with a native legend |

Verify the Sketch stroke and the generated Contact object through packaged
standalone builds. Lit and Kotlin lack execution evidence for the new Group
options.
