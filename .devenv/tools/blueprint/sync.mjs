#!/usr/bin/env node
// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * Writes the `package.json` and `package-lock.json` of each runtime in `.blueprint/runtime/` from
 * the ones at the root. Run it after every change to those two. A unit test fails when they no
 * longer match.
 *
 * HOW TO RUN:
 *   npm run blueprint:sync
 *
 * @module blueprint-sync
 */

import { execSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { boxBanner, boxDone, logOk, repoRoot } from "../../lib/tool-lib.mjs";
import { RUNTIMES } from "./runtimes.mjs";

boxBanner("🔁 blueprint sync");
const root = JSON.parse(readFileSync(path.join(repoRoot, "package.json"), "utf8"));
for (const [runtime, change] of Object.entries(RUNTIMES)) {
  const target = path.join(repoRoot, ".blueprint", "runtime", runtime);
  const text = `${JSON.stringify(change(root), null, 2)}\n`;
  writeFileSync(path.join(target, "package.json"), text);
  if (runtime !== "node") {
    // The root lockfile is the start, so shared packages keep their versions.
    const folder = mkdtempSync(path.join(tmpdir(), "blueprint-sync-"));
    writeFileSync(path.join(folder, "package.json"), text);
    copyFileSync(path.join(repoRoot, "package-lock.json"), path.join(folder, "package-lock.json"));
    execSync("npm install --package-lock-only --ignore-scripts --no-audit --no-fund", {
      cwd: folder,
      stdio: "inherit",
    });
    copyFileSync(path.join(folder, "package-lock.json"), path.join(target, "package-lock.json"));
    rmSync(folder, { recursive: true, force: true });
  }
  logOk(runtime);
}
boxDone("blueprint sync");
