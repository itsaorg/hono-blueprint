#!/usr/bin/env node
// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * Starts the API from `src/` and restarts it when a file changes. Node.js runs TypeScript itself.
 *
 * HOW TO RUN:
 *   npm run node:dev
 *
 * @module node-dev
 */

import { forwardedArgs } from "../../lib/tool-lib.mjs";
import { runNode } from "./lib.mjs";

runNode(["--watch", "src/main.ts", ...forwardedArgs()]);
