#!/usr/bin/env node
// Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
// SPDX-License-Identifier: Apache-2.0

/**
 * Calls the bundled Lambda function. Run `npm run build` first. `--docker` builds the image and
 * calls it through the Lambda emulator that AWS puts in its base image.
 *
 * HOW TO RUN:
 *   npm run api:smoke
 *   npm run api:smoke -- --docker
 *
 * @module api-smoke
 */

import { boxBanner, boxDone, forwardedArgs, logError } from "../../lib/tool-lib.mjs";
import { runImage } from "../docker/run.mjs";
import { checkApi, waitUntilReady } from "./checks.mjs";
import { urlEvent } from "./lambda-event.mjs";

/** Reads what the function returned. */
const parse = ({ statusCode, body }) => ({ status: statusCode, body: body && JSON.parse(body) });

boxBanner("💨 api smoke");
let image;
try {
  let invoke;
  if (forwardedArgs().includes("--docker")) {
    image = runImage(8080);
    const url = `${image.url}/2015-03-31/functions/function/invocations`;
    invoke = async (event) =>
      (await fetch(url, { method: "POST", body: JSON.stringify(event) })).json();
  } else {
    process.env.NODE_ENV = "production";
    const { handler } = await import(new URL("../../../dist/lambda.mjs", import.meta.url).href);
    invoke = handler;
  }
  const call = async (...request) => parse(await invoke(urlEvent(...request)));
  await waitUntilReady(call);
  await checkApi(call);
  boxDone("api smoke");
} catch (error) {
  logError(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
} finally {
  image?.cleanUp();
}
