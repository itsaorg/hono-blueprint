// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import { once } from "node:events";
import { request } from "node:http";
import type { IncomingMessage } from "node:http";
import { describe, expect, it } from "vitest";
import { startServer } from "../../src/server.ts";
import { makeApp } from "../unit/make-app.ts";

const address = { host: "127.0.0.1", port: 0 };
const { app } = makeApp();

describe("startServer", () => {
  it("answers over HTTP and stops", async () => {
    const server = await startServer(app, address);
    expect((await fetch(`${server.url}/health/ready`)).status).toBe(200);
    await server.close();
    await expect(fetch(`${server.url}/health/ready`)).rejects.toThrow();
  });

  it("lets an open request finish before it stops", async () => {
    const server = await startServer(app, address);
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
    const first = await startServer(app, address);
    const port = Number(new URL(first.url).port);
    await expect(startServer(app, { ...address, port })).rejects.toThrow("EADDRINUSE");
    await first.close();
  });
});
