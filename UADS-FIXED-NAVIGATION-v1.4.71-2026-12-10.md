# UADS Fixed Navigation — v1.4.71

Release: v1.4.71  
Date: 2026-12-10

## Purpose

Keep the header and menu visible while the page scrolls, so administrators, agents and agent storefront visitors can always reach navigation.

## Change

Sticky (fixed) header and navigation styling was added to three pages:

- `public/app.html` — administrator navigation stays accessible while scrolling.
- `public/agent-dashboard.html` — persistent agent header and navigation.
- `public/agent-store.html` — agent storefront header stays visible while scrolling.

## Package clean-up in this release

- `package.json` and `package-lock.json` are now version 1.4.71. Before this clean-up they still said 1.4.69 while the three pages above already carried v1.4.71 changes.
- Version checks in the test files were updated from 1.4.69 to 1.4.71.
- The three changed pages had no matching checksums, so `source-manifest-test.js` failed. A new source manifest (`UADS-SOURCE-MANIFEST-v1.4.71-2026-12-10.sha256`) and a new `CHECKSUMS.sha256` were generated from the final files.
- There is no separate v1.4.70 release in this package. The version number goes straight from 1.4.69 to 1.4.71.

## Verification in this workspace

- ZIP integrity test passed.
- `node --check` passed for every `.js` file.
- Static suite (`npm run test:static`): all tests pass, including the navigation tests, `release-docs-test.js` and `source-manifest-test.js`.
- SQLite suite (`npm run test:sqlite`): the tests that do not need Express pass. `admin-security-test.js`, `business-withdrawal-test.js`, `receipt-profit-test.js` and `guest-checkout-test.js` are BLOCKED because Express and bcryptjs are not installed here and the npm registry cannot be reached. They are not reported as passed.

## Important limits

No live Paystack, supplier, bank, refund or withdrawal operation was performed. This release is not deployed. After `npm ci` in an environment with internet access, run `npm test` to confirm the four blocked SQLite tests.
