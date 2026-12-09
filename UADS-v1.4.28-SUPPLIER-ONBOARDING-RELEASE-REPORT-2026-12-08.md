# UADS v1.4.28 — Supplier API Onboarding Pack

## Baseline
- Source: prepared UADS Supplier Connection Centre v1.4.27 package.
- Scope: make it easier to collect official supplier API information without exposing credentials or enabling unreviewed API calls.

## Implemented
- Added an admin-facing supplier API onboarding checklist and copy-ready supplier request message.
- Added `SUPPLIER-API-ONBOARDING-PACK.md` with the technical contract, security, sandbox, commercial and acceptance requirements.
- Added a focused UI/document regression test and included it in the static test suite.
- Bumped package and lockfile version to 1.4.28.

## Not implemented / not proven
- No new supplier adapter or provider API has been created; no supplier was selected or supplied with official documentation.
- No credentials, wallet, catalogue, live purchase, webhook or external message was tested.
- No deployment, GitHub push or production configuration was performed.

## Verification results
- Full static suite: 644 PASS markers, 0 FAIL markers, exit code 0.
- Supplier onboarding UI/document test: 18/18 passed.
- Supplier directory tests: 18/18 passed; SQLite mapping smoke test: 5/5 passed.
- DATAPLUG bridge tests: 17/17 passed; supplier documentation conformance: 11/11 passed.
- Supplier readiness/failover safety: 14/14 passed; readiness UI: 8/8 passed.
- 13-hour refund threshold: 9/9 passed; supplier/refund delivery lock: 11/11 passed.
- `node --check server.js` passed.
- SQLite suite passed schema, integration, growth, disputes, backup and restore stages, then stopped at `admin-security-test.js` because `express` is not installed in the working environment.

## Acceptance
A new supplier remains disconnected until UADS reviews the provider identity and official API contract, builds a dedicated adapter, verifies sandbox behaviour and obtains explicit approval for a controlled live test.
