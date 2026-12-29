# Example review and release disposition

## Evidence

The desktop comparison contains **1,116 screenshots** across all 62 examples
in English and Bulgarian and nine renderer sets. The 420 px
gallery contains **522 screenshots** across twenty-nine layout-sensitive examples.
The 820 px responsive gallery contains **72 screenshots**. The full
desktop capture finished without browser exceptions or capture failures.

- [Desktop side-by-side gallery](../local/examples-audit/index-1280.html)
- [420 px gallery](../local/examples-audit/index-420.html)
- [820 px gallery](../local/examples-audit/index-820.html)
- [Group border and title options](../local/examples-audit/states/group-frame-options/index-1280.html#group-layout-en)
- [Previous desktop gallery](../local/examples-audit-before-second-review/index-1280.html)
- [Collection pager before the fixes](../local/examples-audit/before-fixes/collection-pagination/bg/)
- [Collection pager after the fixes](../local/examples-audit/index-1280.html#collection-pagination-bg)
- [Additional errors in Bulgarian](../local/examples-audit/index-1280.html#additional-errors-bg)
- File control in [the desktop gallery](../local/examples-audit/index-1280.html#file-control-en) and [the phone gallery](../local/examples-audit/index-420.html#file-control-en).
- Input adornments in [the desktop gallery with before-and-after links](../local/examples-audit/index-1280.html#input-adornments-en) and [the phone gallery](../local/examples-audit/index-420.html#input-adornments-en).
- Job Application navigation in [the desktop gallery with archived screenshots](../local/examples-audit/index-1280.html#job-application-en) and [the phone gallery](../local/examples-audit/index-420.html#job-application-en).
- Kitchen sink First name Clear in [the desktop gallery with the archived React shadcn screenshot](../local/examples-audit/index-1280.html#kitchen-sink-en) and [the phone gallery](../local/examples-audit/index-420.html#kitchen-sink-en).
- Mixed control type labels in [the Bulgarian desktop gallery with before-and-after links](../local/examples-audit/index-1280.html#mixed-control-bg) and [the phone gallery](../local/examples-audit/index-420.html#mixed-control-bg).
- Null control in [the desktop gallery with before-and-after links](../local/examples-audit/index-1280.html#null-control-en) and [the phone gallery](../local/examples-audit/index-420.html#null-control-en).
- Password reveal placement in [the desktop gallery with the archived Vue shadcn screenshot](../local/examples-audit/index-1280.html#password-control-en) and [the phone gallery](../local/examples-audit/index-420.html#password-control-en).
- Property pagination Clear placement in [the desktop gallery with the archived React shadcn screenshot](../local/examples-audit/index-1280.html#property-pagination-en) and [the phone gallery](../local/examples-audit/index-420.html#property-pagination-en).
- Property pagination section headings in [the desktop gallery with the previous React Ant Design and Vue layouts](../local/examples-audit/index-1280.html#property-pagination-en) and [the phone gallery](../local/examples-audit/index-420.html#property-pagination-en). Chromium checks cover the default add row, an authored title, and a section-level rejection in English and Bulgarian.
- Svelte shadcn input borders at the same viewport and state [before](../local/examples-audit/before-fixes/svelte-inputs/responsive-horizontal-layout/en/svelte-shadcn.png) and [after](../local/examples-audit/421/responsive-horizontal-layout/en/svelte-shadcn.png).

The evidence check compared the authored responsive example at all three
widths across all nine renderer sets. Order details and Delivery stack at
420 px, share the available width at 820 px, and use the wider Order details
column at 1280 px. The same check verified the Bulgarian handbook validation
message, the collection title and column labels, the accessible pager labels,
the Bulgarian Contact section and both server-action labels, JSON inference
after applying the README sample, and the computed standalone
Flowbite and shadcn text input border.

The File control recapture covers all nine renderer sets at 420 and 1280 px in
English and Bulgarian. Vue Ant Design and Vue shadcn now show stored filenames
as chips within the picker field, with separate remove and clear actions.
The packaged checks cover chooser cancellation, append, remove, clear, a
single-file field and desktop table cells.
The broader Vue Ant Design file suite still reports that switching a table to
read-only replaces session-only filenames with numbered attachment labels.
The same check reproduces with the earlier file renderer and preserves the
stored attachment data.

Input adornments checks the packaged picker and reveal buttons against the
field, prefix and value at both widths and in both locales. React shadcn uses
leading temporal pickers, and the Color, Cron and Duration buttons sit inside
the field. Svelte shadcn Sketch centers the reveal and picker buttons, and
Skeleton separates its date pickers from the value. Vuetify preserves inline
prefix and suffix text. Flowbite shows one select arrow alongside the suffix.

The refreshed Sketch Job Application shows the complete first number and
Personal Information label. The browser check verifies their bounds on entry
and after navigating back. Ant Design Vue wraps long horizontal step labels
and uses spaced, neutral Previous and Next buttons.

The Kitchen sink check samples the First name Clear button from mount in
React shadcn and both Svelte shadcn themes. It measures the button on hover
and focus, checks that blur preserves the value, and explicitly clears the
field while checking input focus. In the React shadcn test page, removing
the shadow-root translation default reproduced the archived 16 px downward
offset. The rebuilt package centers the button.

Mixed control verifies localized selected types and options for scalar and
structured values. It switches the mounted form between English and
Bulgarian and compares the stored data before and after. The Vuetify
structured check mounts the authored controls directly in the same form
because the tab did not switch after the locale change in the audit host.

Null control now shows Vue checkbox states without redundant visible captions.
The state descriptions remain associated with the checkboxes. The same audit
checks that absence is unchecked and an invalid import is indeterminate in
Svelte. It verifies that mounting preserves the imported value, clearing
restores absence, and checking writes explicit null.

## Fixed and verified

| Finding | Fix and evidence |
| --- | --- |
| React Ant Design omitted the Draft-07 tree root’s name. Ant Design Vue, Vue shadcn, and Vuetify opened another type picker in the root detail. | Rendered the resolved tree node label in React Ant Design and kept the narrowed object schema at the Vue editing boundary. Chromium verified the localized root name and Title field across all nine renderer sets in both languages. The four affected bundles also persisted a Title edit through tree navigation. [Before](../local/examples-audit/draft07-before/1280/draft-07-metaschema/en/) · [Updated comparison](../local/examples-audit/index-1280.html#draft-07-metaschema-en) |
| The Contact name Clear button appeared below the field in Svelte shadcn Sketch. In React shadcn it straddled the bottom border, as did the branch selector's Clear button. | Sketch outlines now use a positioning fallback that yields to the field's styles. React shadcn supplies the translation defaults inside its shadow root. Chromium checked positioning, focus, blur and clearing in Combinators and Categorization across both languages, at 420 and 1280 px, in Sketch, Svelte shadcn and React shadcn. [Sketch before](../local/examples-audit/clear-position-before/1280/combinators/en/svelte-shadcn-sketch-focused.png) · [Sketch after](../local/examples-audit/1280/combinators/en/svelte-shadcn-sketch-focused.png) · [React after](../local/examples-audit/1280/combinators/en/react-shadcn-focused.png) |
| The older Sketch capture showed Clear below the populated `gate` field. The current outline fix kept it inside the field, but the shadcn button's opacity still flashed at startup in both Svelte themes. | Disabled the base button transition at rest and retained the reveal transition on hover and focus. The browser audit samples the initial frames before taking a screenshot, then checks hover, focus, blur and explicit clearing. [Idle Sketch](../local/examples-audit/1280/destructive-confirmation/en/svelte-shadcn-sketch.png) · [Focused Sketch](../local/examples-audit/1280/destructive-confirmation/en/svelte-shadcn-sketch-focused.png) |
| The older React shadcn Cron screenshot showed each schedule picker icon along the bottom border. | The rebuilt bundle uses the same shadow-root translation defaults as the Clear buttons. The recapture measures all three Cron picker buttons across nine renderer sets at desktop and phone widths in both locales. [Before](../local/examples-audit/cron-picker-before/1280/cron-control/en/react-shadcn.png) · [Updated comparison](../local/examples-audit/index-1280.html#cron-control-en) |
| Older Editor details screenshots showed the mixed type Clear button low in React shadcn and below the selector in Sketch. | The current shadow-root translation and Sketch outline fixes already center the button. Refreshed the gallery and checked that Clear stays inside the focused selector and has a separate hit area from the arrow in React shadcn, Svelte shadcn, and Sketch. [React shadcn before](../local/examples-audit/mixed-type-clear-before/1280/editor-details/en/react-shadcn.png) · [React shadcn focused](../local/examples-audit/1280/editor-details/en/react-shadcn-focused.png) |
| Vue's standalone pagers stayed in English when the form switched to Bulgarian. The demo supplied a private fallback. | Moved the renderer strings into the shared translator at the matching locale. The mounted catalog regression failed on the original implementation and passed after the change. All three rebuilt Vue elements exposed localized paging and page-size controls. |
| React Ant Design gave the actual pager buttons the accessible names `left` and `right`. Its size picker read `Page Size` while the surrounding pager was localized. | Routed the navigation and picker names through the active form translator while keeping the Ant Design pager. The mounted renderer regression failed before the change and passed afterward. The built element exposes the localized names on the controls themselves. |
| The collection example supplied English and Bulgarian catalogs without assigning their prefixes to the collection and columns. | Added the schema prefixes and regenerated the browser module. The fixture regression failed before the change and passed afterward. The final capture verified all four authored labels across the nine sets. |
| The Additional errors catalog had translations that the standalone form never looked up. Other examples also relied on demo-specific bindings or lacked Bulgarian catalogs. | Bound the published labels and added bilingual catalog coverage for all 62 examples. The browser check looks for the translated Contact group, Email and Phone fields and both action buttons in all nine sets. |
| React Ant Design and shadcn could show array choice labels in English even with a Bulgarian catalog. | Resolved choices through the active translator. Mounted tests check the labels and stored values. The rendered array choice example checks Bulgarian option and selected labels across all nine sets. |
| The Svelte shadcn and Flowbite standalone inputs lost their visible borders on an unstyled host page. | Restored the Tailwind border custom-property default inside the shadow stylesheet. The shadcn browser test reproduced a computed border style of `none`. The shared shadcn stylesheet also serves Sketch, whose separate design tokens remain in place. Browser regressions passed in shadcn and Flowbite. |
| Vue shadcn put the sales dashboard titles across the top border of the cards. | Moved the titles inside the card frames for headerless tables, preserving the accessible group names. [Before](../local/examples-audit/before-fixes/vue-shadcn-sales-dashboard/1280.png) · [Updated desktop gallery](../local/examples-audit/index-1280.html#table-layout-spans-en) · [Updated narrow gallery](../local/examples-audit/index-420.html#table-layout-spans-en) |
| Svelte shadcn Sketch used straight row borders in the release-readiness table. | Drew hand-drawn dividers along the actual cell edges, including spans, and kept native table semantics. [Before](../local/examples-audit/before-fixes/svelte-sketch-release-readiness/en.png) · [Desktop gallery](../local/examples-audit/index-1280.html#table-layout-en) |
| Vue shadcn's Rollout status Select had no dropdown indicator. | Added a chevron to the shared Reka UI trigger and checked keyboard selection and spacing next to Clear. [Before](../local/examples-audit/before-fixes/vue-shadcn-rollout-select/en.png) · [Desktop gallery](../local/examples-audit/index-1280.html#table-layout-en) |
| Skeleton’s segmented radio group hid the selected Express label in Choice controls. The checked radio was present, but its text expected a background from a zero-size animated indicator. | Scoped the indicator lookup to the Web Component and added a selected-segment highlight when geometry is unavailable. Browser regressions cover horizontal and vertical display. [Before](../local/examples-audit/choice-radio-recapture/1280/choice-controls/en/svelte-skeleton.png) · [After](../local/examples-audit/1280/choice-controls/en/svelte-skeleton.png) |
| The standalone Skeleton Rollout status and Deployment note fields collapsed to 18 px on a plain host page. Once the sizing tokens were restored, the trigger's original translate transform still shifted its chevron upward. | Applied Skeleton's root defaults inside the shadow host and reset the trigger transform. The browser audit checks the theme font, both field heights, and the chevron's position in English and Bulgarian. [Before](../local/examples-audit-before-second-review/1280/table-layout/en/svelte-skeleton.png) · [Updated screenshot](../local/examples-audit/1280/table-layout/en/svelte-skeleton.png) |
| Ant Design Vue and Vue shadcn displayed color swatches beside the text border. React shadcn and Svelte Skeleton swatches crossed the bottom border. | Moved the Vue triggers inside the fields and corrected the vertical fit in React shadcn and Svelte Skeleton. The browser compares the four text-entry color formats across all nine renderer sets. [Before](../local/examples-audit/before-fixes/color-picker-frame/en/) · [Desktop gallery](../local/examples-audit/index-1280.html#color-control-en) · [Narrow gallery](../local/examples-audit/index-420.html#color-control-en) |
| An earlier React shadcn capture showed both missing field borders and a low swatch. | The current standalone stylesheet supplies the shadow-root border default. A blank-host Chromium regression checks text, textarea, select, checkbox and color borders, plus swatch centering and text clearance. The test fails independently when the border default or swatch centering is removed from a temporary build. [Updated color comparison](../local/examples-audit/index-1280.html#color-control-en) |
| Additional tuple items had mismatched Delete placement in Vue shadcn, Vue Ant Design and Svelte Flowbite, and a divider under the React Ant Design label row. | Put compact Delete buttons on the label row above full-width editors, and removed the React Ant Design divider. Checked label alignment and width in Chromium at desktop and phone sizes. [Before](../local/examples-audit/before-fixes/tuple-tail-layout/1280/en/) · [Desktop gallery](../local/examples-audit/index-1280.html#additional-items-pagination-en) · [Narrow gallery](../local/examples-audit/index-420.html#additional-items-pagination-en) |
| All three Vue sets used English for the Additional items heading, generated tuple positions, and Add and Delete actions in Bulgarian. React Ant Design, React shadcn, and all four Svelte sets exposed the Bulgarian strings. | Added the tuple messages to Vue's shared Bulgarian renderer catalog. The same screenshot check now verifies the heading, five positions and actions in every set at all three widths. [Bulgarian gallery](../local/examples-audit/index-1280.html#additional-items-pagination-bg) |
| The Vue shadcn pager showed a full-width native select. Ant Design Vue put a separate caption before its size control. | The shadcn pager uses a compact Select beside arrow navigation and the page indicator. Ant Design Vue uses its native size changer with a localized suffix. Vuetify's standard data-table footer shows the separate caption. [Before](../local/examples-audit/before-fixes/vue-tuple-pagers/1280/bg/) · [Updated gallery](../local/examples-audit/index-1280.html#additional-items-pagination-bg) |
| Vue and Svelte hid enabled local pagers on single-page results. React hid them on empty results. | All nine renderer sets keep the footer mounted and disable navigation at the boundaries. A browser regression failed on the original bundles and now passes in English and Bulgarian at 420, 820 and 1280 px. It covers empty, single-page and multi-page results, fixed page size and disabled pagination. [Single-page dynamic properties](../local/examples-audit/index-1280.html#additional-properties-en) · [Paginated tuple items](../local/examples-audit/index-1280.html#additional-items-pagination-en) |
| Applicants showed invisible unchecked boxes and editor borders in React shadcn. The Ant Design Vue and shadcn tables had individual row Delete buttons, and Ant Design Vue drew vertical dividers through the body. Ordinary Vuetify table editors had no underline. | Restored the React shadcn borders, added row and page selection and a toolbar Delete action in Vue, and used localized pencil actions for row details. Removed the full-height Ant Design Vue dividers and restored Vuetify's normal-table underlines. [Before](../local/examples-audit/before-fixes/applicants/en/) · [Updated comparison](../local/examples-audit/index-1280.html#ag-grid-en) · [Vuetify normal-table error](../local/examples-audit/states/applicants/bg/vuetify-normal-table-error.png) · [Vuetify AG Grid error](../local/examples-audit/states/applicants/bg/vuetify-ag-grid-error.png) |
| The React Email editors stopped at 360 px in cells nearly 590 px wide, Vue reserved space for an absent validation icon, and standalone Skeleton fields had no distinct outline. | Column settings now size the column without limiting the nested React editor. Valid Vue cells use the available width, while invalid cells still show their validation actions. The Skeleton editor has a themed outline in the standalone element. [Before](../local/examples-audit/before-fixes/applicants-editor-width/bg/) · [Updated comparison](../local/examples-audit/index-1280.html#ag-grid-bg) |
| Sketch drew straight borders around the Array choices multi-selects, and the standalone Skeleton fields lost their inset rings. | Sketch now draws the field outline around the whole trigger. Skeleton initializes the shadow defaults its native field rings need. The browser also confirms the current React shadcn bundle applies borders to both multi-selects and unchecked options. Keyboard open and close passed in both locales. [Before](../local/examples-audit/before-fixes/array-choice-frames/en/) · [Updated comparison](../local/examples-audit/index-1280.html#array-choices-en) |
| The React shadcn Button actions screenshot showed the language buttons and Reset as plain text. | The current standalone build includes the shadow-root border default. The audit now verifies visible outlines at rest for both language buttons, Reset, and Declares neither in React and Svelte shadcn in both locales. [Updated comparison](../local/examples-audit/index-1280.html#button-actions-en) |
| The two standalone React renderers displayed the literal `{limit}` in the Categorization example. | The standalone and demo translators now share authored catalog interpolation. The standalone unit tests cover changed limits and unresolved tokens. The mounted example checks that Contact name shows the minimum length of 3 in both languages. [Before](../local/examples-audit/before-fixes/validation-parameters/en/) · [Updated comparison](../local/examples-audit/index-1280.html#categorization-en) |
| All three Vue sets omitted data markers from populated category headers. | Vue shows the localized marker after the validation icon in tabs, steppers and accordions. The browser check covers both locales across all nine sets and exercises explicit opt-out and clearing a populated category in Vue. [Before](../local/examples-audit/before-fixes/category-data-indicators/en/) · [English comparison](../local/examples-audit/index-1280.html#categorization-en) · [Bulgarian comparison](../local/examples-audit/index-1280.html#categorization-bg) |
| Emergency contact displayed its data-presence marker before validation in Ant Design Vue, Vue shadcn, and Vuetify. | Moved the data-presence marker after validation in the shared Vue Group header. The collapsed header check verifies visual and DOM order across all nine renderer sets in both languages. [Before](../local/examples-audit/group-indicators-before/1280/container-validation-indicator/en/) · [Updated comparison](../local/examples-audit/index-1280.html#container-validation-indicator-en) |
| Vuetify put Add before Delete in the Sessions toolbar. | Moved Delete ahead of Add in the shared Vuetify table and AG Grid toolbar. The browser checked visual and keyboard order for the ordinary table across all nine sets in both locales. [Before](../local/examples-audit/before-fixes/vuetify-toolbar/en/vue-vuetify.png) · [Updated comparison](../local/examples-audit/index-1280.html#array-controls-en) |
| React Ant Design and React shadcn put Collapse after the row actions. | Both now follow the Collapse, Delete, Add sequence in ordinary table and AG Grid toolbars. The Sessions example checks visual and tab order across all nine sets. [Before](../local/examples-audit/before-fixes/table-collapse/en/) · [Updated comparison](../local/examples-audit/index-1280.html#array-controls-en) |
| Svelte shadcn lacked outer array frames, and Vue shadcn and Skeleton put the trailing item chevron before Delete. | Added themed outer borders to ordinary and expandable Svelte shadcn arrays. Moved the trailing item chevrons after Delete in Vue shadcn and Skeleton. [Before](../local/examples-audit/before-fixes/array-detail-frames/en/) · [Updated comparison](../local/examples-audit/index-1280.html#array-detail-modes-en) |
| Vue shadcn and Ant Design Vue put the `sensor-x` error before its name and indented its value editor. Ant Design Vue also boxed Rename and Delete. | The error follows the name and the actions share the label row. The editor has the same width as the valid sensor row. Ant Design Vue uses compact text buttons. [Before](../local/examples-audit/before-fixes/property-name-layout/1280/en/) · [Updated gallery](../local/examples-audit/index-1280.html#additional-properties-en) · [Phone](../local/examples-audit/index-420.html#additional-properties-en) |
| Skeleton's property and tuple item actions extended into the value field below the label. The composed regions gallery still showed the earlier layout. | Reserved the property action height in the label row and placed tuple Delete inside the positional heading. Recaptured both tabs of Composed object and tuple regions with the rebuilt Skeleton bundle. The verifier checks label alignment and editor clearance in all four Svelte variants at desktop, tablet and phone widths in both locales. Skeleton's property and tuple Delete buttons both measure 28 px. [Older Skeleton capture](../local/examples-audit/composed-regions-before/1280/composed-regions/en/svelte-skeleton.png) · [Profile references](../local/examples-audit/1280/composed-regions/en/svelte-skeleton.png) · [Course lessons](../local/examples-audit/1280/composed-regions/en/svelte-skeleton-lessons.png) |
| The locale comparison found English labels in Conditional fields and Conditional template slots across all nine sets. | Reused the existing catalog prefixes for both discriminator fields. The Bulgarian screenshot checks verify the translated field label. [Conditional fields](../local/examples-audit/index-1280.html#conditional-fields-bg) · [Conditional template slots](../local/examples-audit/index-1280.html#conditional-template-slots-bg) |

A missing Svelte Flowbite preview appeared while the initial production rebuild
was in flight. It rendered after the build completed and in the full stable
capture. The comparison host was also corrected to install trusted resource
targets before mounting and to apply the JSON inference sample with the schema
left absent.

## Remaining parity and release gates


- **Vue JSX templates.** The first tab of the shared Template layout example
  presents `template.unsupportedLanguage` in Ant Design Vue, shadcn-vue and
  Vuetify. It renders in React and Svelte. Vue supports the Ractive and Vue
  template languages. Decide whether the JSX profile is required for the
  shared gallery, then exercise the selected engine and its slots in the
  real Vue registries. [Matched screenshots](../local/examples-audit/index-1280.html#template-layout-en)
- **Resource controls.** With the same trusted provider, the three Vue
  sets show a separate Search choices field and Load more choices button
  next to the authored commands. Skeleton also adds Load more choices.
  React and several Svelte sets expose resource interactions through their
  picker. Compare the open picker, keyboard path and narrow view before
  deciding whether the separate controls are required accessible equivalents
  or duplicate commands. [Matched screenshots](../local/examples-audit/index-1280.html#resource-interactions-en)
- **Collection action names.** The Bulgarian collection example still shows
  an English Add action name in Ant Design React and the three Vue sets. The
  React Ant Design selection header also announces Select all in English.
  The fixed pager translations and fixture prefixes leave these separate
  renderer defaults visible. [Matched screenshots](../local/examples-audit/index-1280.html#collection-pagination-bg)
- **Widget accessibility text.** Some native widget metadata still uses
  English. Examples include native Ant Design numeric stepper and icon names.
  The standalone Vue shadcn and Vuetify steppers use the localized renderer
  strings.
- **Explicit table headers.** The Table row details example still supplies
  literal English headings for two virtual columns. The locale scan reports
  **Applicant summary** and **Full name** across the nine sets. [Possible English fallbacks](../local/examples-audit/locale-candidates-1280.json)
- **Acceptance scope.** Snapshot comparison covers the recorded states.
  Host actions, registered native template functions, inactive tabs,
  strict validator behavior, and physical IME require separate execution.
  Existing validator exceptions remain in the release review.
- **Delivery.** Current React, Svelte and Vue workspaces still override the
  spec and core with local preview archives. Final registry dependency pins,
  clean frozen installs and packed Web Component consumer checks against those
  released versions are outstanding. Public npm returned 404 for spec 1.4.0
  and core 0.1.0 during this review. [Release review](../release-readiness.md)

The spec package check and isolated consumer passed. Shared core's full check
passed with 459 tests. React and Svelte production builds and release tests
passed, with 68 and 66 release checks respectively. The Vue production build
and eight release checks passed. Each Vue family passed the 21 scoped and
31 portable browser cases in both standalone and packed delivery. The built
Vue table suite also passed for all three families. The packed
React Web Components passed in automatic and manual registration modes, and
all four packed Svelte elements passed the browser consumer suite. Vue also
verified downstream declarations for its public packages.
The parity and delivery gates above still apply.

## Kotlin handoff after the release gates

The checked-out Kotlin catalog pins 2.4.21. JetBrains lists stable **2.5.0**.
The Kotlin phase starts with the compiler, serialization and Compose compiler
plugin upgrade and reruns the existing JVM, JS and Wasm build and test
matrix. [Kotlin releases](https://kotlinlang.org/releases.html),
[Kotlin Multiplatform compatibility](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html)

The repo already builds the Compose UI browser demo for JS and Wasm. Treat
native DOM delivery as a separate renderer capability. Compose HTML currently
targets Kotlin/JS. A DOM renderer that also targets `wasmJs` can use browser
interop or a DOM framework supporting both targets. Verify shared source
feasibility with a field, a collection pager and an accessible dialog before
committing to two DOM distributions. [JetBrains Compose target descriptions](https://github.com/JetBrains/compose-multiplatform),
[Kotlin/Wasm browser interop](https://kotlinlang.org/docs/wasm-js-interop.html),
[Kotlin web overview](https://kotlinlang.org/docs/web-overview.html)

Place the Kotlin authoring DSL in common code over the existing UI schema
models. Pilot typed builders for layout, control, scope, options, nested details,
rules and dynamic descriptors. Compare the encoded JSON with the same fixtures
as the TypeScript helpers, including omitted fields, explicit nulls,
escaped paths, and extension keys. The same models should feed native Compose,
canvas web and DOM renderers. Kotlin implementation and upgrade remain gated
by the web release-readiness work.
