# Default data schema dialect

The data schema omits `$schema`. Its form config sets
`jsonformsExtended.defaultSchemaDialect` to
`https://json-schema.org/draft/2020-12/schema`. The `dependentRequired` rule
requires a backup email when a primary email is present.

1. Open the example. The validation summary reports a missing backup email.
2. Remove the setting in the Config tab and apply. Validation uses Draft-07
   and the error clears. The Data tab still holds the same primary email.
3. Restore the setting and apply. The error returns.
4. In the Schema tab, set `"$schema": "http://json-schema.org/draft-07/schema#"`
   and apply. The explicit declaration takes precedence and the error clears.
5. Change the root declaration to `https://json-schema.org/draft/2020-12/schema`.
   The error returns. Fill in a backup email to satisfy the rule.

[Specification](../../docs/spec.md#default-data-schema-dialect)
