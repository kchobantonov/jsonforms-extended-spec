# Example: additional errors, from the server and from an editor

**Example ID:** `additional-errors`\
**Demo entry:** **Spec: Additional errors: server and editor** (`#/examples/spec-additional-errors`)\
**Domain:** deployment notes\
**Specs covered:**

- [Code editor (Monaco), `propagateErrors`](../../docs/spec.md#156-renderer-published-additional-errors)
- [Additional-error ownership and changing data paths](../../docs/spec.md#156-renderer-published-additional-errors)
- [Renderer-published additional errors](../../docs/spec.md#156-renderer-published-additional-errors)

Two things know something the schema does not: a **server** that rejected a
submit, and a code editor's **language service**. They look like different
problems and are the same mechanism — `additionalErrors`, published by an
owner, shown under the field they name, cleared on that owner's terms.

| Tab                 | Who publishes                               | Clears when                         |
| ------------------- | ------------------------------------------- | ----------------------------------- |
| **From the server** | the application, after a rejected submit    | that field is edited                |
| **Reported**        | the Monaco control, `propagateErrors: true` | the language service is happy again |
| **Not reported**    | nobody — the default                        | —                                   |
| **Language**        | the editor, language chosen from the form   | —                                   |

Duration validation belongs to the JSON Schema validator. Cron validation can
be registered as a custom schema format or keyword and follows the same normal
validation path. Neither control publishes those failures as additional errors.
The examples here cover application and editor diagnostics that supplement
schema validation.

## From the server

Press **Submit (rejected)**. Nothing is sent; the two errors are in the
button's `params` and stand in for a response. Everything after that is real:

```ts
store.publish('server', response.validationErrors);
```

They appear under **Email** and **Phone**, because that is what their
`instancePath` says. Now edit one field — **only that field's error goes.** The
other stays until its own field changes.

Comparison is **by value**, not by which path the change named, so rewriting a
field with what it already held clears nothing.

**Proposed visual acceptance:** In light and dark themes, inspect the Email
and Phone messages, invalid borders and error indicators on the rendered form
surface. Repeat in the native demo and Web Component host. Each error must be
readable without hover or selection; changing one field still removes only its
own message. This is an acceptance case, not a claim that every renderer has
passed it.

## From an editor

Open **Reported**. The JSON has a syntax error, and a message appears under the
editor — in the same place, in the same style, as the message under the
`Summary` field beside it when you empty it. That is the point: a language
diagnostic arrives as an ordinary error at that field's path, not as a special
editor affordance.

Break the JSON in a second place and there is still **one** message, with a
count. Fix it and the message goes.

## Off by default

```json
{
  "type": "Control",
  "scope": "#/properties/policy",
  "options": { "format": "code", "language": "json", "propagateErrors": true }
}
```

`propagateErrors` defaults to `false`, as specified by the portable contract.
Enable it to bridge Monaco's language-service diagnostics into form validation.
A host may suppress that bridge for an editor collecting deliberately incomplete
code by setting `propagateErrors: false`. Diagnostics remain visible inside
Monaco; schema and server errors continue to participate in form validation.

A form that wants publication for all editors sets it once:

```json
{ "jsonformsExtended": { "propagateErrors": true } }
```

Resolution is **element, then namespaced config, then flat config** — the order
every other option in this renderer set uses — so one editor can opt out of a
form-wide setting.

## One error per editor, and it is the editor's to clear

Two rules that sound like details and are not:

- **At most one summary per editor instance**, however many markers there are.
  Twelve syntax errors are one message with a twelve in it, not twelve
  messages.
- **The editor clears its own.** Publishing nothing is how it retracts — which
  is also what happens when the option is switched off, and when the editor
  unmounts. A summary left behind by an editor no longer on the form would
  make the form permanently invalid with nothing on screen explaining why.

The summary carries an **owner** in its `params`, unique per editor instance.
Several things can own errors at one path — two editors, or an editor beside a
server-side error the host published — and the renderer contract requires clearing "only errors
belonging to the affected owner; preserve unrelated renderer and host errors".
Without the owner, one editor going quiet would wipe the others.

## It needs a host

`additionalErrors` is a **prop on `<JsonForms>`**, and core offers no action
for adding one and no hook for withdrawing one. So publication takes two
mechanisms, and neither alone is enough:

|                    | Does                            | Why the other cannot                                                                                        |
| ------------------ | ------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `additionalErrors` | Carries published errors in     | Middleware is passive — publishing dispatches nothing, so the form would not re-reduce until somebody typed |
| `middleware`       | Clears on change, merges owners | Only middleware sees the data **before** and after a change                                                 |

The simplest way to get both is to render the form with the wrapper:

```tsx
<ExtendedJsonForms store={store} schema={schema} uischema={uischema} … />
```

or, for a host that assembles `<JsonForms>` itself:

```tsx
<AdditionalErrorStoreProvider store={store}>
  <JsonForms {...useAdditionalErrorProps(store)} … />
</AdditionalErrorStoreProvider>
```

**A form that installs neither publishes into nothing** — and says so, naming
the owner and the way out (`additionalErrors.noStore`), because silence there
is indistinguishable from the option not working.

A host that already passes its own `additionalErrors` keeps them. Published
errors are merged alongside, and neither clears the other.

## Warnings are not errors

Only error-severity markers count. Warnings, hints and informational messages
stay inside Monaco: they do not add to the count and do not block the form.

## The language decides whether there is anything to report

Open **Language**. The summary comes from a language _service_, so it exists
only for a language that has one — JSON and JavaScript here. Choose
**Markdown** and the same broken text reports nothing.

That is worth stating plainly: **no diagnostics is not the same as no errors.**
Syntax highlighting alone does not establish that a language is validated.

## Expected behaviour

| Action                                                               | Result                                                                               |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Press **Submit (rejected)**                                          | Errors appear under Email and Phone.                                                 |
| Edit **Email**                                                       | Only that error goes; Phone's stays.                                                 |
| Press **Clear them**                                                 | Both go.                                                                             |
| Open **Reported**                                                    | One message under the editor, beside an ordinary `minLength` message for comparison. |
| Add a second syntax error                                            | Still one message; the count goes up.                                                |
| Fix the JSON                                                         | The message disappears.                                                              |
| Open **Not reported**                                                | Monaco marks the same kind of error; the form says nothing.                          |
| Switch the language to Markdown                                      | Change the language with a reported syntax error present. Its JSON diagnostics clear without an edit.                                |
| Empty **Summary**                                                    | A schema error, rendered the same way — which is the point.                          |
| Publish a server error on a field an editor is on, then fix the code | The server's error stays: one owner retracting never removes another's.              |

## Conformance scope

This walkthrough describes the portable contract. Renderer support must be checked
by a host adapter; the package validates the authored assets, not live UI behavior.

## Standalone host setup

- Handle the submit action and publish server errors through an owner-scoped additional-error store; register a code editor error producer.
- Pass the example's translations and active locale to the form. The published schema and UI schema bind the Contact group, fields, and action labels directly to the catalog.
- The Contact object uses a generated Group. Check that it draws one outer
  border with the Contact title inside the frame. Repeat after submitting and
  verify that the two field errors stay associated with their respective inputs.
