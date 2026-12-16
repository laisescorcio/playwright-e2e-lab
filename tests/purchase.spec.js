import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { ProductsPage } from "../pages/ProductsPage";
import { CheckoutPage } from "../pages/CheckoutPage";

import dotenv from "dotenv";
import path from "path";
dotenv.config({ path: path.resolve(__dirname, ".env") });

test.describe("Login", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    const login = new LoginPage(page);
    await login.enter(process.env.SAUCE_USER, process.env.SAUCE_PASSWORD);
  });

  test("purchases a backpack from start to finish", async ({ page }) => {
    const products = new ProductsPage(page);
    const checkout = new CheckoutPage(page);

    await products.addToCart("sauce-labs-backpack");
    await expect(products.cartBadge).toHaveText("1");
    await products.goToCart();
    await checkout.checkoutButton.click();
    await checkout.fillData("Laís", "Escorcio", "123456");
    await checkout.finishButton.click();
    await expect(checkout.finalMessage).toHaveText("Thank you for your order!");
  });
});
