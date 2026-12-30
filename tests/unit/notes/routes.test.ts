// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import { testClient } from "hono/testing";
import { beforeEach, describe, expect, it } from "vitest";
import { json, makeApp } from "../make-app.ts";

const UNKNOWN_ID = "6f1f64f6-9d0c-4b0e-8a55-0f0f0f0f0f0f";

describe("/v1/notes", () => {
  let app: ReturnType<typeof makeApp>["app"];
  beforeEach(() => {
    ({ app } = makeApp());
  });

  it("creates, reads, lists and deletes a note through the typed client", async () => {
    const { notes } = testClient(app).v1;
    const created = await notes.$post({ json: { title: "  Groceries " } });
    if (created.status !== 201) {
      throw new Error(`The note was not created: ${String(created.status)}`);
    }
    const note = await created.json();
    expect(note).toMatchObject({ title: "Groceries", body: "" });

    const param = { id: note.id };
    expect(await (await notes[":id"].$get({ param })).json()).toEqual(note);
    expect(await (await notes.$get({ query: {} })).json()).toEqual({ notes: [note] });
    expect((await notes[":id"].$delete({ param })).status).toBe(204);
    expect((await notes[":id"].$delete({ param })).status).toBe(404);
  });

  it("lists the newest first, up to the limit", async () => {
    for (const title of ["one", "two", "three"]) {
      await app.request("/v1/notes", json({ title }));
    }
    const body = (await (await app.request("/v1/notes?limit=2")).json()) as {
      notes: { title: string }[];
    };
    expect(body.notes.map((note) => note.title)).toEqual(["three", "two"]);
  });

  it("lists every wrong field", async () => {
    const response = await app.request("/v1/notes", json({ title: "", body: 5 }));
    expect(response.status).toBe(422);
    const { errors } = (await response.json()) as { errors: { path: string }[] };
    expect(errors.map((error) => error.path)).toEqual(["json.title", "json.body"]);
  });

  it.each([
    ["a body that is not JSON", "/v1/notes", json("{"), 400],
    ["a body without a content type", "/v1/notes", { method: "POST", body: "{}" }, 415],
    ["a limit over 100", "/v1/notes?limit=101", {}, 422],
    ["an id that is not a UUID", "/v1/notes/7", {}, 422],
    ["an unknown id", `/v1/notes/${UNKNOWN_ID}`, {}, 404],
  ])("refuses %s", async (_name, path, init, status) => {
    const response = await app.request(path, init);
    expect(response.status).toBe(status);
    expect(response.headers.get("Content-Type")).toBe("application/problem+json");
  });
});
