import { test, expect } from "../../fixtures/pages";

test("slow user, waiting what matters", async ({ page, loginPage }) => {
  await page.goto("/");
  await loginPage.enter("performance_glitch_user", "secret_sauce");

  const products = page.getByTestId("inventory-item");
  await expect(products.first()).toBeVisible({ timeout: 10000 });
});
