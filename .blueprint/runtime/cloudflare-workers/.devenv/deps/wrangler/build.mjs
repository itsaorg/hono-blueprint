#!/usr/bin/env node
// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * Bundles the Worker into `dist/`, as a deploy would, and uploads nothing.
 *
 * HOW TO RUN:
 *   npm run wrangler:build
 *
 * @module wrangler-build
 */

import { forwardedArgs, runTool } from "../../lib/tool-lib.mjs";
import { workerName } from "./lib.mjs";

process.exitCode = runTool({
  label: "wrangler:build",
  bin: "wrangler",
  args: ["deploy", "--dry-run", "--outdir", "dist", "--name", workerName(), ...forwardedArgs()],
});
