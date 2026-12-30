// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import type { MiddlewareHandler } from "hono";
import type { Logger } from "./logger.ts";

/**
 * Logs one line for each request, without the query string or any header.
 * Health checks are logged only at the `debug` level.
 *
 * @param logger - Where the lines go.
 * @returns The middleware.
 */
export function accessLog(logger: Logger): MiddlewareHandler {
  return async (c, next) => {
    const start = performance.now();
    await next();
    const line = {
      requestId: c.get("requestId"),
      method: c.req.method,
      path: c.req.path,
      status: c.res.status,
      ms: Math.round(performance.now() - start),
    };
    logger[c.req.path.startsWith("/health/") ? "debug" : "info"]("request", line);
  };
}
