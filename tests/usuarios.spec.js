import { test, expect } from "@playwright/test";

const usersList = [
  "standard_user",
  "locked_out_user",
  "problem_user",
  "performance_glitch_user",
  "error_user",
  "visual_user",
];

for (const user of usersList) {
  test(`login funciona ${user}`, async ({ page }) => {
    await page.goto("/");

    await page.getByTestId("username").fill(user);
    await page.getByTestId("password").fill(process.env.SAUCE_PASSWORD);
    await page.getByTestId("login-button", { name: "Login" }).click();
    // o performance_glitch_user é lento: 10s em vez de 5s
    await expect(page.getByTestId("title")).toHaveText("Products", {
      timeout: 10000,
    });
  });
}
