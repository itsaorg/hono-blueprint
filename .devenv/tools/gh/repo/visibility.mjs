#!/usr/bin/env node
// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * Makes the GitHub repo named in `package.json` public or private.
 *
 * HOW TO RUN:
 *   npm run gh:repo:visibility -- --public
 *   npm run gh:repo:visibility -- --public --yes
 *
 * @module gh-repo-visibility
 */

import { readFileSync } from "node:fs";
import path from "node:path";
import {
  boxBanner,
  boxDone,
  forwardedArgs,
  hasYesFlag,
  logError,
  logInfo,
  logOk,
  logSkip,
  repoRoot,
} from "../../../lib/tool-lib.mjs";
import { gh } from "../lib/client.mjs";
import { planRepo } from "./create.mjs";

boxBanner("👁️ repo visibility");
try {
  const args = forwardedArgs();
  const pkg = JSON.parse(readFileSync(path.join(repoRoot, "package.json"), "utf8"));
  const { repo, visibility } = planRepo(pkg, args);
  const read = () => gh(["api", `repos/${repo}`, "--jq", ".visibility"]);
  const current = read();
  logInfo(`${repo} is ${current}.`);
  if (current === visibility) {
    logSkip(`It is already ${visibility}.`);
  } else if (!hasYesFlag()) {
    logSkip(`Nothing was changed. Pass --yes to make it ${visibility}.`);
  } else {
    gh(["api", "--method", "PATCH", `repos/${repo}`, "-f", `visibility=${visibility}`]);
    if (read() !== visibility) {
      throw new Error(`${repo} is still ${current}.`);
    }
    logOk(`${repo} is ${visibility}.`);
  }
  boxDone("repo visibility");
} catch (error) {
  logError(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
