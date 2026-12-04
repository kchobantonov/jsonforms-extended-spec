import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// This validates portable fixture outputs against JavaScript's encoding primitive.
// CEL overload dispatch and renderer behavior are executed in adapter test suites.
test('portable component vectors match encodeURIComponent for string inputs', async () => {
  const vectors = JSON.parse(await readFile(new URL('../conformance/cel-helpers.json', import.meta.url), 'utf8'));
  for (const vector of vectors.cases) {
    const value = vector.utf16CodeUnits
      ? String.fromCharCode(...vector.utf16CodeUnits)
      : vector.scope.value;
    if (typeof value !== 'string') continue;
    if (vector.expectError) assert.throws(() => encodeURIComponent(value), URIError, vector.id);
    else assert.equal(encodeURIComponent(value), vector.expected, vector.id);
  }
});
