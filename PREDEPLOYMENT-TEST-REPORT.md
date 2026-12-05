# UADS pre-deployment test report — v1.3.9 (5 December 2026)

## Latest verification
- `npm run test:static`: PASS, 382 PASS output lines; includes release-docs (8/8), role-gate (5/5), and administrator route guard (2/2).
- Administrator route inventory: 81 route declarations inspected. All endpoints except the dedicated rate-limited login endpoint use the authenticated administrator middleware.
- `node --check server.js`: PASS.
- `npm run test:sqlite`: PARTIAL PASS — schema/migration, dispute SQL, SQLite backup integrity and isolated restore drill pass; suite then stops at `admin-security-test.js` because `express` is not installed (`MODULE_NOT_FOUND`). Tests after that point are not verified.
- `npm ci --ignore-scripts --no-audit --no-fund`: previously timed out; dependencies are not available in this environment.

## Not tested / not cleared
- Full runtime HTTP/API suite, role authorization runtime tests, browser/mobile E2E.
- Paystack sandbox checkout/webhook/refund and reconciliation.
- Supplier account/API/wallet, live delivery and SIM eligibility checks.
- Off-server encrypted backup and deployed production restore.
- Render deployment and production smoke tests.

This release is a source-code verification package, not a production-cleared deployment. Keep real payments and automated fulfillment disabled until the relevant tests and approvals are complete.

---

## v1.3.8 audit/release-docs verification — 5 December 2026
- `node release-docs-test.js`: PASS (package and lockfile versions, README/report labels and 13-hour policy consistency).
- Full `npm run test:static`: PASS; all static groups completed, including delivery lifecycle 19/19, refund/delivery lock 11/11 and 13-hour policy 9/9.
- SQLite schema/migration, delivery-dispute SQL, backup smoke and isolated restore drill: PASS.
- `npm test` remains incomplete: `admin-security-test.js` cannot load `express` (`MODULE_NOT_FOUND`). Offline npm installation failed because required packages are not cached; a network install attempt also failed in this isolated environment. Express-dependent runtime tests were not reached.
- ZIP integrity and SHA-256 manifest: PASS.
- No HTTP server, browser/mobile E2E, Paystack sandbox, supplier purchase/delivery, refund payout, external messaging or production deployment was performed.

# UADS Pre-Deployment Test Report — 5 December 2026

## v1.3.5 automatic-refund delivery lock update
- `node --check server.js`: PASS.
- `node automatic-refund-delivery-lock-test.js`: 10/10 PASS.
- `node automatic-refund-13-hour-test.js`: run as part of cumulative static suite.
- Complete `npm run test:static`: PASS, including the 13-hour refund checks (9/9) and delivery-lock checks (10/10).
- SQLite integration schema/migration, delivery-dispute SQL, backup smoke and isolated backup/restore drill: all PASS.
- Not tested: Express-dependent runtime API/database flows, provider-side supplier cancellation, live Paystack refund, production deployment.

# UADS Pre-Deployment Test Report — 5 December 2026

**Baseline:** `UADS_2026-12-05_PREDEPLOYMENT_TESTED.zip` (the merged guest-checkout + agent-withdrawal package)  
**Package version:** 1.2.8  
**Environment:** Node.js v22.16.0, npm 10.9.2, isolated local test workspace  
**Deployment status:** Not deployed by this test run.

## Results

### Passed
- ZIP archive integrity: `ZipFile.testzip()` returned no corrupt entry.
- SHA-256 manifest verification: every file listed in `CHECKSUMS.sha256` matched before this report was added.
- Full `npm run test:static` after the WhatsApp placement update: passed. 26 reported test groups, 326/326 reported assertions/checks passed in the latest static run; the WhatsApp channel placement test now passes 8/8 after the agent-storefront addition. Includes JavaScript syntax checks, guest checkout static checks (13/13), agent withdrawal static checks (11/11), payment/webhook checks, supplier adapter mocks and integration static checks.
- SQLite integration schema/migration smoke test: passed.
- SQLite delivery-dispute test: passed.
- SQLite backup smoke test: passed.
- Isolated SQLite backup/restore drill: passed; integrity, core records, settings and foreign keys verified.
- Node runtime satisfies the package engine requirement (`>=22.13`).

