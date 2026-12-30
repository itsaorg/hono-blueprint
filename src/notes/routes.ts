// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import { createRoute, z } from "@hono/zod-openapi";
import { HTTPException } from "hono/http-exception";
import { problemResponse } from "../http/problem.ts";
import { createRouter } from "../http/router.ts";
import { newNoteSchema, noteSchema } from "./schema.ts";
import type { NotesStore } from "./store.ts";

const tags = ["notes"];
const params = z.object({ id: z.uuid() });
const invalid = problemResponse("The request does not match the schema");
const missing = problemResponse("No such note");

const list = createRoute({
  method: "get",
  path: "/",
  tags,
  summary: "List the newest notes",
  request: {
    query: z.object({
      limit: z.coerce.number().int().min(1).max(100).default(20).openapi({ type: "integer" }),
    }),
  },
  responses: {
    200: {
      description: "The notes, newest first",
      content: { "application/json": { schema: z.object({ notes: z.array(noteSchema) }) } },
    },
    422: invalid,
  },
});

const create = createRoute({
  method: "post",
  path: "/",
  tags,
  summary: "Create a note",
  request: {
    body: { required: true, content: { "application/json": { schema: newNoteSchema } } },
  },
  responses: {
    201: {
      description: "The new note",
      content: { "application/json": { schema: noteSchema } },
    },
    400: problemResponse("The body is not valid JSON"),
    415: problemResponse("The content type is not JSON"),
    422: invalid,
  },
});

const read = createRoute({
  method: "get",
  path: "/{id}",
  tags,
  summary: "Read a note",
  request: { params },
  responses: {
    200: { description: "The note", content: { "application/json": { schema: noteSchema } } },
    404: missing,
    422: invalid,
  },
});

const remove = createRoute({
  method: "delete",
  path: "/{id}",
  tags,
  summary: "Delete a note",
  request: { params },
  responses: { 204: { description: "Deleted" }, 404: missing, 422: invalid },
});

/**
 * An example resource. Copy this folder for your own, then delete it.
 *
 * @param store - Where the notes are kept.
 * @returns The routes.
 */
export function notesRoutes(store: NotesStore) {
  return createRouter()
    .openapi(list, async (c) => {
      const { limit } = c.req.valid("query");
      return c.json({ notes: await store.list(limit) }, 200);
    })
    .openapi(create, async (c) => {
      const note = await store.create(c.req.valid("json"));
      return c.json(note, 201);
    })
    .openapi(read, async (c) => {
      const note = await store.get(c.req.valid("param").id);
      if (!note) {
        throw new HTTPException(404, { message: "No such note." });
      }
      return c.json(note, 200);
    })
    .openapi(remove, async (c) => {
      if (!(await store.delete(c.req.valid("param").id))) {
        throw new HTTPException(404, { message: "No such note." });
      }
      return c.body(null, 204);
    });
}
