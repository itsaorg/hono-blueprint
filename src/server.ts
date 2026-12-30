// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import type { AddressInfo } from "node:net";
import { createAdaptorServer } from "@hono/node-server";
import type { Logger } from "pino";
import { createApp } from "./app.ts";
import type { Config } from "./config.ts";

/** A server that accepts requests. */
export interface RunningServer {
  /** Where it listens, such as `http://127.0.0.1:3000`. */
  url: string;
  /** Reports "not ready", refuses new connections and waits for the open requests. */
  close: () => Promise<void>;
}

/**
 * Starts the API on Node.js.
 *
 * @param config - The settings. `PORT: 0` picks a free port.
 * @param logger - Where the logs go.
 * @returns The running server, once it accepts requests.
 * @throws {Error} When the port is taken.
 */
export async function startServer(config: Config, logger: Logger): Promise<RunningServer> {
  let ready = true;
  const app = createApp({ config, logger, isReady: () => ready });
  const server = createAdaptorServer({ fetch: app.fetch });

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(config.PORT, config.HOST, () => {
      server.off("error", reject);
      resolve();
    });
  });

  const { address, family, port } = server.address() as AddressInfo;
  const host = family === "IPv6" ? `[${address}]` : address;
  return {
    url: `http://${host}:${String(port)}`,
    close: () => {
      ready = false;
      return new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
      });
    },
  };
}