### Blocked / not run
- `npm test` did not complete. Its static phase passed, then the SQLite phase stopped at `admin-security-test.js` with `MODULE_NOT_FOUND: express`.
- `npm ci --ignore-scripts --no-audit --no-fund` was attempted again after the WhatsApp update and timed out in this isolated environment. Dependencies therefore remain unavailable; Express-dependent admin authentication, receipt/profit and guest checkout HTTP runtime tests were not executed.
- Real browser/mobile end-to-end tests were not run in this environment.
- No real Paystack test transaction or refund was made; no production payment credentials were used.
- No supplier account/API request, webhook registration, wallet debit, data purchase or delivery was made.
- No actual MoMo payout, email/SMS delivery, live OpenAI API request or Render deployment was performed.
- No off-server backup/restore was tested.

## Release assessment

**Not cleared for production launch.** Static checks and isolated SQLite checks are positive, but runtime HTTP/authentication/guest checkout flows and external integrations remain unverified. Keep Paystack in test mode, do not enable real supplier purchases or automatic delivery, and do not accept live customer payments until the blocked runtime tests and controlled external sandbox checks are completed.

## Next required actions
1. In a normal Node.js 22.13+ environment with npm registry access, run `npm ci` and then `npm test`.
2. Resolve any failures in admin security, receipt/profit and guest checkout runtime tests.
3. Run browser/mobile tests for customer guest checkout, agent storefront checkout, agent login/wallet/withdrawal, and admin withdrawal review.
4. Use Paystack test mode to verify initialization, redirect, server verification, webhook signature, idempotency and refund-state reconciliation.
5. Verify supplier credentials and webhook setup without submitting a paid purchase until separately authorised; confirm the provider's sandbox/low-value test process first.
6. Complete off-server backup recovery, production environment preflight and post-deployment smoke tests before launch.

No test in this report should be interpreted as proof of a live deployment or a completed customer data delivery.


## Follow-up — WhatsApp channel placement (5 December 2026)

- Confirmed the official channel link was already present in the homepage help section.
- Added the same official link to the public footer, customer Notifications view and customer Support view.
- Added an explicit note that the channel is for one-way public announcements, not private support; support tickets remain the route for order/refund/account issues.
- Added a six-check regression test for these placements.
- The link opens the channel only; it does not connect WhatsApp messaging or deliver order notifications.


## Follow-up — Agent storefront WhatsApp announcement placement (5 December 2026)

- Added the official UADS WhatsApp Channel link to the agent storefront navigation and store introduction.
- Clarified that the channel is for public service updates and is not a private support chat; order/payment problems should use UADS customer support.
- Expanded `whatsapp-channel-placement-test.js` from 6 to 8 checks to cover agent storefront placement and wording. The full `npm run test:static` suite passed after this update (326/326 reported checks).
- This is a website link only; it does not enable automated WhatsApp messages or order notifications.


## v1.2.9 incremental verification — 5 December 2026
- `node --check server.js`: passed.
- Inline JavaScript syntax checks for `public/app.html`, `public/index.html`, and `public/agent-dashboard.html` (scripts extracted to temporary `.js` files): passed.
- Saved-number static checks: 5/5 passed.
- Recent-purchase privacy/static checks: 5/5 passed.
- Agent-flyer static checks: 5/5 passed.
- Existing supplier failover, external SMS/WhatsApp delivery, and scheduled phone reports remain unconnected; see `UPGRADE-LOG.md`.
- Full suite status is recorded after the package-level static run below.
- Final `npm run test:static`: **342/342 reported assertions passed** after the one-tap saved-recipient checkout option was added.
- Re-ran SQLite schema/migration, delivery-dispute, backup smoke and isolated backup/restore drill: all passed.
- Re-ran `npm test`: static phase passed; SQLite phase stopped at `admin-security-test.js` because `express` is unavailable (`MODULE_NOT_FOUND`). Express-dependent runtime tests remain unexecuted.

## v1.3.0 supplier-readiness update — 5 December 2026

