import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";

test.describe("Challenges", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("challenge 1: Wrong Password ", async ({ page }) => {
    const login = new LoginPage(page);
    await login.enter(process.env.SAUCE_USER, "wrong_password");
    await expect(page.getByTestId("error")).toHaveText(
      "Epic sadface: Username and password do not match any user in this service",
    );
  });

  test.only("challenge 2: empty login fields when Login Button is clicked ", async ({
    page,
  }) => {
    const login = new LoginPage(page);
    await login.enter("", ""); // or only page.getByTestId("login-button").click();
    await expect(page.getByTestId("error")).toHaveText(
      "Epic sadface: Username is required",
    );
  });
});
