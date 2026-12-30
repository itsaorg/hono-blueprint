#!/usr/bin/env node

/** ==============================================================
 * 🚀 npm release
 * ---------------------------------------------------------------
 * CI release helper: checks the tarball with `npm:pack:smoke`, then
 * hands off to `npm:publish:worker` (publish-if-missing). Stops on
 * the first non-zero exit. The package is `cli/`, so nothing is
 * built. Does not bump versions — use changesets for that.
 *
 * HOW TO RUN:
 *   npm run npm:release
 *   node .devenv/tools/npm/publish/release.mjs
 *
 * ---------------------------------------------------------------
 * Copyright 2025-2026 © Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `npm:release` — `npm:pack:smoke` then `npm:publish:worker`.
 *
 * @module npm-release
 *
 * @example
 * // Check the tarball + publish-if-missing:
 * //   npm run npm:release
 */

import {
  boxBanner,
  boxDone,
  logError,
  logGo,
  readPackageIdentity,
  runNpmScript,
} from "../../../lib/tool-lib.mjs";

const { name, version } = readPackageIdentity();
boxBanner(`▶️  npm:release — ${name}@${version}`);

logGo("npm:pack:smoke");
let code = runNpmScript("npm:pack:smoke");
if (code !== 0) {
  logError("npm:release failed at npm:pack:smoke");
  process.exitCode = code;
  process.exit(code);
}

logGo("npm:publish:worker");
code = runNpmScript("npm:publish:worker");
if (code !== 0) {
  logError("npm:release failed at npm:publish:worker");
  process.exitCode = code;
  process.exit(code);
}

boxDone("npm:release");
process.exitCode = 0;
