// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import { pino } from "pino";
import { createApp } from "../../src/app.ts";
import { readConfig } from "../../src/config.ts";

/** The API with test settings, and the lines it logs. */
export function makeApp(env: Record<string, string> = {}, isReady?: () => boolean) {
  const lines: Record<string, unknown>[] = [];
  const logger = pino(
    { level: "info" },
    { write: (line: string) => void lines.push(JSON.parse(line) as Record<string, unknown>) },
  );
  const config = readConfig({ NODE_ENV: "test", ...env });
  const app = createApp({ config, logger, ...(isReady && { isReady }) });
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
