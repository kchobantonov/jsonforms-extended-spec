# Signature capture

**Example ID** `signature-capture` · **Domain** Workshop acknowledgment

The optional [signature capture renderer](../../docs/spec.md#18188-signature-capture)
uses `options.format: "signature"` to select the pad. The example enables PNG
data URL previews through the host's image URL policy.

1. **New signature** fills the form's available width, starts empty and is
   required. Its schema describes a PNG
   data URL. Open the pad, draw a stroke, and switch themes before choosing
   **Accept**. The draft stays in place and the exported PNG has a transparent
   background. Try a stroke near the edge. After Accept, the stroke stays in
   place and the default ink remains visible when you switch themes.
2. **Styled signature** uses a plain string schema. The UI Schema selects the
   pad and sets the ink, stroke width, and cream paper. Open **Sign again**,
   draw, then clear or cancel. The original preview survives. Accept a new
   draft to see the configured paper in the saved image. The separate removal
   action clears the saved value. Drag the divider beside the pad to resize
   the pane while drawing. The frame keeps its height and the draft scales
   proportionally within it. The accepted preview fits in the same position.
3. **Recorded signature** displays a saved image in read-only mode alongside
   the styled pad. Its layout limits the preview to 640 CSS pixels.
4. **Imported signature** contains transcribed text. The renderer shows
   preview feedback and lets the user sign again to replace the value. Widen
   the form to compare its 640 CSS pixel layout limit with the full-width
   **New signature** above.
5. Set `jsonformsExtended.security.urlPolicy.allowImageDataUrls` to `false`.
   Check for accessible feedback on saved PNGs. Draw and accept a new signature
   and verify that its PNG string is committed even while its preview is
   unavailable. Re-enable the option and check that both previews return
   with the same saved values.

Check that the frame and feedback follow the theme, that transparent images
stay readable, and that the saved PNG survives a theme change byte for byte.
The host can provide a PNG upload control for a non-drawing path.

See the [adapter verification backlog](../../docs/todo.md#todo--signature-capture-adapter-verification)
for executed checks and remaining cases. The web implementations use pointer
input and a 240 CSS pixel signing surface. The backing canvas is sized when the
draft opens and stays stable through resizes. Incoming previews are limited to
PNG data URLs up to 2 MiB in string length, 4096 pixels on either axis, and 4
megapixels overall.
