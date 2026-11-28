import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";
import { mkdirSync } from "node:fs";

dotenv.config({ path: ".env.test" });

const baseURL =
  process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:5173";

const apiBaseURL =
  process.env.PLAYWRIGHT_API_BASE_URL ?? "http://127.0.0.1:8000/api";

mkdirSync("test-results", { recursive: true });

export default defineConfig({
  testDir: "./tests/e2e",

  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 1,

  timeout: 30_000,
  expect: {
    timeout: 8_000,
  },

  reporter: [
    ["list"],
    ["json", { outputFile: "test-results/report.json" }],
    ["html", { outputFolder: "playwright-report", open: "never" }],
  ],

  outputDir: "test-results/artifacts",

  use: {
    baseURL,
    browserName: "chromium",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    actionTimeout: 10_000,
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],

  globalSetup:  "./tests/e2e/global-setup.ts",

  webServer: {
    command: "npm run dev -- --host 127.0.0.1",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});