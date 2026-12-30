// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import { z } from "zod";
import { parseEnv } from "./config.ts";

const addressSchema = z.object({
  HOST: z.string().min(1).default("127.0.0.1"),
  PORT: z.coerce.number().int().min(0).max(65_535).default(3000),
});

/**
 * Reads where the Node.js server listens, from `HOST` and `PORT`.
 *
 * @param env - Usually `process.env`.
 * @returns The host and the port. Port 0 picks a free one.
 * @throws {Error} When a value is wrong.
 */
export function readAddress(env: Record<string, unknown>) {
  const { HOST: host, PORT: port } = parseEnv(addressSchema, env);
  return { host, port };
}
