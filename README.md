# Playwright CRM Automation Framework

![CI](https://github.com/shashikarbari-byte/playwright-crm-automation/actions/workflows/ci.yml/badge.svg)

UI and API test automation for a CRM application, built with **Playwright and TypeScript**.
The CRM under test is a small in-memory app in `app/`, written for this project, so the tests do not
depend on a third-party demo site. Playwright starts it automatically.

## What is covered

47 test cases: 26 API and 21 UI (the UI suite is configured for Chromium, Firefox and WebKit).

| Area | Scenarios |
|---|---|
| Authentication | sign in and log out, rejected sign-ins, role-based Delete button |
| Contacts | add, change stage, delete, search and filter, form validation |
| Contacts API | CRUD, search, validation, duplicate email |
| Authorization | role and action matrix, forged tokens on every protected endpoint |
| Contract | strict Zod schemas for login, contacts, stats and errors |
| Resilience | failed save, stale search response, expired session, request payload |
| Accessibility | axe WCAG 2.1 A/AA scan, ARIA snapshot of the sign-in form |
| Security | stored markup is shown as text and does not run |

## Design decisions

| Decision | Why |
|---|---|
| Worker-scoped login tokens | one API login per worker instead of one per test |
| `seedContact` fixture with teardown | data is removed even when a test fails |
| Strict schemas | an unexpected response field fails the build, which catches data leaks |
| Holding a response with `page.route` | reproduces a race condition every time, without sleeps |
| Permission matrix | a new rule is one new row |
| Blob reports merged in CI | parallel jobs produce a single HTML report |
| Custom reporter | flaky and slowest tests appear in the job summary |

## Run it

Requires Node.js 20 or newer.

```bash
npm ci
npx playwright install
npm test                 # everything
npm run test:api         # API only
npm run test:smoke       # critical path
npm run test:a11y        # accessibility
npm run test:security    # security checks
npm run lint             # ESLint with Playwright rules
npm run test:headed      # watch in Chromium
npm run report           # open the HTML report
npm start                # open the CRM at http://localhost:3100
```

Demo logins (fake, local only) are in `test-data/users.json`.

## CI

GitHub Actions runs a type check and lint, then the `api`, `chromium`, `firefox` and `webkit` jobs in
parallel, and merges their results into one HTML report. It runs on push, pull request and nightly.

## Docker

```bash
docker build -t crm-tests .
docker run --rm crm-tests
```

## Limitations

The bundled CRM keeps data in memory and uses simplified authentication. It is a practice target, not
a production application.
