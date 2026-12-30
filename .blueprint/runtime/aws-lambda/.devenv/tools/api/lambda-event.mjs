// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * Test events for the Lambda function.
 *
 * @module lambda-event
 */

/**
 * What a function URL sends to the function (payload format 2.0).
 *
 * @param {string} method - The HTTP method.
 * @param {string} path - The path.
 * @param {unknown} [body] - Sent as JSON.
 * @returns {object} The event.
 */
export function urlEvent(method, path, body) {
  return {
    version: "2.0",
    routeKey: "$default",
    rawPath: path,
    rawQueryString: "",
    headers: { host: "api.example", "content-type": "application/json" },
    requestContext: {
      accountId: "anonymous",
      apiId: "smoke",
      domainName: "api.example",
      domainPrefix: "api",
      http: { method, path, protocol: "HTTP/1.1", sourceIp: "127.0.0.1", userAgent: "smoke" },
      requestId: "smoke",
      routeKey: "$default",
      stage: "$default",
      time: "30/Dec/2026:00:00:00 +0000",
      timeEpoch: 1798588800000,
    },
    isBase64Encoded: false,
    ...(body !== undefined && { body: JSON.stringify(body) }),
  };
}
