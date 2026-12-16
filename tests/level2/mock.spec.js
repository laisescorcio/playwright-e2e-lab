import { test, expect } from "@playwright/test";

const store = "https://tsvini.github.io/custo-oculto-fabrica/loja";
const api = "**/api/produtos.json";

test.beforeEach(async ({ page }) => {
  await page.goto(store);
  await page.getByTestId("usuario").fill("cliente");
  await page.getByTestId("senha").fill("leigo123");
  await page.getByTestId("entrar").click();
  await expect(page.getByTestId("produto").first()).toBeVisible();
});

test("server down", async ({ page }) => {
  await page.route(api, (route) => route.abort());
  await page.reload();
  await expect(page.getByTestId("erro-carregar")).toBeVisible();
});

test.only("empty list", async ({ page }) => {
  await page.route(api, (route) =>
    route.fulfill({
      status: 200,
      contentType: "aplication/json",
      body: "[]",
    }),
  );
  await page.reload();
  await expect(page.getByTestId("vazio")).toBeVisible();
});
