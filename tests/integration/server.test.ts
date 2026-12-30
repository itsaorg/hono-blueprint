// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import { pino } from "pino";
import { describe, expect, it } from "vitest";
import { readConfig } from "../../src/config.ts";
import { startServer } from "../../src/server.ts";

const logger = pino({ level: "silent" });

describe("startServer", () => {
  it("answers over HTTP and stops", async () => {
    const server = await startServer(readConfig({ PORT: "0" }), logger);
    expect((await fetch(`${server.url}/health/ready`)).status).toBe(200);
    await server.close();
    await expect(fetch(`${server.url}/health/ready`)).rejects.toThrow();
  });

  it("fails when the port is taken", async () => {
    const first = await startServer(readConfig({ PORT: "0" }), logger);
    const { port } = new URL(first.url);
    await expect(startServer(readConfig({ PORT: port }), logger)).rejects.toThrow("EADDRINUSE");
    await first.close();
  });
});
