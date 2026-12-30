// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import { z } from "@hono/zod-openapi";

/** What a caller sends to create a note. */
export const newNoteSchema = z
  .object({
    title: z.string().trim().min(1).max(200).openapi({ example: "Groceries" }),
    body: z.string().max(10_000).default("").openapi({ example: "Milk, bread" }),
  })
  .openapi("NewNote");

/** A saved note. */
export const noteSchema = z
  .object({
    id: z.uuid(),
    title: z.string(),
    body: z.string(),
    createdAt: z.iso.datetime(),
  })
  .openapi("Note");

/** A saved note. */
export type Note = z.infer<typeof noteSchema>;
