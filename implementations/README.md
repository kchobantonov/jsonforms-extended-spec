# Implementation plans

Start with one target and one named renderer set. These are working plans for the
local extended spec. Check the [review queue](../review/README.md) for pending
product decisions. A recommendation alone never changes the current contract.

| Target | Start here |
| --- | --- |
| [React](react/README.md) | Compare the two component libraries and their wrappers. Reproduce the accordion discrepancy. |
| [Svelte](svelte/README.md) | Separate common helpers, each component library, wrappers and editor consumers. |
| [Vue](vue/README.md) | Inspect each registry, including selection precedence and reactive updates. |
| [Kotlin](kotlin/README.md) | Separate serialization, common logic, Compose and platform behavior. |
| [Lit](lit/README.md) | Establish the base registry and element lifecycle before extended behavior. |
| [JSON Forms editor](jsonforms-editor/README.md) | Verify offline editing with unmodified upstream sets, then capability discovery, authoring and preview. |
| [Shared TypeScript core](jsonforms-extended-core/README.md) | Pilot common decisions independently of widget rendering. |

## Feature scope (R7 A)

Every extended set we maintain targets **all applicable accepted features**.
Include accepted opt-in profiles even when disabled by default. Preserve their
activation rules and test both enabled and disabled paths. This includes
customized arrays (§31), resources (§32) and ICU catalogs (§9.10). A rollout
sequence sets priorities without reducing the final target.

Use the [scope checklist](verification.md#feature-scope-r7-a) to distinguish
a verified native equivalent from an actual platform limitation. Track
experimental overlays and proposals separately. Preserve ordinary upstream
compatibility for base sets and the editor. Third-party sets retain the
specification's own profile choices.

## Reporting (R12 A)

Maintain [central progress](progress.md#checkpoint-ownership-r12-a) in this
repository. Store the detailed [checkpoint report](templates/report.md) and
execution artifacts in the target checkout or its CI run. Keep the summary
linked to the exact run.

## Coverage policy

Require [100% execution and passing of the spec tests](verification.md)
and [at least 85% on every available production coverage metric per set](coverage.md).
Track the two independently at every checkpoint. Under R8 A, use a
[separate result for each set](progress.md#renderer-set-results) and
[verify its actual registry](verification.md#independent-registry-evidence).

## Shared TypeScript behavior (R10 B)

Follow the [incremental extraction process](jsonforms-extended-core/README.md#repeat-for-each-extraction-r10-b)
when a second consumer needs the same behavior. Continue framework-specific
implementation independently. Kotlin and other languages share portable cases.

## Presentation (R9 A)

Use the target library's native components and theme. Apply the
[visual and interaction checks](verification.md#visual-and-interaction-checks)
to each renderer set and editor surface. Record any necessary adaptation
and the behavior it restores.

## Pilot sequence (R5 A)

After the shared layout pilot, run the [Svelte reviewer dropdown](../examples/resource-reviewer/README.md)
against a deterministic mock directory. Exercise both resource profiles,
including revocation and stale responses, and verify saved IDs in the editor
preview and submitted data. Record results before the customized array pilot.
Keep live Camunda integration separate. Both profiles remain in scope for planning.

## Instructions for the implementing agent

1. Read the target's AGENTS.md, its plan here, the [implementation guide](../docs/implementation-guide.md), [pitfalls](../docs/implementation-pitfalls.md), [selection rules](../docs/renderer-selection.md) and [renderer acceptance guide](../docs/renderer-and-demo.md). Read the relevant sections of [the working spec](../docs/spec.md), including Appendix B. Check [design status](../docs/todo.md) before introducing any new vocabulary. Keep Appendix A proposals separate.
2. Inspect the workspace, branch, dirty files, package manifests, lockfile, build targets, demo registrations and installed spec. Reconcile changes since the plan was written. Preserve user edits. Do not commit, push, publish or create a remote without explicit permission. A version number or clean HEAD alone cannot identify an uncommitted contract.
3. Follow [the evidence procedure](verification.md). Generate a fresh inventory in the spec checkout. Save the target identifier, reviewed requirements and artifacts separately from the generated input. Establish the baseline by exercising the actual registry. Flag conflicts with the spec before copying another port.
4. Choose the smallest independently testable gap. Add a failing observable case, implement it using native components and existing shared logic, exercise the registered renderer and rerun neighboring cases. Check negatives, accessibility and performance. Update the spec and pitfalls when a reusable distinction needs clarification. Keep optional profiles explicit. Plan both resources and customized arrays for every target, including editor support.
5. Update [progress](progress.md) and use the [handoff template](templates/report.md) at the baseline, after each capability or renderer set, on a blocker, before pausing and before a claim. During long work give short updates with changes in evidence and the next check. Keep failures and unexplained omissions visible. Resume by checking the recorded revisions and reproducing the last result.
6. Finish by running the repository's own quality gates and the cross-target checks. State exact limits, unsupported combinations, stale evidence and unverified platforms. Do not declare a family compliant from a common helper, one library, an example, a screenshot or a passing subset.

## First run

From the spec checkout with dependencies installed, generate a disposable review input.

```sh
node implementations/inventory.mjs > /tmp/jsonforms-inventory.json
node conformance/check.mjs --digest
```

The inventory is JSON so any language can use it. Save a separate copy per baseline.
A new run resets all statuses. Compare document digests, changed heading text,
added or removed sections, suite digests and case IDs before carrying results forward.
Also pin the target source, driver, build flags, schema and fixture versions used.
