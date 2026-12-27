# Specification and shared TypeScript release review

## What belongs in the spec repository

| Files | Recommended treatment |
| --- | --- |
| `docs/`, `schemas/`, `examples/`, `conformance/`, `test/`, and the example generator and changesets | Keep in Git. Review normative changes, fixtures and examples together. The npm package includes the consumer-facing subset declared in [package.json](../package.json). |
| `conformance/metadata/generic-selection.json` | Keep as a portable fixture. The metadata tests and public guidance consume it. |
| Upstream editor and React smoke drivers | Keep in the implementation repositories. The spec supplies shared inputs, actions and expected outcomes. |
| Implementation plans, status and reports | Keep with each project. Use the [link index](implementation-projects.md) to find them. The spec retains the common verification guide and report template. |
| `review/` | Keep shared decisions, the project index, release checklists, reproducible probes and curated evidence in Git. Put scratch notes in `review/local/` and keep raw validator reruns locally or in CI artifacts. The npm package excludes this directory. |
| Local `.tgz` archives, installed dependencies, generated site output, compiled TypeScript and Fallow reports | Keep out of Git. Review the source and scripts that generate them. |

## Specification release decision

The current package is 1.3.0. The approved next release is 1.4.0. The
working package passed 311 spec project tests and 91 TypeScript tests.
The site built all 57 examples, and the isolated consumer checked the
57 examples and 10 offline schemas. The current working fixture has 53
ordered scenarios and 145 behavior vectors. The package test verified that
the neutral guidance was present and renderer-specific drivers were absent.
Twenty unreferenced local spec tarballs were removed. Pinned dependencies
and archived evidence inputs were preserved.

The native test guidance, tuple validation follow-up and corrected tuple
example passed the package check with 312 spec-project tests, 91 TypeScript
tests, 57 example pages and the packed consumer. The suite now has 53
ordered scenarios and 151 behavior cases. `tuple-error-ownership` adds
numeric, escaped and nested paths, including tail removal with a failing
prefix still visible. The spec check validates the fixtures. Each implementation
must verify its own diagnostic routing and mounted behavior.

The choice-orientation follow-up clarified web accessibility mapping
without changing the case inventory. The full package check passed again.
Independent checkbox groups keep their label and native choice semantics.
Radio groups expose their orientation through the platform accessibility API.

The category-reference follow-up adds cases for duplicate authored names,
including a hidden duplicate, and for an unavailable initial category when
none are visible. It uses the existing `options.initial` field and leaves
the schema vocabulary unchanged.

The signature follow-up extends the existing session case with two retained
Accept actions. One follows a replacement with identical JSON. The other
follows a rule that disables the field before redraw. Both must preserve the
committed PNG. The case count is unchanged. Renderer reports pinned before
this update need separate evidence for these two steps.

The local consumer checkpoint is
`chobantonov-jsonforms-extended-spec-1.3.0-working-signature-ownership.tgz`
with SHA-256 `4e956e6011af02a5a1a6733bb978fbd0bdea393f5fd71f719fee2f6b9c9525e1`.
Compared with the category-reference checkpoint, it keeps the same examples,
schemas and ordered scenarios. The signature session is the only changed
behavior case. The remaining package changes are documentation.

The working spec then added a temporal picker case covering lost permissions,
document replacement, retained Apply actions and live bounds and locale
changes. This case is outside the signature checkpoint used by the current
web package rehearsals. The local checkpoint
`chobantonov-jsonforms-extended-spec-1.3.0-working-temporal-picker-ownership.tgz`
has SHA-256 `c52d4878d74eb0b107a1d842c3ffbd4cc1d44b2b84096fffaaaad1475ee857ba`.
It adds one behavior case and keeps all 53 ordered scenarios unchanged.

The composed array follow-up adds `composed-array-typed-action-flags`.
It checks omitted, quoted and Boolean flags against both host settings
through actual Add and Remove controls. Editing and reordering remain
separate operations. The 147-case working archive is
`chobantonov-jsonforms-extended-spec-1.3.0-working-composed-action-flags.tgz`
with SHA-256 `62b501c5e4997b74995ace3ac360aca25979d3c1be0d77eaf17ffaeed1982c4b`.
Its spec check passed 311 Node tests, 91 TypeScript tests, the 57-example
site build and a packed consumer with 10 offline schemas. All 53 ordered
scenarios are unchanged. Implementation test results stay with each project.

The next snapshot adds `collection-typed-action-flags` for ordinary table
selection and tuple trailing items and `resource-active-cancellation` for
initial loads, refresh and retry. These extend the behavior catalog to 149
cases. The 147 earlier cases and all 53 ordered scenarios stay byte-equivalent
as JSON. The snapshot is
`chobantonov-jsonforms-extended-spec-1.3.0-working-collection-and-cancellation.tgz`
with SHA-256 `04961a202849cb6c55c7e40c0b468a5b2502b943d1249f38b1a963b5554d0fb2`.
The full spec check passed, including 311 Node tests, 91 TypeScript tests,
57 example pages and the isolated package consumer.

