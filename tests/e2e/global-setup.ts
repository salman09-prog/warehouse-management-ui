import type { FullConfig } from "@playwright/test";

export default async function globalSetup(_config: FullConfig) {
  const apiBaseURL =
    process.env.PLAYWRIGHT_API_BASE_URL ?? "http://127.0.0.1:8000/api";

  try {
    const response = await fetch(`${apiBaseURL}/auth/csrf/`);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
  } catch (error) {
    throw new Error(
      `Django API is not reachable at ${apiBaseURL}. Start Django before running Playwright. ${String(error)}`,
    );
  }
}