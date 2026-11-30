
import { expect, type Page } from "@playwright/test";
import { evalCredentials } from "./credentials";

export type E2ERole = "ADMIN" | "TECHNICIAN" | "AUDITOR";

const credentialsByRole = {
  ADMIN: evalCredentials.admin,
  TECHNICIAN: evalCredentials.technician,
  AUDITOR: evalCredentials.auditor
};

export async function loginAs(page: Page, role: E2ERole) {
  const { username, password } = credentialsByRole[role];

  await page.goto("/login");

  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);

  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page).not.toHaveURL(/\/login$/);
  await expect(page.locator(".topbar-user")).toContainText(role);
}
