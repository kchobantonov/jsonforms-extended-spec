# Custom fonts in a form

Reuse the [JSON Schema](schema.json) and [UI schema](uischema.json) with any
renderer. The host passes the first two values in `schema.examples` to the
forms as their initial data. [Patrick Hand](PatrickHand-Regular.ttf) makes
the custom face easy to distinguish from the system font. [Font license](OFL.txt)

## Acceptance check

1. Start with the host's usual font. Mount two forms using the shared fixture
   and apply Patrick Hand through the renderer's font or theme API.
2. Verify both forms render their field text with Patrick Hand and that the
   host heading retains its original font.
3. Remove one form and check that the remaining field still renders with
   Patrick Hand.

## Run the browser example

The [browser page](index.html) runs the same check using the selected DOM-based
custom element. It supplies the font through `customStyle` and checks that
both inputs share one loaded face. The page removes one form and verifies the
remaining input again. Use the browser's rendered-font inspector to confirm
which face drew the glyphs.

Follow the [browser setup instructions](../../docs/implementation-web-typescript.md#run-the-font-example-locally)
to install a renderer bundle. For native and canvas hosts, reuse the same data
and font asset and follow the acceptance check with the host's typography API.
