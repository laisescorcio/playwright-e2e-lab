import { test, expect } from "@playwright/test";

const store = "https://tsvini.github.io/custo-oculto-fabrica/loja";

test("login page didn't change", async ({ page }) => {
  await page.goto(store);
  await expect(page).toHaveScreenshot("login.png");
});
