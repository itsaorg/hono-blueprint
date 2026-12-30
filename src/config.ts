// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import { z } from "zod";

/** "true" or "false" from the environment. */
const flag = z.enum(["true", "false"]).transform((value) => value === "true");

/** Every setting the API reads, with its default. `.env.example` explains each one. */
const configSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    HOST: z.string().min(1).default("127.0.0.1"),
    PORT: z.coerce.number().int().min(0).max(65_535).default(3000),
    LOG_LEVEL: z
      .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
      .default("info"),
    DOCS: flag.optional(),
    CORS_ORIGINS: z
      .string()
      .default("")
      .transform((value) => value.split(",").map((origin) => origin.trim()))
      .transform((origins) => origins.filter((origin) => origin !== "")),
    BODY_LIMIT_BYTES: z.coerce.number().int().positive().default(1_048_576),
    REQUEST_TIMEOUT_MS: z.coerce.number().int().positive().default(15_000),
  })
  .transform((config) => ({
    ...config,
    DOCS: config.DOCS ?? config.NODE_ENV !== "production",
  }));

/** The checked settings. */
export type Config = z.infer<typeof configSchema>;

/**
 * Reads the settings. An empty variable counts as unset.
 *
 * @param env - Usually `process.env`.
 * @returns The settings, with defaults filled in.
 * @throws {Error} When a value is wrong. The message names each variable, not its value.
 *
 * @example
 * ```ts
 * readConfig({ PORT: "8080" }).PORT; // 8080
 * ```
 */
export function readConfig(env: Record<string, string | undefined>): Config {
  const given = Object.fromEntries(Object.entries(env).filter(([, value]) => value !== ""));
  const result = configSchema.safeParse(given);
  if (!result.success) {
    const lines = result.error.issues.map((issue) => `  ${issue.path.join(".")}: ${issue.message}`);
    throw new Error(`Wrong settings:\n${lines.join("\n")}`);
  }
  return result.data;
}
