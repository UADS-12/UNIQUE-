# Release comparison — v1.4.4 to v1.4.5

## Baseline and preservation
- Baseline: `UADS_2026-12-06_SUPPLIER_DOC_CONFORMANCE_v1.4.4.zip`.
- New package: `UADS_2026-12-06_OPENAI_LIVE_TEST_GUARD_v1.4.5.zip`.
- Built directly from v1.4.4; all prior features and files preserved.
- Previous ZIP entries: 100; new ZIP entries: 102.
- Added files: 2 (`OPENAI-INTEGRATION-REVIEW-2026-12-06.md`, `RELEASE-COMPARISON-v1.4.4-to-v1.4.5.md`).
- Removed files: 0.
- Modified existing files: 14 (OpenAI source/tests, admin UI/server, package metadata, README/integration/release/audit reports and release-doc test).

## Changes
- Updated OpenAI token parameter from deprecated `max_tokens` to `max_completion_tokens`.
- Added token usage extraction when provider usage is present.
- Added authenticated/rate-limited admin live API test endpoint and explicit UI confirmation before a billable test request.
- Corrected AI status copy: API key presence is not represented as a successful connection.
- Added customer/admin privacy warnings about sending text to OpenAI and avoiding personal/secret data.
- Added OpenAI integration review, audit addendum and predeployment notes.

## Targeted verification
- OpenAI assistant mocked tests: 7/7 PASS.
- OpenAI integration static checks: 13/13 PASS.
- JavaScript syntax checks: PASS.
- Full static suite: 419 PASS output lines, zero FAIL lines. Release documentation: 13/13 PASS. SQLite schema/migration, dispute SQL, backup smoke and isolated restore drill passed; runtime suite then stopped at Express-dependent `admin-security-test.js` because Express is missing.

## Explicitly not performed
- Runtime HTTP tests after the missing Express dependency were not reached.
- No real OpenAI API request, key validation, billing/usage check or production log review.
- No supplier live request/purchase, Paystack transaction, notification delivery or Render deployment.

**Status: SOURCE PACKAGE ONLY — NOT CLEARED FOR PRODUCTION.**
