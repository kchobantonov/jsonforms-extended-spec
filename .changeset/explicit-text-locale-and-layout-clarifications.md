---
"@chobantonov/jsonforms-extended-spec": minor
---

Require explicit text parameters for locale instead of an implicit text variable.
Migrate messages using undeclared {locale} by adding a parameter such as
`language: "{locale}"` and using {language}, or declare `locale: "{locale}"`.
Parameter expressions retain host locale access even with the data-access gate
closed; a declared parameter named locale is valid and eligible for styling.
Update the bilingual example and generated exports to this contract.

Clarify unchecked non-boolean textParamSpans fallback, conditional layout ownership
in both override directions, ignored option placements, Group region filtering,
whole-value editors' original schemas, and empty authored containers and slots.
Add portable acceptance vectors and implementation guidance. No renderer adapter
was executed; renderer support for these revisions remains unverified.
