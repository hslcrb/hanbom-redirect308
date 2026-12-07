// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 Lee Hose (hslcrb)
import { createServer } from "node:http";
import worker from "../src/worker.js";

// A local HTTP preview of the same method-only handler, not a Workers emulator.
const server = createServer((request, response) => {
  const result = worker.fetch({ method: request.method });
  response.writeHead(result.status, Object.fromEntries(result.headers));
  response.end();
  request.resume();
});

server.listen(8787, "127.0.0.1", () => {
  console.log("Local redirect preview: http://127.0.0.1:8787");
});
