# @itsaorg/hono-blueprint

## 0.2.0

### ✨ Minor Changes

- ccffcbc: ✨ Use vk instead of the devenv scripts

  - [✨ Added](#-added)
  - [🔧 Changed](#-changed)
  - [🐛 Fixed](#-fixed)
  - [🗑️ Removed](#️-removed)
  - [📌 Good to know](#-good-to-know)
  - [🔁 How it works](#-how-it-works)

  #### ✨ Added
  - ✨ `.vishwakarma/vk.json` holds the tasks and hooks. `init` writes the name of the new API into it.
  - ✨ The hooks refuse a direct commit or push to `main` and `develop`.

  #### 🔧 Changed
  - 🔧 Git, Git Flow, GitHub, npm and changeset commands now run through `vk`: `npm run gf:feature:start` is now `vk gf:feature:start`, or `npm run vk -- gf:feature:start` without a global `vk`.
  - 🔧 The scripts for the smoke test, the container image and Wrangler are in `scripts/`. Their `npm run` names stay the same.
  - 🔧 An install no longer signs in to GitHub or npm, and no longer syncs labels.

  #### 🐛 Fixed
  - 🐛 `init` without a folder now makes `my-hono-project` instead of `my-ts-lib`.

  #### 🗑️ Removed
  - 🗑️ The `.devenv` folder, in this repo and in new APIs.

  #### 📌 Good to know
  - 📌 An API you already made keeps its own scripts and keeps working.

  #### 🔁 How it works

  ```mermaid
  flowchart LR
      P["package.json and hooks"] --> V["vk"]
      V --> D[".vishwakarma/vk.json"]
      D --> T["Tasks: check, build, test"]
      V --> G["Git Flow, GitHub, npm"]
      I["init my-api"] --> N["New API with the same setup, for each runtime"]
  ```

## 0.1.0

### ✨ Minor Changes

- 91fa6ae: 🔥 First release of the Hono blueprint

  - [What is in it](#what-is-in-it)
  - [How it fits together](#how-it-fits-together)
  - [What to know](#what-to-know)

  #### What is in it
  - `npx @itsaorg/hono-blueprint init my-api` creates a web API on Hono 5 and strict TypeScript.
  - It asks where the API will run: Node.js, Cloudflare Workers or AWS Lambda. The routes are the same code on all three.
  - Zod schemas check the input and make the OpenAPI document, with a page to try it at `/docs`.
  - Checked settings, one shape for every error, health checks, a request log and a clean shutdown.
  - A container image for Node.js, which runs without root, and for AWS Lambda.

  #### How it fits together

  ```mermaid
  flowchart LR
      I["init my-api"] --> A["Your API"]
      A --> D["npm run dev"]
      A --> C["npm run check"]
      A --> N["Node.js"]
      A --> W["Cloudflare Workers"]
      A --> L["AWS Lambda"]
  ```

  #### What to know
  - It needs Node.js 26.
  - It has no sign-in and no rate limit. Add them before you expose an API.
