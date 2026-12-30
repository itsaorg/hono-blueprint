// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

import type { Note } from "./schema.ts";

/**
 * Keeps notes in memory, so they are gone after a restart and each
 * instance of the API has its own. Replace the inside with your database: the methods are async for that reason.
 */
export class NotesStore {
  readonly #notes = new Map<string, Note>();

  /** The newest notes first. */
  list(limit: number): Promise<Note[]> {
    return Promise.resolve([...this.#notes.values()].reverse().slice(0, limit));
  }

  /** One note, or `undefined`. */
  get(id: string): Promise<Note | undefined> {
    return Promise.resolve(this.#notes.get(id));
  }

  /** Saves a new note. */
  create(input: Pick<Note, "title" | "body">): Promise<Note> {
    const note = { id: crypto.randomUUID(), ...input, createdAt: new Date().toISOString() };
    this.#notes.set(note.id, note);
    return Promise.resolve(note);
  }

  /** Deletes a note. False when there was none. */
  delete(id: string): Promise<boolean> {
    return Promise.resolve(this.#notes.delete(id));
  }
}
