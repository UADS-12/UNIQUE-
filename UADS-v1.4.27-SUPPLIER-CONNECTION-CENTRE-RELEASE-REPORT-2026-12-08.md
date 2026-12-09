# UADS v1.4.27 — Supplier Connection Centre

## Baseline
- Source: `UADS_SIX_PRIORITY_FEATURES_v1.4.26_2026-12-08.zip` from `/UADS/UPGRADES/`.
- Baseline SHA-256: `20f74f309ab228dca4fc5a020bef68edd81d6f42d2528f9a69a3a4bd729f41cf`.
- Release scope: add a multi-supplier administration and mapping foundation without changing the existing DATAPLUG delivery adapter or refund controls.

## Implemented
- Admin-only supplier directory with create, edit, pause/status update and archive lifecycle.
- Supplier metadata: supported networks, service type, contacts, HTTPS website, official API documentation URL, API base URL, notes and last test result.
- Credential references use `UADS_...` environment variable names only. Secret values are not stored in SQLite or sent to the browser.
- Admin-only supplier product mappings for MTN, Telecel and AT, including supplier SKU, optional wholesale cost in GHS and retail/gross-margin comparison when a retail price exists.
- Read-only connection test for the existing DATAPLUG adapter only.
- Unknown suppliers cannot be probed using arbitrary URLs; they require a supplier-specific reviewed adapter and API contract first.
- Supplier performance summary endpoint from recorded supplier attempts.
- Existing DATAPLUG dispatch behaviour, manual fallback, order reconciliation and 13-hour refund lock remain unchanged.

## Explicitly not implemented / not proven
- No new supplier API adapter beyond the existing DATAPLUG adapter.
- No automatic multi-supplier routing, backup failover or live purchase from a newly added supplier.
- No live supplier connection test performed; credentials and account status remain unverified.
- No browser/mobile end-to-end test or production deployment.
- No GitHub push or Render deployment.

## Verification
- `node --check server.js` passed.
- Existing DATAPLUG bridge tests: 17/17 passed.
- Supplier documentation conformance: 11/11 passed.
- Supplier readiness and failover safety: 14/14 passed.
- Supplier readiness UI: 8/8 passed.
- 13-hour refund threshold tests: 9/9 passed.
- 13-hour refund/delivery lock tests: 11/11 passed.
- Launch audit regression checks: 9/9 passed.
- New supplier directory tests: 18/18 passed.
- New supplier directory SQLite schema/mapping smoke test: 5/5 passed.
- Full static suite: 642 PASS markers, zero failures, exit code 0.
- Full runtime tests remain blocked because `express` and `bcryptjs` are not installed in the working environment; package installation was not substituted with mocks.

## Release status
Prepared ZIP only. Not production-cleared. Existing live deployment was not changed.
