// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("../../..", import.meta.url));

describe("hono-blueprint init", () => {
  let parent = "";
  let project = "";
  const read = (file: string) => readFileSync(path.join(project, file), "utf8");
  const init = (...args: string[]) =>
    execFileSync(
      process.execPath,
      [
        ...[path.join(root, "cli", "main.js"), "init", project, "--yes", "--source", root],
        ...["--name", "@acme/my-api", "--repo", "acme/my-api", ...args],
      ],
      { encoding: "utf8" },
    );

  beforeAll(() => {
    parent = mkdtempSync(path.join(tmpdir(), "hono-blueprint-"));
    project = path.join(parent, "my-api");
    init("--no-git", "--no-install");
  });

  afterAll(() => {
    rmSync(parent, { recursive: true, force: true });
  });

  it("makes a private API with its own identity", () => {
    const pkg = JSON.parse(read("package.json")) as Record<string, unknown>;
    expect(pkg).toMatchObject({
      name: "@acme/my-api",
      version: "0.0.0",
      private: true,
    });
    for (const key of ["bin", "blueprint", "publishConfig"]) {
      expect(pkg).not.toHaveProperty(key);
    }
  });

  it("puts its own name into vk.json", () => {
    expect(JSON.parse(read(".vishwakarma/vk.json"))).toMatchObject({ name: "my-api" });
  });

  it("copies the API and leaves the CLI behind", () => {
    for (const file of ["src/main.ts", "Dockerfile", ".dockerignore", ".env.example"]) {
      expect(existsSync(path.join(project, file)), file).toBe(true);
    }
    for (const file of ["cli", "tests/unit/cli", "dist", ".env"]) {
      expect(existsSync(path.join(project, file)), file).toBe(false);
    }
  });

  it("changes nothing when it runs again", () => {
    expect(init("--dry-run")).toContain("0 would be created");
  });
});
