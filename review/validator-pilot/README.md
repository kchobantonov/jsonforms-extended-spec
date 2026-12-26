# R14 isolated validator pilot

The existing Ajv integration is unchanged. This experiment used Corvus JavaScript
0.1.2 in a temporary npm project with installation scripts disabled, and the
specification's existing Ajv 8.20.0. R14 approves a separate, independently reviewed integration pilot. The
renderer packages continue using Ajv while this work proceeds.

The summary and probe sources are shared review material. The two
`*-evidence.json` files preserve the preliminary Corvus baseline. The
`*-results.json` files are local probe output. The commands below reproduce the
reports from the repository root.

## Canonical correctness

| Case | Expected | Ajv 8.20.0 | Corvus 0.1.2 |
| --- | --- | --- | --- |
| `dialect.contains-tail` `[1, "label"]` | valid | valid | valid |
| `dialect.contains-tail` `[1, "label", 2]` | invalid | valid | invalid |
| `dialect.sibling` `"a"` | invalid | invalid | invalid |
| `dialect.sibling` `"ab"` | valid | valid | valid |

The [raw canonical and error-path evidence](canonical-and-error-evidence.json)
includes both validators' output for a separate object with a required missing
key, an out-of-range count, an additional property and an escaped literal key.
Corvus correctly reports the escaped instance pointer `/address/a~1b~0c`.
Its detailed output also contains enclosing subschema rows, and it reports missing
required properties directly at their missing paths. Ajv exposes structured
keyword parameters and has a different error hierarchy. A JSON Forms adapter
must define how to normalize these differences so labels, error placement,
localized messages, conditional branch diagnostics and additional errors preserve
our existing semantics. Hard-coding a parser for English diagnostic messages
would create an avoidable dependency on wording.

## Preliminary performance

Measured on the existing Node 22 environment alongside running renderer tests.
Five warmed batches per measurement were used with the canonical neutral
kitchen-sink schema and examples. The numbers below are medians in milliseconds
per operation, with format and content assertions disabled for parity. Custom
renderer validation keywords and host error localization were excluded. This
is a small exploratory benchmark with concurrent load. It is insufficient for
an integration performance claim.

| Operation | Ajv | Corvus |
| --- | ---: | ---: |
| Compile a fresh schema | 20.919 | 1.889 |
| Valid instance | 0.0152 | 0.00586 |
| Invalid instance, boolean result | 0.00814 | 0.000054 |
| Invalid instance, basic diagnostic collection | 0.00814 | 0.154 |
| Invalid instance, detailed diagnostic collection | 0.00814 | 0.183 |
| Isolated browser bundle, minified bytes | 138,223 | 299,124 |
| Isolated browser bundle, gzip bytes | 41,055 | 73,768 |

Ajv was configured to collect all errors for both warm measurements. Corvus's
boolean invalid-result path can stop on a failure. Its detailed and basic paths
perform actual diagnostic collection. The package bundle comparison includes
both Ajv draft-07 and draft-2020-12 constructors and Corvus's compiler and
collector APIs. It excludes renderer plugins and is an isolated estimate of
incremental browser size, not a measurement of the full renderer bundle.
The underlying measurements are in [benchmark-evidence.json](benchmark-evidence.json).

## Official Draft 2020-12 validation checkpoint

