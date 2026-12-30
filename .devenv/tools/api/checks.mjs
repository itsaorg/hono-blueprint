// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * The requests that every smoke test makes, whatever runs the API.
 *
 * @module api-checks
 */

import { setTimeout as sleep } from "node:timers/promises";
import { logOk } from "../../lib/tool-lib.mjs";

const START_TIMEOUT_MS = 60_000;

/**
 * Sends one request to a running API.
 *
 * @callback Call
 * @param {string} method - The HTTP method.
 * @param {string} path - The path.
 * @param {unknown} [body] - Sent as JSON.
 * @returns {Promise<{ status: number, body: any }>} The status and the parsed JSON.
 */

/**
 * Makes a `Call` for an API that listens on HTTP.
 *
 * @param {string} base - Such as `http://127.0.0.1:3000`.
 * @returns {Call} The function.
 */
export function overHttp(base) {
  return async (method, path, body) => {
    const response = await fetch(`${base}${path}`, {
      method,
      ...(body !== undefined && {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    });
    return { status: response.status, body: await response.json().catch(() => undefined) };
  };
}

/**
 * Waits until the API answers.
 *
 * @param {Call} call - Sends a request.
 * @returns {Promise<void>}
 * @throws {Error} When it takes too long.
 */
export async function waitUntilReady(call) {
  const end = Date.now() + START_TIMEOUT_MS;
  for (;;) {
    const answer = await call("GET", "/health/ready").catch(() => undefined);
    if (answer?.status === 200) {
      return;
    }
    if (Date.now() > end) {
      throw new Error("The API never became ready.");
    }
    await sleep(200);
  }
}

/**
 * Checks that the API answers as it does in production.
 *
 * @param {Call} call - Sends a request.
 * @returns {Promise<void>}
 * @throws {Error} When an answer is wrong.
 */
export async function checkApi(call) {
  /** @type {[string, string, number, unknown?][]} */
  const requests = [
    ["GET", "/health/live", 200],
    ["POST", "/v1/notes", 201, { title: "Smoke test" }],
    ["POST", "/v1/notes", 422, { title: "" }],
    ["GET", "/v1/notes/7", 422],
    ["GET", "/nowhere", 404],
    ["GET", "/docs", 404],
  ];
  for (const [method, path, expected, sent] of requests) {
    const { status, body } = await call(method, path, sent);
    if (status !== expected || (status >= 400 && body?.status !== expected)) {
      throw new Error(`${method} ${path}: ${status} ${JSON.stringify(body)}, expected ${expected}`);
    }
    logOk(`${method} ${path} → ${status}`);
  }
}
