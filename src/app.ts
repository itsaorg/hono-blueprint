// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import { bodyLimit } from "hono/body-limit";
import { cors } from "hono/cors";
import { methodNotAllowed } from "hono/method-not-allowed";
import { requestId } from "hono/request-id";
import { secureHeaders } from "hono/secure-headers";
import { timeout } from "hono/timeout";
import type { Config } from "./config.ts";
import { healthRoutes } from "./health/routes.ts";
import { accessLog } from "./http/access-log.ts";
import { addDocs } from "./http/docs.ts";
import type { Logger } from "./http/logger.ts";
import { onError } from "./http/on-error.ts";
import { problem } from "./http/problem.ts";
import { createRouter } from "./http/router.ts";
import { notesRoutes } from "./notes/routes.ts";
import { NotesStore } from "./notes/store.ts";

/**
 * Builds the API. This file and everything it imports run on any runtime. It opens no port, so
 * tests can call `app.request()` on it.
 *
 * @param options - The settings, the logger, the API's name and the readiness check.
 * @returns The Hono app.
 */
export function createApp({
  config,
  logger,
  about,
  isReady = () => true,
}: {
  config: Config;
  logger: Logger;
  /** The name and version that the docs show. */
  about: { name: string; version: string };
  /** Whether the API wants traffic. False while it shuts down. */
  isReady?: () => boolean;
}) {
  const app = createRouter();

  app.use(requestId());
  app.use(accessLog(logger));
  app.use(secureHeaders());
  if (config.CORS_ORIGINS.length > 0) {
    app.use(cors({ origin: config.CORS_ORIGINS }));
  }
  app.use(
    bodyLimit({
      maxSize: config.BODY_LIMIT_BYTES,
      onError: (c) => problem(c, 413, "The request body is too large."),
    }),
  );
  app.use(timeout(config.REQUEST_TIMEOUT_MS));
  app.use(
    methodNotAllowed({
      app,
      onMethodNotAllowed: (c, methods) => {
        c.header("Allow", methods.join(", "));
        return problem(c, 405);
      },
    }),
  );
  app.notFound((c) => problem(c, 404));
  app.onError(onError(logger));

  if (config.DOCS) {
    addDocs(app, about);
  }

  // Chain the routes: `App` below gets its types from what this returns.
  return app
    .route("/health", healthRoutes(isReady))
    .route("/v1/notes", notesRoutes(new NotesStore()));
}

/** The API's type, for a typed client: `hc<App>("http://localhost:3000")`. */
export type App = ReturnType<typeof createApp>;
