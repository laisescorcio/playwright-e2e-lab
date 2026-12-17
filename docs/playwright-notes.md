# Playwright notes

[Project overview](../README.md) · [Playwright cheat sheet (PDF)](../images/playwright-cheat-sheet.pdf)

## Contents

- [Writing tests](#writing-tests)
  - [Actions and assertions](#actions-and-assertions)
  - [Page Object Model (POM)](#page-object-model-pom)
  - [Group tests and share setup](#group-tests-and-share-setup)
  - [Reuse authentication with the setup project](#reuse-authentication-with-the-setup-project)
  - [Break long tests into steps with `test.step()`](#break-long-tests-into-steps-with-teststep)
  - [Data-driven tests](#data-driven-tests)
- [Configuration and test runs](#configuration-and-test-runs)
  - [Set the base URL and test ID attribute](#set-the-base-url-and-test-id-attribute)
  - [Use a .env file](#use-a-env-file)
  - [Slow down browser actions](#slow-down-browser-actions)
  - [Choose which tests to run](#choose-which-tests-to-run)
  - [Check for flaky tests with repeated runs](#check-for-flaky-tests-with-repeated-runs)
- [Debugging and reports](#debugging-and-reports)
  - [Common test errors](#common-test-errors)
  - [Run tests in UI Mode](#run-tests-in-ui-mode)
  - [Debug a test step by step](#debug-a-test-step-by-step)
  - [Screenshots and videos on failure](#screenshots-and-videos-on-failure)
  - [Debug a failed test with Trace Viewer](#debug-a-failed-test-with-trace-viewer)
  - [Record a test with Codegen](#record-a-test-with-codegen)

---

## Writing tests

### Actions and assertions

An action alone does not tell you if the result is correct. A good end-to-end test needs both **actions** and **assertions**.

- Use `page.goto()` to open a page.
- Use `getByPlaceholder()` or `getByRole()` to choose which element to interact with. These methods return locators.
- Use `fill()` to enter text or `click()` to click an element.
- Use `expect()` to say what you want to check.
- Use `toHaveURL()` to check that the page URL matches what you expect.

Official Playwright docs — [Actions](https://playwright.dev/docs/input) · [Locators](https://playwright.dev/docs/locators) · [Assertions](https://playwright.dev/docs/test-assertions) · [toHaveURL()](https://playwright.dev/docs/api/class-pageassertions#page-assertions-to-have-url)

#### Login example

The [login test](../tests/login.spec.js) uses `LoginPage` to sign in and then checks the URL.

```js
// Action: fill in the credentials and click Login.
const login = new LoginPage(page);
await login.enter(process.env.SAUCE_USER, process.env.SAUCE_PASSWORD);

// Assertion: check that the URL contains "inventory".
await expect(page).toHaveURL(/inventory/);
```

The click can succeed even if the login fails. In this assertion, `expect(page)` selects the page to check, and `toHaveURL(/inventory/)` waits for its URL to contain `inventory`.

> **Note:** By default, Playwright automatically retries assertions like `toHaveURL()`, `toBeVisible()`, and `toContainText()` for up to 5 seconds. As soon as the check passes, the test moves on. You don't need to repeat the check or add a delay yourself.
>
> Official Playwright docs — [Expect timeout](https://playwright.dev/docs/test-timeouts#expect-timeout) · [Auto-retrying assertions](https://playwright.dev/docs/test-assertions#auto-retrying-assertions)

#### Auto-waiting and timeouts

- Avoid `page.waitForTimeout(3000)`. It always waits 3 seconds, even if the button is ready sooner. If the button takes longer, the next step can still fail.
- Let Playwright **auto-wait**. For example, `click()` waits only until the button is ready to click.
- A **timeout** sets the maximum wait. If the app is consistently slow at one step, increase the timeout only for that action or assertion. Keep the default for the other steps.

Official Playwright docs — [Auto-waiting](https://playwright.dev/docs/actionability) · [waitForTimeout()](https://playwright.dev/docs/api/class-page#page-wait-for-timeout) · [Timeouts](https://playwright.dev/docs/test-timeouts)

### Page Object Model (POM)

A **Page Object** is a class that groups the locators and actions for a page or part of a page. It lets tests reuse common steps and keeps the details of how to interact with the UI in one place.

For example, the [login tests](../tests/login.spec.js) call `login.enter()` for both successful and blocked login attempts. If the Login button's test ID changes, updating its locator in [LoginPage.js](../pages/LoginPage.js) covers both scenarios.

The purchase test also uses [ProductsPage](../pages/ProductsPage.js) to add a backpack to the cart and [CheckoutPage](../pages/CheckoutPage.js) to fill in the checkout form. The test itself checks the expected results.

```js
const products = new ProductsPage(page);
await products.addToCart("sauce-labs-backpack");
await expect(products.cartBadge).toHaveText("1");
```

### Group tests and share setup

- `test.describe()` groups related tests under one name.
- Inside a group, `test.beforeEach()` runs a setup function before each test in that group.

```js
test.describe("Login", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("https://www.saucedemo.com/");
  });

  test("shows the username field", async ({ page }) => {
    await expect(page.getByPlaceholder("Username")).toBeVisible();
  });

  test("shows the login button", async ({ page }) => {
    await expect(page.getByRole("button", { name: "Login" })).toBeVisible();
  });
});
```

Here, `beforeEach` runs twice. Each test starts on the login page.

Official Playwright docs — [test.describe()](https://playwright.dev/docs/api/class-test#test-describe) · [test.beforeEach()](https://playwright.dev/docs/api/class-test#test-before-each)

### Reuse authentication with the setup project

In [playwright.config.js](../playwright.config.js), each browser project declares `dependencies: ["setup"]`. Playwright runs [auth.setup.js](../tests/auth.setup.js) first. It signs in, checks that the Products page appears, and saves the authenticated browser state to `playwright/.auth/user.json`.

The dependency controls when setup runs. Each test file chooses whether to load the saved state.

#### When to reuse the saved state

Use it when signing in is a prerequisite and you want to test what happens next. The [purchase test](../tests/purchase.spec.js) loads the saved state with this line at the top of the file.

```js
test.use({ storageState: "playwright/.auth/user.json" });
```

The test can then open `/inventory.html` directly and focus on the cart and checkout.

#### When to sign in during the test

Skip the saved state when the goal is to verify authentication itself. Start signed out, enter the credentials, submit the form, and check the result. The [login tests](../tests/login.spec.js) verify that a valid user reaches the Products page and a blocked user sees an error.

### Break long tests into steps with `test.step()`

Use `test.step()` to give each stage of a long test a descriptive name. These names appear in the HTML report and help you find the step that failed.

The [purchase test](../tests/purchase.spec.js) has four steps. It adds a backpack to the cart, opens the cart, fills in the shipping details, and completes the purchase. Here are the first two steps.

```js
const products = new ProductsPage(page);

await test.step("add the backpack to the cart", async () => {
  await page.goto("/inventory.html");
  await products.addToCart("sauce-labs-backpack");
  await expect(products.cartBadge).toHaveText("1");
});

await test.step("open the cart", async () => {
  await products.goToCart();
  await expect(page.getByText("Sauce Labs Backpack")).toBeVisible();
});
```

### Data-driven tests

| Situation | What to do |
| --- | --- |
| Same steps, different data | Put the data in a list and use a `for...of` loop to create one test per item. |
| Different steps | Write separate tests so each scenario is easy to follow. |

Include the username in each test title so you can see which user failed in the report.

```js
const users = ["standard_user", "problem_user"];

for (const user of users) {
  test(`Login works for ${user}`, async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("username").fill(user);
    await page.getByTestId("password").fill(process.env.SAUCE_PASSWORD);
    await page.getByTestId("login-button").click();
    await expect(page.getByTestId("title")).toHaveText("Products");
  });
}
```

Official Playwright docs — [Parameterized tests](https://playwright.dev/docs/test-parameterize#parameterized-tests)

---

## Configuration and test runs

### Set the base URL and test ID attribute

This project sets both options under `use` in [playwright.config.js](../playwright.config.js).

```js
use: {
  baseURL: "http://saucedemo.com/",
  testIdAttribute: "data-test",
},
```

#### baseURL

`baseURL` is the starting URL for relative paths in your tests. Use `/` to open the site's home page without repeating the full URL.

```js
await page.goto("/");
```

#### testIdAttribute

By default, `getByTestId()` looks for the HTML attribute `data-testid`. Some projects use a different name. SauceDemo uses `data-test`, so we set `testIdAttribute` to `"data-test"` for this project.

Now you can find the field with `data-test="username"` by passing just `"username"`:

```js
await page.getByTestId("username").fill("standard_user");
```

Official Playwright docs — [baseURL](https://playwright.dev/docs/api/class-testoptions#test-options-base-url) · [testIdAttribute](https://playwright.dev/docs/api/class-testoptions#test-options-test-id-attribute)

### Use a .env file

Store `SAUCE_USER` and `SAUCE_PASSWORD` in a local `.env` file at the project root. Add `.env` to `.gitignore` to keep credentials out of Git.

Install `dotenv` with `npm install -D dotenv`. This project's [playwright.config.js](../playwright.config.js) already loads the file.

In your tests, replace hardcoded credentials with environment variables:

```js
await page.getByTestId("username").fill(process.env.SAUCE_USER);
await page.getByTestId("password").fill(process.env.SAUCE_PASSWORD);
```

Official Playwright docs — [Environment variables](https://playwright.dev/docs/test-parameterize#env-files)

### Slow down browser actions

In [playwright.config.js](../playwright.config.js), the `use` section sets options for your tests. Inside it, `launchOptions` tells Playwright how to start the browser.

```js
use: {
  launchOptions: { slowMo: 700 },
},
```

`slowMo: 700` adds a 700-millisecond delay to each browser action. This makes it easier to follow the steps when the browser is visible.

Official Playwright docs — [slowMo](https://playwright.dev/docs/api/class-browsertype#browser-type-launch-option-slow-mo)

### Choose which tests to run

| Situation | What to use |
| --- | --- |
| You're working only on login | `npx playwright test tests/login.spec.js` |
| One test failed | Rerun it with a unique term from its title, e.g. `npx playwright test -g "bloqueado"`. |
| You're debugging a test in the editor | Use `test.only()` and remove `.only` when you're done. |
| A known bug is still open | Use `test.skip()` and include the reason or a link to the issue. |
| Save time by running only in Chromium | `npx playwright test --project=chromium` |

`-g` accepts a regular expression. `--project` takes a project name from [playwright.config.js](../playwright.config.js). This project has desktop projects for Chromium, Firefox, and WebKit, plus a `mobile` project that emulates a Pixel 7.

You can combine filters to run just the blocked-user test in Chromium:

```bash
npx playwright test tests/login.spec.js -g "bloqueado" --project=chromium
```

#### Filter tests with tags

Use `@smoke` for a small set of fast tests that check whether essential features work. After a deployment, a CI pipeline can run these tests first to catch problems before starting the full suite.

For example, the [login tests](../tests/level2/tags.spec.js) mark the successful login with `@smoke`. If users cannot sign in, they cannot reach the catalog or complete a purchase. The blocked-user scenario stays in the full suite.

```js
import { test, expect } from "../../fixtures/pages";

test("login works", { tag: "@smoke" }, async ({ page, loginPage }) => {
  await page.goto("/");
  await loginPage.enter(process.env.SAUCE_USER, process.env.SAUCE_PASSWORD);
  await expect(page).toHaveURL(/inventory/);
});
```

Run the smoke tests on Chromium with `--grep`. Playwright also runs the project's setup dependency.

```bash
npx playwright test --project=chromium --grep "@smoke"
```

Use `--grep-invert` to exclude matching tests. If the smoke tests have already passed, run the remaining Chromium tests without repeating the scenarios tagged `@smoke`.

```bash
npx playwright test --project=chromium --grep-invert "@smoke"
```

In the login example, this includes the blocked-user test and excludes the successful login test. The setup dependency still runs.

Teams choose their own tags. A test can belong to more than one group.

| Tag | Purpose |
| --- | --- |
| `@smoke` | Quickly check essential flows such as signing in or adding an item to the cart. |
| `@regression` | Check that existing features still work after a change. |
| `@critical` | Identify scenarios where a failure would have a high business impact, such as checkout. |

#### test.only() and test.skip()

- Change `test()` to `test.only()` to run only the marked test. If you mark several tests, Playwright runs all of them.
- Change `test()` to `test.skip()` to skip that test.

> **Warning:** Remove `.only` when you finish debugging. Otherwise, the next run can pass even though the other tests never ran.

#### What does forbidOnly do?

When `forbidOnly` is enabled, Playwright stops with an error if it finds `test.only()` or `test.describe.only()`. This helps catch a forgotten `.only` before an incomplete run looks successful.

```js
forbidOnly: !!process.env.CI,
```

Here, `!!` converts the environment variable to a boolean. On your computer, `CI` is usually unset, so you can use `.only` while debugging. In continuous integration (CI), the automated build usually sets `CI` to a non-empty value, so Playwright rejects `.only`.

Official Playwright docs — [Command line](https://playwright.dev/docs/test-cli) · [Annotations](https://playwright.dev/docs/test-annotations) · [forbidOnly](https://playwright.dev/docs/api/class-testconfig#test-config-forbid-only)

### Check for flaky tests with repeated runs

A **flaky test** sometimes passes and sometimes fails without a code change. To check for this behavior, run the [slow login test](../tests/level2/flaky.spec.js) several times on Chromium.

```bash
npx playwright test flaky.spec.js --project=chromium --repeat-each=10 --retries=2 --no-deps
```

- `--repeat-each=10` runs the test 10 times, even if every run passes.
- `--retries=2` gives each failed run up to two extra attempts. It overrides the local retry setting for this command.
- `--no-deps` skips the setup project because this test signs in with its own user.

If one run fails on its first attempt and passes on retry, Playwright marks that run as **flaky**. If all three attempts fail, it marks the run as **failed**.

The test waits up to 10 seconds for the first product to appear. That wait happens within a single attempt. A retry runs the whole test again, including login.

---

## Debugging and reports

### Common test errors

| Error message | What it means |
| --- | --- |
| `Timeout` | Time ran out before the expected action or result happened. |
| `Strict mode violation` | The locator matched more than one element when the action required just one. |
| `Expected` vs. `Received` | The value the test expected was different from the value Playwright found. |

Official Playwright docs — [Timeouts](https://playwright.dev/docs/test-timeouts) · [Locator strictness](https://playwright.dev/docs/locators#strictness) · [Assertions](https://playwright.dev/docs/test-assertions)

### Run tests in UI Mode

Run this command from the project folder:

```bash
npx playwright test --ui
```

[UI Mode](https://playwright.dev/docs/test-ui-mode) lets you pick a test, run it, and inspect what happened at each step.

![Playwright UI Mode](../images/playwright-ui-mode.png)

### Debug a test step by step

| Situation | What to use |
| --- | --- |
| You're writing a new test | Use `--debug` to follow it from the start or `page.pause()` to stop at a specific point. |
| A test failed and you're unsure why | Add `await page.pause();` just before the step you suspect. |
| A test failed in GitHub Actions | Open the [trace](#debug-a-failed-test-with-trace-viewer) from the run's HTML report. |

#### Step Over

```bash
npx playwright test tests/login.spec.js --debug
```

In the Playwright Inspector, click **Step Over** to run one step and pause at the next. Watch what changes in the browser. Click **Resume** to continue.

![Step Over in the Playwright Inspector](../images/debug-stopover.png)

#### Pause at a specific step

Run `npx playwright test tests/login.spec.js --headed` to open the browser. In this example, Playwright pauses after you click Login, so you can inspect the URL before the next check.

```js
await page.getByTestId("login-button").click();
await page.pause();
await expect(page).toHaveURL(/inventory/);
```

![Playwright paused during the login test](../images/page-pause.png)

> **Before you commit**, remove `await page.pause();`. In headed mode, the test waits for someone to click **Resume**. This can stall a GitHub Actions run if it uses headed mode. This project runs headless by default.

Official Playwright docs — [Playwright Inspector](https://playwright.dev/docs/debug#playwright-inspector) · [page.pause()](https://playwright.dev/docs/api/class-page#page-pause)

### Screenshots and videos on failure

In [playwright.config.js](../playwright.config.js), these options go under `use`:

```js
screenshot: "only-on-failure",
video: "retain-on-failure",
```

- **Screenshot** takes a picture of the page only when the test fails.
- **Video** records every run but keeps only the recordings of failed runs.

Open the failed test in the HTML report. Check the screenshot to see where the test ended, or watch the video to see what led to the failure.

![Screenshot and video in the Playwright report for a failed test](../images/screenshot-video-failure.png)

Official Playwright docs — [Recording options](https://playwright.dev/docs/test-use-options#recording-options)

### Debug a failed test with Trace Viewer

```bash
npx playwright test --trace on
```

`--trace on` records every test, even if it passes. A trace lets you review each step and see what the page looked like at the time.

Open the HTML report with `npx playwright show-report` if it didn't open automatically. Select the failed test and click the thumbnail under **Traces**.

![The Traces section highlighted in the failed test report](../images/trace-on-1.png)

In **Trace Viewer**, select the red step under **Actions** and check **Errors**. Here, the test expected `Mochila`, but the page showed `Sauce Labs Backpack`.

![Trace Viewer showing the failed text check and the highlighted product name](../images/trace-on-2.png)

#### Find a trace in GitHub Actions

Open the workflow run and download `playwright-report` under **Artifacts**. Extract the ZIP, open the report and select the first retry of the failed test. This project records a trace on the first retry in CI.

Official Playwright docs — [Trace Viewer](https://playwright.dev/docs/trace-viewer-intro) · [GitHub Actions reports](https://playwright.dev/docs/ci-intro)

### Record a test with Codegen

Codegen turns your browser actions into Playwright test code. To record a login on SauceDemo, run this command from the project folder:

```bash
npx playwright codegen https://www.saucedemo.com/
```

1. Log in using the browser window. Watch the Playwright Inspector generate code as you type and click.
2. Use the toolbar to choose an assertion, then click the element you want to check.
3. Stop recording, copy the code into a `.spec.js` file, and remove any accidental clicks.

The [recorded login example](../tests/codegen.spec.js) checks that the page title is visible and that a product name contains `Backpack`. It also shows how Codegen can capture repeated clicks.

![Playwright Codegen recording example](../images/codegen-example.png)

Official Playwright docs — [Generate tests with the Playwright Inspector](https://playwright.dev/docs/codegen#generate-tests-with-the-playwright-inspector)

#### Pick Locator

**Pick Locator** shows you how to find a page element in your test.

1. In the Playwright Inspector, click **Record** to stop recording.
2. Click **Pick Locator** and hover over an element in the browser to preview its locator.
3. Click the element, then copy the locator from the Inspector into your test.

For example, picking the Login button might give you `getByRole('button', { name: 'Login' })`. Add `.click()` to press it.

Official Playwright docs — [Generating locators](https://playwright.dev/docs/codegen#generating-locators)
