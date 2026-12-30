#!/usr/bin/env node
// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * Starts the Worker in workerd, the runtime Cloudflare uses, calls it and stops it.
 *
 * HOW TO RUN:
 *   npm run api:smoke
 *
 * @module api-smoke
 */

import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import path from "node:path";
import { boxBanner, boxDone, logError, logGo, repoRoot } from "../../lib/tool-lib.mjs";
import { checkApi, overHttp, waitUntilReady } from "./checks.mjs";

/** Finds a port that nothing uses. */
function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

boxBanner("💨 api smoke");
const port = await freePort();
const manifest = createRequire(import.meta.url).resolve("wrangler/package.json");
const wrangler = spawn(
  process.execPath,
  [
    path.join(path.dirname(manifest), "bin", "wrangler.js"),
    ...["dev", "--ip", "127.0.0.1", "--port", String(port), "--inspector-port", "0"],
    ...["--show-interactive-dev-session", "false"],
  ],
  { cwd: repoRoot, stdio: ["ignore", "inherit", "inherit", "ipc"] },
);
try {
  const url = `http://127.0.0.1:${port}`;
  logGo(url);
  const call = overHttp(url);
  await waitUntilReady(call);
  await checkApi(call);
  boxDone("api smoke");
} catch (error) {
  logError(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
} finally {
  wrangler.kill();
}
