# Playwright CRM Automation Framework

![CI](https://github.com/shashikarbari-byte/playwright-crm-automation/actions/workflows/ci.yml/badge.svg)

UI and API test automation for a CRM application, built with **Playwright and TypeScript**.
The CRM under test is a small in-memory app in `app/`, written for this project, so the tests do not
depend on a third-party demo site. Playwright starts it automatically.

## What is covered

24 test cases: 14 UI (run in Chromium, Firefox and WebKit) and 10 API.

| Area | Scenarios |
|---|---|
| Authentication | sign in and log out, rejected sign-ins, role-based Delete button |
| Contacts | add, change stage, delete, search and filter, form validation |
| Dashboard | figures rendered from a mocked stats API, empty state |
| Contacts API | create, read, update, delete, search, validation, duplicate email, 401 and 403 |

## Design

- **Page Object Model** in `pages/` and an **API client** in `api/`.
- **Custom fixtures** inject page objects and a signed-in API client.
- **Saved login state**: a setup project signs in once and UI tests reuse the session.
- **API seeding**: UI tests create their data through the API, then verify it in the browser.
- **Unique test data** from a factory, so tests run in parallel without clashing.
- **Network mocking** with `page.route` for dashboard and empty-state checks.
- **Tags**: `@smoke` and `@regression`.

## Run it

Requires Node.js 20 or newer.

```bash
npm ci
npx playwright install
npm test                 # everything
npm run test:api         # API only
npm run test:smoke       # critical path
npm run test:headed      # watch in Chromium
npm run report           # open the HTML report
npm start                # open the CRM at http://localhost:3100
```

Demo logins (fake, local only) are in `test-data/users.json`.

## CI

GitHub Actions runs a type check and the tests for `api`, `chromium`, `firefox` and `webkit` on every
push and pull request, and uploads the HTML report and traces.

## Limitations

The bundled CRM keeps data in memory and uses simplified authentication. It is a practice target, not
a production application.
