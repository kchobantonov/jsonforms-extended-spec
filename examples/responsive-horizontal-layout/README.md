# Horizontal layout: container breakpoints

The [responsive layout contract](../../docs/spec.md#67-container-breakpoints)
places Order details and Delivery side by side as space becomes available.
Below 640 CSS pixels, both groups occupy the full row. From 640 pixels they
split the row evenly. At 1,000 pixels Order details gets eight of twelve
columns and Delivery gets four.

Type into Order notes, then resize the form's containing pane while leaving
the window size unchanged. The two groups should reflow without replacing
the focused editor or discarding its input.
