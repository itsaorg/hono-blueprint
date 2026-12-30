// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import { STATUS_CODES } from "node:http";
import type { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { z } from "@hono/zod-openapi";

/** Every error of the API has this shape (RFC 9457, "problem details"). */
const problemSchema = z
  .object({
    type: z.string().openapi({ example: "about:blank" }),
    title: z.string().openapi({ example: "Not Found" }),
    status: z.int().openapi({ example: 404 }),
    detail: z.string().optional(),
    requestId: z.string().optional(),
    errors: z.array(z.object({ path: z.string(), message: z.string() })).optional(),
  })
  .openapi("Problem");

/** The body of an error response. */
export type Problem = z.infer<typeof problemSchema>;

/**
 * Answers with an error.
 *
 * @param c - The request's context.
 * @param status - The HTTP status.
 * @param detail - What went wrong, for the caller to read.
 * @param errors - The fields that are wrong.
 * @returns The response.
 */
export function problem(
  c: Context,
  status: ContentfulStatusCode,
  detail?: string,
  errors?: Problem["errors"],
): Response {
  const body: Problem = {
    type: "about:blank",
    title: STATUS_CODES[status] ?? "Error",
    status,
    detail,
    requestId: c.get("requestId"),
    errors,
  };
  return c.json(body, status, { "Content-Type": "application/problem+json" });
}

/**
 * Describes an error response in a route definition.
 *
 * @param description - When it happens.
 * @returns The OpenAPI response.
 *
 * @example
 * ```ts
 * responses: { 404: problemResponse("No such note") }
 * ```
 */
export function problemResponse(description: string) {
  return { description, content: { "application/problem+json": { schema: problemSchema } } };
}
