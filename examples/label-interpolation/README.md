# Example: label interpolation

**Example ID:** `label-interpolation`\
**Demo entry:** **Spec: Label interpolation** (`#/examples/spec-label-interpolation`)\
**Domain:** a subscription billing summary\
**Specs covered:**

- [Internationalizable text and interpolation](../../docs/spec.md#9-internationalizable-text)
- [Markdown policy](../../docs/spec.md#9-internationalizable-text)
- [Template grammar](../../docs/spec.md#9-internationalizable-text)
- [CEL as the one expression language](../../docs/spec.md#9-internationalizable-text)

`options.interpolate: true` evaluates the `{…}` placeholders in a label's
text. `options.markup: "markdown"` parses the result. They are independent,
and the interesting part is what happens when both are on.

To check Markdown reference identifiers, try `[Open][{id}]` with `id`
set to the name of an authored definition. The reference remains visible
as literal text and reports an interpolation diagnostic. With
`[{title}][fixed]`, the authored `fixed` identifier still creates a
link with the substituted title.

Move a reference definition's destination to the next line. A destination
that consists of one URL parameter still uses the entire URL. An identifier
embedded in an authored destination still uses component encoding. Repeat
with CRLF line endings and with a URL rejected by the host policy.
In the extended profile, repeat inside a blockquote with a quote marker on
both lines.

Place the first definition inside a list or an extended-profile quote and a
second definition with the same identifier at the top level. A link above
both resolves to the first definition. If policy refuses that destination,
the link label stays visible.

Put a value containing backticks, backslashes and link-like text inside
an authored code span or fence. The punctuation stays visible as code.
A link authored after the code remains separate and interactive.

In the extended Markdown profile, try a customer name with a blank line
inside an authored heading and bold span. Both lines retain the authored
formatting, including any literal entity spelling such as `&amp;`.

## Files

| File | Role |
| --- | --- |
| `schema.json` | A subscription, including two properties with JavaScript-flavoured names. |
| `uischema.json` | A `Categorization`: one tab per feature, then one for incorrect usage. Every tab carries the editors for what it shows. |
| `data.json` | `displayName` contains Markdown, `promoCode` is deliberately **absent**, `constructor` is an ordinary string. |
| `config.json` | `dynamicValues.enabled: true`, without which a parameter cannot read `data.*`. |
| `translations.json` | English and Bulgarian, including `plan.*` keys that `translate()` looks up. |

## The tabs

Organised per feature, and **the correct-usage tabs carry no diagnostics at
all** — so "is everything working" is answered by looking rather than by
reading each message to decide whether it was expected. Every failure lives on
the last tab.

Each tab has the editors for the fields it uses, so the text can be watched
changing rather than taken on trust.

| Tab | Shows |
| --- | --- |
| **Interpolation** | static parameters, data through a parameter, a plural, absent data, a literal brace |
| **Markdown** | Markdown with no interpolation |
| **Both together** | a value inside the author's own markup, a value that *contains* markup, and a component-encoded profile link |
| **Locale and translation** | `translate()`, `date()`, `dateTime()`, `currency()`, `number()`, and a value left unformatted |
| **Interpolation off** | what the same text does without the option |
| **JavaScript names** | a property called `constructor`, and one called `toString` |
| **Incorrect usage** | the five things that are reported, and why |

## Two scopes, and why the catalog never names a data path

```json
{
  "type": "Label",
  "text": "You are subscribed to {product}.",
  "options": {
    "interpolate": true,
    "textParams": { "product": "{data.customerName}" }
  }
}
```

The **text** may name only the declared parameters. The **parameter's value**
is where the data is read. So a translator receives
`You are subscribed to {product}.` and never has to know, or preserve, a path
into the schema.

That is the whole reason for the split. A catalog full of
`{data.customerName}` is coupled to the schema: rename the field and every
translation in every language breaks at once.

The **Incorrect usage** tab proves the restriction is real — one label writes
`{data.customerName}` straight into its text and renders nothing there, with a
diagnostic, however open the gate is.

A single `{` opens a placeholder; `{{` is a literal brace — §11.4's grammar,
**inverted from Mustache**.

## `interpolate` governs the whole feature

The **Interpolation off** tab is the control case. The same braces, with no
`interpolate`, are just characters: nothing is resolved, declared parameters
are inert, and — importantly — **nothing is reported**, because nothing was
asked for.

## Expressions stay in the text, so plurals stay in the catalog

```
Your plan includes {seats} {seats == 1 ? "seat" : "seats"}.
```

The text evaluates expressions over the **parameters**. If it were bare
substitution the plural would have to move into the UI schema, where only the
authoring language could reach it. Here each catalog entry writes its own
test, and the Bulgarian one says `{seats == 1 ? "място" : "места"}`.

**This is the cost of an expression language over a message format.** A
ternary suits languages that split at one; a language with more plural
categories needs a branch per category.

## A locale decides more than the words

`{currency(amount, "EUR")}`, `{date(renewal)}` and `{number(price, 2)}` render
per language from the *same* catalog string:

| | English | Bulgarian |
| --- | --- | --- |
| `currency(amount, "EUR")` | `€148.50` | `148,50 €` |
| `date(renewal)` | `Oct 1, 2026` | `1.10.2026 г.` |

Formatting is **functions you call**, not something applied to every number —
an implicit rule cannot tell a price from an order number, which is why
`Reference 2026` stays `2026` rather than becoming `2,026`.

The Bulgarian renewal string is phrased with a colon and no trailing period,
because a Bulgarian medium date already ends in `г.`. Punctuation belongs to
the catalog entry.

The text has no implicit locale variable. The locale tab declares
`"textParams": { "language": "{locale}" }` and uses `{language}` in the message.
A second Label declares `"locale": "{locale}"`: the name is allowed, and the
parameter reads the host locale without referring to itself. Both declarations
work with the data-access gate closed and update when the host locale changes.
The incorrect-usage tab demonstrates that undeclared `{locale}` is reported.
Adapters implementing the older implicit-locale contract need to migrate to
these explicit parameters; support for this revision is unverified here.

## `translate()` turns a value into a word

`data.plan` is `"Team"` in every language — a key, not a word. The parameter
looks it up:

```json
"textParams": { "plan": "{translate(\"plan.\" + data.plan)}" }
```

and the catalog string says only `{plan}`.

**It belongs in the parameter, not in the text**, and that follows from a
general test: *does the expression's shape differ by language?* A plural does,
so it lives in the catalog. A `translate`, `currency` or `date` call does not —
it is identical in every language, so putting it in the text means every
translator must reproduce it, and one who drops the `translate(...)` wrapper
silently renders `Team` instead of `Екип`.

**`translate` is registered into the evaluator, and could not have arrived any
other way.** A function placed in `context` is not callable, not even
readable — measured. That is what stops a host widening what an expression can
do by putting a callback in the data.

## JavaScript names are ordinary JSON keys

`constructor` is a legal property name, and the evaluator cannot read a plain
object that has one: its type check is `switch (v.constructor)`, which a data
key of that name shadows, so it rejects the **whole object** and every sibling
field with it.

The evaluation is retried with the objects rebuilt as maps, whose entries
cannot shadow `.constructor`. The retry runs only after that specific failure,
so ordinary data is never walked or converted. `__proto__`, `toString`,
`valueOf` and `hasOwnProperty` need no repair at all.

## Both together, and the order that matters

The pipeline is **resolve parameters → substitute into the text → escape →
parse**.

The summary label puts a value *inside* the author's markup, so the `**` still
makes bold. The account-holder label is the other half: `displayName` is
`Ana **Petrova**` in the data and renders with its asterisks showing.

**A value cannot become markup.** Substituted values are escaped before
parsing — and only the values, never the surrounding text, or the author's own
`**` would die with them. Edit the field to `# not a heading` and it stays
text.

URLs get a second line of defence: a destination failing the URL policy (§12)
is refused whether or not escaping caught it.

## What is reported, and what is not

**Absent data is not an authoring error.** `promoCode` is not in the record —
the normal state of a form being filled in — so it renders as nothing and says
nothing. Reporting it would put a developer-facing message beside half the
labels of every fresh form, which is how people learn to ignore diagnostics.

What stays an error is anything wrong *however* the form is filled in, and the
**Incorrect usage** tab has one of each:

| Label | Reported |
| --- | --- |
| a data path in the text | `Unknown variable: data` |
| a parameter never declared | `Unknown variable: customer` |
| a function that does not exist | `no matching overload for 'shout'` |
| a namespace that does not exist | `Unknown variable: nowhere` |
| undeclared `{locale}` in text | `Unknown variable: locale` |

Each keeps the rest of its sentence — a label is content, and content is worth
showing even when part of it is missing.

## The gate

`data`, `item`, `config` and `context` are reachable **from a parameter's
value** only when `jsonformsExtended.dynamicValues.enabled` is true — §12's
gate, which defaults **closed**. The text never sees those namespaces, gate or
no gate.

## Standalone host setup

Load the JSON assets listed in [the catalog](../catalog.json) into a host
with the relevant renderer capabilities. No framework registration module is
required by this package.


## Optional host CSS hooks

The supplied config enables `jsonformsExtended.markup.textParamSpans`. On an
HTML renderer implementing [§9.4a](../../docs/spec.md#94a-styling-named-substitutions),
the “Both together” summary explicitly opts in with `options.textParamSpans: true`
and marks the `account`, `plan` and `amount` substitutions even when the host
default is false. Other interpolated Labels inherit the host default. The
account-holder Label opts out with `options.textParamSpans: false`, so its
substitutions remain unmarked even under the supplied true default.
The summary's `options.part: "membership-summary prominent"` marks the containing layout
slot under [§5.7](../../docs/spec.md#57-host-styling-markers). The account-holder
Label supplies a separate `account-holder` part. A host can apply, for example:

```css
[data-part~="membership-summary"] [data-text-param="plan"] { font-weight: 600; }
[data-part~="account-holder"] { font-style: italic; }
```

Install these rules in the form's styling scope; document-level CSS does not
cross a Shadow Root automatically. The example assets supply names, not styles.
Native or canvas hosts may map names to native styling or document a no-op;
either fallback retains all membership text, fields and actions.

Proposed adapter acceptance cases (not executed renderer tests in this package):

- Toggle the host default: Labels without a local override follow it; the
  summary stays enabled and the account-holder stays disabled. Remove each
  override to restore inheritance. Text, formatting, links and accessible reading
  order remain unchanged; effective false creates no spans or tracking parse.
- In English and Bulgarian, inspect the named substitutions after translation.
  Repeated or reordered parameters keep their original names. The literal
  `displayName` Markdown characters remain literal text. Temporarily enable
  the holder's local option and verify they remain text within the holder span.
- Remove `options.part` while keeping `i18n`: no element marker is inferred.
  Inspect a root and a Group region without a layout slot: neither grows a
  wrapper just to expose a part. A nested layout uses its own parent slot.
- Run `styling-*` behavior vectors for parsing boundaries, URL security,
  normalization and the documented native no-op. Record actual results per
  renderer family; schema validation does not establish support.

- With the data-access gate closed, switch the host locale and verify that
  `language` and the declared `locale` parameter update, with eligible styling
  spans. Undeclared `{locale}` reports an unknown variable and receives no span.
- Supply a non-boolean local `textParamSpans` through unchecked input: it inherits
  the host default rather than becoming truthy or forcing false. Authoring
  validation must still reject it.

## URL components and date-time instants

The profile link uses `[{name}](#/users/{encodeUriComponent(id)})` with parameters
bound to `data.customerName` and `data.accountId`. Edit the identifier to include
`/`, `?`, `&`, `#`, spaces or Unicode: the value remains one encoded component.
The link label remains literal text even when the account name contains Markdown.
Percent escapes in the input are encoded again; markup escaping and the resolved
URL policy still apply. For numeric identifiers, call
`encodeUriComponent(string(id))` explicitly.

The meeting label calls `dateTime(when)` on `data.meetingAt`. Its medium-date and
short-time output follows the form locale and viewer time zone. The timestamp
`2026-10-01T14:30:00+02:00` represents the same instant as the initial value and
must display identically in the same environment. A calendar date continues to
use `date`, and a clock-only value uses `time`.

These labels also work when a browser/JavaScript host mounts the same documents:
the CEL helper belongs to the host evaluator rather than a JavaScript global.
The portable helper signatures and edge cases are specified in
[§9.3a](../../docs/spec.md#93a-portable-url-component-and-date-time-helpers).

The locale tab also exercises integer-valued expressions: `number(count, 2)`
receives a `size()` result, `percent(1)` receives an integer literal, and
`dateTime(timestamp(when))` receives a native CEL timestamp. These must have the
same formatting behavior as equivalent data values and timestamp strings. A
host-provided `Date` follows the same timestamp overload in JavaScript clients.
