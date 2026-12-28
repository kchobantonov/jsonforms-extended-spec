# Translation portability review

**Decision R4 C.** Preserve JSON Forms keys, callbacks and CEL catalogs.
The [optional ICU profile](../docs/spec.md#910-optional-icu-messageformat-catalog-profile)
has [portable fixtures](../conformance/icu.json). Pilot one count message
through a real translator and rendered control.
Start with the error count on a closed Group. It needs an accessible localized
sentence even when the UI shows only a number. A second useful case is the
number of matching reviewers after a directory search.

This review distinguishes the [current contract](../docs/spec.md#98-renderer-owned-strings)
from proposals. The [localization cases](../conformance/localization.json)
separate those tracks. Baseline rendering remains independent of ICU support.

## Keep three message paths distinct

| Entry point | Current contract | Verification |
| --- | --- | --- |
| Authored, interpolated Label | Resolve the translated template, then use [§9.1](../docs/spec.md#91-one-expression-language-and-two-scopes). Only authored parameter expressions see permitted ambient values. The message sees declared parameters, including existing conditional expressions. | Reorder parameters in translation, repeat and omit them, change locale, preserve braces in values. Avoid a first formatting pass in the catalog translator. |
| Renderer-owned tooltip, action, empty state or accessible name | Pass the localized bundle value as the translator's default, falling back to the documented default. The host translator owns placeholder handling. | Use an incomplete form catalog. Check both the visible action and accessible name, including icon-only controls. |
| Validation | Keep control-specific overrides, keyword fallback and validator text separate. A missing probe with no default must remain missing. A resolved empty string does not make data valid. | Exercise a field-specific hit, fallback to a global keyword, and an untranslated validator error after locale replacement. Refresh existing validator text through the host lifecycle. |

This division follows the [JSON Forms translation contract](https://jsonforms.io/docs/i18n/).
Passing a default to every optional error probe would terminate lookup early.
Avoid user-visible raw keys and English fallbacks hidden by a translator mock
that returns every key. Keep translated output subject to the same literal,
Markdown and URL handling as authored text.

## Observed implementation differences

These are source observations, without running the corresponding adapters.

- React 0397efc, common `rendererLocale.ts`, chooses the normalized regional
  bundle or its language bundle, then reads the key. A partial regional bundle
  can therefore skip a language-level translation.
- Svelte ce9957fb, common `rendererMessages.ts`, and Kotlin ce30aef8, core
  `RendererLocaleCatalog.kt`, try the language per key. Svelte's separate
  `catalogTranslator.ts` tries form catalogs by exact spelling, language, then
  English. An English form entry can win over a translated renderer default.
  The interpolated Label path preserves its template for the later evaluator.
- Editor 8b4daaa, `i18n/form-languages.ts`, canonicalizes new locale tags.
  `inspector/translations.ts` preserves literal dotted keys before nested
  paths. Its ordinary empty edit deletes the leaf. An intentional empty
  translation and removing an override therefore need separate user actions
  in an inspector that supports both, particularly for validation messages.

### Accepted locale matching decision (R3 A)

Use [BCP 47 language tags](https://www.rfc-editor.org/rfc/rfc5646)
and compare tags case-insensitively. Preserve authored keys on import,
report collisions after normalization and offer explicit repair for legacy
underscore spellings. Keep catalog keys themselves case-sensitive.

For each key, try the requested locale, then progressively less specific
tags following [RFC 4647 lookup](https://www.rfc-editor.org/rfc/rfc4647.html#section-3.4).
For example, try `zh-Hant-TW`, `zh-Hant`, then `zh`. Never guess a sibling
region or script. Keep a separate formatting locale so the selected bundle
does not erase region or numbering preferences. At each locale try the form override
and then the renderer bundle before trying the next locale. After the
requested hierarchy, use the configured fallback hierarchy (default `en`)
and finally the documented message. See [§9.9](../docs/spec.md#99-a-missing-translation-falls-back-to-the-locale-then-to-the-default).
Compare partial-catalog results during migration, recording the source and
locale for each hit. Keep that information outside the authored document.
CLDR inheritance for formatting is separate from catalog lookup.

## Plurals and message formats

A numeric comparison to 1 is suitable for a narrow English whole-count
example. French can use the same category for 0 and 1. Arabic cardinal
counts exercise six categories. English ordinals use a different rule and
even English cardinal 1 and displayed 1.0 can differ. See the
[CLDR plural tables](https://www.unicode.org/cldr/charts/49/supplemental/language_plural_rules.html)
and [CLDR number operands](https://unicode.org/reports/tr35/tr35-numbers.html#Language_Plural_Rules).
A JSON number alone cannot reliably preserve trailing zeros. Select with the
same rounding and visible fraction digits as the displayed number. Keep exact
business cases such as no search results distinct from grammatical categories.

| Approach | When it fits | Trade-off |
| --- | --- | --- |
| Existing CEL | Existing Label catalogs and short conditionals | Translators must understand expressions and supply language-specific logic. |
| CLDR-backed selection in the translator | Renderer messages and counts with supplied numeric parameters | Reuses host localization tools. Requires pinned locales, precision and a fallback sentence. |
| Catalog with an explicitly identified message format | Translators need full sentences, plural rules and multiple selectors | Requires matching parser capabilities, extraction and previews across targets. |

[ICU MessageFormat guidance](https://unicode-org.github.io/icu/userguide/format_parse/messages/)
favors complete alternative sentences. [Unicode MessageFormat](https://unicode.org/reports/tr35/tr35-messageFormat.html)
defines its own selector and formatting model. Distinguish classic ICU patterns
from Unicode MessageFormat 2 in host metadata. Never infer a dialect from braces.
A pilot can use a trusted formatter with predeclared, typed arguments only,
so translators need no access to data paths or host services. Restrict functions
to safe registered formatters, bound parse and evaluation work, and use plain
text results. Do not feed those results into CEL or another template pass.
Keep rich text and translated URLs on the existing protected path until
equivalent literal boundaries can be demonstrated.

## Rollout and editor acceptance

1. Inventory stable keys, owners, documented defaults and typed parameters.
   In the editor show the source and effective fallback separately. Lint
   malformed expressions, unknown parameters and accidental shadowing by
   dotted keys. Preserve unknown dialects and raw source through undo and export.
2. Run the current cases and [CEL helper corpus](../conformance/cel-helpers.json).
   For web, native and embedded hosts record requested locale, matched catalog,
   formatting locale, viewer zone, formatter and locale-data versions. Compare
   semantics when platform punctuation differs.
3. Run the ICU cases separately from the proposed ordinal and precision probes. Preview every reachable
   category, missing arguments, fallback text and a locale switch with a draft
   open. Update component-library messages and validation separately. In RTL
   previews isolate unknown-direction reviewer names and IDs using
   [W3C bidirectional text guidance](https://www.w3.org/International/articles/inline-bidi-markup/)
   or platform equivalents. Keep visual isolation out of saved values.
4. Compare actual outputs and translator workflow across ports. Retain existing
   catalogs by default. Require an explicit migration with rollback before
   changing fallback precedence or adopting another catalog format. No
   cross-platform MessageFormat support or renderer execution is claimed.
