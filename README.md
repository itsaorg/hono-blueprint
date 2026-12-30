<!--
 Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 SPDX-License-Identifier: Apache-2.0
-->

# 🔥 Hono Blueprint (`@itsaorg/hono-blueprint`)

[![CI](https://github.com/itsaorg/hono-blueprint/actions/workflows/ci.yml/badge.svg)](https://github.com/itsaorg/hono-blueprint/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@itsaorg/hono-blueprint.svg)](https://www.npmjs.com/package/@itsaorg/hono-blueprint)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-26-brightgreen.svg)](https://nodejs.org/)

Start a [Hono](https://hono.dev/) web API with one command, for Node.js, Cloudflare Workers or AWS Lambda. It adds checked input, an OpenAPI document made from the same schemas, checked settings, one shape for every error, health checks, a container image for Node.js and AWS Lambda, and the full [`@itsaorg/ts-blueprint`](https://github.com/itsaorg/ts-blueprint) toolchain: strict TypeScript, ESLint, Prettier, Vitest, Husky, Changesets, Git Flow with [`vk`](https://github.com/itsaorg/vishwakarma) and CI.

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
- [🌍 Runtimes](#-runtimes)
- [🐳 Container](#-container)
- [🙋 Help](#-help)
- [🤝 Contributing](#-contributing)
- [📄 License](#-license)

## 📋 Requirements

- Node.js 26 (`.nvmrc` pins the major) and Git
- Docker, if you want the container image
- A Cloudflare or AWS account, only to put an API online there

`vk` comes with the project, so there is nothing else to install.

## 🚀 Quick Start

```bash
npx @itsaorg/hono-blueprint init my-api
cd my-api
npm run dev
```

The CLI asks for the package name, description, author, GitHub repository and runtime (press Enter for each default; the default runtime is Node.js). It copies this blueprint at the tag that matches the CLI's version, gives the new project its identity, starts a git repository with `main` and `develop`, and runs `npm run setup`. `npm run dev` then starts the API on `http://127.0.0.1:3000` and restarts it when a file changes. Open `http://127.0.0.1:3000/docs` to read and try every route.

Without questions, for a script or an agent:

```bash
npx @itsaorg/hono-blueprint init my-api --yes --name @acme/my-api --repo acme/my-api --runtime cloudflare-workers
```

To see what it would do first, add `--dry-run`.

## 🧰 Init CLI Options

| Option                          | What it does                                        |
| :------------------------------ | :-------------------------------------------------- |
| `-y`, `--yes`                   | Takes every default and asks nothing.               |
| `--name`, `--description`       | Sets the package name and description.              |
| `--author`, `--repo <o/r>`      | Sets the author and the GitHub repository.          |
| `--runtime <runtime>`           | `node`, `cloudflare-workers` or `aws-lambda`.       |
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
| `src/main.ts`        | The Node.js entry: reads the settings, starts the server and stops it. |
| `src/worker.ts`      | The Cloudflare Workers entry.                                          |
| `src/lambda.ts`      | The AWS Lambda entry.                                                  |
| `src/config.ts`      | Every setting, checked at start.                                       |
| `src/notes/`         | An example resource, kept in memory. Copy it, then delete it.          |
| `src/health/`        | `/health/live` and `/health/ready`.                                    |
| `src/http/`          | The error shape, the request log and the docs.                         |
| `tests/unit/`        | Tests that call the app directly.                                      |
| `tests/integration/` | Tests that call a running server.                                      |

Your API has the entry of the runtime you chose. An AWS Lambda API also has `src/main.ts`, for `npm run dev`. Everything else is the same code on every runtime.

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

Settings come from environment variables. For local work, copy `.env.example` to `.env`, which Git ignores. With a wrong value the API does not start (a Worker answers with an error), and the log says which variable is wrong.

| Variable             | Default                  | What it does                                                              |
| :------------------- | :----------------------- | :------------------------------------------------------------------------ |
| `NODE_ENV`           | `development`            | `development`, `test` or `production`                                     |
| `HOST`, `PORT`       | `127.0.0.1`, `3000`      | Node.js only: where it listens. The container image listens on `0.0.0.0`. |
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
- The example notes are kept in memory. On Cloudflare Workers and AWS Lambda each instance has its own, so use a database there from the start.
- On Node.js, after SIGTERM or Ctrl+C, `/health/ready` turns to 503, open requests get up to 10 seconds to finish, and the process ends.

## ⌨️ Everyday Commands

| Command                            | What it does                                                        |
| :--------------------------------- | :------------------------------------------------------------------ |
| `npm run dev`                      | Starts the API and restarts it on changes.                          |
| `npm run build`                    | Builds the API into `dist/`.                                        |
| `npm run start`                    | Starts the built API (Node.js).                                     |
| `npm run check`                    | The gate CI runs: typecheck, format, lint, layout, tests and build. |
| `npm run vitest:run`               | Runs the tests.                                                     |
| `npm run api:smoke`                | Runs the built API in its own runtime and calls it.                 |
| `npm run docker:build`             | Builds the container image (Node.js and AWS Lambda).                |
| `npm run docker:ci:linux`          | Runs the CI steps on Linux in Docker, against the committed code.   |
| `vk npm:deps:add <pkg>`            | Adds a package.                                                     |
| `vk gf:feature:start 12-add-login` | Starts a feature branch for issue 12.                               |
| `vk doctor`                        | Checks the machine, with a fix for each problem.                    |

Every tool comes with the project. For a plain `vk`, install it once with `npm install --global @itsaorg/vishwakarma`: it hands over to the version your project pins. Without that, run `npm run vk -- <command>`. `.github/CONTRIBUTING.md` lists every command and the branch and release flow.

## 🌍 Runtimes

| Runtime              | `npm run dev`                              | To put it online                                                                  |
| :------------------- | :----------------------------------------- | :-------------------------------------------------------------------------------- |
| `node`               | Node.js                                    | Run the container image, or `npm run build` and `npm run start`, on any server    |
| `cloudflare-workers` | `workerd`, the runtime Cloudflare uses     | `npm run wrangler:login`, then `npm run wrangler:deploy`                          |
| `aws-lambda`         | Node.js, with the same routes and settings | Upload `dist/lambda.mjs` (handler `lambda.handler`, Node.js 26) or push the image |

- **Cloudflare Workers:** settings go under `vars` in `wrangler.jsonc`. Secrets go in the Worker: `npm run wrangler:secret -- NAME`. Bindings such as D1 or KV reach a route as `c.env`.
- **AWS Lambda:** the function answers function URLs, API Gateway and load balancers. Set `NODE_ENV=production` on the function, which the image already does. A Lambda timeout shorter than `REQUEST_TIMEOUT_MS` ends the request first.

## 🐳 Container

```bash
npm run docker:build
docker run --rm -p 3000:3000 my-api:0.0.0
```

The image is named after the package and its version. The Node.js image holds only the compiled code and the runtime packages, runs as the `node` user and has a health check. The AWS Lambda image is built on the AWS base image and answers Lambda events instead of HTTP. For both, `npm run api:smoke -- --docker` builds the image, starts it and checks it.

## 🙋 Help

- [How-to guides](.github/HOW-TO.md)
- [Support](.github/SUPPORT.md)
- [Security policy](.github/SECURITY.md)

## 🤝 Contributing

See [CONTRIBUTING](.github/CONTRIBUTING.md).

## 📄 License

[Apache-2.0](LICENSE). Please follow the [Code of Conduct](.github/CODE_OF_CONDUCT.md).
