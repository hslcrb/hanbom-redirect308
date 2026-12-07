// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 Lee Hose (hslcrb)

// The empty fragment prevents a browser from carrying an incoming #fragment
// to the destination. It does not change the HTTP resource requested.
const DESTINATION = "https://hanbom-h.goesw.kr/hanbom-h/main.do#";

const SECURITY_HEADERS = Object.freeze({
  "Cache-Control": "no-store",
  "Content-Security-Policy":
    "default-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "Referrer-Policy": "no-referrer",
  "Strict-Transport-Security": "max-age=31536000",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
});

export default {
  fetch(request) {
    const headers = new Headers(SECURITY_HEADERS);

    // 308 preserves the HTTP method and body. Refuse write methods so that
    // a form submission or API request cannot be replayed to the school.
    if (request.method !== "GET" && request.method !== "HEAD") {
      headers.set("Allow", "GET, HEAD");
      return new Response(null, { status: 405, headers });
    }

    // The destination never depends on a URL, query, header, or request body.
    // no-store overrides 308's default cacheability so updates remain usable.
    headers.set("Location", DESTINATION);
    return new Response(null, { status: 308, headers });
  },
};
