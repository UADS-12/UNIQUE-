# UADS v1.4.17 — Mobile Money-first checkout guidance
Date: 2026-12-07
Project: Project 1 reference/testing website
Baseline: UADS_FIRST_RUN_CSV_UPGRADE_v1.4.16_2026-12-07.zip

## Delivered
- Customer payment step now recommends Mobile Money and instructs customers to select it on the Paystack hosted page only if it is available for the transaction.
- Existing Paystack hosted checkout and server-side payment verification remain authoritative. No payment channel is forced in the API request because the merchant's actual Mobile Money eligibility is not yet verified.
- UADS tells customers it does not receive or request Mobile Money PINs or OTPs.
- Customers are warned not to pay again if charged while the order status is uncertain; they should refresh payment status or contact support.
- Checkout navigation validates HTTPS and a Paystack hostname/subdomain before leaving UADS.

## Test evidence
- Focused Mobile Money checkout safety tests: 12/12 passed.
- Full static regression suite: result recorded after final build run.
- JavaScript syntax checks: passed.

## Limitations
- Actual Paystack merchant Mobile Money channel availability has not been verified.
- No live or sandbox transaction, signed webhook end-to-end test, browser interaction test or Render production test was performed.
- No payment secrets, merchant settings, customer data or production records were changed.
- GitHub and Render remain unchanged; this package is not deployed.

## Final regression run
- `npm run test:static`: **PASS** (complete configured static regression chain, including retained feature suites and 12 focused Mobile Money safety checks).
- `npm run test:sqlite`: SQLite schema/migration, delivery-dispute, local-backup integrity and isolated restore checks passed; chain stopped at `admin-security-test.js` because Express is not installed in this isolated workspace. Receipt/profit and guest-checkout runtime tests remain unrun in this attempt.
