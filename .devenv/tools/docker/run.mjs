// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * Runs the API's container image for a test.
 *
 * @module docker-run
 */

import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { buildImage, imageName } from "./build.mjs";

/**
 * Builds the image and starts it on a free port of this machine.
 *
 * @param {number} port - The port inside the container.
 * @returns {{ url: string, stop: () => number, cleanUp: () => void }} Its address, a function that
 *   stops it and returns its exit code, and one that removes it.
 * @throws {Error} When the image cannot be built or started.
 */
export function runImage(port) {
  if (!buildImage()) {
    throw new Error("The image was not built. Is Docker running?");
  }
  const name = `api-smoke-${randomUUID().slice(0, 8)}`;
  const docker = (...args) => execFileSync("docker", args, { encoding: "utf8" }).trim();
  docker("run", "--detach", "--name", name, "--publish", `127.0.0.1::${port}`, imageName());
  return {
    url: `http://${docker("port", name, `${port}/tcp`).split(/\s+/)[0]}`,
    stop: () => {
      docker("stop", name);
      return Number(docker("inspect", "--format", "{{.State.ExitCode}}", name));
    },
    cleanUp: () => void docker("rm", "--force", name),
  };
}
