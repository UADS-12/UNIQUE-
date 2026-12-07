# UADS v1.4.11 Runtime Verification Record

Date: 2026-12-07  
Reference ZIP: `UADS_2026-12-06_WEBHOOK_TEST_HARDENING_v1.4.11.zip`  
Reference GitHub main commit: `124a7ab1ad13dc736ea58e3d55bb4b58f40b8c61`

## Exact ZIP: local verification

- Full `npm run test:static`: PASSED (command completed with exit code 0) against the extracted v1.4.11 ZIP.
- SQLite schema/migration smoke test: PASSED.
- Delivery-dispute SQL test: PASSED.
- SQLite backup integrity test: PASSED.
- Isolated backup/restore drill: PASSED.
- Admin security, receipt/profit, and guest-checkout HTTP integration tests: BLOCKED locally because the npm registry lookup returned DNS error `EAI_AGAIN`; Express and bcryptjs could not be installed.
- The exact v1.4.11 ZIP has not yet completed the full runtime suite.

## GitHub Actions: repository verification (separate source)

- GitHub Actions run: https://github.com/UADS-12/UNIQUE-/actions/runs/47726550409
- Result: PASSED. Dependency installation, full static/webhook tests, SQLite schema/dispute/backup tests, admin security and 2FA tests, receipt/profit tests, and guest-checkout HTTP integration tests completed successfully.
- Important scope distinction: that workflow checked out GitHub `main` at commit `124a7ab1`. Its root `package.json` reports version `1.3.9`, while the saved ZIP's root `package.json` reports `1.4.11`. The root lockfiles and key source files also have different Git blob hashes. Therefore this successful CI run verifies the repository commit, not the exact v1.4.11 ZIP.

## Deployment and integration boundaries

- Reference Render service remains on the Free plan.
- PR #4 is documentation-only and remains open/unmerged; it does not deploy to Render.
- No DataPlug purchase or supplier-wallet spend was made.
- Automatic supplier delivery remains disabled.
- No exposed webhook secret is reused.
- Live DataPlug webhook registration, Paystack checkout, and live OpenAI API usage remain unverified.
- Render Free local SQLite persistence and off-server restore remain separate production-readiness blockers.

## Next verification

Reconcile the source/version difference and run the full locked-dependency runtime suite against the exact v1.4.11 ZIP before treating that ZIP as fully verified. Do not merge this documentation PR or deploy the ZIP until the source relationship is understood and the user confirms the next deployment step.
