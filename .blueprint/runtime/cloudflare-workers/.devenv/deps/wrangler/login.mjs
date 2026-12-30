#!/usr/bin/env node
// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * Signs in to Cloudflare in the browser.
 *
 * HOW TO RUN:
 *   npm run wrangler:login
 *
 * @module wrangler-login
 */

import { forwardedArgs, runTool } from "../../lib/tool-lib.mjs";

process.exitCode = runTool({
  label: "wrangler:login",
  bin: "wrangler",
  args: ["login", ...forwardedArgs()],
});
