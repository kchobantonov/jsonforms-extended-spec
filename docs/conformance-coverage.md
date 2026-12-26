# Production coverage by renderer set

Use this guide to measure the 85% production-code floor.
Use [the separate spec gate](conformance-verification.md) for the 100% conformance tests.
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

## Instrumentation

Run coverage from the implementation checkout. Record the commands, tool
versions and report paths alongside each renderer set. Validate source maps
for framework files and keep browser, native and shared coverage attributable
to their respective shipped code.

## Prevent misleading results

1. Build a manifest from shipped sources before running tests. Include the set's
   base, extended and applicable wrapper code. Break out shared code separately.
   Report shared totals alongside the set without counting an unrelated family's
   executions. Keep editor and common library measurements independent.
2. Use a clean run, pinned compiler and tool versions, compatible source maps and
   identical source revisions. Include zero-hit production files. Document and
   review exclusions for generated, third-party, declaration, test and demo files.
   Never exclude hard-to-test production paths to meet the floor.
   For frameworks
   that compile distinct server and browser paths, exercise documented
   server-rendered behavior through the native server renderer as well.
   A server markup smoke test is coverage evidence for those paths and
   does not establish interactive browser conformance.
   For a correction after a complete run, issue a new source inventory with
   each changed file's refresh time and hash. Re-execute affected owner and
   consumer tests. A prior map for a changed source cannot count toward its
   coverage; require a fresh owning-package map with a complete denominator.
   Retain unchanged maps only with matching source hashes and compatible
   counters. The strict gate must reject missing refreshed evidence.
3. Merge compatible raw coverage counters by original file and location before
   computing rates. Deduplicate shared sources. Do not average percentages,
   sum overlapping hit counts as distinct locations or mix incompatible reports.
   Keep independent renderer-set maps immutable when creating aggregate reports.
   Coverage-map libraries may retain input objects and update them during merge.
   Verify the independence with a synthetic two-set case having different hits
   on the same source; the aggregate can contain both hits, while neither set
   may gain the other's evidence.
4. Store machine-readable reports and human-readable uncovered paths. Enforce
   thresholds with tool settings or a CI check on raw counts per set. Compare
   covered × 100 against total × 85 before rounding. Treat a missing report,
   missing source mapping or an unexplained empty denominator as unverified.
5. Verify the gate using a deliberately below-threshold fixture even when the
   overall workspace passes. Record the command, source manifest, environment,
   totals and artifact locations in the [report](conformance-report-template.md).
