#!/usr/bin/env node
// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * Runs a Wrangler command on this Worker. The Worker is named after the package, without its npm
 * scope, so `wrangler.jsonc` does not repeat the name.
 *
 * HOW TO RUN:
 *   npm run wrangler:dev
 *   npm run wrangler:build                (bundles into dist/ and uploads nothing)
 *   npm run wrangler:deploy               (sign in first: npm run wrangler:login)
 *   npm run wrangler:secret -- NAME       (Wrangler asks for the value)
 *
 * @module wrangler-run
 */

import { forwardedArgs, readPackageIdentity, runTool } from "../lib/tool-lib.mjs";

const args = forwardedArgs();
process.exitCode = runTool({
  label: `wrangler ${args[0] ?? ""}`,
  bin: "wrangler",
  args: [...args, "--name", readPackageIdentity().name.split("/").at(-1)],
});
