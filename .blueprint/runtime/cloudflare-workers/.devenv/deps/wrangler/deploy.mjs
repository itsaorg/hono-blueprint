#!/usr/bin/env node
// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * Puts the Worker online in your Cloudflare account. Sign in first with `npm run wrangler:login`.
 *
 * HOW TO RUN:
 *   npm run wrangler:deploy
 *
 * @module wrangler-deploy
 */

import { forwardedArgs, runTool } from "../../lib/tool-lib.mjs";
import { workerName } from "./lib.mjs";

process.exitCode = runTool({
  label: "wrangler:deploy",
  bin: "wrangler",
  args: ["deploy", "--name", workerName(), ...forwardedArgs()],
});
