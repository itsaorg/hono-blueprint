#!/usr/bin/env node
// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * Runs the Worker on this machine in workerd, the runtime Cloudflare uses, and reloads it when a file changes.
 *
 * HOW TO RUN:
 *   npm run wrangler:dev
 *
 * @module wrangler-dev
 */

import { forwardedArgs, runTool } from "../../lib/tool-lib.mjs";
import { workerName } from "./lib.mjs";

process.exitCode = runTool({
  label: "wrangler:dev",
  bin: "wrangler",
  args: [
    "dev",
    "--ip",
    "127.0.0.1",
    "--port",
    "3000",
    "--var",
    "NODE_ENV:development",
    "--name",
    workerName(),
    ...forwardedArgs(),
  ],
});
