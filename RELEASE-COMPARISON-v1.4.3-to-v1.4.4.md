# Release comparison — v1.4.3 to v1.4.4

## Baseline and preservation
- Baseline: `UADS_2026-12-06_SUPPLIER_CONTRACT_GUARD_v1.4.3.zip`.
- New package: `UADS_2026-12-06_SUPPLIER_DOC_CONFORMANCE_v1.4.4.zip`.
- Built directly from v1.4.3; existing features and source files preserved.
- Previous ZIP entries: 98; new ZIP entries: 100.
- Added files: 2 (`RELEASE-COMPARISON-v1.4.3-to-v1.4.4.md`, `supplier-contract-doc-conformance-test.js`).
- Removed files: 0.
- Modified existing files: 12 (implementation/predeployment/audit/readme/identity/upgrade reports, package metadata, admin UI, release-doc test, server and supplier bridge).

## Changes
- Reconciled supplier status against the owner-supplied `justbuy-api-docs-all.txt` and earlier user acceptance of JUSTBUY/DATAPLUG.
- Corrected report, README, admin API status and supplier panel wording: the API base and documented core endpoints are supported by supplied docs; account credentials, wallet, webhook and live delivery remain untested.
- Retained default-off `DATAPLUG_API_CONTRACT_VERIFIED` owner acknowledgement and separate default-off automatic delivery switch.
- Added `supplier-contract-doc-conformance-test.js` and included it in `npm run test:static`.
- Updated release version, implementation report, audit addendum, predeployment report, upgrade log and checksum manifest.

## Verification
- Static suite: 412 PASS output lines, zero FAIL lines.
- Release documentation: 11/11.
- Supplier bridge: 17/17.
- Supplier documentation conformance: 11/11.
- Deployment preflight: 19/19.
- SQLite schema/migration: PASS.
- Dispute SQL: PASS.
- SQLite backup smoke: PASS.
- Isolated SQLite restore drill: PASS.
- Full SQLite/runtime suite blocked at Express-dependent `admin-security-test.js` because `express` is not installed. `npm ci` timed out; offline install lacks cached `wrappy@1.0.2`.

## Explicitly not performed
- No supplier account read-only API call, wallet check, webhook registration/test or purchase.
- No Paystack sandbox transaction, OpenAI end-to-end API call, outbound notification, Render deployment or production smoke test.
- No live supplier or payment credentials were used.

**Status: SOURCE PACKAGE ONLY — NOT CLEARED FOR PRODUCTION.**
