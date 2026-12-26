import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

assert.ok(process.argv[2], "Usage: error-ownership.mjs CORVUS_DIRECTORY");
const packageRoot = resolve(
  process.argv[2],
  "node_modules/@corvus-dotnet/json-schema",
);
const { compile, Dialect, JsonSchemaResultsCollector, ResultsLevel } =
  await import(pathToFileURL(resolve(packageRoot, "dist/index.js")).href);
const require = createRequire(import.meta.url);
const Ajv2020 = require("ajv/dist/2020");
const fixtures = JSON.parse(
  readFileSync(new URL("../../conformance/behavior.json", import.meta.url), "utf8"),
);
const levels = ["Basic", "Detailed", "Verbose"];
const diagnosticKeywords = new Set(["anyOf", "required", "minLength", "minimum"]);

function relevantCorvusError(row) {
  if (row.isMatch) return [];
  const keyword = row.schemaEvaluationLocation.split("/").at(-1);
  if (!diagnosticKeywords.has(keyword)) return [];
  return [{
    keyword,
    schemaPath: row.schemaEvaluationLocation,
    instancePath: row.documentEvaluationLocation,
  }];
}

function compareErrors({ schema, data }) {
  const candidate = compile(schema, { defaultDialect: Dialect.Draft202012 });
  const comparison = new Ajv2020({ allErrors: true, strict: false }).compile(schema);
  const ajvValid = comparison(data);
  const ajvErrors = comparison.errors
    .filter(({ keyword }) => diagnosticKeywords.has(keyword))
    .map(({ keyword, schemaPath, instancePath, params }) => ({
      keyword,
      schemaPath,
      instancePath,
      params,
    }));
  const corvus = Object.fromEntries(levels.map((level) => {
    const collector = JsonSchemaResultsCollector.create(ResultsLevel[level]);
    const valid = candidate.evaluate(data, collector);
    const errors = collector.results.flatMap(relevantCorvusError);
    return [level, { valid, errors }];
  }));
  return { ajv: { valid: ajvValid, errors: ajvErrors }, corvus };
}

const cases = ["anyof-error-owner", "empty-key-error-message-ownership"].flatMap(
  (id) => {
    const { input } = fixtures.find((fixture) => fixture.id === id);
    return (input.cases ?? [input]).map((example, index) => ({
      id,
      index,
      ...compareErrors(example),
    }));
  },
);
console.log(JSON.stringify({
  testedVersions: {
    ajv: require("ajv/package.json").version,
    corvus: JSON.parse(readFileSync(resolve(packageRoot, "package.json"), "utf8")).version,
  },
  cases,
}, null, 2));
