// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

const LEVELS = ["trace", "debug", "info", "warn", "error", "fatal", "silent"] as const;

/** Writes one JSON line per event, on every runtime that has `console`. */
export type Logger = Record<
  "debug" | "info" | "warn" | "error",
  (message: string, fields?: Record<string, unknown>) => void
>;

/** Keeps an error's message, stack and cause, which JSON would drop. */
function plain(_key: string, value: unknown): unknown {
  return value instanceof Error
    ? { name: value.name, message: value.message, stack: value.stack, cause: value.cause }
    : value;
}

/**
 * Makes a logger.
 *
 * @param level - The least important level to write.
 * @param write - Where the lines go.
 * @returns The logger.
 *
 * @example
 * ```ts
 * createLogger("info").info("listening", { port: 3000 });
 * // {"level":"info","time":"…","message":"listening","port":3000}
 * ```
 */
export function createLogger(
  level: (typeof LEVELS)[number],
  write: (line: string) => void = (line) => {
    console.log(line);
  },
): Logger {
  const at =
    (own: "debug" | "info" | "warn" | "error") =>
    (message: string, fields: Record<string, unknown> = {}) => {
      if (LEVELS.indexOf(own) >= LEVELS.indexOf(level)) {
        const time = new Date().toISOString();
        write(JSON.stringify({ level: own, time, message, ...fields }, plain));
      }
    };
  return { debug: at("debug"), info: at("info"), warn: at("warn"), error: at("error") };
}
