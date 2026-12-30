// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import { z } from "zod";

/** "true" or "false" from the environment. */
const flag = z.enum(["true", "false"]).transform((value) => value === "true");

/** Every setting the API reads, with its default. `.env.example` explains each one. */
const configSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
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
 * Checks environment variables against a schema. An empty variable counts as unset.
 *
 * @param schema - The variables to read.
 * @param env - The environment.
 * @returns The checked values, with defaults filled in.
 * @throws {Error} When a value is wrong. The message names each variable, not its value.
 */
export function parseEnv<T extends z.ZodType>(schema: T, env: Record<string, unknown>): z.infer<T> {
  const given = Object.fromEntries(Object.entries(env).filter(([, value]) => value !== ""));
  const result = schema.safeParse(given);
  if (!result.success) {
    const lines = result.error.issues.map((issue) => `  ${issue.path.join(".")}: ${issue.message}`);
    throw new Error(`Wrong settings:\n${lines.join("\n")}`);
  }
  return result.data;
}

/**
 * Reads the settings that every runtime shares.
 *
 * @param env - `process.env`, or the bindings of a Worker.
 * @returns The settings, with defaults filled in.
 * @throws {Error} When a value is wrong.
 *
 * @example
 * ```ts
 * readConfig({ LOG_LEVEL: "debug" }).LOG_LEVEL; // "debug"
 * ```
 */
export function readConfig(env: Record<string, unknown>): Config {
  return parseEnv(configSchema, env);
}
