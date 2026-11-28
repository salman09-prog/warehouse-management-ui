import { test, expect } from "@playwright/test";
import { loginAs } from "./helpers";

test("Admin can access all administrative screens", async ({ page }) => {
  await loginAs(page, "ADMIN");

  await expect(
    page.getByRole("link", { name: "Stock operations" }),
  ).toBeVisible();

  await expect(
    page.getByRole("link", { name: "Audit dashboard" }),
  ).toBeVisible();

  await expect(
    page.getByRole("link", { name: "User management" }),
  ).toBeVisible();

  await page.getByRole("link", { name: "User management" }).click();

  await expect(
    page.getByRole("heading", { name: "User management" }),
  ).toBeVisible();

  await expect(page.locator(".admin-user-row").first()).toBeVisible();
});

test("Technician can operate stock but cannot access admin screens", async ({
  page,
}) => {
  await loginAs(page, "TECHNICIAN");

  await expect(
    page.getByRole("link", { name: "Stock operations" }),
  ).toBeVisible();

  await expect(page.getByRole("link", { name: "User management" })).toHaveCount(
    0,
  );

  await expect(page.getByRole("link", { name: "Audit dashboard" })).toHaveCount(
    0,
  );
});

test("Auditor can access analytics but cannot operate stock", async ({
  page,
}) => {
  await loginAs(page, "AUDITOR");

  await expect(
    page.getByRole("link", { name: "Audit dashboard" }),
  ).toBeVisible();

  await expect(
    page.getByRole("link", { name: "Stock operations" }),
  ).toHaveCount(0);

  await expect(page.getByRole("link", { name: "User management" })).toHaveCount(
    0,
  );

  await page.goto("/operations");

  await expect(
    page.getByRole("heading", { name: "Access restricted" }),
  ).toBeVisible();
});

test("Auditor dashboard loads occupancy and stock charts", async ({ page }) => {
  await loginAs(page, "AUDITOR");

  await page.getByRole("link", { name: "Audit dashboard" }).click();

  await expect(
    page.getByRole("heading", { name: "Auditor dashboard" }),
  ).toBeVisible();

  await expect(
    page.getByRole("heading", { name: "Occupancy history" }),
  ).toBeVisible();

  await expect(
    page.getByRole("heading", { name: "Stock distribution" }),
  ).toBeVisible();

  await expect(page.locator(".alert-error")).toHaveCount(0);
});

test("Shuttle status is visible to an authenticated user", async ({ page }) => {
  await loginAs(page, "TECHNICIAN");

  await page.getByRole("link", { name: "Shuttle" }).click();

  await expect(
    page.getByRole("heading", { name: "Shuttle monitoring" }),
  ).toBeVisible();

  await expect(page.locator(".shuttle-hero-info h2")).toHaveText("SHUTTLE-001");
});
