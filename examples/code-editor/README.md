# Code editor

**Example ID:** `code-editor` · **Domain:** Deployment assets

Covers the [portable UI model, the renderer contract — Monaco](../../docs/spec.md#1826-code-editor-profile): language selection, editor dimensions, initialization actions and JSON conversion.

## Files

| File                | Purpose                                                          |
| ------------------- | ---------------------------------------------------------------- |
| `schema.json`       | Script, markup, an embedded JSON string with a referenced content schema, and a structured deployment object. |
| `uischema.json`     | Growing and fixed editors, formatting actions and `convertJson`. |
| `data.json`         | Valid script, markup, server configuration and deployment settings. |
| `translations.json` | English and Bulgarian labels and guidance.                       |
| the host registration          | Registers the example.                                           |

No global config or detail UI schema is required.

## What the form contains

```text
Startup script       JavaScript, grows from 2 to 10 rows
Status page          HTML, fixed 10 rows
Deployment settings  JSON, fixed 8 rows, stored as an object
Server configuration JSON, fixed 8 rows, stored as a string
```

`monaco.initActions` requests `editor.action.formatDocument` on editor mount.
An action can run only when the editor and its language service provide it.

## Validation state

The initial data has **no schema errors** under the demo validator. Schema
validation does not parse the JavaScript or HTML strings. Deployment settings
require `service` and `replicas`, with at least one replica.

## Expected behavior

Add lines to the startup script: `autoGrow`, `minRows` and `maxRows` control
its height. The status page keeps its configured row count. Formatting changes
the editor presentation without changing the chosen storage type.

Edit deployment settings and inspect the data pane: with `language: "json"`
and `convertJson: true`, valid JSON commits a structured value. Invalid JSON
remains an editor draft and must not replace the last committed object. A
syntactically valid object with `replicas: 0` commits and produces a schema
error; syntax validity and schema validity are separate.

In **JSON string**, the Control opts into Monaco with `options.format: "code"`.
The schema's `contentMediaType: "application/json"` supplies the language.
Its `contentSchema` refers to the server definition in the same schema resource.
This example uses Draft-07 for its data schema and passes `contentSchema` as
editor metadata.

- Ask for completions inside the JSON object and look for `host` and `port`.
  Set `port` to `70000` for a schema diagnostic, then remove the closing brace
  for a syntax diagnostic. The data pane continues to show a string, including
  invalid text. The diagnostics stay in Monaco with the example's default
  settings.
- In a host test, remove `options.format` and confirm that the annotations alone
  leave the field as an ordinary string control. Set the format to `file` to
  select a file picker, or restore `format: "code"` and add
  `language: "plaintext"` to override inference.
- Mount two independent copies with different referenced port limits and test
  an edit that fails in only one. Change or unmount that copy and verify that
  the other retains its association and diagnostics.

See [Additional errors](../additional-errors/README.md) for dynamic `:language`,
`propagateErrors`, editor diagnostics and coexistence with server errors.
Those cases stay together because they demonstrate error ownership.

## Fallback behavior

For a native multiline fallback, repeat the structured-value and string
checks with the same malformed source, such as a single opening brace.
In **Structured document**, the draft stays visible, the stored object stays
intact, and the parse error invalidates the form. Correcting the draft commits
the object and retracts the parse error. In **JSON string**, the same edit
stores the brace as a string and applies the outer schema's validation.
While the **Structured document** draft contains only an opening brace, switch
the form to read-only and back. The brace and parse error stay visible, the
saved object stays intact, and attempted edits in read-only mode have no effect.
In **Structured document**, also try `{"replicas":draft,"replicas":2}`.
The later member must not hide the earlier syntax error. A literal newline
inside a quoted string is invalid. Use `\n` in the source to store a newline.
For a focused fallback check, set `format: "date"` on an explicitly selected
code control's string schema. Enter two lines of source. They remain one
string with its newline, and ordinary schema validation reports a date format
error. Replacing the source with a valid date clears the error.
Hide the field label on **Script** and **Structured document** to check the
accessible name. The textbox is named “Code editor” in English and
“Редактор на код” in Bulgarian. The name stays in the accessibility tree
when the visual label is hidden.

In **Structured document**, inspect the source editor with malformed JSON,
then with valid JSON whose `replicas` is zero. The associated error changes
from invalid JSON to the schema error. Set `replicas` to a valid value and
check that the association clears. The editor's accessible name stays the
same throughout.

Enable pre-touch filtering for `minimum` and a host error keyword.
Start with zero replicas and a host error against that property.
Both errors stay in form validity. Focusing the editor preserves the
filtered presentation, and blurring it reveals both errors. Switch to
`ValidateAndHide` to check that the host error remains visible.

Without `autoGrow`, row sizing is fixed. Formatting actions, schema
completions and Monaco sizing require host support.

With the native fallback, toggle light and dark themes on **Script**. The
engine-availability notice stays readable, and the stored script remains
the same string.

## Conformance scope

This walkthrough describes the portable contract. Renderer support must be checked
by a host adapter; the package validates the authored assets, not live UI behavior.

## Standalone host setup

Load the JSON assets listed in [the catalog](../catalog.json) into a host
with the relevant renderer capabilities. No framework registration module is
required by this package.


## Feature navigation

Explore one feature at a time using the **Script**, **Markup**, **Structured document** and **JSON string** tabs. Tab titles are localized in English and Bulgarian. The tabs share the existing form data.
