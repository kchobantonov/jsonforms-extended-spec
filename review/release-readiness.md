# Specification and shared TypeScript release review

## December 28 release candidate

The Changesets plans resolve to spec **1.4.0** and shared core **0.1.0**.
The spec passed `pnpm check` with 423 Node tests, 95 TypeScript tests, 62
examples, 303 subject docs and 10 schemas in the isolated package. Shared
core passed `pnpm check` with 482 tests, type declarations, coverage, packed
ESM and CommonJS delivery, and the Fallow thresholds.

React, Svelte and Vue each completed a frozen install with the same local
spec and core candidates. The active archives are
`chobantonov-jsonforms-extended-spec-1.3.0-second-review.tgz` and
`chobantonov-jsonforms-extended-core-0.0.0-second-review-boundary.tgz`. Changesets
assigns the release versions when the packages are prepared for publication.

On the first review candidate, the nine standalone React, Svelte and Vue registries passed the
[responsive mode probe](probe-responsive-mode.cjs). It exercises fixed
width, span, weight and restored width while retaining editor focus and
selection. The [closeout checklist](spec-review-assessment.md#review-closeout)
tracks the first review's renderer evidence.

The second review's focused checks covered malformed-table recovery,
responsive and Slot sizing, hidden paging actions, expandable choice arrays,
remote page retention, dialect fallback and scoped diagnostics. Custom nested
array regressions passed in React, Svelte and Vue, including arrays with no
stored value in Svelte and Vue. The React run passed 109 tests, and Flowbite,
Skeleton and shadcn each passed 26 mounted Svelte tests. Vue passed 21 mounted
tests across Ant Design Vue, shadcn-vue and Vuetify, including the full table
suite in each registry, and eight scoped-profile tests. The native and Web Component editor
checks verified Monaco markers for malformed and corrected tables. Ant Design
React's date-time picker limitation is documented in its renderer status.
These checks follow the first review candidate's standalone production runs
described below.

The React native and Web Component production demos passed the remote
collection checks in Ant Design and shadcn. All 28 Svelte production demo
checks passed across Flowbite, Skeleton, shadcn and Sketch, including native
and Web Component hosts and the English and Bulgarian paging cases. Vue
passed the mounted source remote collection and Group border checks in all
three registries. The unsupported dialect checks passed in mounted React and
Svelte hosts and all three mounted Vue registries. Mounted tests in the three
ports also passed reserved-action, reserved-Slot and tuple diagnostic cases.
The React and Vue Group option suites passed, as did the Svelte Group demo
in shadcn and Skeleton native and Web Component hosts.

In the Skeleton TableLayout example, the rollout status and deployment note
controls measured 32 CSS pixels high and the status chevron measured 16 CSS
pixels in both host modes.

## Release workflow

Generate comparator reports from the installed spec and keep them in ignored
output or CI artifacts. The repositories retain test sources and current status
summaries. The validator checks still report the single deferred Ajv failure.
Physical OS IME delivery and the full renderer coverage gates remain outside
this rehearsal.

Publish the spec and core through their Changesets workflows before
switching renderer projects to the published dependency versions. The
renderer release workflows install from their committed frozen lockfiles,
so the sibling archive overrides must be replaced with registry resolutions
for spec 1.4.0 and core 0.1.0, then checked in a fresh install and delivery run.

## What belongs in the spec repository

| Files | Recommended treatment |
| --- | --- |
| `docs/`, `schemas/`, `examples/`, `conformance/`, `test/`, and the example generator and changesets | Keep in Git. Review normative changes, fixtures and examples together. The npm package includes the consumer-facing subset declared in [package.json](../package.json). |
| `conformance/metadata/generic-selection.json` | Keep as a portable fixture. The metadata tests and public guidance consume it. |
| Upstream editor and React smoke drivers | Keep in the implementation repositories. The spec supplies shared inputs, actions and expected outcomes. |
| Implementation plans and current status | Keep with each project. Generate reports locally or in CI. Use the [link index](implementation-projects.md) to find them. The spec retains the common verification guide and report template. |
| `review/` | Keep shared decisions, the project index, release checklists and reproducible probes in Git. Keep generated reports and scratch notes in local ignored output or CI artifacts. The npm package excludes this directory. |
| Local `.tgz` archives, installed dependencies, generated site output, compiled TypeScript and Fallow reports | Keep out of Git. Review the source and scripts that generate them. |
