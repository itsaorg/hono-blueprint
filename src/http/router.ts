// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import { OpenAPIHono } from "@hono/zod-openapi";
import { problem } from "./problem.ts";

/**
 * Makes a router whose routes check their input. Input that does not match
 * the route's schemas gets a 422 that lists every wrong field.
 *
 * @returns An empty router. Add routes with `.openapi()`.
 */
export function createRouter() {
  return new OpenAPIHono({
    defaultHook: (result, c) => {
      if (result.success) {
        return undefined;
      }
      const errors = result.error.issues.map((issue) => ({
        path: [result.target, ...issue.path].join("."),
        message: issue.message,
      }));
      return problem(c, 422, "The request does not match the schema.", errors);
    },
  });
}
