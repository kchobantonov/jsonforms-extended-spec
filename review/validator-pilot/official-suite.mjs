import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { loadHyperjump } from "./hyperjump.mjs";

const [dependencyPath, suitePath, hyperjumpPath] = process.argv.slice(2);
assert.ok(dependencyPath && suitePath, "Usage: official-suite.mjs CORVUS_DIRECTORY SUITE_CHECKOUT [HYPERJUMP_DIRECTORY]");
const suite = resolve(suitePath);
const directory = resolve(suite, "validation/tests");
const dependency = resolve(dependencyPath, "node_modules/@corvus-dotnet/json-schema");
const { compile, Dialect } = await import(pathToFileURL(resolve(dependency, "dist/index.js")).href);
const require = createRequire(import.meta.url);
const Ajv2020 = require("ajv/dist/2020");
const hyperjump = hyperjumpPath ? await loadHyperjump(hyperjumpPath) : undefined;

function matchesDraft(compatibility = "0", draft = 2020) {
  let matches = true;
  for (const constraint of compatibility.split(",")) {
    const match = /^(<=|=)?(\d+)$/.exec(constraint.trim());
    assert.ok(match, "Unknown suite compatibility expression");
    const version = Number(match[2]);
    if (match[1] === "<=") matches = draft <= version;
    else if (match[1] === "=") matches = draft === version;
    else matches = draft >= version;
    if (draft <= version) break;
  }
  return matches;
}

const validators = {
  corvus(schema, external) {
    return compile(schema, {
      defaultDialect: Dialect.Draft202012,
      resolveDocument: (uri) => (Object.hasOwn(external, uri) ? external[uri] : undefined),
    });
  },
  ajv(schema, external) {
    const ajv = new Ajv2020({ strict: false, allErrors: true, validateFormats: false });
    for (const [uri, document] of Object.entries(external)) ajv.addSchema(document, uri);
    return ajv.compile(schema);
  },
};
if (hyperjump) validators.hyperjump = async (schema, external) => {
  const validator = await hyperjump.compile(schema, external);
  return data => validator(data).valid;
};

const counts = Object.fromEntries(
  Object.keys(validators).map((name) => [
    name,
    { passed: 0, mismatches: [], compileErrors: [], evaluationErrors: [] },
  ]),
);
const unevaluatedItems = Object.fromEntries(Object.keys(validators).map((name) => [name, 0]));
let total = 0;
let excludedByDraft = 0;
let excludedByTag = 0;
for (const file of readdirSync(directory).filter((entry) => entry.endsWith(".json")).sort()) {
  const { tests: cases } = JSON.parse(readFileSync(resolve(directory, file), "utf8"));
  for (const [schemaIndex, entry] of cases.entries()) {
    if (!matchesDraft(entry.compatibility)) {
      excludedByDraft += entry.tests.length;
      continue;
    }
    if (entry.tags?.some((tag) => tag !== "format-annotation")) {
      excludedByTag += entry.tests.length;
      continue;
    }
    total += entry.tests.length;
    for (const [name, factory] of Object.entries(validators)) {
      const result = counts[name];
      let validate;
      try {
        validate = await factory(entry.schema, entry.externalSchemas ?? {});
      } catch (error) {
        result.compileErrors.push({
          file, schemaIndex, samples: entry.tests.length,
          ...(name === 'hyperjump' && { message: error.message }),
        });
        continue;
      }
      for (const [sampleIndex, test] of entry.tests.entries()) {
        try {
          const actual = validate(test.data);
          if (actual === test.valid) {
            result.passed++;
            if (file === "unevaluatedItems.json") unevaluatedItems[name]++;
          } else {
            result.mismatches.push({ file, schemaIndex, sampleIndex, expected: test.valid, actual });
          }
        } catch {
          result.evaluationErrors.push({ file, schemaIndex, sampleIndex });
        }
      }
    }
  }
}

console.log(
  JSON.stringify(
    {
      suiteRevision: execFileSync("git", ["-C", suite, "rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
      versions: {
        corvus: JSON.parse(readFileSync(resolve(dependency, "package.json"), "utf8")).version,
        ajv: require("ajv/package.json").version,
        ...(hyperjump && { hyperjump: hyperjump.version }),
      },
      draft: "2020-12",
      total,
      excludedByDraft,
      excludedByTag,
      unevaluatedItems,
      ...(hyperjump && { blockedHyperjumpRetrievals: hyperjump.blockedRetrievals }),
      validators: counts,
    },
    null,
    2,
  ),
);
