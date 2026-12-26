import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const esbuild = require('../../node_modules/.pnpm/esbuild@0.21.5/node_modules/esbuild');

export async function browserValidatorBundle(root, contents) {
  const browser = resolve(root, 'node_modules/@hyperjump/browser/lib');
  const result = await esbuild.build({
    stdin: { contents, resolveDir: root },
    bundle: true,
    platform: 'browser',
    format: 'esm',
    target: 'es2022',
    minify: true,
    write: false,
    logLevel: 'silent',
    plugins: [{
      name: 'hyperjump-browser-entry',
      setup(build) {
        build.onResolve({ filter: /^@hyperjump\/browser$/ }, () => ({
          path: resolve(browser, 'index.browser.js'),
        }));
        build.onResolve({ filter: /^\.\/context-uri\.js$/ }, ({ importer }) =>
          importer.startsWith(browser) ? { path: resolve(browser, 'browser/context-uri.browser.js') } : undefined);
      },
    }],
  });
  return result.outputFiles[0].contents;
}