The [official suite](https://github.com/json-schema-org/JSON-Schema-Test-Suite/tree/5010d028b8ad1ae1cce4ee85e495730cd38f374a/validation/tests)
run used commit `5010d028b8ad1ae1cce4ee85e495730cd38f374a`. It exercised
1,402 applicable top-level samples in the default annotation profile.
External schemas were supplied from each fixture's registry. The runner
excludes incompatible dialects, separate optional and proposal directories,
and assertion-only format samples.

| Validator | All included samples | Unevaluated array items |
| --- | ---: | ---: |
| Corvus JavaScript 0.1.2 | 1,402/1,402 | 80/80 |
| Ajv 8.20.0 | 1,331/1,402 | 65/80 |

The local `official-suite-results.json` report records mismatches,
compilation errors and evaluation errors by fixture and index. Run
`node review/validator-pilot/official-suite.mjs CORVUS_DIRECTORY SUITE_CHECKOUT`
to reproduce the isolated checkpoint. Mounted error normalization,
application performance and delivery remain adoption gates.

## Form error ownership checkpoint

The [diagnostic probe](error-ownership.mjs) uses two published behavior
vectors and compares structured locations across the Basic, Detailed and
Verbose collector levels. The local `error-ownership-results.json` report
retains the instance and schema pointers.

| Behavior | Result with Corvus JavaScript 0.1.2 |
| --- | --- |
| Escaped and empty keys | All collector levels retained the `minLength` and `minimum` instance pointers in both cases. |
| Missing required property | The instance pointer includes the missing property. A JSON Forms adapter would need the parent pointer and a separate `missingProperty` parameter. |
| Failed anyOf rows | All levels returned summaries at rows 0 and 2. The portable case also requires the four child errors at those rows. Ajv returned all six rows. |

The probe measures keyword and path evidence. Authored error messages and
their localization still require a separate adapter test. The missing branch
diagnostics prevent renderer parity with this collector output. Before trying
a mounted replacement, find a supported way to obtain those diagnostics or
evaluate another candidate. Keep the published expected results in place.

## Hyperjump comparison

Hyperjump 1.18.1 rejected the incorrect `contains` tail and passed all four
required portable dialect samples. On the same 1,402 official samples it
passed 1,398, including all 80 unevaluated-array cases. The four unexecuted
samples belong to two schemas with absolute `file:` identifiers that the
library declined to register. All compiled samples matched their expected
result. The official run made no external schema retrieval attempts.
The local `hyperjump-official-results.json` report records the comparison.

Both Hyperjump diagnostic formats return the two failed `anyOf` rows and the
four child errors required by the form fixture. The probe converted the Basic
output to JSON Forms-style instance pointers, keywords and structured parameters
for `required`, `minimum`, `minLength` and `anyOf`. All three ownership examples
matched the corresponding Ajv diagnostics, including empty keys and escaped
paths. Two added probes also matched `additionalProperties: false` and
`unevaluatedProperties: false` diagnostics with empty and escaped property
names under an escaped parent. The adapter obtains the property and constraint
values from structured locations, the schema and the data. A registered reference resolved locally and an unregistered
reference was rejected by the isolated retrieval guard.
The local `hyperjump-diagnostics-results.json` report records the diagnostics.

The Node probe also checks error parameters across an external registered
schema, an embedded resource with its own `$id`, and a local field with a
literal percent sign. It resolves each diagnostic against the validator's
compiled resource catalog. All three normalized messages match Ajv,
including the empty required property name and escaped instance paths.
The browser host pilot below still takes its diagnostic constraints from
the root schema.

Basic and Detailed diagnostics use the package's experimental API. Mounted
default-validator integration, broader keyword coverage and delivery
performance remain open. This probe leaves the production validator dependency
unchanged.
[Hyperjump output documentation](https://www.npmjs.com/package/%40hyperjump/json-schema?activeTab=readme#change-the-validation-output-format)

The [mounted host-diagnostic probe](hyperjump-mounted.mjs) covers
the working `isolated-literal-host-error-owner` behavior. In Chromium, both
React renderer sets display Bulgarian messages at an empty-name field and an
escaped literal field. Editing the name removes only that message after the
pilot host reevaluates the document. The count and independent host messages
remain. There is one form write. The pilot validates outside the browser and
feeds structured `additionalErrors` into the real registries. This tests the
observable host error path while keeping the renderer validator unmeasured.

### Browser-local validation in Svelte

The [browser host pilot](hyperjump-browser-host.mjs) ran Hyperjump
1.18.1 inside Chromium. All four required dialect samples matched. The
standalone Flowbite element received the normalized `unevaluatedItems` error
at `/2` for `[1, "label", 2]`. The host removed the error after replacing the
data with `[1, "label"]`, with zero editor writes. In a separate scalar
editor trial, editing `a` to `ab` produced one write and cleared the
`minLength` error through the same browser-local validator.

The root `$ref` sibling schema was exercised by the candidate validator.
The standalone registry selected no editor for that exact presentation, so
the mounted scalar trial used a `type: "string"` schema with the same length
constraint. Automatic renderer validation was disabled for both mounted
trials. The host rejected an unregistered schema URI before making an
external request. The pilot leaves validator assignment, custom keywords,
legacy dialects and production bundle integration open.

### Validation cost and browser packaging

The [benchmark](hyperjump-benchmark.mjs) measures a synthetic
120-row Draft 2020-12 form. Both validators accept the valid sample and
return 20 errors for the invalid sample. Median timings in milliseconds
per validation over five warmed batches follow.

| Validator and output | Valid | Invalid, 20 errors | Isolated browser bundle gzip |
| --- | ---: | ---: | ---: |
| Ajv 8.20.0, all errors | 0.0050 | 0.0051 | 40,335 bytes |
| Hyperjump 1.18.1, flag or Basic | 0.0739 | 0.1272 | 17,249 bytes |

The unconfigured esbuild run selected a Node file-retrieval module. The
successful browser build used explicit aliases matching the package's browser
entries. It includes only the Draft 2020-12 validator and diagnostics API.
These numbers measure warmed Node validation and compressed module output.
They leave mounted latency, normalization, complete renderer bundle size and
delivery configuration for the integration pilot.

Reproduce with the same official suite checkout and an isolated Hyperjump
installation with scripts disabled.

```sh
candidate=$(mktemp -d)
printf '%s\n' '{"private":true,"type":"module"}' > "$candidate/package.json"
npm --prefix "$candidate" install --ignore-scripts --no-audit --no-fund --save-exact @hyperjump/json-schema@1.18.1
node review/validator-pilot/hyperjump-diagnostics.mjs "$candidate"
node review/validator-pilot/official-suite.mjs "$corvus" "$suite" "$candidate"
node review/validator-pilot/hyperjump-mounted.mjs "$candidate" ../jsonforms-react-renderers
node review/validator-pilot/hyperjump-browser-host.mjs "$candidate" ../jsonforms-svelte
node review/validator-pilot/hyperjump-benchmark.mjs "$candidate"
```

## Before adoption

- Run the official Draft 2020-12 validation suite and all existing spec dialect,
  validation, error ownership, conditional and dynamic schema tests through a
  prototype adapter. Verify applicable legacy dialects too if replacing the
  default validator across dialects.
- Normalize error paths, keywords and missing/additional-property parameters
  against the JSON Forms error contract. Preserve localization and authored
  overrides without discarding the richer diagnostic hierarchy. Check custom
  formats, content, range errors, external references and host-specific keywords.
- Keep resolution restricted to the supplied trusted schema registry. Test
  recursive-reference limits and malformed schemas. The Corvus compilation
  API uses generated JavaScript, so evaluate browser CSP requirements.
- Benchmark actual mounted typing, debounced validation, invalid documents,
  dynamic schema replacement and multiple concurrent forms. Compare lazy
  loading or an opt-in dialect-specific validator against the current AJV path.

The official [Bowtie results](https://bowtie.report/) and
[Corvus JavaScript documentation](https://corvus-oss.org/Corvus.JsonSchema/docs/json-schema-for-javascript.html)
were the starting points for this experiment.

## Reproduce the preliminary probes

From the spec repository root, use an isolated temporary directory. There is
no change to the spec dependency manifest or implementation package locks.

```sh
pilot=$(mktemp -d)
printf '%s\n' '{"private":true,"type":"module"}' > "$pilot/package.json"
npm --prefix "$pilot" install --ignore-scripts --no-audit --no-fund --save-exact @corvus-dotnet/json-schema@0.1.2
node review/validator-pilot/probe.mjs "$pilot" "$PWD"
node review/validator-pilot/benchmark.mjs "$pilot" "$PWD"
node review/validator-pilot/error-ownership.mjs "$pilot" > review/validator-pilot/error-ownership-results.json
```

The benchmark uses the spec workspace's installed Ajv and esbuild 0.21.5. The
current evidence reflects the preliminary run, not a recommendation to switch
production validation immediately.
