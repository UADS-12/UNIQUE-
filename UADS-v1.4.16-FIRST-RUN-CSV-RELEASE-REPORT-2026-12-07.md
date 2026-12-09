# UADS v1.4.16 — First-run setup and CSV price import
Date: 2026-12-07
Project: Project 1 reference/testing website
Baseline: UADS_COMPRESSION_UPGRADE_v1.4.15_2026-12-07.zip

## Delivered
- Owner-authenticated setup checklist API and dashboard progress panel.
- Setup checks for active catalogue prices, support contact, public policy URLs, Paystack test-mode configuration, local/off-site backup and restore evidence, and delivery/supplier readiness.
- CSV template download and admin preview/confirm interface.
- MTN, TELECEL and AT price import using required columns `network,gb,price,active` and optional `code,description`.
- 8 KB and 100-row limits; strict headers, network/GB/price/active/code validation and duplicate detection.
- Preview performs no writes. Import requires the SHA-256 digest of the exact previewed CSV and applies rows in one immediate SQLite transaction with rollback on any failed write.
- Existing MTN stock and price alert workflows are triggered for qualifying rows. Agent-specific prices are not changed.

## Test evidence
- CSV parser and validation: 10/10 passed.
- SQLite transaction, upsert and rollback: 4/4 passed.
- Setup route/UI static checks: 13/13 passed.
- JavaScript syntax checks: passed.
- Full static regression suite: result recorded in final build report after execution.

## Limitations
- Authenticated Express HTTP integration, browser file selection/preview, live notification behavior and Render runtime have not been verified in this isolated workspace.
- No production CSV was imported and no customer prices were changed.
- Checklist progress is configuration evidence, not a substitute for a real Paystack sandbox payment/webhook test, backup restore drill or supplier delivery test.
- GitHub and Render are unchanged. This package is not deployed.

## Final regression run
- `npm run test:static`: **PASS** (the complete configured static regression chain, including all retained feature suites).
- `npm run test:sqlite`: schema/migration, delivery-dispute, local-backup integrity and isolated restore checks passed; the chain then stopped at `admin-security-test.js` because Express is not installed in this isolated workspace. `receipt-profit-test.js` and `guest-checkout-test.js` therefore remain unrun in this attempt.
