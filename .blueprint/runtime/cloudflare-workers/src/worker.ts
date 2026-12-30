// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * The Cloudflare Workers entry.
 */

import type { ExecutionContext } from "hono";
import { createApp } from "./app.ts";
import { readConfig } from "./config.ts";
import { createLogger } from "./http/logger.ts";
import about from "../package.json" with { type: "json" };

let app: ReturnType<typeof createApp> | undefined;

export default {
  /** Answers a request. Settings and bindings arrive in `env`. */
  fetch(request: Request, env: Record<string, unknown>, context: ExecutionContext) {
    if (!app) {
      const config = readConfig(env);
      app = createApp({ config, logger: createLogger(config.LOG_LEVEL), about });
    }
    return app.fetch(request, env, context);
  },
};
