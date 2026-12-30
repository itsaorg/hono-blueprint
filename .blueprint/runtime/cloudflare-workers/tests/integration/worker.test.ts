// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import type { ExecutionContext } from "hono";
import { expect, it } from "vitest";
import worker from "../../src/worker.ts";

const context: ExecutionContext = {
  waitUntil: () => undefined,
  passThroughOnException: () => undefined,
  props: {},
};

it("answers with the settings of the Worker", async () => {
  const env = { NODE_ENV: "production", LOG_LEVEL: "silent", DB: {} };
  const ask = (path: string) =>
    worker.fetch(new Request(`https://api.example${path}`), env, context);
  expect((await ask("/health/ready")).status).toBe(200);
  expect((await ask("/docs")).status).toBe(404);
});
