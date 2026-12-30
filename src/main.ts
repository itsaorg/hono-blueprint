// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * The entry: reads the settings, starts the server and stops it cleanly on Ctrl+C or SIGTERM.
 */

import { pino } from "pino";
import { readConfig } from "./config.ts";
import { startServer } from "./server.ts";

/** How long open requests may take to finish after a stop signal. */
const STOP_TIMEOUT_MS = 10_000;

const config = readConfig(process.env);
const logger = pino({ level: config.LOG_LEVEL });
const server = await startServer(config, logger);
logger.info({ url: server.url, docs: config.DOCS }, "listening");

let stopping = false;
const stop = (signal: NodeJS.Signals) => {
  if (stopping) {
    return;
  }
  stopping = true;
  logger.info({ signal }, "stopping");
  setTimeout(() => {
    logger.error("requests are still open, stopping anyway");
    process.exit(1);
  }, STOP_TIMEOUT_MS).unref();
  server.close().then(
    () => {
      logger.info("stopped");
    },
    (error: unknown) => {
      logger.error({ err: error }, "could not stop cleanly");
      process.exitCode = 1;
    },
  );
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
