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

import { execFileSync, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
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
import { buildImage, imageName } from "../docker/build.mjs";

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

/** Builds the image and starts it on a free port. */
function startDocker() {
  if (!buildImage()) {
    throw new Error("The image was not built. Is Docker running?");
  }
  const name = `api-smoke-${randomUUID().slice(0, 8)}`;
  const docker = (...args) => execFileSync("docker", args, { encoding: "utf8" }).trim();
  docker("run", "--detach", "--name", name, "--publish", "127.0.0.1::3000", imageName());
  return {
    url: `http://${docker("port", name, "3000/tcp").split(/\s+/)[0]}`,
    stop: () => {
      docker("stop", name);
      return Number(docker("inspect", "--format", "{{.State.ExitCode}}", name));
    },
    cleanUp: () => docker("rm", "--force", name),
  };
}

/** Waits until the API answers. */
async function waitUntilReady(url) {
  const end = Date.now() + START_TIMEOUT_MS;
  for (;;) {
    try {
      if ((await fetch(`${url}/health/ready`)).ok) {
        return;
      }
    } catch {
      // Not listening yet.
    }
    if (Date.now() > end) {
      throw new Error("The API never became ready.");
    }
    await sleep(200);
  }
}

/** Fails unless the status is the expected one. */
async function expectStatus(status, url, init) {
  const response = await fetch(url, init);
  if (response.status !== status) {
    throw new Error(`${init?.method ?? "GET"} ${url}: ${response.status}, expected ${status}`);
  }
  logOk(`${init?.method ?? "GET"} ${new URL(url).pathname} → ${status}`);
}

boxBanner("💨 api smoke");
let api;
try {
  api = forwardedArgs().includes("--docker") ? startDocker() : await startLocal();
  logGo(api.url);
  await waitUntilReady(api.url);
  await expectStatus(200, `${api.url}/health/live`);
  await expectStatus(404, `${api.url}/nowhere`);
  await expectStatus(404, `${api.url}/docs`);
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
