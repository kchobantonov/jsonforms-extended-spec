# Invoice reviewer from a directory

This isolates the required string `reviewer` from the Camunda invoice demo's
`assign-reviewer` form. Replace its vendor-specific `options.camunda.users`
lookup in a future integration. Keep the invoice fields, process variable,
submit action and server checks in that host. No credentials or live endpoint
are needed for the [resource profile](../../docs/spec.md#32-external-resources).

Register a native choice renderer for this fixture by static scope. Its local
contract accepts `items` as records with string `value` and `label`, a boolean
`loading` and nullable sanitized `error`. These keys belong to that renderer.
The provider maps each directory user ID to value and display name to label.

1. Start with saved ID `u0`. Hold the mock request. Show the saved ID or its
   separately authorized display label while loading.
2. Return `[{"value":"u1","label":"Alex"}]` for `workflow.assignees`. Keep
   `u0` until the user picks Alex. Only `{"reviewer":"u1"}` is submitted.
3. Refresh with a failure. Keep Alex and show nonblocking feedback. Return an
   empty list on retry. Preserve the ID. A successful null fails the list target
   check. Report the mismatch and use the static list.
4. Revoke access during a refresh. Remove directory results and ignore the
   late response. Disable either activation flag and remount. Verify zero calls.
   The host independently checks that the chosen user may review this invoice.

These are mock acceptance steps. Live directory and renderer support are unverified.
