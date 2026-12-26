import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { performance } from "node:perf_hooks";
const pilot = resolve(process.argv[2]);
const { compile, Dialect, JsonSchemaResultsCollector, ResultsLevel } = await import(
  pathToFileURL(resolve(pilot, "node_modules/@corvus-dotnet/json-schema/dist/index.js")).href
);
const root = resolve(process.argv[3] ?? process.cwd());
const require = createRequire(root + "/package.json");
const Ajv = require("ajv");
const Ajv2020 = require("ajv/dist/2020");
const fixture = JSON.parse(readFileSync(root + "/conformance/dialects.json", "utf8"));
const detailed = (validator, data) => {
  const collector = JsonSchemaResultsCollector.create(ResultsLevel.Detailed);
  const valid = validator.evaluate(data, collector);
  return { valid, rows: collector.results.filter((row) => !row.isMatch) };
};
const canonical = fixture
  .filter((vector) => vector.status === "validator")
  .flatMap((vector) => {
    const corvusValidator = compile(vector.schema);
    const ajv = new Ajv2020({ strict: false, allErrors: true }).compile(vector.schema);
    return vector.samples.map((sample) => ({
      vector: vector.id,
      expected: sample.valid,
      corvus: corvusValidator(sample.data),
      ajv: ajv(sample.data),
      details: detailed(corvusValidator, sample.data).rows,
    }));
  });
const errorSchema = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  type: "object",
  required: ["name"],
  additionalProperties: false,
  properties: {
    count: { type: "integer", minimum: 1 },
    address: { type: "object", properties: { "a/b~c": { type: "string", minLength: 2 } } },
  },
};
const errorData = { count: 0, address: { "a/b~c": "x" }, extra: "x" };
const errorRows = detailed(compile(errorSchema), errorData);
const ajvErrorValidator = new Ajv2020({ strict: false, allErrors: true }).compile(errorSchema);
ajvErrorValidator(errorData);
const schema = JSON.parse(readFileSync(root + "/examples/kitchen-sink/schema.json", "utf8"));
const valid = JSON.parse(readFileSync(root + "/examples/kitchen-sink/data.json", "utf8"));
const invalid = JSON.parse(readFileSync(root + "/examples/kitchen-sink/invalid-data.json", "utf8"));
const opts = { defaultDialect: Dialect.Draft7, assertFormat: false, assertContent: false };
const compileCorvus = () => compile(schema, opts);
const compileAjv = () =>
  new Ajv({ strict: false, allErrors: true, validateFormats: false }).compile(schema);
const time = (work, count) => {
  const startedAt = performance.now();
  for (let i = 0; i < count; i++) work(i);
  return (performance.now() - startedAt) / count;
};
const corvusValidator = compileCorvus();
const ajv = compileAjv();
for (let i = 0; i < 100; i++) {
  corvusValidator(valid);
  ajv(valid);
}
const samples = [valid, invalid];
const corvusResult = detailed(corvusValidator, invalid);
ajv(invalid);
const benchmark = {
  unit: "ms per operation, single preliminary run alongside active test processes",
  validationSettings:
    "Draft 7 with format assertions and content assertions disabled; no renderer-specific keywords",
  sampleValidity: samples.map((data) => ({ corvus: corvusValidator(data), ajv: ajv(data) })),
  compileNew: { corvus: time(compileCorvus, 10), ajv: time(compileAjv, 10) },
  warmValidity: {
    corvus: time((i) => corvusValidator(samples[i % 2]), 1000),
    ajv: time((i) => ajv(samples[i % 2]), 1000),
  },
  warmDetailed: {
    corvus: time((i) => detailed(corvusValidator, samples[i % 2]), 500),
    ajv: time((i) => ajv(samples[i % 2]), 500),
  },
  invalidCorvusRows: corvusResult.rows.length,
  invalidAjvErrors: ajv.errors?.length ?? 0,
};
console.log(
  JSON.stringify(
    {
      versions: { corvus: "0.1.2", ajv: require("ajv/package.json").version },
      canonical,
      errorRows,
      ajvErrors: ajvErrorValidator.errors,
      benchmark,
    },
    null,
    2,
  ),
);
