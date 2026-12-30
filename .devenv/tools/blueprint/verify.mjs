#!/usr/bin/env node
// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * Creates a new API with this repo's own init CLI in a temporary folder, then
 * runs `npm run setup` there, as a user would: install, then the full check.
 * The CLI does not copy this script into new APIs.
 *
 * HOW TO RUN:
 *   npm run blueprint:verify                       (every runtime)
 *   npm run blueprint:verify -- aws-lambda
 *   npm run blueprint:verify -- node --docker      (also its container image)
 *   npm run blueprint:verify -- node --keep        (leaves the new API on disk)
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
  repoRoot,
} from "../../lib/tool-lib.mjs";
import { RUNTIMES } from "./runtimes.mjs";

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
const args = forwardedArgs();
const wanted = args.filter((arg) => !arg.startsWith("--"));
for (const runtime of wanted.length > 0 ? wanted : Object.keys(RUNTIMES)) {
  const folder = mkdtempSync(path.join(tmpdir(), `hono-blueprint-${runtime}-`));
  const project = path.join(folder, "my-api");
  try {
    exec(
      process.execPath,
      [
        path.join(repoRoot, "cli", "main.js"),
        ...["init", project, "--yes", "--no-install", "--source", repoRoot],
        ...["--runtime", runtime, "--name", "@acme/my-api", "--repo", "acme/my-api"],
      ],
      folder,
    );
    exec("npm", ["run", "setup"], project);
    exec("npm", ["run", "api:smoke"], project);
    if (args.includes("--docker") && existsSync(path.join(project, "Dockerfile"))) {
      exec("npm", ["run", "api:smoke", "--", "--docker"], project);
    }
    logOk(`${runtime}: a new API installs, passes its check and answers.`);
  } catch (error) {
    logError(`${runtime}: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  } finally {
    if (args.includes("--keep")) {
      logInfo(project);
    } else {
      rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
    }
  }
}
if (!process.exitCode) {
  boxDone("blueprint verify");
}
