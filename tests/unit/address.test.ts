// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from "vitest";
import { readAddress } from "../../src/address.ts";

describe("readAddress", () => {
  it("listens on this machine only, unless told otherwise", () => {
    expect(readAddress({ PORT: "" })).toEqual({ host: "127.0.0.1", port: 3000 });
    expect(readAddress({ HOST: "0.0.0.0", PORT: "80" })).toEqual({ host: "0.0.0.0", port: 80 });
    expect(() => readAddress({ PORT: "http" })).toThrow("PORT: ");
  });
});
