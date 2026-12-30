# File control

**Example ID:** `file-control` · **Domain:** Supplier attachments

Covers the [portable UI model, the renderer contract — File control](../../docs/spec.md#18184-file-control): renderer selection, storage encodings, media filters and byte-size bounds.

## Files

| File                | Purpose                                                                     |
| ------------------- | --------------------------------------------------------------------------- |
| `schema.json`       | Four selection/storage paths and a text attachment.                         |
| `uischema.json`     | Inclusive and exclusive limits on original file bytes.                      |
| `data.json`         | Small preloaded attachments; the image and bounded attachment start absent. |
| `translations.json` | Matching English and Bulgarian labels and instructions.                     |
| the host registration          | Registers the runnable example.                                             |

No global configuration or detail registry is needed.

## What the form contains

```text
Supplier logo        image filter, data URL, at most 1 MiB
Signed contract      data URL with encoded filename, at most 1 MiB
Encoded attachment   base64 payload, at most 1 MiB
Receipt              format: byte, base64 payload, at most 1 MiB
Small text attachment text filter, more than 0 and less than 1024 bytes
```

The logo uses UI `options.format: "file"` to select the file editor and schema
`format: "uri"` to preserve the complete data URL. It omits `contentEncoding`
because the whole data URL is not a raw Base64 payload. `format: "binary"`
is the project's filename-bearing data URL convention. Neither branch sends
files to a server.

**Configuration pitfall:** Do not add `contentEncoding: "base64"` to the logo's
URI schema to select an upload widget. That conflicts with storing the complete
data URI and can fail backend content-encoding validation even when the browser
validator accepts it. Keep selection in `options.format: "file"`; see the
[file-picker configuration pitfall](../../docs/implementation-pitfalls.md#file-picker-selection-and-content-encoding-are-independent).

## Validation state

The supplied data has **no schema errors** under the demo validator. The
preloaded payloads encode “Signed.”, “Supplier” and “Paid”. This does not prove
that attachment sizes have been checked: size enforcement occurs when a local
file is selected, using its original byte size.

Bounds are numeric UI options here. This keeps the example compatible with
the demo validator's temporal format-bound keywords; those keywords do not
provide a general validator for the decoded size of an attachment.

## Expected behavior

In **Multiple files**, both Supporting files fields show the stored
`agreement.txt` inside the picker field. The file icon opens the chooser and
the chip's remove button acts on that attachment. The restricted field protects
its last required attachment. The validation-only field also offers Clear at
the end of the field. In a narrow pane, confirm that any wrapped names and
actions are still inside the same field.

Select a small file in each field and inspect the demo's data pane. The first
two controls store data URLs, while the next two store only the base64 payload.
Select an image for the logo to see the schema-derived media filter.

Open the chooser for the preloaded Signed contract and press Escape. Repeat
using the chooser's Cancel button. Check that the attachment and form data
stay the same. Repeat in Supporting files or a Related files cell to check
that the whole list stays in order. Use the field's Clear or Remove action
when you want to remove an attachment. If a file takes long enough to show
progress, use Cancel there to stop the read and check that the previous
attachment or list is still present.

Hold the pointer down on Clear, Clear all or Remove, and have the host
replace the document before release. Check that the replacement attachment
survives, even when the host republishes the same encoded value. A fresh
click removes the attachment covered by the action.

With an embedding that can simulate a chooser launch error, reject the
attempt before any file is read. Check that the saved attachment remains,
the control reports the failure, and a new chooser attempt works.

While replacing an attached file, apply a readonly rule on the enclosing
layout. The pending operation ends and the previous file remains attached
even if the host later delivers a result. Remove the rule and verify that a
fresh replacement is accepted. Repeat in the compact File cell by applying
the rule to the table.

For a host that can queue picker actions, switch the entire form to read-only
before a queued Choose file or Clear action runs. The chooser stays closed
and the saved attachment stays in the field.

For the bounded text attachment, try files of 0, 1, 1023 and 1024 bytes: only
the middle two satisfy both exclusive bounds. Main attachments accept exactly
1048576 bytes and reject larger selections. A rejected replacement must leave
the previous committed attachment and its validity intact while showing a local
warning naming the refused file. A failed read likewise leaves the committed
value intact and shows a local error. Reopen and dismiss the chooser while
that error is visible. The previous error and attachment should both stay.
For a long attachment list, narrow the field and check that its height is
bounded. Scroll to the last attachment and verify that its Remove action
and Clear all are still reachable.

With `restrict: false`, an accepted file
outside a size bound is stored but contributes an owned size error to form
validity, including in table cells and with `propagateErrors: false`. Try each
case with an already valid attachment and check that local
operation feedback does not become an additional error.

## Fallback behavior

Without a size option there is no example-defined size limit. Without a media
type there is no schema-derived chooser filter. Filters are chooser hints,
not verification of file contents. Without a file renderer, a string fallback
cannot demonstrate selection-time size checks or file conversion.

In a restricted multi-file selection, choose an oversized file followed by
two eligible files. The picker skips the oversized file and appends the
eligible files in order. If a file read fails after an earlier read has
completed, the previous attachments stay in place.

For a validation-only attachment with a known size error, update a sibling
field through the host and dismiss a fresh chooser. The attachment and its
feedback remain. Explicitly replace the document with the same encoded
attachment to retire the locally observed size and operation error.

In a validation-only array that permits duplicates, select an oversized
file whose encoded value is already present in imported data. The new entry
should have the size error. Remove it and verify that the imported copy
remains attached and the size error clears.

Open the Small text attachment chooser to check the `text/plain` hint.
Set UI `accept` to `".pdf"` and repeat, then set it to `""` to clear the
filter. Dismiss the chooser each time and check that the saved attachment
stays in place.

On the Supplier logo control, set UI `accept` to `""` and select a PDF.
If the platform can determine the selected file's media type, the saved
data URI starts with `data:application/pdf`. An unknown file type falls back
to `application/octet-stream`. If the field permits a zero-byte file, the
selection still stores a data URI with its media type and an empty base64
payload. Dismissing the chooser keeps the previous value.

In a restricted table cell, verify that attachment count limits in mandatory
`allOf` branches apply to the whole batch. Check that the Remove action names
its attachment and that an attachment required by a satisfied `contains`
minimum stays in the list.

With two required attachment matches declared in separate `allOf` branches,
start with only one match present plus an unrelated attachment.
Check that Remove and Clear all cannot drop the only required match.
Removing the unrelated file keeps the existing missing-match validation.
Try a mandatory match alongside an `anyOf` match and remove the file that
only satisfies the alternative. The change can expose a schema error,
while the mandatory match stays protected.

Schema validation modes control schema-error presentation; they do not supply
missing file validation or change the stored representation.

## Conformance scope

This walkthrough describes the portable contract. Renderer support must be checked
by a host adapter; the package validates the authored assets, not live UI behavior.

## Standalone host setup

Load the JSON assets listed in [the catalog](../catalog.json) into a host
with the relevant renderer capabilities. No framework registration module is
required by this package.

## Files in table cells

The Table and AG Grid tabs edit the same supporting-document rows. Each row
contains a document name, a single-file picker, and a multiple-file picker in
the Related files column. Both table controls explicitly include that array
column using `options.cells.files: {}`. The first row starts with two files,
including a long filename to demonstrate truncation and its tooltip. Try replacing
and clearing a file, then adding and removing rows. Clearing a required file
should show validation feedback without a repeated field label or help paragraph
inside the cell. The fixture starts valid.

Inspect the picker buttons in the accessibility tree. They should identify
the action and column. Add an error to one file in Related files and move the
error to another row. The error description should follow the owning cell
without changing the buttons' names.

With a read held open in Related files, narrow the table until the cell's
actions are clipped and report a read failure. The warning and Clear all
come into view together, and the saved files remain attached. Use Clear all
to exercise explicit removal.

String-valued pickers select one file. Arrays whose homogeneous items are file
strings use the same renderer with multiple selection. Supporting files appends
a batch to an array with minItems: 1, maxItems: 3 and uniqueItems: true.
The restricted example prevents count violations; the validation-only example
allows them and exposes normal schema errors. Related files also demonstrates
an array-valued file cell in both table presentations. Remove files individually;
the selected batch is appended in chooser order.

For an array with `uniqueItems: true`, select a renamed copy of an
attached URI file along with two new files that share a name but have
different contents. The renamed copy has the same encoded value and is
skipped. Both new files are appended.


## Feature navigation

Explore one feature at a time using the tabs: **Multiple files**, **Single-file encodings**, **File-size limits**, **Table cells**. Tab titles are localized in English and Bulgarian. The tabs share the existing form data.

### File-column search

In AG Grid, filter File and Related files by the decoded stored filename only. Multiple-file cells match any of their filenames. File content, base64 payloads and MIME metadata must not contribute to default column or quick-filter search. Encodings without a stored filename contribute empty search text. Verify that `receipt.txt` matches its row while a substring found only in its encoded payload does not.

With restriction off, attach an oversized file. While choosing or reading a
replacement, the size error still describes the saved file. Cancel keeps that
file and its error, and closes the pending operation.

For hosts that preserve attachment ownership across partial updates, change a
sibling field during a pending read. The read can still finish, and committing
the file preserves the sibling change. A full document replacement closes the
operation even if the attachment value is equal.
