# Maintaining implementation guidance

Preserve approved renderer and editor layouts. Change an approved layout or
visual presentation only when the user explicitly requests it or approves a
before-and-after comparison. Before requesting approval, show the same example
and interaction state in both versions. Apply behavior fixes within the approved
layout whenever it can support them.

When a renderer family is reported as an example of a problem, audit the other
renderer families for the same issue and verify all applicable fixes.

Read docs/implementation-guide.md and docs/implementation-pitfalls.md when implementing or clarifying renderer behavior.

When a task reveals a commonly overlooked semantic, usability, presentation, accessibility or performance distinction, update the relevant spec rule and pitfalls entry as appropriate. Add a framework-neutral acceptance case or example when practical. Do not catalogue ordinary coding mistakes. Preserve functional parity across ports without requiring identical code or pixels; explicitly document platform limitations and unverified support. Do not describe a behavior vector as an executed renderer test unless an adapter ran it.

## Documentation and tests

Update affected documentation, examples, and tests in the same change as the
behavior they describe. Add regression coverage when existing tests miss the
changed behavior. Run the relevant checks and report any verification gaps.

# Maintainer decisions

Consult [the review queue](review/README.md) when preparing a design discussion or release. Keep unresolved choices there with evidence and a recommendation. Record explicit answers and distinguish them from proposed defaults and engineering checks.

Start cross-project assessments with [the project index](review/implementation-projects.md). Keep plan status separate from executed conformance evidence.
