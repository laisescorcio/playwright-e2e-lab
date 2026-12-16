import { test, expect } from "@playwright/test";

const store = "https://tsvini.github.io/custo-oculto-fabrica/loja";

test("login texts", async ({ page }) => {
  await page.goto(store);
  await expect.soft(page.getByTestId("entrar")).toHaveText("Entrar");
  await expect.soft(page.getByTestId("usuario")).toBeVisible();
  await expect.soft(page.getByTestId("senha")).toBeEmpty();
  await expect.soft(page.getByTestId("erro")).not.toBeVisible();
});
