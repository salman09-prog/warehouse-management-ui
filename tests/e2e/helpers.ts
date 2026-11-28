import { expect, type Page } from "@playwright/test";

export type E2ERole = "ADMIN" | "TECHNICIAN" | "AUDITOR";

const credentialKeys = {
  ADMIN: ["E2E_ADMIN_USERNAME", "E2E_ADMIN_PASSWORD"],
  TECHNICIAN: ["E2E_TECHNICIAN_USERNAME", "E2E_TECHNICIAN_PASSWORD"],
  AUDITOR: ["E2E_AUDITOR_USERNAME", "E2E_AUDITOR_PASSWORD"],
} as const;

export async function loginAs(page: Page, role: E2ERole) {
  const [usernameKey, passwordKey] = credentialKeys[role];

  const username = process.env[usernameKey];
  const password = process.env[passwordKey];

  if (!username || !password) {
    throw new Error(
      `Missing ${usernameKey} or ${passwordKey} in .env.test`,
    );
  }

  await page.goto("/login");

  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);

  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page).not.toHaveURL(/\/login$/);
  await expect(page.locator(".topbar-user")).toContainText(role);
}