// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 Lee Hose (hslcrb)

import { defineConfig } from "cf/config";
import domainConfig from "./config/domains.json" with { type: "json" };

export default defineConfig({
  worker: {
    name: "hanbom-redirect308",
    compatibilityDate: "2026-12-07",
    entrypoint: "./src/worker.js",
    workersDev: false,
    previewUrls: false,
    domains: domainConfig.domains.map((domain) => domain.hostname),
    observability: {
      enabled: true,
      headSamplingRate: 0.1,
      redactQueryString: true,
      logs: {
        enabled: true,
        invocationLogs: false,
      },
      traces: {
        enabled: true,
        headSamplingRate: 0.1,
      },
    },
  },
});
