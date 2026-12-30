// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { readConfig } from "../../src/config.ts";

describe("readConfig", () => {
  it("has a default for every setting and ignores empty variables", () => {
    expect(readConfig({ PORT: "", LOG_LEVEL: "" })).toEqual({
      NODE_ENV: "development",
      HOST: "127.0.0.1",
      PORT: 3000,
      LOG_LEVEL: "info",
      DOCS: true,
      CORS_ORIGINS: [],
      BODY_LIMIT_BYTES: 1_048_576,
      REQUEST_TIMEOUT_MS: 15_000,
    });
  });

  it("hides the docs in production unless asked", () => {
    expect(readConfig({ NODE_ENV: "production" }).DOCS).toBe(false);
    expect(readConfig({ NODE_ENV: "production", DOCS: "true" }).DOCS).toBe(true);
    expect(readConfig({ DOCS: "false" }).DOCS).toBe(false);
  });

  it("splits the CORS origins", () => {
    const { CORS_ORIGINS } = readConfig({ CORS_ORIGINS: "https://a.example, https://b.example," });
    expect(CORS_ORIGINS).toEqual(["https://a.example", "https://b.example"]);
  });

  it("names every wrong variable but not its value", () => {
    const read = () => readConfig({ PORT: "sesame", DOCS: "maybe" });
    expect(read).toThrow(/PORT: [^]*DOCS: /);
    expect(read).not.toThrow(/sesame|"?maybe"?$/);
  });
});
