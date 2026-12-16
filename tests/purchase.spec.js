import { test, expect } from "@playwright/test";
import dotenv from "dotenv";
import path from "path";
dotenv.config({ path: path.resolve(__dirname, ".env") });

test.describe("Login", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("username").fill(process.env.SAUCE_USER);
    await page.getByTestId("password").fill(process.env.SAUCE_PASSWORD);
    await page.getByTestId("login-button", { name: "Login" }).click();
  });

  test("compra uma mochila do começo ao fim", async ({ page }) => {
    await page.getByTestId("add-to-cart-sauce-labs-backpack").click();
    await expect(page.getByTestId("shopping-cart-badge")).toHaveText("1");
    await page.getByTestId("shopping-cart-link").click();
    await page.getByTestId("checkout").click();
    await page.getByTestId("firstName").fill("Laís");
    await page.getByTestId("lastName").fill("Escorcio");
    await page.getByTestId("postalCode").fill("123456");
    await page.getByTestId("continue").click();
    await page.getByTestId("finish").click();
    await expect(page.getByTestId("complete-header")).toHaveText(
      "Thank you for your order!",
    );
  });
});
