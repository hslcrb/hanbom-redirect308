// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 Lee Hose (hslcrb)

import assert from "node:assert/strict";
import { test } from "node:test";
import worker from "../src/worker.js";

const ORIGIN = "https://dev.redirect.hanbom.rhee.life";
const EXPECTED_LOCATION = "https://hanbom-h.goesw.kr/hanbom-h/main.do#";

test("GET and HEAD immediately return an empty permanent redirect", async () => {
  for (const method of ["GET", "HEAD"]) {
    const response = worker.fetch(new Request(ORIGIN, { method }));
    assert.equal(response.status, 308);
    assert.equal(response.headers.get("location"), EXPECTED_LOCATION);
    assert.equal(response.body, null);
    assert.equal(await response.text(), "");
    assert.equal(response.headers.get("set-cookie"), null);
  }
});

test("paths and redirect-like query parameters cannot select a destination", () => {
  const paths = [
    "/",
    "/a/deep/path?next=https://evil.example/",
    "//evil.example/?url=javascript%3Aalert(1)",
    "/%0d%0aLocation:%20https://evil.example/",
    "/?redirect_uri=https%3A%2F%2Fevil.example%2F&token=private",
    "/robots.txt",
    "/favicon.ico",
  ];
  for (const path of paths) {
    const response = worker.fetch(new Request(`${ORIGIN}${path}`));
    assert.equal(response.status, 308, path);
    assert.equal(response.headers.get("location"), EXPECTED_LOCATION, path);
  }
});

test("incoming hosts and forwarded headers cannot change the destination", () => {
  for (const origin of [ORIGIN, "https://한봄.rhee.life", "https://evil.example"]) {
    const response = worker.fetch(new Request(`${origin}/?target=/admin`, {
      headers: {
        Host: "evil.example",
        Forwarded: 'host="evil.example";proto=http',
        "X-Forwarded-Host": "evil.example",
        "X-Forwarded-Proto": "http",
        "X-Original-URL": "https://evil.example/",
        Referer: "https://evil.example/?secret=private",
      },
    }));
    assert.equal(response.status, 308);
    assert.equal(response.headers.get("location"), EXPECTED_LOCATION);
  }
});

test("methods that could replay a body are rejected without redirecting", async () => {
  for (const method of ["POST", "PUT", "PATCH", "DELETE", "OPTIONS", "PROPFIND"]) {
    const request = new Request(ORIGIN, {
      method,
      body: "private-form-data",
    });
    const response = worker.fetch(request);
    assert.equal(response.status, 405, method);
    assert.equal(response.headers.get("allow"), "GET, HEAD", method);
    assert.equal(response.headers.get("location"), null, method);
    assert.equal(response.body, null, method);
    assert.equal(request.bodyUsed, false, method);
    assert.equal(await request.text(), "private-form-data", method);
  }
});

test("handling needs only the method, never URL, headers, or body access", () => {
  for (const method of ["GET", "HEAD", "POST", "TRACE", "CONNECT"]) {
    const request = new Proxy({ method }, {
      get(target, property) {
        if (property === "method") return target.method;
        throw new Error(`Unexpected request access: ${String(property)}`);
      },
    });
    const response = worker.fetch(request);
    assert.equal(response.status, ["GET", "HEAD"].includes(method) ? 308 : 405);
  }
});

test("redirects and rejections carry privacy and security headers", () => {
  for (const method of ["GET", "HEAD", "POST"]) {
    const response = worker.fetch(new Request(ORIGIN, { method }));
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(response.headers.get("referrer-policy"), "no-referrer");
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    assert.equal(response.headers.get("x-frame-options"), "DENY");
    assert.equal(response.headers.get("strict-transport-security"), "max-age=31536000");
    assert.equal(
      response.headers.get("content-security-policy"),
      "default-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    );
    assert.equal(response.headers.get("access-control-allow-origin"), null);
  }
});

test("Location explicitly clears fragments and has no credentials or query", () => {
  const response = worker.fetch(new Request(`${ORIGIN}/?secret=query#secret-fragment`));
  const location = response.headers.get("location");
  assert.ok(location.endsWith("#"));
  const destination = new URL(location);
  assert.equal(destination.protocol, "https:");
  assert.equal(destination.hostname, "hanbom-h.goesw.kr");
  assert.equal(destination.pathname, "/hanbom-h/main.do");
  assert.equal(destination.search, "");
  assert.equal(destination.hash, "");
  assert.equal(destination.username, "");
  assert.equal(destination.password, "");
});

test("the Worker neither contacts nor proxies the destination", (t) => {
  const outboundFetch = t.mock.method(globalThis, "fetch", () => {
    throw new Error("Unexpected outbound network request");
  });
  for (const method of ["GET", "HEAD", "POST"]) {
    worker.fetch(new Request(ORIGIN, { method }));
  }
  assert.equal(outboundFetch.mock.callCount(), 0);
});
