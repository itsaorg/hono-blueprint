// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import { readFileSync } from "node:fs";
import type { OpenAPIHono } from "@hono/zod-openapi";
import { Scalar } from "@scalar/hono-api-reference";
import { z } from "zod";

const manifest = z
  .object({ name: z.string(), version: z.string(), description: z.string().default("") })
  .parse(JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")));

/**
 * Adds the OpenAPI document at `/openapi.json` and a page to read and try it
 * at `/docs`. The page loads its script from the jsDelivr CDN.
 *
 * @param app - The API.
 */
export function addDocs(app: OpenAPIHono): void {
  app.doc31("/openapi.json", {
    openapi: "3.1.0",
    info: {
      title: manifest.name,
      version: manifest.version,
      description: manifest.description,
    },
  });
  app.get(
    "/docs",
    Scalar({
      url: "/openapi.json",
      pageTitle: manifest.name,
      // Scalar's own services stay off: usage data, AI chat, sharing and hosting.
      telemetry: false,
      agent: { disabled: true },
      showDeveloperTools: "never",
    }),
  );
}
