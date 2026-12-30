// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { RUNTIMES } from "../../../.devenv/tools/blueprint/runtimes.mjs";

const read = (file) =>
  JSON.parse(readFileSync(new URL(`../../../${file}`, import.meta.url), "utf8"));
const root = read("package.json");

it("has a difference for every runtime that init offers", () => {
  expect(Object.keys(RUNTIMES)).toEqual(root.blueprint.options[0]?.choices);
});

it.each(Object.entries(RUNTIMES))("%s is in sync: npm run blueprint:sync", (runtime, change) => {
  const manifest = read(`.blueprint/runtime/${runtime}/package.json`);
  expect(manifest).toEqual(change(root));

  const lockfile = runtime === "node" ? "" : `.blueprint/runtime/${runtime}/`;
  const lock = read(`${lockfile}package-lock.json`);
  expect(lock.packages[""]?.dependencies).toEqual(manifest.dependencies);
  expect(lock.packages[""]?.devDependencies).toEqual(manifest.devDependencies);
});
