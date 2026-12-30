<!--
 Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 SPDX-License-Identifier: Apache-2.0
-->

# 🔥 Hono Blueprint (`@itsaorg/hono-blueprint`)

[![CI](https://github.com/itsaorg/hono-blueprint/actions/workflows/ci.yml/badge.svg)](https://github.com/itsaorg/hono-blueprint/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@itsaorg/hono-blueprint.svg)](https://www.npmjs.com/package/@itsaorg/hono-blueprint)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-26-brightgreen.svg)](https://nodejs.org/)

Start a [Hono](https://hono.dev/) web API with one command. It runs on Node.js, like the `nodejs` template of the official `create-hono`, and adds checked input, an OpenAPI document made from the same schemas, checked settings, one shape for every error, health checks, a clean shutdown, a container image and the full [`@itsaorg/ts-blueprint`](https://github.com/itsaorg/ts-blueprint) toolchain: strict TypeScript, ESLint, Prettier, Vitest, Husky, Changesets, Git Flow scripts and CI.

## 📑 Table of Contents

- [📋 Requirements](#-requirements)
- [🚀 Quick Start](#-quick-start)
- [🧰 Init CLI Options](#-init-cli-options)
- [🧱 What Your API Has](#-what-your-api-has)
- [➕ Adding a Resource](#-adding-a-resource)
- [🔌 Calling It with Types](#-calling-it-with-types)
- [⚙️ Settings](#️-settings)
- [🔒 Defaults to Know](#-defaults-to-know)
- [⌨️ Everyday Commands](#️-everyday-commands)
- [🐳 Container](#-container)
- [🙋 Help](#-help)
- [🤝 Contributing](#-contributing)
- [📄 License](#-license)

## 📋 Requirements

- Node.js 26 (`.nvmrc` pins the major) and Git
- Git Flow AVH, if you want the branch scripts (`npm run gf:*`)
- Docker, if you want the container image

On Windows, use Git Bash.

## 🚀 Quick Start

```bash
npx @itsaorg/hono-blueprint init my-api
cd my-api
npm run dev
```

The CLI asks for the package name, description, author and GitHub repository (press Enter for each default). It copies this blueprint at the tag that matches the CLI's version, gives the new project its identity, starts a git repository with `main` and `develop`, and runs `npm run setup`. `npm run dev` then starts the API on `http://127.0.0.1:3000` and restarts it when a file changes. Open `http://127.0.0.1:3000/docs` to read and try every route.

Without questions, for a script or an agent:

```bash
npx @itsaorg/hono-blueprint init my-api --yes --name @acme/my-api --repo acme/my-api
```

To see what it would do first, add `--dry-run`.

## 🧰 Init CLI Options

| Option                          | What it does                                        |
| :------------------------------ | :-------------------------------------------------- |
| `-y`, `--yes`                   | Takes every default and asks nothing.               |
| `--name`, `--description`       | Sets the package name and description.              |
| `--author`, `--repo <o/r>`      | Sets the author and the GitHub repository.          |
| `--dry-run`                     | Shows what it would do and writes nothing.          |
| `--force`                       | Replaces files that differ from the blueprint.      |
| `--no-git`, `--no-install`      | Skips the git repository or `npm run setup`.        |
| `--ref <tag>`, `--source <dir>` | Uses another tag, or a local copy of the blueprint. |
| `-h`, `--help`                  | Lists every option.                                 |

Running it again in the same folder is safe: files that already match are skipped, and files you changed are kept unless you pass `--force`.

## 🧱 What Your API Has

| Path                 | What it does                                                           |
| :------------------- | :--------------------------------------------------------------------- |
| `src/app.ts`         | Builds the API: middleware, then routes. Tests call it without a port. |
| `src/main.ts`        | The entry: reads the settings, starts the server and stops it.         |
| `src/server.ts`      | Runs the API on Node.js.                                               |
| `src/config.ts`      | Every setting, checked at start.                                       |
| `src/notes/`         | An example resource, kept in memory. Copy it, then delete it.          |
| `src/health/`        | `/health/live` and `/health/ready`.                                    |
| `src/http/`          | The error shape, the request log and the docs.                         |
| `tests/unit/`        | Tests that call the app directly.                                      |
| `tests/integration/` | Tests that call a running server.                                      |

## ➕ Adding a Resource

1. Copy `src/notes/` to a new folder and change its schemas and routes.
2. Add it to the chain at the end of `src/app.ts`: `.route("/v1/tasks", tasksRoutes(store))`.
3. Copy `tests/unit/notes/` too.

A route made with `createRoute` checks its input before your handler runs and appears in `/docs`. For an error, throw Hono's `HTTPException`: the caller gets its status and message as [problem details](https://www.rfc-editor.org/rfc/rfc9457). Anything else you throw is logged and becomes a plain 500.

## 🔌 Calling It with Types

A TypeScript client can use the API's own types, with no generated code. In the same repository:

```ts
import { hc } from "hono/client";
import type { App } from "./src/app.ts";

const api = hc<App>("http://127.0.0.1:3000");
const response = await api.v1.notes.$post({ json: { title: "Groceries" } });
```

Clients in other languages can use `/openapi.json`.

## ⚙️ Settings

Settings come from environment variables. For local work, copy `.env.example` to `.env`, which Git ignores. The API does not start with a wrong value, and says which variable is wrong.

| Variable             | Default                  | What it does                                                              |
| :------------------- | :----------------------- | :------------------------------------------------------------------------ |
| `NODE_ENV`           | `development`            | `development`, `test` or `production`                                     |
| `HOST`, `PORT`       | `127.0.0.1`, `3000`      | Where it listens. The container image listens on `0.0.0.0`.               |
| `LOG_LEVEL`          | `info`                   | `fatal` to `trace`, or `silent`                                           |
| `DOCS`               | on, except in production | Serves `/docs` and `/openapi.json` (`true` or `false`)                    |
| `CORS_ORIGINS`       | none                     | Websites that may call the API from a browser, separated by commas        |
| `BODY_LIMIT_BYTES`   | `1048576`                | A larger body gets a 413                                                  |
| `REQUEST_TIMEOUT_MS` | `15000`                  | A slower request gets a 504. The handler itself keeps running to its end. |

## 🔒 Defaults to Know

- There is no sign-in. Anyone who can reach the API can call every route, so add authentication before you expose it.
- There is no rate limit. Put one in your proxy or add a middleware.
- Logs are one JSON line per request, with an id that the caller also gets in `X-Request-Id`. They leave out the query string, headers and bodies.
- `/docs` loads its script from the jsDelivr CDN.
- On SIGTERM or Ctrl+C, `/health/ready` turns to 503, open requests get up to 10 seconds to finish, and the process ends.

## ⌨️ Everyday Commands

| Command                         | What it does                                                        |
| :------------------------------ | :------------------------------------------------------------------ |
| `npm run dev`                   | Starts the API and restarts it on changes.                          |
| `npm run build`                 | Compiles `src/` into `dist/`.                                       |
| `npm run start`                 | Starts the compiled API.                                            |
| `npm run check`                 | The gate CI runs: typecheck, format, lint, layout, tests and build. |
| `npm run vitest:run`            | Runs the tests.                                                     |
| `npm run api:smoke`             | Starts the compiled API, calls it and stops it.                     |
| `npm run docker:build`          | Builds the container image.                                         |
| `npm run docker:ci:linux`       | Runs the CI steps on Linux in Docker, against the committed code.   |
| `npm run npm:deps:add -- <pkg>` | Adds a package.                                                     |

Every tool runs through `npm run`. `.github/CONTRIBUTING.md` lists every script and the branch and release flow.

## 🐳 Container

```bash
npm run docker:build
docker run --rm -p 3000:3000 my-api:0.0.0
```

The image is named after the package and its version. It holds only the compiled code and the runtime packages, runs as the `node` user and has a health check. `npm run api:smoke -- --docker` builds it, starts it and checks it.

## 🙋 Help

- [How-to guides](.github/HOW-TO.md)
- [Support](.github/SUPPORT.md)
- [Security policy](.github/SECURITY.md)

## 🤝 Contributing

See [CONTRIBUTING](.github/CONTRIBUTING.md).

## 📄 License

[Apache-2.0](LICENSE). Please follow the [Code of Conduct](.github/CODE_OF_CONDUCT.md).
