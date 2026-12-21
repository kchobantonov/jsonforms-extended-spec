# Implementation progress

Initial assessment of the working spec based on 0fae6ad. The local additions
are essential. Recompute the [inventory](inventory.mjs) when resuming.
At assessment the suite contained 45 interaction scenarios and 95 behavior
vectors. Coverage of applicable requirements is unknown for every target.
No target has a full conformance claim.

| Target | Evidence available | First outstanding checkpoint |
| --- | --- | --- |
| [React](react/README.md) | 0397efc. After R1, Ant Design jsdom passed seven cases and reopened Beta instead of Gamma. | Fix the state transition and compare shadcn independently. |
| [Svelte](svelte/README.md) | ce9957fb. Four component families have existing source tests. | Establish mounted registry baselines per family and wrapper. |
| [Vue](vue/README.md) | 52bab7f. Three families plus custom elements. Profile support unverified. | Compare winning registrations and nested dispatch before extending. |
| [Kotlin](kotlin/README.md) | ce30aef8 with local changes. Existing ledger predates §§31–32. | Preserve local edits and reconcile serializer and ledger with the new spec. |
| [Lit](lit/README.md) | 83985fb. Three retained families with limited shared extension infrastructure. Wired removal pending in the Lit checkout. | Verify all registry entry points and controller lifetime. |
| [Editor](jsonforms-editor/README.md) | 8b4daaa. Earlier upstream MUI command smoke test passed. UI-only import synthesized a schema. | Run visible import, edit, undo and export with no metadata. |
| [Shared core](jsonforms-extended-core/README.md) | Local pilot. Helper and packed consumer checks only. | Pilot React and Svelte common packages with editor preview and undo checks (R2 A). |

Append dated [checkpoints](templates/report.md) by target and set. Link the
latest run and preserve the previous baseline. A source refresh invalidates
affected evidence until reviewed and rerun.

## Checkpoint ownership (R12 A)

Keep plans, scope, milestones, outstanding gaps and the latest per-set summary
here. The implementation repository or its CI run owns the [detailed report](templates/report.md),
raw driver observations, comparator output, coverage files, screenshots and
logs. Reference a pinned build and stable artifact location. Avoid links to
temporary local files or an unversioned latest run. If an artifact expires,
mark its evidence unavailable until restored or rerun.

At baseline, after each capability, on a blocker, before pausing and before a
claim, update the affected row and append a dated entry. Give the counts,
failing IDs and next reproducible action. Record the renderer set, platform,
mode and both revisions. Use an explicit unknown when a measure is unavailable.
The next agent should be able to resume from that entry and the linked report.

| Date | Target and scope | Change and evidence | Next action |
| --- | --- | --- | --- |
| 2026-12-21 | All targets, planning | R1–R12 recorded. Source assessments and earlier limited probes only. No full claim. | Pin the new baseline and pilot shared layout in React and Svelte with editor checks. |

## Renderer set results

Each row needs its own [evidence](verification.md#independent-registry-evidence).
Split rows by claimed platform and registration mode as runs begin. Reconcile
the list with shipped registries at each baseline. Unknown coverage means
no qualifying measurement has been reviewed.

| Framework | Set | Spec test evidence | Production coverage | Full claim |
| --- | --- | --- | --- | --- |
| React | Ant Design | jsdom subset only, 7 passed and 1 failed | Unknown | Pending |
| React | shadcn | Unverified | Unknown | Pending |
| Svelte | Flowbite | Unverified | Unknown | Pending |
| Svelte | Skeleton | Unverified | Unknown | Pending |
| Svelte | shadcn | Unverified | Unknown | Pending |
| Svelte | shadcn Sketch | Unverified | Unknown | Pending |
| Vue | Ant Design Vue | Unverified | Unknown | Pending |
| Vue | shadcn-vue | Unverified | Unknown | Pending |
| Vue | Vuetify | Unverified | Unknown | Pending |
| Kotlin | Material | Unverified | Unknown | Pending |
| Kotlin | Cupertino | Unverified | Unknown | Pending |
| Lit | Web Awesome | Unverified | Unknown | Pending |
| Lit | Vaadin | Unverified | Unknown | Pending |
| Lit | shadcn | Unverified | Unknown | Pending |
