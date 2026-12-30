// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * Runs Node.js on the API and passes its exit code on. Ctrl+C reaches the
 * API too, so this waits for it to finish its open requests.
 *
 * @module node-lib
 */

import { spawn } from "node:child_process";
import { repoRoot } from "../../lib/tool-lib.mjs";

/**
 * Starts Node.js with `.env` loaded when there is one.
 *
 * @param {string[]} args - Node.js options and the file to run.
 * @returns {void}
 */
export function runNode(args) {
  const child = spawn(process.execPath, ["--env-file-if-exists=.env", ...args], {
    cwd: repoRoot,
    stdio: "inherit",
  });
  process.on("SIGINT", () => undefined);
  process.on("SIGTERM", () => child.kill("SIGTERM"));
  child.on("exit", (code) => {
    process.exitCode = code ?? 1;
  });
}
