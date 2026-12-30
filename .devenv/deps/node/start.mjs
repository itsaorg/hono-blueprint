#!/usr/bin/env node
// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * Starts the built API from `dist/`. Run `npm run build` first.
 *
 * HOW TO RUN:
 *   npm run node:start
 *
 * @module node-start
 */

import { forwardedArgs } from "../../lib/tool-lib.mjs";
import { runNode } from "./lib.mjs";

runNode(["dist/main.js", ...forwardedArgs()]);
