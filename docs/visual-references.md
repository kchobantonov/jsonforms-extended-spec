# Visual reference gallery

These schematic drawings show information placement. Use the target library's
own components, spacing, typography, colors and focus styling. Compare the
[case IDs](../conformance/scenarios.json) in the [visual catalog](../conformance/visuals.json).
These drawings illustrate relationships and supply no renderer evidence.

## File collection

```text
Attachments
┌─────────────────────────────────────────────────────────┐
│ [Choose files] [contract.pdf ×] [photo.jpg ×] Clear all │
└─────────────────────────────────────────────────────────┘
⚠ This file exceeds the size limit.
```

[File example](../examples/file-control/README.md) · §§18.18.4, 18.27.
Keep each removal, selection and Clear all independently reachable with
keyboard and touch. Distinguish the accessible names of the remove actions.
At narrow widths bound the list and allow the full name to be discovered.
A compact wrapper can supply missing native actions. A rejected file leaves
the previous selection intact. In a cell place compact feedback by the action.

## Validation at three boundaries

```text
Name                          ▸ Contacts                 ⚠ 1
[ A                   ⚠ ]     ┌────────────────┬──────────────┐
Use at least 3 characters.    │ Name           │ Phone        │
                              ├────────────────┼──────────────┤
                              │ A           ⚠  │ 555 0100     │
                              └────────────────┴──────────────┘
```

These are separate views. A normal field has readable local error text.
A cell gets its label from the column and offers the message through the
accessible marker. A closed container still indicates eligible errors.
Show a count only when requested. Verify that correction removes each marker.

## Composed collection

```text
Customers
┌──────────────────────┐ ┌──────────────────────┐
│ Name                 │ │ Name                 │
│ [ Alex             ] │ │ [ Bea              ] │
│ [Remove customer]    │ │ [Remove customer]    │
└──────────────────────┘ └──────────────────────┘
                   Previous   1 / 2  [Next]
[Add customer]
```

[Customer cards](../examples/composed-array/README.md) · §31.
A single items placement produces two independent siblings. The pager stays
inside the collection. Narrow layouts may wrap without changing page size.
On the last page check that Remove addresses Chen. In the narrow state, each
Remove button and its visible label fit inside its item frame. Add remains below
the item grid in this example. Verify this in both native and Web Component
hosts when available.

## Directory picker

```text
Reviewer                 Reviewer                Reviewer
[ u0       loading ]     [ Alex          ▾ ]     [ Alex          ▾ ]
                                                 Could not refresh. [Retry]
```

[Invoice reviewer](../examples/resource-reviewer/README.md) · §32.
Read left to right as pending, selected and refresh failed. Keep the current
authorized selection usable. Retry is optional. After revocation no cached
display label may remain visible. An existing stored ID survives.

## Inspector and preview

```text
Inspector                     Preview
Title                         Title
[✓] Multiline                 ┌───────────────────┐
Advanced                      │ First line        │
  customFlag    false         │ Second line       │
                              └───────────────────┘
```

[Authoring profile](renderer-metadata.md) · §20. Distinguish inherited,
authored and effective values. Undo restores the previous single-line preview
and preserves the unknown flag.

## Capturing implementation evidence

For each claimed family, replay the linked fixtures with synthetic data. Record
spec and adapter revisions, component library, OS, browser or native runtime,
font and scale, theme, locale, time zone, viewport and input modality. Capture
after layout and fonts settle with animations disabled. Hold mock responses
when capturing pending states. Store the screenshot, accessible tree and
measured bounds with the case ID, state and run in the adapter's CI artifacts.
Review same-family changes against approved captures. Across families check
order, containment, focus, overlap, clipping, readable feedback and reachable
actions. Record each discrepancy as a regression, a permitted variation, a
platform limitation or a spec question. Never infer keyboard or mutation
behavior from a still image.
