// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import type { AddressInfo } from "node:net";
import { createAdaptorServer } from "@hono/node-server";

/** A server that accepts requests. */
export interface RunningServer {
  /** Where it listens, such as `http://127.0.0.1:3000`. */
  url: string;
  /** Refuses new connections and waits for the open requests. */
  close: () => Promise<void>;
}

/**
 * Serves an app on Node.js.
 *
 * @param app - The app.
 * @param address - Where to listen. Port 0 picks a free port.
 * @returns The running server, once it accepts requests.
 * @throws {Error} When the port is taken.
 */
export async function startServer(
  app: { fetch: (request: Request) => Response | Promise<Response> },
  address: { host: string; port: number },
): Promise<RunningServer> {
  const server = createAdaptorServer({ fetch: (request) => app.fetch(request) });

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(address.port, address.host, () => {
      server.off("error", reject);
      resolve();
    });
  });

  const bound = server.address() as AddressInfo;
  const host = bound.family === "IPv6" ? `[${bound.address}]` : bound.address;
  return {
    url: `http://${host}:${String(bound.port)}`,
    close: () =>
      new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
      }),
  };
}
