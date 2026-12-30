#!/usr/bin/env node
// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * Builds the API's container image from `Dockerfile`, tagged with the package's
 * name and version.
 *
 * HOW TO RUN:
 *   npm run docker:build
 *   npm run docker:build -- --platform linux/amd64
 *
 * @module docker-build
 */

import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import {
  boxBanner,
  boxDone,
  forwardedArgs,
  logError,
  logOk,
  readPackageIdentity,
  repoRoot,
} from "../../lib/tool-lib.mjs";

/**
 * The image's name, such as `my-api:1.2.0`.
 *
 * @returns {string} Name and tag, without the npm scope.
 */
export function imageName() {
  const { name, version } = readPackageIdentity();
  return `${name.split("/").at(-1)}:${version}`;
}

/**
 * Builds the image.
 *
 * @param {string[]} [args] - Extra arguments for `docker build`.
 * @returns {boolean} True when it was built.
 */
export function buildImage(args = []) {
  const result = spawnSync("docker", ["build", "--tag", imageName(), ...args, "."], {
    cwd: repoRoot,
    stdio: "inherit",
  });
  return result.status === 0;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  boxBanner("🐳 docker build");
  if (!buildImage(forwardedArgs())) {
    logError("The image was not built. Is Docker running?");
    process.exit(1);
  }
  logOk(imageName());
  boxDone("docker build");
}
