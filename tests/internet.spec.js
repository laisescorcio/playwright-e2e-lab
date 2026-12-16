import { test, expect } from "@playwright/test";

const site = "https://the-internet.herokuapp.com";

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

test("file upload", async ({ page }) => {
  await page.goto(`${site}/upload`);
  await page.locator("#file-upload").setInputFiles("files/example.txt");
  await page.locator("#file-submit").click();
  await expect(page.locator("#uploaded-files")).toContainText("example.txt");
});

test("browser alert", async ({ page }) => {
  await page.goto(`${site}/javascript_alerts`);
  page.on("dialog", async (dialog) => {
    await dialog.accept();
  });
  await page.getByRole("button", { name: "Click for JS Alert" }).click();
  await expect(page.locator("#result")).toHaveText(
    "You successfully clicked an alert",
  );
});

test("new window", async ({ page }) => {
  await page.goto(`${site}/windows`);
  const promise = page.waitForEvent("popup");
  await page.getByRole("link", { name: "Click here" }).click();
  const newWindow = await promise;
  const title = newWindow.getByRole("heading", { name: "New Window" });
  await expect(title).toBeVisible();
});

test("iframe", async ({ page }) => {
  await page.goto(`${site}/iframe`);
  const editor = page.frameLocator("#mce_0_ifr");
  await expect(editor.locator("body")).toContainText("Your content goes here.");
});

test("hover", async ({ page }) => {
  await page.goto(`${site}/hovers`);
  const user = page.locator(".figure").first();
  const name = user.getByText("name: user1");
  await expect(name).not.toBeVisible();
  await user.hover();
  await expect(name).toBeVisible();
});

test("drag and drop", async ({ page }) => {
  await page.goto(`${site}/drag_and_drop`);
  const boxA = page.locator("#column-a");
  const boxB = page.locator("#column-b");
  await boxA.dragTo(boxB);
  await expect(page.locator("#column-a header")).toHaveText("B");
});

test("sortable data tables", async ({ page }) => {
  await page.goto(`${site}/tables`);
  const line = page
    .locator("#table1")
    .getByRole("row")
    .filter({ hasText: "Conway" });
  await expect(line.getByRole("cell").nth(3)).toHaveText("$50.00");
});
