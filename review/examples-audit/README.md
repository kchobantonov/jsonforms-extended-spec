# Spec example screenshot review

Open the generated [desktop gallery](../local/examples-audit/index-1280.html),
[medium breakpoint](../local/examples-audit/index-820.html) or
[narrow gallery](../local/examples-audit/index-420.html). Each example groups
all renderer sets for the same locale and viewport. Click an image for its
original resolution. The JSON beside each screenshot includes the accessibility
tree, measured element rectangles, host setup and browser diagnostics.

## Reproduce

Build the Vue, React and Svelte workspaces with their ordinary build commands.
Run the capture from the spec repository with the sibling projects available.
The harness uses the Vue workspace's Playwright and its installed Chromium.

```sh
node review/examples-audit/capture.mjs
node review/examples-audit/compare.mjs
node review/examples-audit/capture.mjs --width=820 --example=file-control,responsive-horizontal-layout,additional-items-pagination,additional-properties,composed-regions
node review/examples-audit/compare.mjs 820
node review/examples-audit/capture.mjs --width=420 --example=property-pagination,password-control,null-control,mixed-control,kitchen-sink,job-application,file-control,responsive-horizontal-layout,layout-sizing,group-layout,split-layout,table-layout-spans,conditional-fields,input-adornments,numeric-controls,string-controls,choice-controls,color-control,cron-control,additional-items-pagination,tuple-control,additional-properties,composed-regions,container-validation-indicator,destructive-confirmation,editor-details,ag-grid,array-choices,button-actions
node review/examples-audit/compare.mjs 420
node review/examples-audit/verify.mjs
```

`--renderer`, `--example` and `--locale` accept comma-separated selectors.
Keep the renderer output directories stable during capture. Development builds
and package scripts can replace chunks while the browser is importing them.

The desktop run targets all 62 examples in English and Bulgarian across nine
renderer sets. The default view is the authored initial
state, with two mounted forms for the dynamic playground, a local directory
provider, a local company provider, applied sample data for inference and the
font lifecycle setup. Chromium uses a common viewport, light appearance,
reduced motion and a fixed date in UTC. Local galleries and screenshots stay
under the existing ignored `review/local/` directory.

Named role and count differences are comparison candidates. Compare the
screenshot, accessible name, authored settings and relevant example state
before deciding whether a difference is a defect. Verify placement by
relative position and ownership. Native roles, icon shapes, spacing, and
extra step or page shortcuts can vary where the spec permits them.

Each gallery also links a list of possible English fallbacks. The comparison
pairs the English and Bulgarian captures for each renderer and flags matching
Latin-only labels, headings, accessible names, and rendered text. Check the
matching screenshot to distinguish a fallback from a sample value, a product
name, or a technical term. The verifier asserts the expected Bulgarian text
for the tuple section, each displayed position, and the Add and Delete
actions at every reviewed width. For the Vue shadcn and Ant Design pagers,
it also checks the size changer's presentation and opens it with the keyboard,
changes the size, and moves to the next page in both locales.
Each renderer also exercises the same tuple footer through two items, no
items, two pages, and back to one page. The check verifies that the footer
stays mounted, then checks fixed-size and unpaginated configurations.
The Additional properties check measures the invalid `sensor-x` name and
its actions against the valid sensor row at each width.
For all four Svelte variants, the audit also checks that Rename and Delete
align with the property name, and that the additional item's Delete aligns
with its positional label. It checks both locales at each width.
The Composed object and tuple regions example repeats these checks with the
sections and pagers placed in separate slots. Each capture includes the
Profile references tab and a companion `-lessons.png` for Course lessons.
The Vuetify bundle kept Profile references active after tab activation.
Its lesson screenshot mounts Course lessons first to verify the field layout.
The Applicants check selects and deletes two distinct rows, verifies the
unchecked controls and Vue detail tooltips, and captures the invalid email
in the Vuetify normal table and AG Grid under `states/applicants`.
It measures the themed field boundaries and content widths for Name, Email,
and Years of experience across all nine renderer sets.
The Array choices check verifies both multi-select frames and keyboard open
and close behavior in React shadcn, Svelte shadcn, Sketch, and Skeleton.
The Categorization check verifies that populated tabs show a localized data
marker after any validation marker. It also captures the Vue stepper and
accordion under `states/categorization` and checks that a category can opt
out and that clearing a field removes its category's data marker.
The Container validation indicator check verifies that the collapsed Emergency
contact Group displays validation before data presence in the DOM and on the
same visual row at desktop and phone widths.
The Color control check measures whether each swatch trigger fits within its
text field. It also opens and closes the affected Vue pickers by keyboard.
The Cron control check verifies that the three schedule buttons are centered
within their fields. In React shadcn it also opens the first picker with Enter
and verifies that Escape closes it while preserving the expression.
The Destructive-change confirmation example samples the startup frames of the
populated `gate` field in the shadcn and Sketch renderers. It also checks that
Clear stays within the field on hover and focus and hides again on blur.
The Editor details check focuses the mixed type dropdown in React shadcn,
Svelte shadcn, and Sketch. It measures the Clear type button against the
dropdown frame and arrow and verifies that the button can receive a click.
The Draft-07 metaschema check looks for the localized tree root name and
the selected root's Title field. In React Ant Design and the three Vue
renderers, it edits Title, checks the host data, then verifies that the edit
survives navigation to a child node and back. The audit clock advances during
the edit so text debounce timers can finish.
The Skeleton TableLayout check measures both rollout fields and verifies that
the dropdown chevron fits and is centered in the standalone form.
The React standalone browser suite checks the packaged shadcn border styles
and swatch alignment in a blank page through automatic and manual registration.

This is a comparable Web Component host. The demo shell, every tab and
dialog state, keyboard and physical IME interaction, native template
functions and custom host actions need their own checks. The fixture's
`hostRequirements` and capture's `setup` are included in the JSON so gaps
in the review host stay visible.

See [findings and release disposition](findings.md).

The File control example checks that Vue Ant Design and Vue shadcn keep the
picker, committed attachment and available remove actions within one field at
both widths. It also exercises picker cancellation, appending, per-file removal
and clearing through the packaged controls.

The Input adornments example measures picker and reveal buttons inside the
field and between the leading adornment and value. It also checks that Vuetify
adornment text stays on one line and that Flowbite draws one arrow next to an
end adornment. The desktop gallery links the same light-mode example before
the fixes for comparison.
