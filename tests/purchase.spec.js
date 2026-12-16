import { test, expect } from "@playwright/test";
import { ProductsPage } from "../pages/ProductsPage";
import { CheckoutPage } from "../pages/CheckoutPage";

test.use({ storageState: "playwright/.auth/user.json" });

test("purchases a backpack from start to finish", async ({ page }) => {
  const products = new ProductsPage(page);
  const checkout = new CheckoutPage(page);

  await test.step("add the backpack to the cart", async () => {
    await page.goto("/inventory.html");
    await products.addToCart("sauce-labs-backpack");
    await expect(products.cartBadge).toHaveText("1");
  });

  await test.step("open the cart", async () => {
    await products.goToCart();
    await expect(page.getByText("Sauce Labs Backpack")).toBeVisible();
  });

  await test.step("fill shipping fields", async () => {
    await checkout.checkoutButton.click();
    await checkout.fillData("Laís", "Escorcio", "123456");
  });

  await test.step("finish the purchase", async () => {
    await checkout.finishButton.click();
    await expect(checkout.finalMessage).toHaveText("Thank you for your order!");
  });
});
