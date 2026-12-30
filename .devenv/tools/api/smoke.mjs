#!/usr/bin/env node
// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * Starts the built API, calls it and stops it. Run `npm run build` first.
 * `--docker` builds the container image and checks that instead.
 *
 * HOW TO RUN:
 *   npm run api:smoke
 *   npm run api:smoke -- --docker
 *
 * @module api-smoke
 */

import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import {
  boxBanner,
  boxDone,
  forwardedArgs,
  logError,
  logGo,
  logOk,
  repoRoot,
} from "../../lib/tool-lib.mjs";
import { runImage } from "../docker/run.mjs";
import { checkApi, overHttp, waitUntilReady } from "./checks.mjs";

const START_TIMEOUT_MS = 20_000;

/** Starts `dist/main.js` on a free port. */
async function startLocal() {
  const child = spawn(process.execPath, ["dist/main.js"], {
    cwd: repoRoot,
    env: {
      ...process.env,
      NODE_ENV: "production",
      HOST: "127.0.0.1",
      PORT: "0",
      LOG_LEVEL: "info",
    },
    stdio: ["ignore", "pipe", "inherit"],
  });
  const exited = new Promise((resolve) => child.once("exit", resolve));
  const url = await new Promise((resolve, reject) => {
    let output = "";
    child.stdout.on("data", (chunk) => {
      output += chunk;
      const found = /"url":"([^"]+)"/.exec(output);
      if (found) {
        resolve(found[1]);
      }
    });
    child.once("exit", () => reject(new Error(`The API stopped at start.\n${output}`)));
    void sleep(START_TIMEOUT_MS, undefined, { ref: false }).then(() =>
      reject(new Error("The API did not start.")),
    );
  });
  return {
    url,
    stop: async () => {
      child.kill("SIGTERM");
      const code = await exited;
      // Windows has no SIGTERM: Node.js ends the process there and reports no exit code.
      return process.platform === "win32" ? 0 : code;
    },
    cleanUp: () => child.kill("SIGKILL"),
  };
}

boxBanner("💨 api smoke");
let api;
try {
  api = forwardedArgs().includes("--docker") ? runImage(3000) : await startLocal();
  logGo(api.url);
  const call = overHttp(api.url);
  await waitUntilReady(call);
  await checkApi(call);
  const code = await api.stop();
  if (code !== 0) {
    throw new Error(`The API stopped with exit code ${code}.`);
  }
  logOk("stopped cleanly");
  boxDone("api smoke");
} catch (error) {
  logError(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
} finally {
  api?.cleanUp();
}
