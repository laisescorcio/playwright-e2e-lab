import { test, expect } from "../../fixtures/pages";
import users from "../../data/users.json";

for (const { user, result } of users) {
  test(`${user} - ${result}`, async ({ page, loginPage }) => {
    await page.goto("/");
    await loginPage.enter(user, "secret_sauce");

    if (result === "success") {
      await expect(page).toHaveURL(/inventory/);
    } else {
      await expect(loginPage.error).toContainText("locked out");
    }
  });
}
