# Job application

A nested application form kept alongside the broader kitchen-sink journey. It
exercises applicant details, skills, experience, preferences, agreements,
resumes, and references in one realistic record. The authored buttons request
form locale and theme changes. Hosts register `changeLang` (read
`params.lang` as `en` or `bg`) and `toggleMode` (switch the form between light
and dark). Both actions affect the form without changing the surrounding
application language or theme; the JSON actions do not change state on their own.

On a host without the Ractive engine, the native gallery can use a labeled
layout and ordinary buttons for these same actions. Try the actions from
Experience. Changing the form language or theme should keep Experience
selected and leave the stored application unchanged.

`uischema.json` and the named forms in `uischemas.json` are portable. The
generated example export includes that registry, so hosts can render the
applicant, address, and position templates without per-framework adapters.
The applicant template gives the picture and file picker one share of the row
and the input fields three shares; minimum widths let the columns wrap when
space is limited.

The Kotlin gallery uses container breakpoints to place the profile, details,
and paired fields on full-width rows in narrow panes. Wider panes retain the
profile and details columns and paired fields. Resize the form while editing
an applicant field to check that its focus and binding survive the move.

The sample profile picture is an inline PNG. `config.json` opts into image data
URLs so hosts can display that picture under the URL policy.

The picture's schema uses `format: "uri"`; its Control explicitly selects the
file picker with `options.format: "file"`. It deliberately omits
`contentEncoding: "base64"`: a complete data URI is not a raw Base64 payload.
Combining those schema settings can pass browser validation yet fail an asserting
backend validator. See the
[file-picker configuration pitfall](../../docs/implementation-pitfalls.md#file-picker-selection-and-content-encoding-are-independent).

The English and Bulgarian catalogs group `static-text` and field labels as nested
JSON objects. Hosts resolve dotted keys through those objects while preserving
literal dotted-key precedence (see [internationalization](../../docs/spec.md#98-renderer-owned-strings)).

Check that the first step number and the full Personal Information label fit
on initial render and after returning with Previous. On a narrow screen,
advance to a step whose header starts outside the navigation viewport. The
header should scroll into view with its label intact. Previous is disabled on
the first step, and both navigation buttons have distinct targets.
