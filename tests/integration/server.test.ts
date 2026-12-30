// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import { once } from "node:events";
import { request } from "node:http";
import type { IncomingMessage } from "node:http";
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

  it("lets an open request finish before it stops", async () => {
    const server = await startServer(readConfig({ PORT: "0" }), logger);
    const open = request(`${server.url}/v1/notes`, {
      method: "POST",
      agent: false,
      headers: { "Content-Type": "application/json", Expect: "100-continue" },
    });
    const answered = once(open, "response") as Promise<[IncomingMessage]>;
    // The server has the request once it asks for the body.
    const accepted = once(open, "continue");
    open.flushHeaders();
    await accepted;

    const closed = server.close();
    open.end(JSON.stringify({ title: "Last one" }));
    const [response] = await answered;
    response.resume();
    expect(response.statusCode).toBe(201);
    await closed;
  });

  it("fails when the port is taken", async () => {
    const first = await startServer(readConfig({ PORT: "0" }), logger);
    const { port } = new URL(first.url);
    await expect(startServer(readConfig({ PORT: port }), logger)).rejects.toThrow("EADDRINUSE");
    await first.close();
  });
});
