import { test, expect } from "@playwright/test";

const site = "https://the-internet.herokuapp.com/";

test("checkbox and dropdown", async ({ page }) => {
  await page.goto(`${site}/checkboxes`);
  const first = page.getByRole("checkbox").first();
  await first.check();
  await expect(first).toBeChecked();
  await first.uncheck();
  await expect(first).not.toBeChecked();

  await page.goto(`${site}/dropdown`);
  const list = page.locator("#dropdown");
  await list.selectOption("2");
  await expect(list).toHaveValue("2");
});
