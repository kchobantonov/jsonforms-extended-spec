# Consistency review against 0fae6ad

The review compared the v2 amendment with the consolidated spec, authoring
schemas, behavior cases and selected implementation sources. These
[acceptance vectors](../conformance/review.json) are specifications for
adapter tests. They do not record test results.

| Finding | Disposition and migration |
| --- | --- |
| Configuration (§§1, 12, 17) | The short list omitted keys. More importantly, the sample suggested a per-namespace restriction absent from the published config schema. Remove reliance on `dynamicValues.namespaces`. Only enable the data gate with safe projections. Overlay and interpolation permissions remain separate. |
| Context (§§3, 9, 11, 13) | Host data and runtime capabilities needed a clearer boundary. Project host values before access. Applications exposing arbitrary configuration or raw host objects must narrow that view. No evidence here establishes an end-to-end secret disclosure. |
| Group (§8.1) | Body fallback was specified correctly. Recommend author warnings while keeping valid documents valid. No new diagnostic codes or slot syntax. |
| Paths and caching (§8.4) | The earlier dotted index example could conflate distinct keys. Retain exact segments before entering a lossy core API. Reuse static discovery, recompute occurrence-dependent results. |
| Accordion (§8.8) | Preserve the first visible fallback on removal, including ambiguous replacements. The proposed previous-position rule changes observable behavior. Decision R1 B changes explicit re-expansion to restore the previous visible selection within the same instance. Fall back to the first visible category when needed. See the [adapter cross-check](adapter-cross-check.md). |
| Localization (§9) | Reject placeholder-only translation as a breaking change to plural and gender messages. Retain parameter-only expressions and empty output with diagnostics for unknown names. Keep named values inert and distinguish absent paths from failed operations. |
| Markdown (§§9–10) | Literal substitution required stronger parsing guarantees. Hosts should expect entity-like data and angle-bracket URLs to remain visible literally. Author real links explicitly. Recheck code, reference links and span equivalence with both profiles. |
| Evaluation (§§11, 25–27) | §11.7 already covers shared resolution and occurrence identity. Separate capability claims for paths and CEL. Keep plural-category helpers deferred pending locale and numeric operand cases. The [helper corpus](../conformance/cel-helpers.json) does not prove Dart or Kotlin parity. |
| Editorial scope | Retain existing public names and observable platform-specific contracts. No wholesale migration of historical rationale or new diagnostic registry. |

## Evidence and limits

In React 0397efc and Svelte ce9957fb, the extended renderers' `interpolate.ts`
uses one data gate. Svelte's `MarkupLabelRenderer.svelte` passes form config
and host context into scope construction. Kotlin ce30aef8
`LabelInterpolation.kt` also builds the four namespaces together. The
schema's open extension keys do not establish runtime enforcement.
Verify projection and evaluator boundaries in the deployed host before
relying on any particular field being inaccessible.

A local helper probe transpiled each web implementation's
`markdownEscape.ts` and parsed its returned string using this repository's
markdown-it with the same basic rule exclusions as React's `markdown.tsx`
and Svelte's `markdown.ts`. Both converted `&copy;` to © and parsed
`<https://x>` as a link with a trailing encoded backslash. This verifies a
literal-content defect in that combination. The probe omitted renderer
dispatch, spans, and downstream policy checks. It establishes neither
script execution nor an adapter test pass. The grammar references are
linked from [§10](spec.md#10-markdown-policy).

React Ant Design's `categorizationAccordion.test.tsx` covers manual closure,
visibility changes and accessibility. Keep those cases alongside explicit
transition and replacement checks. This was a targeted source review,
without full renderer runs or a comprehensive audit of Vue, native or
third-party ports.
