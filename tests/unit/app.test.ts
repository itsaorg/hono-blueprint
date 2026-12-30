// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { HTTPException } from "hono/http-exception";
import { json, makeApp } from "./make-app.ts";

describe("errors", () => {
  it("answers an unknown path with a problem", async () => {
    const response = await makeApp().app.request("/nowhere");
    expect(response.status).toBe(404);
    expect(response.headers.get("Content-Type")).toBe("application/problem+json");
    expect(await response.json()).toEqual({
      type: "about:blank",
      title: "Not Found",
      status: 404,
      requestId: response.headers.get("X-Request-Id"),
    });
  });

  it("answers a wrong method with 405 and the allowed ones", async () => {
    const response = await makeApp().app.request("/v1/notes", { method: "PUT" });
    expect(response.status).toBe(405);
    expect(response.headers.get("Allow")).toMatch(/GET.*POST/);
    expect(await response.json()).toMatchObject({ title: "Method Not Allowed" });
  });

  it("hides an unexpected error from the caller and logs it", async () => {
    const { app, lines } = makeApp();
    app.get("/boom", () => {
      throw new Error("the database password is wrong");
    });
    const response = await app.request("/boom");
    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("password");
    expect(JSON.stringify(lines)).toContain("the database password is wrong");
  });

  it("keeps the status and message of an HTTPException", async () => {
    const { app } = makeApp();
    app.get("/teapot", () => {
      throw new HTTPException(418, { message: "Short and stout" });
    });
    const response = await app.request("/teapot");
    expect(await response.json()).toMatchObject({ status: 418, detail: "Short and stout" });
  });

  it("refuses a body over the limit", async () => {
    const { app } = makeApp({ BODY_LIMIT_BYTES: "20" });
    const response = await app.request("/v1/notes", json({ title: "x".repeat(50) }));
    expect(response.status).toBe(413);
  });

  it("gives up on a request that takes too long", async () => {
    const { app } = makeApp({ REQUEST_TIMEOUT_MS: "20" });
    app.get("/slow", async (c) => {
      await new Promise((resolve) => setTimeout(resolve, 200));
      return c.text("late");
    });
    expect((await app.request("/slow")).status).toBe(504);
  });
});

describe("headers and logs", () => {
  it("sets the security headers", async () => {
    const { headers } = await makeApp().app.request("/health/live");
    expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(headers.get("X-Frame-Options")).toBe("SAMEORIGIN");
  });

  it("allows only the listed origins", async () => {
    const ask = async (env: Record<string, string>, Origin: string) => {
      const response = await makeApp(env).app.request("/health/live", { headers: { Origin } });
      return response.headers.get("Access-Control-Allow-Origin");
    };
    const env = { CORS_ORIGINS: "https://a.example" };
    expect(await ask(env, "https://a.example")).toBe("https://a.example");
    expect(await ask(env, "https://b.example")).toBeNull();
    expect(await ask({}, "https://a.example")).toBeNull();
  });

  it("logs a request with its id and without the query", async () => {
    const { app, lines } = makeApp();
    await app.request("/v1/notes?limit=5", { headers: { "X-Request-Id": "abc-123" } });
    await app.request("/health/live");
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({
      requestId: "abc-123",
      method: "GET",
      path: "/v1/notes",
      status: 200,
    });
  });
});

describe("health", () => {
  it("reports ready until the server stops", async () => {
    let ready = true;
    const { app } = makeApp({}, () => ready);
    expect((await app.request("/health/ready")).status).toBe(200);
    ready = false;
    expect((await app.request("/health/ready")).status).toBe(503);
    expect((await app.request("/health/live")).status).toBe(200);
  });
});

describe("docs", () => {
  it("describes every route and the shared error shape", async () => {
    const { app } = makeApp();
    const document = (await (await app.request("/openapi.json")).json()) as {
      openapi: string;
      paths: Record<string, unknown>;
      components: { schemas: Record<string, unknown> };
    };
    expect(document.openapi).toBe("3.1.0");
    expect(Object.keys(document.paths).sort()).toEqual([
      "/health/live",
      "/health/ready",
      "/v1/notes",
      "/v1/notes/{id}",
    ]);
    expect(Object.keys(document.components.schemas)).toContain("Problem");
    expect((await app.request("/docs")).headers.get("Content-Type")).toContain("text/html");
  });

  it("is off in production", async () => {
    const { app } = makeApp({ NODE_ENV: "production" });
    expect((await app.request("/openapi.json")).status).toBe(404);
    expect((await app.request("/docs")).status).toBe(404);
  });
});
