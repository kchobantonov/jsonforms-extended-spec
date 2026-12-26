# Implementation checkpoint

Store each populated report with the implementation or its CI artifacts. Link the pinned build and evidence from the project’s status page.
Use one report per renderer set, registration mode and platform. Keep earlier
reports and evidence available for comparison. Replace every placeholder.

- Date, source revision and local diff fingerprint, package and platform versions
- Spec and suite digests, fixture and test code revisions, locale and time zone
- Scope against all accepted features, opt-in activation checks and pending decisions
- Native equivalents and evidence, platform limits with reproductions and tested fallback
- Outstanding gaps, separately tracked experiments and the resulting claim boundary
- Registry entry point, ordered registrations, tester winners and isolation check
- Per-set observations, target test report and instrumented production reports
- Previous checkpoint, phase completed, changed files, commands and exit codes
- New passes, failures, blocked cases, manual observations and artifact paths
- Next reproducible step, owner and unresolved questions

## Traceability

| Stable ID | Rule and pointer | Applicable boundary | Test ID and assertion | Method | Result | Evidence or gap |
| --- | --- | --- | --- | --- | --- | --- |
| Replace | Section and option | Set and platform | Exact observable outcome | Registry, native, helper or manual | Unverified | Path or issue |

## Visual and interaction evidence

| Case and state | Viewport, platform, theme and locale | Native component or adaptation | Screenshot, bounds and accessible tree | Input, focus and outcome | Result |
| --- | --- | --- | --- | --- | --- |
| Replace | Record scale and direction | Explain adaptations | Artifact links | Observed interaction | Unverified |

Use the [R9 checks](conformance-verification.md#visual-and-interaction-checks). Distinguish
a permitted styling difference from a usability regression or platform limit.

## Coverage gates

| Scope | Required | Executed | Passed | Failures, skips, unknown | Evidence |
| --- | ---: | ---: | ---: | --- | --- |
| Spec package checks | TBD | TBD | TBD | Unknown | Pinned check report |
| Renderer set and profile | TBD | TBD | TBD | Unknown | Case mapping and target test reports |

Require 100% execution and passing of applicable tests. List every exclusion
and the project responsible for shared evidence. Independently report measured
production coverage for this set with tool version, include/exclude globs,
covered and total counts per metric, unrounded result, gate outcome and raw
artifact paths. Apply the [85% floor](conformance-coverage.md) independently to
each metric and set. Add a row for every additional supported counter.

| Production metric | Covered / total | Result | Tool, version and evidence or documented limitation |
| --- | --- | --- | --- |
| Lines | — | Unverified | — |
| Branches | — | Unverified | — |
| Functions | — | Unverified | — |
| Statements | — | Unverified | — |

For a platform gap, explain alternatives checked and report the equivalent
counter when available. A missing supported counter blocks verification.
Document manual checks separately. Use unknown for missing instrumentation.

## Handoff

State the narrowest supported claim, known limitations, any regressions since
the last checkpoint and the exact command to resume. For releases include the
registry manifest, failed comparisons, browser or device evidence, accessibility
and security checks, and the reviewed decision record. Never include credentials
or private form data in reports.
