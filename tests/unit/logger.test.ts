// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import { expect, it } from "vitest";
import { createLogger } from "../../src/http/logger.ts";

it("writes the level and above, and keeps the cause of an error", () => {
  const lines: string[] = [];
  const logger = createLogger("warn", (line) => lines.push(line));
  logger.info("skipped");
  logger.error("failed", { error: new Error("outer", { cause: new Error("inner") }) });
  expect(lines).toHaveLength(1);
  expect(JSON.parse(lines[0] ?? "")).toMatchObject({
    level: "error",
    message: "failed",
    error: { message: "outer", cause: { message: "inner" } },
  });
});
