import { test, expect } from "../../fixtures/pages";

test("login works", { tag: "@smoke" }, async ({ page, loginPage }) => {
  await page.goto("/");
  await loginPage.enter("standard_user", "secret_sauce");
  await expect(page).toHaveURL(/inventory/);
});

test("shows error to block user", async ({ page, loginPage }) => {
  await page.goto("/");
  await loginPage.enter("locked_out_user", "secret_sauce");
  await expect(loginPage.error).toContainText("locked out");
});
