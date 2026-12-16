import { test, expect } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage";
import { ProductsPage } from "../pages/ProductsPage";
import { CheckoutPage } from "../pages/CheckoutPage";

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

  test("challenge 2: empty login fields when Login Button is clicked ", async ({
    page,
  }) => {
    const login = new LoginPage(page);
    await login.enter("", ""); // or only page.getByTestId("login-button").click();
    await expect(page.getByTestId("error")).toHaveText(
      "Epic sadface: Username is required",
    );
  });

  test.describe("logged user", () => {
    test.use({ storageState: "playwright/.auth/user.json" });

    test.beforeEach(async ({ page }) => {
      await page.goto("/inventory.html");
    });

    test("challenge 3: add and remove the Backpack to cart ", async ({
      page,
    }) => {
      const products = new ProductsPage(page);
      await products.addToCart("sauce-labs-backpack");
      await expect(products.cartBadge).toHaveText("1");
      await products.goToCart();
      await expect(page.getByText("Sauce Labs Backpack")).toBeVisible();
      await page.getByTestId("remove-sauce-labs-backpack").click();
      await expect(page.getByText("shopping-cart-badge")).not.toBeVisible(); // or await expect(page.getByText("shopping-cart-badge")).toHaveCount(0)
    });

    test("challenge 4: order product from low price to high price ", async ({
      page,
    }) => {
      await page.getByTestId("product-sort-container").selectOption("lohi");
      await expect(page.getByTestId("inventory-item-price").first()).toHaveText(
        "$7.99",
      );
    });

    test("challenge 5: logout ", async ({ page }) => {
      await page.getByRole("button", { name: "Open Menu" }).click(); // or await page.locator("#react-burger-menu-btn").click();
      await page.getByTestId("logout-sidebar-link").click();
      await expect(page.getByText("username")).toBeVisible(); // or await expect(page.getByText("shopping-cart-badge")).toHaveCount(0)
    });

    test("challenge 6: cart sum ", async ({ page }) => {
      const products = new ProductsPage(page);
      const checkout = new CheckoutPage(page);

      await products.addToCart("sauce-labs-backpack");
      await products.addToCart("sauce-labs-bike-light");
      await expect(products.cartBadge).toHaveText("2");
      await products.goToCart();
      await expect(page.getByText("Sauce Labs Backpack")).toBeVisible();
      await expect(page.getByText("Sauce Labs Bike Light")).toBeVisible();
      await checkout.checkoutButton.click();
      await checkout.fillData("Laís", "Escorcio", "123456");
      await expect(page.getByTestId("total-label")).toContainText("$43.18");
      await checkout.finishButton.click();
      await expect(checkout.finalMessage).toHaveText(
        "Thank you for your order!",
      );
    });
  });
});
