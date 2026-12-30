// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * How the `package.json` of each runtime differs from the one at the root.
 * `sync.mjs` writes the results into `.blueprint/runtime/`.
 *
 * @module blueprint-runtimes
 */

/**
 * Takes the template's own scripts out, and swaps the given ones.
 *
 * @param {Record<string, any>} pkg - The root `package.json`.
 * @param {{ remove?: RegExp, scripts?: Record<string, string>, drop?: string[], add?: Record<string, string>, addDev?: Record<string, string>, more?: Record<string, unknown> }} change - The difference.
 * @returns {Record<string, any>} The runtime's `package.json`.
 */
function change(pkg, { remove, scripts = {}, drop = [], add = {}, addDev = {}, more = {} }) {
  const kept = Object.entries(pkg.scripts).filter(
    ([name]) => !name.startsWith("blueprint:") && !remove?.test(name) && !(name in scripts),
  );
  const at = kept.findIndex(([name]) => name === "check") + 1;
  kept.splice(at, 0, ...Object.entries(scripts));
  const sorted = (/** @type {Record<string, string>} */ entries) =>
    Object.fromEntries(Object.entries(entries).sort(([a], [b]) => (a < b ? -1 : 1)));
  const dependencies = Object.entries(pkg.dependencies).filter(([name]) => !drop.includes(name));
  return {
    ...pkg,
    // The CLI gives a new API its own version, so a release changes nothing here.
    version: "0.0.0",
    scripts: Object.fromEntries(kept),
    devDependencies: sorted({ ...pkg.devDependencies, ...addDev }),
    dependencies: sorted({ ...Object.fromEntries(dependencies), ...add }),
    ...more,
  };
}

const NODE_SERVER = "@hono/node-server";
/** Adds the Worker's name to a Wrangler command. */
const WRANGLER = "node scripts/wrangler/run.mjs";

/** @type {Record<string, (pkg: Record<string, any>) => Record<string, any>>} */
export const RUNTIMES = {
  node: (pkg) => change(pkg, {}),
  "cloudflare-workers": (pkg) =>
    change(pkg, {
      remove: /^(node:(dev|start)|start|docker:build|tsc:(emit|build))$/,
      scripts: {
        dev: "npm run wrangler:dev --",
        build: "npm run wrangler:build --",
        "wrangler:dev": `${WRANGLER} dev --ip 127.0.0.1 --port 3000 --var NODE_ENV:development`,
        "wrangler:build": `${WRANGLER} deploy --dry-run --outdir dist`,
        "wrangler:deploy": `${WRANGLER} deploy`,
        "wrangler:login": "wrangler login",
        "wrangler:secret": `${WRANGLER} secret put`,
      },
      drop: [NODE_SERVER],
      addDev: { wrangler: "^4.177.0" },
      // Both work without their install scripts.
      more: { allowScripts: { esbuild: false, workerd: false } },
    }),
  "aws-lambda": (pkg) =>
    change(pkg, {
      remove: /^(node:start|start|tsc:(emit|build))$/,
      scripts: {
        build: "npm run clean:dist && npm run esbuild:build --",
        "esbuild:build":
          "esbuild src/lambda.ts --bundle --outfile=dist/lambda.mjs --platform=node --target=node26 --format=esm",
      },
      drop: [NODE_SERVER],
      add: { "@hono/aws-lambda": "^1.0.4" },
      addDev: { [NODE_SERVER]: pkg.dependencies[NODE_SERVER], esbuild: "^0.28.2" },
      // It works without its install script.
      more: { allowScripts: { esbuild: false } },
    }),
};