- Added persistent supplier attempt audit history and admin-only supplier readiness/attempt endpoints.
- Added an admin-triggered low-balance check that creates a system alert only when a numeric GHS balance and positive configured threshold are both present.
- Confirmed backup supplier is explicitly reported as not configured; automatic failover is disabled. Ambiguous primary submission outcomes remain in manual reconciliation and are never blindly sent to another supplier.
- Static regression suite: 371/371 reported assertions passed, including supplier-readiness safety checks 14/14 and supplier admin UI checks 8/8.
- SQLite schema/migration, dispute, backup and restore tests passed.
- Full SQLite/runtime test phase remains blocked because Express is unavailable (`MODULE_NOT_FOUND`). No live supplier, payment, messaging or deployment tests were performed.
- Admin supplier readiness panel is now connected to the new readiness/attempt endpoints and exposes the guarded low-balance check. Its UI regression test passed 8/8.
- Final static suite after the admin UI integration: **371/371** reported assertions passed. Inline JavaScript extracted from `public/app.html` passed `node --check`.

## v1.3.1 incremental check — 5 December 2026
- Added admin-only best-seller analytics; only paid and delivered orders are included, filtered by delivery date.
- `node --check server.js`: passed.
- `best-sellers-report-test.js`: 5/5 passed.
- Full `npm run test:static`: passed after addition.
- No live external services or production deployment tested.


## v1.3.2 verification — 5 December 2026
- `node --check server.js`: passed.
- `agent-withdrawal-static-test.js`: 14/14 passed, including immediate-transaction protection, in-transaction status recheck and final-state verification.
- Full `npm run test:static`: passed (all commands completed with exit code 0; 338 PASS/assertion lines were emitted by the combined suite).
- `npm run test:sqlite`: blocked at `admin-security-test.js` because the isolated environment does not contain the `express` dependency (`MODULE_NOT_FOUND`); remaining Express-dependent SQLite/runtime tests were not reached.
- No Express-backed HTTP concurrency test, live mobile-money payout or production deployment is claimed.


## 5 December 2026 — v1.3.3 agent information retrieval and reporting

### Implemented
- Added an administrator-authenticated agent detail endpoint that returns the selected agent profile, order performance, verified paid sales, delivered earnings, withdrawal totals, recent attributed orders and recent withdrawal records. It deliberately excludes password hashes.
- Added a **View full agent report** action to each existing agent card in the admin portal.
- Improved the agent list loading path so a failed API request is shown as an explicit retrieval error rather than being mistaken for an empty agent list.

### Verification
- `node --check server.js`: passed.
- Extracted inline script from `public/app.html` and ran `node --check`: passed.
- `admin-agent-report-test.js`: 10/10 passed.
- `agent-withdrawal-static-test.js`: 14/14 passed.
- `agent-portal-static-test.js`: passed.
- Full `npm run test:static`: passed; 347 PASS/assertion lines were emitted.
- Express-dependent runtime/database tests were not run because Express is unavailable in this isolated environment. No live records were queried and no deployment was performed.

### Admin usage
Open the private admin portal, go to **Agents**, find the agent, and select **View full agent report**. If the list itself cannot load, the page now displays the retrieval error instead of showing a misleading empty list.

## v1.3.6 delivery lifecycle consistency — 5 December 2026
- `npm run test:static`: PASS; 367 PASS assertions emitted, including delivery lifecycle consistency 19/19 and automatic refund/delivery lock 11/11.
- `npm run test:sqlite`: partial PASS for integration schema, delivery dispute SQLite, backup smoke test and backup restore drill; then BLOCKED at `admin-security-test.js` because `express` is missing. Remaining Express-dependent tests did not run.
- No production deployment, live supplier delivery or Paystack refund was performed.

## v1.3.8 verification addendum — 5 December 2026

- `node --check server.js`: PASS.
- `node admin-role-gate-static-test.js`: PASS (5/5).
- `node release-docs-test.js`: PASS (8/8).
- `npm run test:static`: PASS (all bundled static checks).
- Runtime administrator authorization test: NOT RUN; Express dependency unavailable after npm installation timed out.
- Production deployment, Paystack sandbox, supplier and browser/mobile E2E: NOT RUN.
