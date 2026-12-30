# Example: split layout

**Example ID:** `split-layout`\
**Demo entry:** **Spec: Split layout** (`#/examples/spec-split-layout`)\
**Domain:** project board\
**Specs covered:**

- [Wrap, defaults, splitter and Spacer](../../docs/spec.md#73-splitter)
- [Layout types and semantics](../../docs/spec.md#73-splitter)
- [Splitter](../../docs/spec.md#73-splitter)

`options.variant: "splitter"` turns either layout into draggable panes. It is a
project extension, reusing the shared `variant` convention rather than adding a
layout type — so **the layout type is the direction**.

## Files

| File | Role |
| --- | --- |
| `schema.json` | Eleven plain properties, two of them toggles that hide a pane. |
| `uischema.json` | Five splitters: horizontal, vertical, non-resizable, one with a conditional pane, and one of three weighted panes whose middle is conditional. |
| `data.json` | Every pane has something to show. |
| `config.json` | `showUnfocusedDescription`. |
| `translations.json` | English and Bulgarian. |

## What the form contains

```text
Project board
  HorizontalLayout + splitter   -> panes side by side, weights 2 : auto
  VerticalLayout   + splitter   -> panes stacked, definite height
  HorizontalLayout + resizable:false -> boundary stays, dragging does not
  HorizontalLayout + splitter   -> second pane behind a SHOW rule
  HorizontalLayout + splitter   -> three panes 1:2:1, middle behind a rule
```

## Expected behaviour

### The layout type is the direction

The first splitter is a `HorizontalLayout`, so its panes sit side by side and
the separator is vertical. The second is a `VerticalLayout` and stacks them.
There is no direction option — "layout type determines direction".

### Initial sizes come from ordinary sizing

The first splitter's panes ask for `weight: 2` and nothing, so they start at
two thirds and one third. "Initial sizes use normal sizing" — equal shares are
what Auto produces, not a rule of their own.

**`span` is not used here.** The specification says it "SHOULD NOT be used"
with a splitter, and a pane asking for one falls back to Auto: a draggable pane
has no fixed grid to be a share of.

### Dragging is runtime state

Drag a separator, then change something elsewhere in the form. The pane sizes
stay where you put them, and the UI schema is unchanged — "dragged sizes are
runtime state, not UI schema".

Where narrowing the host clamps a pane at its minimum, drag the separator a
short distance toward a larger size. The first drag starts from the visible
boundary. Resize commands leave the form data unchanged.

### A vertical splitter needs a definite height

The second splitter sets `height: "16rem"`. Without a definite height there is
nothing for the panes to divide; the renderer falls back to `20rem` rather
than collapsing.

### `resizable: false` keeps the boundary

The third splitter is not resizable. The separator is still drawn — it is a
real boundary between panes — but it is no longer focusable or draggable.
`resizable` defaults to true.

### A hidden pane leaves layout

Tick **Show audit pane**. The fourth splitter gains a pane *and* a separator;
before that it has neither. A hidden child does not hold a share open.

### Three panes, and one of them goes

The last splitter holds **Booked by / Team / Approved by** at `weight`
1 : 2 : 1, so they start at 25 / 50 / 25. **Show team pane** removes the middle
one, and the two that remain divide the space again at 50 / 50.

Panes are weighted rather than spanned on purpose: "span SHOULD NOT be used"
with a splitter, and a pane asking for one falls back to Auto. The contrast is
worth seeing against the
[layout-sizing](../layout-sizing/README.md) example, where the *same* three
children sized by `span` leave a hole when the middle disappears — span is a
share of a fixed grid, weight is a share of what is present.

## Fallback behaviour

| Situation | Result |
| --- | --- |
| No `resizable` | True: panes drag. |
| `resizable: false` | The separator remains as a boundary, inert. |
| No `height` on a vertical splitter | `20rem`. |
| A pane with `options.layout.weight` | Its share of the initial sizes. |
| A pane with `options.layout.span` | Ignored; treated as Auto. |
| `wrap` together with the variant | Unsupported, and diagnosed. |
| A hidden pane | Leaves layout, separator included. |

## Accessibility

In a browser, focus an interactive separator and check its accessible name,
orientation, and current position. Left and Right move a vertical divider.
Up and Down move a horizontal divider. Home and End move to the range limits.
Fixed and disabled boundaries stay out of the tab order.

## Conformance scope

This walkthrough describes the portable contract. Renderer support must be checked
by a host adapter; the package validates the authored assets, not live UI behavior.

## Standalone host setup

Load the JSON assets listed in [the catalog](../catalog.json) into a host
with the relevant renderer capabilities. No framework registration module is
required by this package.


## Feature navigation

Explore one feature at a time using the tabs: **Horizontal splitter**, **Vertical splitter**, **Fixed boundary**, **Hidden pane**, **Three panes**. Tab titles are localized in English and Bulgarian. The tabs share the existing form data.
