# Horizontal layout: container breakpoints

The [responsive layout contract](../../docs/spec.md#67-container-breakpoints)
places Order details and Delivery side by side as space becomes available.
Below 640 CSS pixels, both groups occupy the full row. From 640 pixels they
split the row evenly. At 1,000 pixels Order details gets eight of twelve
columns and Delivery gets four.

Type into Order notes, then resize the form's containing pane while leaving
the window size unchanged. The two groups should reflow without replacing
the focused editor or discarding its input.

To compare different sizing modes, replace the Order details Group's
`options.layout` with:

```json
{
  "width": 300,
  "minWidth": 200,
  "responsive": {
    "medium": { "span": 6 },
    "wide": { "weight": 2 }
  }
}
```

It uses 300 px below 640 px, six tracks from 640 px, and weight two from
1,000 px. Its minimum width remains 200 px throughout. In the UI Schema
editor, change `medium` to `meduim` and check the authoring warning. The
fixed width still applies until `wide` matches.
