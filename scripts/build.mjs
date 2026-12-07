// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 Lee Hose (hslcrb)

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import config from "../cloudflare.config.ts";

// A self-contained ES module needs no transpiler or browser asset pipeline.
// Emit the versioned Build Output consumed by `cf deploy --prebuilt`.
const root = fileURLToPath(new URL("../", import.meta.url));
const output = resolve(root, ".cloudflare/output/v1");
const workerDirectory = resolve(output, "workers/default");
const { entrypoint, ...worker } = config.worker;
const source = await readFile(resolve(root, entrypoint));

await mkdir(resolve(workerDirectory, "bundle"), { recursive: true });
await writeFile(resolve(workerDirectory, "bundle/worker.js"), source);
await writeFile(resolve(workerDirectory, "worker.config.json"), JSON.stringify({
  ...worker,
  manifest: {
    type: "complete",
    mainModule: "worker.js",
    modules: { "worker.js": { type: "esm" } },
  },
}, null, 2) + "\n");
await writeFile(resolve(output, "config.json"), JSON.stringify({
  producer: { name: "hanbom-redirect308", version: "1.0.0" },
  buildContext: { isPreview: false, mode: "production" },
}, null, 2) + "\n");

console.log(`Built one Worker module (${source.byteLength} bytes).`);
