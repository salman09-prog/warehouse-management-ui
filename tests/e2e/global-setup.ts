
/// <reference types="node" />

import type { FullConfig } from "@playwright/test";

function getApiBaseURL(): string {
  const configuredURL =
    process.env.API_BASE_URL ??
    process.env.PLAYWRIGHT_API_BASE_URL ??
    "http://127.0.0.1:8000"

  const normalizedURL = configuredURL.replace(/\/+$/, "");

  // The Django API routes are mounted under /api.
  // Accept either the server origin or an API URL already ending in /api.
  return normalizedURL.endsWith("/api")
    ? normalizedURL
    : `${normalizedURL}/api`
}

export default async function globalSetup(_config: FullConfig) {
  const apiBaseURL = getApiBaseURL();

  try {
    const response = await fetch(`${apiBaseURL}/auth/csrf/`);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
  } catch (error) {
    throw new Error(
      `Django API is not reachable at ${apiBaseURL}. ` +
      `Make sure the backend is running and API_BASE_URL is correct. ` +
      `${String(error)}`
    );
  }
}
