import { test, expect } from "@playwright/test";
import { loginAs } from "./helpers";

test("Inventory opens pallet details and movement history", async ({ page }) => {
  await loginAs(page, "TECHNICIAN");

  await page.getByRole("link", { name: "Inventory" }).click();

  const firstPallet = page.locator(".pallet-list-row").first();

  await expect(firstPallet).toBeVisible();

  const palletNumber = await firstPallet
    .locator(".pallet-main-cell strong")
    .innerText();

  await firstPallet.click();

  await expect(
    page.getByRole("heading", { name: palletNumber }),
  ).toBeVisible();

  await expect(
    page.getByRole("heading", { name: "Movement history" }),
  ).toBeVisible();
});

test("Technician can load and unload a pallet", async ({ page }) => {
  await loginAs(page, "TECHNICIAN");

  await page.getByRole("link", { name: "Stock operations" }).click();

  const uniqueId = Date.now().toString();

  const palletNumber = `E2E-PAL-${uniqueId}`;
  const barcode = `E2E-BC-${uniqueId}`;

  const destinationSelect = page.getByLabel("Destination location");

  await expect(destinationSelect).toBeEnabled();

  const destinationOptions = await destinationSelect
    .locator("option")
    .evaluateAll((options) =>
      options
        .map((option) => (option as HTMLOptionElement).value)
        .filter(Boolean),
    );

  expect(destinationOptions.length).toBeGreaterThan(0);

  const destination = destinationOptions[0];

  await destinationSelect.selectOption(destination);

  await page.getByLabel("Pallet number").fill(palletNumber);
  await page.getByLabel("Barcode").fill(barcode);
  await page.getByLabel("Product name").fill("E2E Test Product");
  await page.getByLabel("Quantity").fill("15");

  await page.getByRole("button", { name: "Confirm load" }).click();

  await expect(
    page.getByText(
      `Pallet ${palletNumber} is now stored at ${destination}.`,
    ),
  ).toBeVisible();

  await page.getByRole("button", { name: "Unload pallet" }).click();

  const unloadSelect = page.getByLabel("Occupied storage location");

  await expect(unloadSelect).toBeEnabled();
  await unloadSelect.selectOption(destination);

await expect(
  page.locator(".selected-pallet-card").getByText(palletNumber),
).toBeVisible();

  await page.getByRole("button", { name: "Confirm unload" }).click();

  await expect(
    page.getByText(
      `Pallet ${palletNumber} has been removed from ${destination}.`,
    ),
  ).toBeVisible();

  await page.getByRole("link", { name: "Inventory" }).click();

  await page.getByLabel("Search pallets").fill(palletNumber);

  const createdPallet = page.locator(".pallet-list-row");

  await expect(createdPallet).toHaveCount(1);
  await expect(createdPallet.getByText("Unloaded")).toBeVisible();
});

test("Warehouse map automatically refreshes every three seconds", async ({ page }) => {
  let mapRequestCount = 0;

  page.on("request", (request) => {
    if (
      request.method() === "GET" &&
      request.url().includes("/warehouse/map/")
    ) {
      mapRequestCount += 1;
    }
  });

  await loginAs(page, "TECHNICIAN");

  await expect(
    page.getByRole("heading", { name: "Warehouse overview" }),
  ).toBeVisible();

  await expect
    .poll(() => mapRequestCount, {
      timeout: 8_000,
      intervals: [250, 500, 750],
    })
    .toBeGreaterThanOrEqual(2);
});

test("Inventory remains usable on a mobile viewport", async ({ page }) => {
  await page.setViewportSize({
    width: 390,
    height: 844,
  });

  await loginAs(page, "TECHNICIAN");

  await page.getByRole("link", { name: "Inventory" }).click();

  await expect(
    page.getByRole("heading", { name: "Pallet inventory" }),
  ).toBeVisible();

  const hasHorizontalPageOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth >
      document.documentElement.clientWidth + 1,
  );

  expect(hasHorizontalPageOverflow).toBe(false);
});