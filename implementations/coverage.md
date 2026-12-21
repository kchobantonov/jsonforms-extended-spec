# Production coverage by renderer set

This is the implementation plan for measuring the 85% production-code floor.
Use [the separate spec gate](verification.md) for the 100% conformance tests.
No measurement is inferred from test counts, file counts or existing ledgers.

## Hybrid rule (R6)

Aim to measure **all** production-code coverage metrics on every target.
Require **at least 85% independently for each available metric in each
renderer set**. For TypeScript collect lines, branches, functions and
statements. Include other production coverage counters the platform provides,
such as JVM instructions, methods and classes. Track each supported counter
even when another counter appears similar. Never average across metrics.

Prefer tooling with complete coverage. If a reporter omits a supported metric,
enable it or supplement the report. A disabled counter, a missing run or an
incomplete configuration leaves the gate unverified. For a genuine platform
limitation, record the metric, tool and version, reason, alternatives checked
and available equivalent. Apply the same 85% floor to every measurable
equivalent. An unavailable metric has no passing score. If no production
coverage can be measured, the set remains unverified.

For example, 92% lines, 88% branches, 84% functions and 91% statements fails
on functions even if every spec case passed. Include that failure, an exact
85% boundary pass and a missing-counter check in the target CI gate tests.

## Instrumentation plan

Run commands from the named implementation checkout after reading its local
instructions. These commands identify existing entry points. Confirm actual
file inclusion and report paths before using any output as release evidence.

| Target | Existing command or gap | Measurement work |
| --- | --- | --- |
| React | `pnpm test-cov` runs public packages with that script and packed and standalone integration coverage. | Check the package filter in scripts/test-coverage.mjs for missing production packages. Map TSX and wrapper sources. Report Ant Design and shadcn separately. |
| Svelte | `pnpm test:coverage` runs package and integration suites. | Inspect scripts/test-coverage.mjs and integration conversion. Verify source maps for .svelte, .svelte.ts and .ts. Separate Flowbite, Skeleton, shadcn and Sketch. |
| Vue | `pnpm run test:coverage` and `pnpm run test:coverage:browser` | Split V8 and browser reports by actual set. Confirm .vue template and script mappings and custom elements. Separate Ant Design Vue, shadcn-vue and Vuetify. |
| Lit | No established coverage command found in the root manifest. | Add V8 coverage for production TypeScript and browser entry points. Verify that unregistered and unmounted components appear with zero hits. Report Web Awesome, Vaadin and shadcn separately. |
| Kotlin | Existing spec ledger tooling counts requirements. No Kover or JaCoCo setup was located in the inspected Gradle files. | Add Kover or JaCoCo for supported JVM targets. Map shared and Compose sources. Check generated-code filtering manually. Identify native, browser and device gaps separately. A JVM report cannot certify those platforms. |
| Editor | `pnpm test-cov` uses V8 with a TypeScript-only include. | Add .svelte production components and browser interaction instrumentation. Verify commands, inspector, canvas, preview and wrappers. Report the editor independently. |
| Shared core | The pilot currently runs Vite+ tests without instrumentation. | Add matching Vitest V8 coverage over src, including unimported files. Publish its own totals separately from consumers. |

## Prevent misleading results

1. Build a manifest from shipped sources before running tests. Include the set's
   base, extended and applicable wrapper code. Break out shared code separately.
   Report shared totals alongside the set without counting an unrelated family's
   executions. Keep editor and common library measurements independent.
2. Use a clean run, pinned compiler and tool versions, compatible source maps and
   identical source revisions. Include zero-hit production files. Document and
   review exclusions for generated, third-party, declaration, test and demo files.
   Never exclude hard-to-test production paths to meet the floor.
3. Merge compatible raw coverage counters by original file and location before
   computing rates. Deduplicate shared sources. Do not average percentages,
   sum overlapping hit counts as distinct locations or mix incompatible reports.
4. Store machine-readable reports and human-readable uncovered paths. Enforce
   thresholds with tool settings or a CI check on raw counts per set. Compare
   covered × 100 against total × 85 before rounding. Treat a missing report,
   missing source mapping or an unexplained empty denominator as unverified.
5. Verify the gate using a deliberately below-threshold fixture even when the
   overall workspace passes. Record the command, source manifest, environment,
   totals and artifact locations in the [report](templates/report.md).
