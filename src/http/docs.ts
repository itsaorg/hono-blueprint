// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import type { OpenAPIHono } from "@hono/zod-openapi";
import { Scalar } from "@scalar/hono-api-reference";

/**
 * Adds the OpenAPI document at `/openapi.json` and a page to read and try it
 * at `/docs`. The page loads its script from the jsDelivr CDN.
 *
 * @param app - The API.
 * @param about - The name and version to show.
 */
export function addDocs(app: OpenAPIHono, about: { name: string; version: string }): void {
  app.doc31("/openapi.json", {
    openapi: "3.1.0",
    info: { title: about.name, version: about.version },
  });
  app.get(
    "/docs",
    Scalar({
      url: "/openapi.json",
      pageTitle: about.name,
      // Scalar's own services stay off: usage data, AI chat, sharing and hosting.
      telemetry: false,
      agent: { disabled: true },
      showDeveloperTools: "never",
    }),
  );
}
