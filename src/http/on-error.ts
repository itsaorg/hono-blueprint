// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import type { ErrorHandler } from "hono";
import { HTTPException } from "hono/http-exception";
import type { Logger } from "./logger.ts";
import { problem } from "./problem.ts";

/**
 * Turns whatever a handler throws into an error response. An `HTTPException`
 * keeps its status and message. Anything else is logged and becomes a 500 that
 * tells the caller nothing about the cause.
 *
 * @param logger - Where unexpected errors go.
 * @returns The error handler.
 */
export function onError(logger: Logger): ErrorHandler {
  return (error, c) => {
    if (error instanceof HTTPException) {
      return problem(c, error.status, error.message || undefined);
    }
    logger.error("request failed", { requestId: c.get("requestId"), error });
    return problem(c, 500);
  };
}
