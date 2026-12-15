# Playwright Notes

## Actions and assertions

An action alone does not tell you if the result is correct. A good end-to-end test needs both **actions** and **assertions**.

- Use `page.goto()` to open a page.
- Use `getByPlaceholder()` or `getByRole()` to choose which element to interact with. These methods return locators.
- Use `fill()` to enter text or `click()` to click an element.
- Use `expect()` to say what you want to check.
- Use `toHaveURL()` to check that the page URL matches what you expect.

### Login example

From [the login test](tests/login.spec.js), after entering the username and password:

```js
// Action: click the Login button.
await page.getByRole("button", { name: "Login" }).click();

// Assertion: check that the URL contains "inventory".
await expect(page).toHaveURL(/inventory/);
```

The click can succeed even if the login fails. In this assertion, `expect(page)` selects the page to check, and `toHaveURL(/inventory/)` waits for its URL to contain `inventory`.

## Slow down browser actions

In [playwright.config.js](playwright.config.js), the `use` section sets options for your tests. Inside it, `launchOptions` tells Playwright how to start the browser.

```js
use: {
  launchOptions: { slowMo: 700 },
},
```

`slowMo: 700` adds a 700-millisecond delay to each browser action. This makes it easier to follow the steps when the browser is visible.

## Run tests in UI Mode

Run this command from the project folder:

```bash
npx playwright test --ui
```

UI Mode lets you pick a test, run it, and inspect what happened at each step.

![Playwright UI Mode](images/playwright-ui-mode.png)
