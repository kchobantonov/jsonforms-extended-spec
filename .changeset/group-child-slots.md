---
"@chobantonov/jsonforms-extended-spec": major
---

Replace Group-level cover, header and footer child fields with top-level slot assignments on direct elements children. The first authored child for each recognized slot fills that region; duplicate matches, unknown names and unslotted children form the body; compose multiple region items through a layout. Slot placement is independent of element name, including Template registry lookup, and needs no Group slots mapping.

Update authoring schemas, TypeScript helpers, examples, guidance and proposed renderer acceptance vectors. Migrate existing Group region fields to slotted children; package checks validate authored assets and do not establish renderer support.
