
/// <reference types="node" />

import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

// Load optional local testing variables.
// Environment variables supplied by the evaluator take precedence.
dotenv.config({ path: ".env.test" });

const baseURL =
  process.env.UI_BASE_URL ??
  process.env.BASE_URL ??
  process.env.PLAYWRIGHT_BASE_URL ??
  "http://127.0.0.1:5173";

const jsonOutputFile =
  process.env.PLAYWRIGHT_JSON_OUTPUT_FILE ||
  "test-results/report.json";

// Ensure report directories exist, including custom evaluator paths.
mkdirSync(dirname(resolve(jsonOutputFile)), { recursive: true });
mkdirSync("test-results", { recursive: true });

export default defineConfig({
  testDir: "./tests/e2e",

  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 1,

  timeout: 30_000,

  expect: {
    timeout: 8_000
  },

  reporter: [
    ["list"],
    ["json", { outputFile: jsonOutputFile }],
    ["html", { outputFolder: "playwright-report", open: "never" }]
  ],

  outputDir: "test-results/artifacts",

  use: {
    baseURL,
    browserName: "chromium",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    actionTimeout: 10_000
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] }
    }
  ],

  globalSetup: "./tests/e2e/global-setup.ts"

  // Do not add webServer here.
  // The evaluator starts the frontend and backend independently.
});
