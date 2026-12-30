// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * The AWS Lambda entry. It answers function URLs, API Gateway and load balancers.
 * `src/main.ts` serves the same API on your machine, for `npm run dev`.
 */

import { handle } from "@hono/aws-lambda";
import { createApp } from "./app.ts";
import { readConfig } from "./config.ts";
import { createLogger } from "./http/logger.ts";
import about from "../package.json" with { type: "json" };

const config = readConfig(process.env);

/** Lambda calls this for each request. */
export const handler = handle(createApp({ config, logger: createLogger(config.LOG_LEVEL), about }));
