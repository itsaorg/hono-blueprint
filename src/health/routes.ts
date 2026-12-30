// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import { createRoute, z } from "@hono/zod-openapi";
import { createRouter } from "../http/router.ts";

const statusSchema = z.object({ status: z.enum(["ok", "stopping"]) }).openapi("Health");
const content = { "application/json": { schema: statusSchema } };

const live = createRoute({
  method: "get",
  path: "/live",
  tags: ["health"],
  summary: "Is the process running?",
  responses: { 200: { description: "It is running", content } },
});

const ready = createRoute({
  method: "get",
  path: "/ready",
  tags: ["health"],
  summary: "Does it want traffic?",
  responses: {
    200: { description: "Send traffic", content },
    503: { description: "It is shutting down", content },
  },
});

/**
 * The health checks. Add checks of your database and the like to `ready`,
 * never to `live`: a failing `live` makes most platforms restart the API.
 *
 * @param isReady - Whether the API wants traffic.
 * @returns The routes.
 */
export function healthRoutes(isReady: () => boolean) {
  return createRouter()
    .openapi(live, (c) => c.json({ status: "ok" as const }, 200))
    .openapi(ready, (c) =>
      isReady()
        ? c.json({ status: "ok" as const }, 200)
        : c.json({ status: "stopping" as const }, 503),
    );
}
