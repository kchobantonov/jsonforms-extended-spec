# Signature capture

**Example ID** `signature-capture` · **Domain** Workshop checkout

The optional JSON Forms Extended
[signature capture renderer](../../docs/spec.md#18188-signature-capture)
uses a string Control with `options.format: "signature"`. Both fields bind to
the same PNG data URL schema. **New signature** starts unset. **Saved
signature** starts with a synthetic stroke sample for preview and replacement.
The example host configuration permits inline image previews through
`jsonformsExtended.security.urlPolicy.allowImageDataUrls`.

## Try the example

1. Open **New signature** and try Accept before drawing. Accept is unavailable.
   Draw a mark and accept it. Verify the field contains a single PNG data URL
   and that the preview appears after reload.
2. Open **Saved signature**. The drawing surface starts blank. Draw, clear the
   drawing and cancel. The original preview and string are preserved. Open it
   again, draw and accept to replace the saved image.
3. Open a draft and replace the committed value from the host, or switch the
   form to read-only. The previous draft cannot write to the field. The
   committed image remains available for preview.
4. Remove the saved signature through its separate removal action. Repeat
   with `clearable: false` and confirm that the draft can still be cleared.

Check keyboard access to the actions, visible focus when entering and leaving
a session, and preservation of a draft when the viewing area narrows. An
application can provide a PNG upload alternative using the same field schema
and `options.format: "file"`. The host supplies and validates any alternative
capture path required by its workflow.

## Adapter verification

See the [verification backlog](../../docs/todo.md#todo--signature-capture-adapter-verification)
for executed adapter cases and remaining checks.

The web implementations use pointer input on a fixed 640 × 240 canvas that
scales with the layout. Incoming previews are limited to PNG data URLs up to
2 MiB in string length, 4096 pixels on either axis, and 4 megapixels overall.
The host supplies a non-drawing path where required.
