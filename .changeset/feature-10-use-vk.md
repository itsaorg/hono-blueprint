---
"@itsaorg/hono-blueprint": minor
---

✨ Use vk instead of the devenv scripts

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
