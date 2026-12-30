#!/usr/bin/env node
// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * Creates a new API with this repo's own init CLI in a temporary folder, then
 * runs `npm run setup` there, as a user would: install, then the full check.
 * An API made from this template has no `cli/`, so there it only says so.
 *
 * HOW TO RUN:
 *   npm run blueprint:verify
 *   npm run blueprint:verify -- --keep   (leaves the new API on disk)
 *
 * @module blueprint-verify
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  boxBanner,
  boxDone,
  forwardedArgs,
  logError,
  logGo,
  logInfo,
  logOk,
  logSkip,
  repoRoot,
} from "../../lib/tool-lib.mjs";

/**
 * Runs a program and shows its output.
 *
 * @param {string} command - The program.
 * @param {string[]} args - Its arguments.
 * @param {string} cwd - Working folder.
 * @returns {void}
 * @throws {Error} When it does not exit with 0.
 */
function exec(command, args, cwd) {
  logGo(`${command} ${args.join(" ")}`);
  const result = spawnSync(command, args, {
    cwd,
    stdio: "inherit",
    shell: process.platform === "win32" && command === "npm",
    // A name for the first commit, for machines without a git identity.
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: "Blueprint Verify",
      GIT_AUTHOR_EMAIL: "verify@example.com",
      GIT_COMMITTER_NAME: "Blueprint Verify",
      GIT_COMMITTER_EMAIL: "verify@example.com",
    },
  });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed`);
  }
}

boxBanner("🧬 blueprint verify");
const cli = path.join(repoRoot, "cli", "main.js");
if (!existsSync(cli)) {
  logSkip("No cli/ folder: this is an API, not the template.");
  process.exit(0);
}
const folder = mkdtempSync(path.join(tmpdir(), "hono-blueprint-"));
const project = path.join(folder, "my-api");
try {
  exec(
    process.execPath,
    [
      ...[cli, "init", project, "--yes", "--no-install", "--source", repoRoot],
      ...["--name", "@acme/my-api", "--repo", "acme/my-api"],
    ],
    folder,
  );
  exec("npm", ["run", "setup"], project);
  exec("npm", ["run", "api:smoke"], project);
  logOk("A new API installs, passes its check and starts.");
  boxDone("blueprint verify");
} catch (error) {
  logError(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
} finally {
  if (forwardedArgs().includes("--keep")) {
    logInfo(project);
  } else {
    rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
  }
}
