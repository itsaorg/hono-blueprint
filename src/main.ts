// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * The Node.js entry: reads the settings, starts the server and stops it cleanly on Ctrl+C or
 * SIGTERM.
 */

import { readFileSync } from "node:fs";
import { readAddress } from "./address.ts";
import { createApp } from "./app.ts";
import { readConfig } from "./config.ts";
import { createLogger } from "./http/logger.ts";
import { startServer } from "./server.ts";

/** How long open requests may take to finish after a stop signal. */
const STOP_TIMEOUT_MS = 10_000;

const config = readConfig(process.env);
const logger = createLogger(config.LOG_LEVEL);
const about = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as {
  name: string;
  version: string;
};

let stopping = false;
const app = createApp({ config, logger, about, isReady: () => !stopping });
const server = await startServer(app, readAddress(process.env));
logger.info("listening", { url: server.url, docs: config.DOCS });

const stop = (signal: NodeJS.Signals) => {
  if (stopping) {
    return;
  }
  stopping = true;
  logger.info("stopping", { signal });
  setTimeout(() => {
    logger.error("requests are still open, stopping anyway");
    process.exit(1);
  }, STOP_TIMEOUT_MS).unref();
  server.close().then(
    () => {
      logger.info("stopped");
    },
    (error: unknown) => {
      logger.error("could not stop cleanly", { error });
      process.exitCode = 1;
    },
  );
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
