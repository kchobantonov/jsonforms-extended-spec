# Specification and shared TypeScript release review

## Current five-project release rehearsal

Changesets proposes spec **1.4.0** and shared core **0.1.0**. The current
spec package check passed 332 Node tests, 91 TypeScript tests, 59 example
pages and the isolated consumer with 10 offline schemas. The shared core
passed its full check with 447 tests, coverage thresholds, ESM and CommonJS
package checks and zero Fallow clone groups.

React, Svelte and Vue each completed a frozen local install against spec
revision `eb706f8`, which has 53 ordered scenarios and 164 behavior vectors.
The spec archive is `chobantonov-jsonforms-extended-spec-1.3.0-release-review.tgz`
and its SHA-256 is `6eb6da186156975118fc35fedfd95cc1376d30542a18a91c38152b4e00441d1e`.
All three installs used the shared core archive
`chobantonov-jsonforms-extended-core-0.0.0-boolean-constant.tgz` with SHA-256
`e32ecd56392794b986cd2b8df7a8fe5809c9a9242b50b0f7f427f0569b3a84da`.

| Project | Fresh renderer evidence on the shared snapshot |
| --- | --- |
| React | Ant Design and shadcn each passed 52 extended ordered scenarios and 18 overlapping base checks. Both passed the handbook checkbox, invalid Boolean feedback and compact OTP browser cases. Eight release archives passed validation, and both packed registration modes and standalone delivery passed. |
| Svelte | Flowbite, Skeleton, shadcn and Sketch each passed 52 ordered scenarios in native Chromium. All four passed the Boolean feedback and narrow OTP checks. Fourteen release archives passed validation, and the packed and standalone Web Components passed. |
| Vue | Ant Design Vue, shadcn-vue and Vuetify each passed 52 ordered scenarios in mounted source, standalone and packed delivery. The mounted adapters passed the Boolean and OTP cases. Ten archives passed export validation, and an isolated consumer verified declarations, ESM and CommonJS. The ten planned 2.0.0 manifests also passed archive entry validation. |

Generate comparator reports from the installed spec and keep them in ignored
output or CI artifacts. The repositories retain test sources and current status
summaries. The validator checks still report the single deferred Ajv failure.
The latest renderer runs cover ordered scenarios, focused behavior and delivery.
Physical OS IME delivery and full renderer production coverage were not
reverified for this snapshot.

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
