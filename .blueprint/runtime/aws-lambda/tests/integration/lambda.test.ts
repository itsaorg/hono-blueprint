// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import type { LambdaEvent } from "@hono/aws-lambda";
import { expect, it, vi } from "vitest";

/** What a function URL sends (payload format 2.0), as far as the API reads it. */
const event = {
  version: "2.0",
  rawPath: "/v1/notes",
  rawQueryString: "",
  headers: { host: "api.example", "content-type": "application/json" },
  requestContext: { domainName: "api.example", http: { method: "POST", path: "/v1/notes" } },
  isBase64Encoded: false,
  body: JSON.stringify({ title: "From Lambda" }),
};

it("answers a function URL event", async () => {
  vi.stubEnv("LOG_LEVEL", "silent");
  const { handler } = await import("../../src/lambda.ts");
  const result = await handler(event as unknown as LambdaEvent);
  expect(result.statusCode).toBe(201);
  expect(JSON.parse(result.body)).toMatchObject({ title: "From Lambda" });
});
