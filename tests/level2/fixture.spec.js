import { test, expect } from "../../fixtures/pages";

test("loginPage ready", async ({ page, loginPage }) => {
  await page.goto("/");
  await loginPage.enter("standard_user", "secret_sauce");
  await expect(page.getByTestId("title")).toHaveText("Products");
});