The display policy snapshot adds `control-typed-display-options` for
ordinary text and OTP. It tests description visibility, the visual
required marker and the editor's accessible role and name separately.
The 150-case archive is
`chobantonov-jsonforms-extended-spec-1.3.0-working-control-display-policy.tgz`
with SHA-256 `beea442da22d0011292379ae43219c5ebdceefa4ee81824b04e0e3e58e1f8dcb`.
All 149 prior behavior cases and the 53 ordered scenarios are unchanged.
The spec checks passed with 311 Node tests, 91 TypeScript tests, 57 example
pages and the isolated package consumer.

S1 approves 1.4.0 for the current scope. The spec is consumed by our own
projects. The [migration notes](../docs/migrating.md) cover changes to
Clear defaults, accordion reopening, translation fallback, and fixtures.
The known
Draft 2020-12 validator mismatch remains an implementation gap against a
published expectation.

## Shared core first release

The current local package is 0.0.0. Its first Changesets entry proposes
0.1.0. Its runtime boundary already covers layout and occurrence identity,
composition placement, resource sessions, typed choice policies, locale and
ICU policy, numeric and color rules, and validation error ownership. Keep
native UI, form lifecycle, authorization and transport, and editor history
with their current owners. Continue extraction after two consumers prove
the same decision and interface.

React, Svelte and Vue use the local resource-refresh archive. The editor and
Lit have separate runtime pins. The latest [core check](../../jsonforms-extended-core/docs/implementation-evidence/installed-151/check.log.gz)
passed 167 tests against the 151-case spec snapshot, with 96.17% statements,
92.39% branches, 99.55% functions and 97.75% lines. Lint, formatting, types,
both packed module formats and Fallow passed. The
[source comparison](../../jsonforms-extended-core/docs/implementation-evidence/release-review/candidate-compare.log)
matched Group, rows and default Spacer in React and Svelte.

The [core repository](https://github.com/kchobantonov/jsonforms-extended-core)
has a GitHub origin. Published spec 1.3.0 lacks several core test fixtures.
Use a versioned test-only snapshot for standalone checks until the approved
spec is published. Then pin the published spec and rerun the frozen install,
complete check and packed consumer.
Review the public exports and GitHub/npm destinations under S2. Additional
extractions can follow that first release and need their own consumer
evidence.

## Current collection and release checkpoint

Changesets resolves the specification to 1.4.0 and the shared TypeScript
package to 0.1.0. The specification package check passed with 58 examples
and 10 offline schemas. The common TypeScript package passed 178 tests,
including isolated page projection, local pagination precedence, and the
lifecycle of retained host actions. Core production coverage was 95.94%
statements, 91.45% branches, 98.87% functions, and 97.59% lines.

React and Svelte consume the same packed collection policy during this
work. React passed 52 extended and 18 base portable browser scenarios.
Svelte passed 52 portable scenarios in each of four renderer sets. Both
projects exercised the five remote browse presentations in native and Web
Component demos and verified that provider replacement retires the old page.
Svelte's remote browser suite passed 22 checks. The eight public React
packages passed 4,523 tests and the React production coverage gate passed
all six merged and strict owner scopes. Their project-owned records describe
the exact boundaries of that evidence. The full Svelte production-coverage
result and the complete per-set case mapping remain open.
[React and Svelte project index](implementation-projects.md)

Both installed Ajv 8.20.0 checks still accept `[1, "label", 2]` for
`dialect.contains-tail` where the spec requires rejection. Ajv tracks this
issue upstream. The Draft 2020-12 expectation remains in the release
gate. The isolated Hyperjump browser probe passed all four dialect inputs
against the current Svelte artifact. The React probe verified localized
diagnostics and stable error ownership in Ant Design and shadcn. These
probes supply validation results through a test host. R14 keeps Ajv in
the production path pending a maintainer decision on integration.
[Ajv issue 2720](https://github.com/ajv-validator/ajv/issues/2720) ·
[Validator pilot](validator-pilot/README.md)

## Independent review rounds

1. **Consistency.** Checked the normative rules against schemas and fixtures.
   Corrected scoped resource syntax checks at 19 nested boundaries, reconciled
   search and radio defaults, clarified tuple Clear configuration and kept
   authored Group actions outside the disclosure trigger. The updated spec
   passed 310 Node tests, 91 TypeScript tests, the site build and packed
   consumer before the next review began.
2. **Shared test gaps.** A fresh review examined the spec fixture catalog
   alongside React and Svelte unit and integration cases. Added 16 behavior
   definitions for choices and orientation, OTP, cron, stepper navigation,
   property names, pre-touch feedback, files, masks, duration, IME, grid
   ordering, and repeat and shadowed resource bindings. The cases describe
   exact setup and observations. Targets assert them with their own test
   frameworks. The final spec and shared core package checks passed.
   Renderer execution remains separate evidence.

The [suite catalog](../conformance/README.md) and
[case reference](../docs/conformance.md) describe the inputs, interactions and
expected observations. Each target owns its test code, execution and
[evidence](implementation-projects.md). Existing consumers of the version 1
observation format can find its description in the [migration notes](../docs/migrating.md#existing-observation-reports).
