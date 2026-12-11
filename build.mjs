import * as esbuild from 'esbuild';

const umdBanner = [
  '(function (root, factory) {',
  '  if (typeof module === "object" && module.exports) {',
  '    module.exports = factory();',
  '  } else {',
  '    root.Utils = factory();',
  '  }',
  '})(typeof globalThis !== "undefined" ? globalThis : this, function () {',
].join('\n');

const umdFooter = 'return __UtilsBundle.default || __UtilsBundle;\n});';

const shared = {
  entryPoints: ['src/index.js'],
  bundle: true,
  target: ['es2020'],
};

await Promise.all([
  // 1. Unminified UMD/IIFE bundle (Browser <script> + Node require)
  esbuild.build({
    ...shared,
    outfile: 'dist/main.js',
    format: 'iife',
    globalName: '__UtilsBundle',
    banner: { js: umdBanner },
    footer: { js: umdFooter },
    minify: false,
  }),

  // 2. Minified UMD/IIFE bundle (Browser <script> + Node require)
  esbuild.build({
    ...shared,
    outfile: 'dist/main.min.js',
    format: 'iife',
    globalName: '__UtilsBundle',
    banner: { js: umdBanner },
    footer: { js: umdFooter },
    minify: true,
  }),

  // 3. Minified ESM bundle (import Utils from './dist/main.esm.min.js')
  esbuild.build({
    ...shared,
    outfile: 'dist/main.esm.min.js',
    format: 'esm',
    minify: true,
  }),
]);

console.log('Built dist/main.js, dist/main.min.js, and dist/main.esm.min.js');