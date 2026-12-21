# Shared TypeScript core implementation plan

Use [the common process](../README.md) and [reuse analysis](../../docs/typescript-reuse.md).
The sibling jsonforms-extended-core is a local uncommitted pilot with no Git
revision yet. Capture file hashes for src, scripts, tests, lockfile and package
manifest. Read its AGENTS.md. Do not publish or switch consumers during assessment.

## Current boundary

- The root and layout entries expose the same ESM functions. The package uses
  structural inputs. Upstream core 3.9.0 is a development dependency. Verify the
  actual installed versions of each consumer including Lit.
- src/layout/context.ts owns Group placement, omitted template children and
  occurrence provenance in per-context weak collections. src/layout/sizing.ts
  resolves layout defaults, span arithmetic, constraints and diagnostic codes.
- The initial local check passed 17 tests and the packed consumer. The comparison
  script matched selected React and Svelte Group and row fixtures. For a Spacer
  without size, their row helpers returned automatic flex and this pilot returned
  a fixed 32. This still needs mounted checks. No consumer adoption is established.

## Work and evidence

1. Reproduce the baseline in the sibling with Node and pnpm pinned there.
   Run `pnpm install --frozen-lockfile`, `pnpm check`, then `pnpm test:adapters`
   against trusted local sources. Keep the source comparisons distinct from
   upstream registry tests. Record initial and incremental build times, compressed
   size, imports and host dependency resolution.
2. Extend test/group.test.ts and test/sizing.test.ts with the portable
   `group.first-owner`, `span-gap` and `spacer-parent-default` inputs. Assert
   source ownership through duplicate references, omission, overlay replacement,
   two independent previews, reorder and reset. Check zero, invalid values, grid
   clamping, parent minimum, cross-axis constraints and weighted Spacer. The
   mounted parent must measure sizes and focus order in its own test.
3. Pilot the same packed artifact through compatibility exports in the
   React and Svelte common packages (R2 A). Migrate the producers and readers of position metadata
   together. Use one context per form. Keep vendor defaults, CSS support,
   reactivity and widget props local. Verify unchanged drafts when an earlier
   sibling disappears, editor drag, undo and preview, and cleanup at unmount.
   Keep the previous entry points available for rollback during migration.
4. Extract one framework-independent decision at a time after equivalent tests
   in two consumers. Start with file schema selection, then source occurrence
   mapping and pagination. For §31 compare repeated-item owner resolution,
   effective slot counts and stale confirmation guards. For §32 compare
   dependency projections, request generations, revocation and invalid
   response handling. Keep provider calls, credentials, formatting services
   and registration in the host. Never share results across tenants or forms.
5. Before replacing local helpers compare packed chunks, duplicate core copies,
   validation counts and typing latency on the same fixtures. Keep DOM-free
   imports, no eager optional dependencies and strict declaration consumption.
   Rerun both Fallow checks and report the exact consumer evidence. Keep the
   helper claim limited to the functions tested. Use the [handoff](../templates/report.md).

## Repeat for each extraction (R10 B)

1. Identify two actual consumers and the relevant spec rules. Check the public
   upstream core API first. Record how each consumer selects and calls the
   helper. Keep the feature local if the consumers need different semantics.
2. Compare the existing paths with the same immutable inputs and expected
   decisions. Include invalid values, disabled features and repeated instances.
   Resolve differences against the spec and add a portable regression. For
   new features, establish two working integrations before generalizing.
3. Introduce a narrow export with explicit inputs, results and diagnostics.
   Use per-form state where necessary. Keep optional dependencies lazy.
   Adopt the same packed build through forwarding exports in both consumers.
4. Rerun the cases through both actual registries or editor command paths.
   Record baseline and candidate behavior, coverage, bundle size and latency.
   Preserve earlier imports for a migration cycle. Revert the forwarding change
   if the shared path violates the contract. Remove duplicate implementations
   only after reviewing evidence. Verify every later consumer independently.

| Further candidate | Decision to compare | Keep with the adapter or host |
| --- | --- | --- |
| Localization | Per-key locale and source order, typed argument validation | Catalog loading, selected formatter, locale changes |
| Dynamic UI | Safe paths, descriptor precedence, immutable patch results | Trust policy, evaluator loading, reactive invalidation |
| Validation | Exact error ownership and diagnostic codes | Validator execution, focus, message placement |
| Metadata | Capability matching and option lookup | Live registry, inspector controls and history |

These are candidates. Track the Svelte feature pilot separately from extraction
order. A working implementation in one framework can proceed independently.

## Feature scope and verification gates

Map [R7](../verification.md#feature-scope-r7-a) to the shared helpers actually provided. Consumers remain responsible for all applicable accepted renderer behavior.

Run [all applicable spec tests](../verification.md) to 100% passing. Measure
[production coverage](../coverage.md) independently with the listed tools.
Require at least 85% on every available metric independently per set.
Link raw reports and justify platform limitations. Missing measurements remain unverified.
