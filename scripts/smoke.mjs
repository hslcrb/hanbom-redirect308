// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 Lee Hose (hslcrb)
import assert from "node:assert/strict";

const origin = "https://dev.redirect.hanbom.rhee.life";
const expectedLocation = "https://hanbom-h.goesw.kr/hanbom-h/main.do#";
for (const [method, path, expectedStatus] of [
  ["GET", "/", 308],
  ["HEAD", "/", 308],
  ["GET", "/nested?next=https%3A%2F%2Fexample.invalid%2F", 308],
  ["POST", "/", 405],
]) {
  const response = await fetch(origin + path, {
    method,
    redirect: "manual",
    signal: AbortSignal.timeout(15000),
    ...(method === "POST" ? { body: "smoke-test-only" } : {}),
  });
  assert.equal(response.status, expectedStatus, `${method} ${path}`);
  assert.equal(response.headers.get("location"), expectedStatus === 308 ? expectedLocation : null);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("referrer-policy"), "no-referrer");
  assert.equal(await response.text(), "");
  if (expectedStatus === 405) assert.equal(response.headers.get("allow"), "GET, HEAD");
  console.log(`PASS ${method} ${path}: ${response.status}`);
}
