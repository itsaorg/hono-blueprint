#!/usr/bin/env node
// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * Saves a secret in the deployed Worker. Wrangler asks for its value.
 *
 * HOW TO RUN:
 *   npm run wrangler:secret -- NAME
 *
 * @module wrangler-secret
 */

import { forwardedArgs, runTool } from "../../lib/tool-lib.mjs";
import { workerName } from "./lib.mjs";

process.exitCode = runTool({
  label: "wrangler:secret",
  bin: "wrangler",
  args: ["secret", "put", "--name", workerName(), ...forwardedArgs()],
});
