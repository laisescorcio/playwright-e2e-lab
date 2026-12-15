import { test, expect } from "@playwright/test";

// Recorded login flow: ../images/codegen-example.png
test("test", async ({ page }) => {
  await page.goto("https://www.saucedemo.com/");
  await page.locator('[data-test="username"]').click();
  await page.locator('[data-test="username"]').fill("standard_user");
  await page.locator('[data-test="username"]').press("Tab");
  await page.locator('[data-test="password"]').fill("secret_sauce");
  await page.locator('[data-test="password"]').press("Tab");
  await page.locator('[data-test="login-button"]').press("Enter");
  await expect(
    page.locator(
      '[data-test="item-4-title-link"] [data-test="inventory-item-name"]',
    ),
  ).toContainText("Backpack");
});
