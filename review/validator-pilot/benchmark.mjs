import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import { performance } from "node:perf_hooks";
const pilot = resolve(process.argv[2]);
const { compile, Dialect, JsonSchemaResultsCollector, ResultsLevel } = await import(
  pathToFileURL(resolve(pilot, "node_modules/@corvus-dotnet/json-schema/dist/index.js")).href
);
const root = resolve(process.argv[3] ?? process.cwd());
const require = createRequire(root + "/package.json");
const Ajv = require("ajv");
const esbuild = require(root + "/node_modules/.pnpm/esbuild@0.21.5/node_modules/esbuild");
const schema = JSON.parse(readFileSync(root + "/examples/kitchen-sink/schema.json", "utf8"));
const valid = JSON.parse(readFileSync(root + "/examples/kitchen-sink/data.json", "utf8"));
const invalid = JSON.parse(readFileSync(root + "/examples/kitchen-sink/invalid-data.json", "utf8"));
const options = { defaultDialect: Dialect.Draft7, assertFormat: false, assertContent: false };
const corvusValidator = compile(schema, options),
  ajvInstance = new Ajv({ strict: false, allErrors: true, validateFormats: false }),
  ajv = ajvInstance.compile(schema);
function collect(data, level) {
  const collector = JsonSchemaResultsCollector.create(level);
  return corvusValidator.evaluate(data, collector);
}
const fns = {
  validCorvus: () => corvusValidator(valid),
  validAjv: () => ajv(valid),
  invalidCorvus: () => corvusValidator(invalid),
  invalidAjv: () => ajv(invalid),
  invalidCorvusBasic: () => collect(invalid, ResultsLevel.Basic),
  invalidCorvusDetailed: () => collect(invalid, ResultsLevel.Detailed),
};
const median = (values) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
function measure(fn, count) {
  const startedAt = performance.now();
  for (let i = 0; i < count; i++) fn();
  return (performance.now() - startedAt) / count;
}
for (const fn of Object.values(fns)) for (let i = 0; i < 300; i++) fn();
const samples = Object.fromEntries(Object.keys(fns).map((k) => [k, []]));
for (let round = 0; round < 5; round++) {
  const entries = Object.entries(fns);
  if (round % 2) entries.reverse();
  for (const [key, fn] of entries) samples[key].push(measure(fn, 1000));
}
const compilation = { corvus: [], ajvExistingInstance: [] };
for (let round = 0; round < 5; round++) {
  compilation.corvus.push(measure(() => compile(structuredClone(schema), options), 10));
  compilation.ajvExistingInstance.push(
    measure(() => ajvInstance.compile(structuredClone(schema)), 10),
  );
}
const entries = {
  corvus: `export { compile, Dialect, JsonSchemaResultsCollector, ResultsLevel } from '@corvus-dotnet/json-schema';`,
  ajv: `export { default as Ajv } from '${root}/node_modules/ajv/dist/ajv.js'; export { default as Ajv2020 } from '${root}/node_modules/ajv/dist/2020.js';`,
};
const bundle = {};
for (const [key, contents] of Object.entries(entries)) {
  try {
    const buildResult = await esbuild.build({
      stdin: { contents, resolveDir: pilot, sourcefile: key + ".mjs" },
      bundle: true,
      platform: "browser",
      format: "esm",
      target: "es2022",
      minify: true,
      write: false,
      logLevel: "silent",
    });
    const bytes = buildResult.outputFiles[0].contents;
    bundle[key] = { minifiedBytes: bytes.length, gzipBytes: gzipSync(bytes).length };
  } catch (error) {
    bundle[key] = { error: error.message };
  }
}
console.log(
  JSON.stringify(
    {
      unit: "milliseconds per operation, median of five warmed batches, concurrent test load",
      validationSettings:
        "Draft 7, format and content assertion disabled, no host-specific validation keywords",
      warm: Object.fromEntries(Object.entries(samples).map(([k, v]) => [k, median(v)])),
      compilation: Object.fromEntries(Object.entries(compilation).map(([k, v]) => [k, median(v)])),
      bundleNote:
        "isolated browser bundle; compiler plus error collection APIs; Ajv draft-07 and draft-2020 constructors; no renderer plugins",
      bundle,
    },
    null,
    2,
  ),
);
