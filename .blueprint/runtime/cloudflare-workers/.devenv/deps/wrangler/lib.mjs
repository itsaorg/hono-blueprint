// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * What the Wrangler scripts share.
 *
 * @module wrangler-lib
 */

import { readPackageIdentity } from "../../lib/tool-lib.mjs";

/**
 * The Worker's name: the package name without its npm scope.
 *
 * @returns {string} Such as `my-api`.
 */
export function workerName() {
  return readPackageIdentity().name.split("/").at(-1);
}
