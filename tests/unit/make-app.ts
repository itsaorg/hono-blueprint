// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import { createApp } from "../../src/app.ts";
import { readConfig } from "../../src/config.ts";
import { createLogger } from "../../src/http/logger.ts";

/** The API with test settings, and the lines it logs. */
export function makeApp(env: Record<string, string> = {}, isReady?: () => boolean) {
  const lines: Record<string, unknown>[] = [];
  const logger = createLogger("info", (line) => {
    lines.push(JSON.parse(line) as Record<string, unknown>);
  });
  const config = readConfig({ NODE_ENV: "test", ...env });
  const app = createApp({
    config,
    logger,
    about: { name: "test", version: "1.2.3" },
    ...(isReady && { isReady }),
  });
  return { app, lines };
}

/** Options for `app.request()` that send JSON. */
export function json(body: unknown, method = "POST"): RequestInit {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  };
}
