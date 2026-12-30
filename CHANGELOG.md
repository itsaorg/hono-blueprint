# @itsaorg/hono-blueprint

## 0.1.0

### Minor Changes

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
