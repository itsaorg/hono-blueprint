#!/usr/bin/env node
// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * Bundles the Lambda function and its packages into `dist/lambda.mjs`.
 *
 * HOW TO RUN:
 *   npm run esbuild:build
 *
 * @module esbuild-build
 */

import { forwardedArgs, runNpmScript, runTool } from "../../lib/tool-lib.mjs";

process.exitCode =
  runNpmScript("clean:dist") ||
  runTool({
    label: "esbuild:build",
    bin: "esbuild",
    args: [
      ...["src/lambda.ts", "--bundle", "--outfile=dist/lambda.mjs"],
      ...["--platform=node", "--target=node26", "--format=esm"],
      ...forwardedArgs(),
    ],
  });
