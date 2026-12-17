# Playwright E2E Lab

[![Playwright Tests](https://github.com/laisescorcio/playwright-e2e-lab/actions/workflows/playwright.yml/badge.svg)](https://github.com/laisescorcio/playwright-e2e-lab/actions/workflows/playwright.yml)

I built this project while learning end-to-end testing with Playwright. It uses SauceDemo to practise login and checkout, with separate exercises for API requests, network mocks and visual comparisons.

## Tests in this repo

- [Login](tests/login.spec.js) checks that a valid user reaches the products page and that a locked-out user sees an error.
- [Checkout](tests/purchase.spec.js) adds a backpack to the cart, fills in the checkout form and checks the order confirmation.
- [Other exercises](tests/) cover [API requests](tests/api.spec.js), [network mocking](tests/level2/mock.spec.js) and [visual comparisons](tests/level2/visual.spec.js).

## What I noted down

- An assertion makes the expected result explicit. Playwright's auto-waiting and retrying assertions let the test wait for a condition without a fixed pause.
- Page Objects and fixtures give tests a way to reuse common interactions and setup. Data-driven tests apply the same check to multiple inputs.
- `storageState` lets the checkout test start signed in. `test.step()` gives each stage of the purchase a name in the report.
- The Inspector and Trace Viewer help investigate failures. The [GitHub Actions workflow](.github/workflows/playwright.yml) runs the suite and uploads the HTML report.

I kept the commands, code examples and screenshots in [my Playwright notes](docs/playwright-notes.md). There's also a [cheat sheet (PDF)](images/playwright-cheat-sheet.pdf).

## Run locally

Install the dependencies and browsers.

```bash
npm ci
npx playwright install
```

Copy [`.env.example`](.env.example) to `.env` and fill in the SauceDemo test credentials. To run the login and checkout tests on Chromium, then open the HTML report, use the commands below.

```bash
npx playwright test login.spec.js purchase.spec.js --project=chromium
npx playwright show-report
```
