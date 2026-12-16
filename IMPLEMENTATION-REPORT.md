## v1.4.0 portal usability and competitor benchmark — 6 December 2026

### Implemented in source
- Replaced the flat administrator navigation strip with three expandable groups: Business & Platform Management; Orders & Financial Management; Support, Security & System Management. All 22 existing admin section links are retained.
- Added three expandable agent portal groups: My Storefront & Products; Sales & Earnings; Customers & Support. Navigation destinations point to real dashboard sections. The customer-help panel does not expose private customer records and links to the existing UADS Help Centre.
- Reintroduced a restrained pink accent alongside green and orange across the account/admin, agent dashboard, agent storefront and homepage design. Updated dark-theme surfaces to stay aligned with the green theme.
- Decorated homepage and agent storefront bundle cards with consistent borders, network labels, price hierarchy and mobile-friendly actions.
- Added `COMPETITOR-BENCHMARK-2026-12-06.md`, covering public feature claims from 11 Ghanaian data/service platforms and mapping them to UADS priorities and gaps.
- Added portal-navigation regression tests and updated theme/agent portal tests for the approved green/orange/pink palette.

### Real examples in the source
- `public/app.html`: administrator nav now contains exactly three `<details>` groups and retains all 22 section destinations.
- `public/agent-dashboard.html`: three grouped navigation panels jump to storefront, sales, earnings, price management and help content.
- `public/index.html`: bundle cards use the `bundle-card` and `network-chip` styles.
- `public/agent-store.html`: storefront cards use `bundle-network` and `bundle-price` styles.

### Verification
- Inline JavaScript syntax compilation for all four edited HTML pages: passed.
- Portal navigation static regression: 7/7 passed.
- Theme regression: 9/9 expected after update (see full test output).
- Agent portal regression: updated checks for palette and grouped navigation.
- Full static suite must be rerun and the exact final count recorded before release packaging.
- Full `npm test` is still blocked because `express` is unavailable in the isolated environment; the attempted dependency install did not complete. Do not interpret this as a code test pass.

### Explicit limitations and open defects
- Official MTN, Telecel and AT logo files are not yet included. Cards are decorated but still use text network labels; authentic logos require verified source files and usage checks.
- Agent storefront ordering is currently MTN-only. The server rejects agent Telecel/AT orders and the agent price table is keyed only by agent and bundle size. Supporting all networks requires a migration to network-aware agent price records, corresponding admin/agent UI changes, and order/earnings regression tests. It is not safe to claim complete agent multi-network support yet.
- Competitor benchmark records public claims, not independent end-to-end testing of competitor services.
- No live Paystack, DATAPLUG or OpenAI credentials were used. No external provider was connected or live-tested.
- No Render deployment, production browser test, real payment, data delivery or refund was performed.

## UADS Implementation Report — 6 December 2026 (v1.4.5)

## 6 December 2026 — v1.4.5 OpenAI API connection verification controls
- Updated the OpenAI Chat Completions request from deprecated `max_tokens` to `max_completion_tokens`.
- Added provider token-usage extraction for requests that return usage details.
- Added an admin-authenticated, rate-limited live API test endpoint and an explicit confirmation button warning that the request may use API credits.
- Changed AI status wording so a configured key is not represented as a successful live connection.
- Added customer/admin notices explaining what text is sent to OpenAI and warning against entering private/customer details.
- OpenAI mock tests passed (7/7); integration static checks passed (13/13). These do not prove a real API key, billing availability or production connection.
- OpenAI's current API reference still documents Chat Completions, recommends Responses for new projects, and marks `max_tokens` deprecated in favour of `max_completion_tokens`.
- No real API request was made; no key or billing status was available to test.

## 6 December 2026 — v1.4.4 supplier documentation conformance review
- Reconciled the supplier status with the owner-supplied `justbuy-api-docs-all.txt` Library document and prior owner acceptance of JUSTBUY/DATAPLUG. The supplied Cheap Data API manual explicitly documents `https://api.dataplug.store/functions/v1`, Bearer authentication, package/balance/purchase/order tracking endpoints and signed webhooks.
- Corrected the admin portal, API status payload, README and supplier report: API documentation is supplied and reviewed; supplier account, credentials, wallet, webhook and live delivery remain unconnected/unverified.
- Kept `DATAPLUG_API_CONTRACT_VERIFIED=false` by default as an owner acknowledgement gate, not a claim of live verification. Automatic supplier delivery remains separately disabled.
- Added `supplier-contract-doc-conformance-test.js` to check documented API host, endpoints, authentication, HMAC handling, DPK separation and truthful admin status labels.
- The separate public `datapluggh.com` storefront and its logo assets are not assumed to belong to the API operator.
- No live supplier API request, wallet check, webhook registration or purchase was made.

## v1.3.9 administrator API route-guard coverage — 5 December 2026

- Added `admin-route-guard-test.js`, which inspects all administrator API route declarations in `server.js` and verifies that each uses the authenticated administrator middleware, except the dedicated rate-limited login endpoint.
- This is route-authentication coverage, not a role-specific permission matrix. v1.3.8 continues to allow only the bootstrap owner role.
- Full static suite passed after the addition. Runtime middleware/API tests remain blocked while Express is unavailable; no provider sandbox or deployment tests are claimed.

# UADS Implementation Report — 5 December 2026 (v1.3.9)

## Latest update: 13-hour automatic-refund delivery lock
- A 13-hour timeout now locks further local supplier attempts for orders entering the automatic refund queue. A never-submitted queued supplier job is atomically cancelled before refund processing.
- Supplier requests already submitted, accepted or uncertain are held for supplier reconciliation rather than refunded blindly; this avoids the customer receiving both the data and the money.
- Refund completion still requires Paystack confirmation.
- Focused delivery-lock regression checks: 10/10 passed. Full static suite result is recorded in `PREDEPLOYMENT-TEST-REPORT.md`.
- Runtime HTTP tests, supplier cancellation on the provider side, live Paystack refunds and production deployment remain unverified.

## v1.3.8 release documentation and full audit — 5 December 2026
- Carried forward v1.3.6 as the code baseline; corrected stale README and implementation-report version labels that still identified v1.3.5.
- Added a complete v1.3.0 → v1.3.5 → v1.3.6 comparison and an explicit implemented/tested/connected/deployed/live status audit in `UADS-FULL-AUDIT-REPORT.md`.
- Added a release-documentation regression check and included it in `npm run test:static`.
- No business workflow, payment behavior, supplier setting, customer record or production configuration was changed in this documentation/audit increment.
- Verification: full static suite rerun for v1.3.8; ZIP integrity and SHA-256 manifest verified. The SQLite/runtime phase remains blocked at Express-dependent tests because `express` cannot be installed in this isolated environment. No browser/mobile E2E, provider sandbox, real delivery/refund, Render deployment or production smoke test is claimed.

# UADS Implementation Report — 5 December 2026 (v1.2.8)

## Latest update: guest checkout + agent withdrawal merge
- Preserved guest checkout across the main shop and agent storefronts while restoring agent earnings withdrawal functionality.
- Agent withdrawal workflow includes authenticated requests, atomic available-balance reservation, agent wallet/history and admin-controlled payout review.
- Withdrawal payment is manual; `Paid` requires an administrator-entered verified transaction reference.
- Full cumulative `npm run test:static`: passed. Focused verification: withdrawal static 11/11, guest checkout static 13/13, agent portal static passed. Runtime guest test was not run because Express is not installed in the build environment.
- No production deployment, real Paystack transaction, supplier purchase or mobile-money payout is claimed.

## 5 December 2026 — v1.2.6 optional guest checkout

### Implemented
- Accounts are optional on the main shop and on agent storefronts. Guests give a name, phone number and optional email; they can save an account with a password afterwards and keep their orders.
- Guests cannot use promo codes. Each guest visit has its own private record, so phone numbers cannot be used to reach other people's orders.
- Public tracking limits now survive restarts, and a single order reference is locked after 10 attempts per hour.
- Fixed the customer app Track tab (it called a route disabled in v1.2.5), an agent-store link, and a preflight test that only passed while Express was missing. Added `package-lock.json`.

### Verified
- Full static suite: passed. SQLite/runtime suite (Express installed): passed, including 30 new guest-checkout HTTP checks.
- Real Chromium browser run on a phone-sized screen: guest form, guest order, track, save account, login, agent-store guest order: passed.

### Not verified
- No real Paystack payment (Paystack not configured). Paystack's acceptance of the placeholder email is untested. No production deployment.

## 5 December 2026 — v1.2.5 public tracking privacy hardening

### Implemented
- Reference-only public tracking is disabled. Customers now submit the order reference and last four recipient digits through a rate-limited POST endpoint.
- The server validates the reference shape, verifies the recipient suffix, returns a generic mismatch/not-found message, and exposes only a limited tracking response.
- Public homepage tracking form updated; no recipient digits are placed in URL query parameters.

### Verified
- Server and public homepage inline JavaScript syntax: passed.
- Focused public tracking checks: 9/9 passed.
- Full static regression suite: passed, including the promo checkout integration checks.

### Not verified
- No live customer tracking data or production endpoint was queried.
- Runtime HTTP/rate-limit tests and production deployment remain pending; SQLite/runtime suite still stops because Express is unavailable in this environment.

## 5 December 2026 — v1.2.4 promo checkout integration

### Implemented
- Customer promo codes are now connected to order creation and checkout. Server-side validation computes the final payable amount; the browser cannot choose the discount amount.
- Orders persist `promo_code`, `discount` and `original_amount`; Paystack initializes using the discounted order amount.
- Promo use is reserved atomically with order creation and released when an unpaid order is cancelled. Date, usage-cap, minimum-spend, per-customer and minimum-payable checks are enforced.
- Promo discounts are not combined with agent storefront prices. Customer order history includes the discount breakdown.

### Verified
- Server syntax and customer app inline JavaScript syntax: passed.
- Focused promo integration checks: 9/9 passed.
- Full static regression suite: passed.
- SQLite schema/dispute/backup/restore tests: passed through the isolated restore drill; runtime security tests remain blocked by missing Express dependency.

### Not verified
- No real Paystack checkout, customer account, live promo redemption, concurrent production transaction, supplier action or deployment was performed.
- `npm run test:sqlite` still stops because `express` is not installed in this build environment.

## 5 December 2026 — v1.2.1 refund-state hardening

### Implemented
- Paystack refund statuses requiring additional attention now map to the existing `Under review` state instead of `Failed`, across submission, webhook and reconciliation paths.
- Added shared status mapping and 10 regression tests.

### Verified
- `node --check server.js`: passed.
- `node paystack-refund-status-test.js`: 10/10 passed.
- `npm run test:static`: passed.
- Integration schema, dispute SQL, backup smoke test and isolated restore drill: passed.
- `npm test` remains incomplete because Express is not installed here; admin security and receipt runtime tests could not start.

### Not verified
- No live Paystack account/key, live payment or refund, supplier credentials/API sandbox, carrier verification, actual data delivery, or Render deployment was available. The external integrations remain unconnected and unverified.

# UADS Implementation and Verification Report

## 5 December 2026 — v1.2.0 integration work

### Implemented
- Paystack test/live configuration gate, current timestamped `Paystack-Signature` webhook validation with a dedicated `whsec_` secret (legacy signature fallback), server-side payment verification checks, pending-payment reconciliation endpoint and scheduled reconciliation.
- Paystack customer refund submission after admin approval, idempotent refund references, webhook handling and refund reconciliation. The 13-hour automatic refund worker now requires live production mode plus an explicit environment flag.
- Supplier gateway adapter supporting live HTTPS health checks, subscriber verification, idempotent bundle submission and supplier order-status reconciliation.
- Separate Telecel/AT bundle catalogue and network-aware order flow; MTN catalogue remains backward-compatible and accepts exact supplier bundle-code mappings.
- Updated homepage and admin controls, plus focused integration test coverage and provider contract documentation.

### Verified in this environment
- `node --check server.js`, `supplier-bridge.js`, and `paystack-config.js`: passed.
- Inline scripts in `public/app.html` and `public/index.html`: syntax passed.
- Preflight configuration tests: 15/15.
- Paystack configuration tests: 5/5.
- Paystack webhook signature tests: 6/6 (timestamp window, modern header, legacy fallback and invalid signatures).
- Supplier bridge mocked API tests: 9/9.
- Integration static tests: 18/18.

### Not verified / external blockers
- Full cumulative static suite: passed after the customer order-list UI method was restored.
- Integration schema/migration smoke test, dispute SQL test, SQLite backup smoke test and isolated restore drill: passed. The SQLite suite then stopped at the admin-security test because Express is not installed in this environment.
- Express and bcryptjs are not installed in this execution environment, so runtime HTTP API and authentication tests could not be run.
- No Paystack key or webhook was supplied/configured, so no real transaction or refund was submitted or verified.
- No named supplier API documentation, sandbox or credentials were provided. The adapter is a defined gateway contract and not a direct MTN/Telecel/AT carrier connection. Actual SIM activity and eligibility checks and automatic delivery remain blocked until a contracted supplier exposes those endpoints.
- No production deployment or live site smoke test was performed.

Date: 3 December 2026

## Changes in this update
- Rebuilt the public `index.html` using the uploaded UADS workspace design language and green/orange brand palette, but removed non-functional demo wallet, demo product management, sub-agent, referral and placeholder screens from the customer homepage.
- Public homepage now reads real active MTN catalogue prices, current announcements and public settings from server APIs.
- Added reference-only order tracking to the public homepage. It does not expose customer phone numbers or account data.
- Connected customer, agent, agent-storefront and exact uploaded Play and Learn Games links.
- Clearly disclosed that number format/prefix checking does not verify SIM activity or eligibility.
- Added a configurable, unlinked administrator entry path (`ADMIN_PORTAL_PATH`); `/admin` returns 404; the shared app shell remains noindex/no-store.
- Kept administrator API actions protected by the separate admin session middleware.
- Updated printable receipt colours to UADS green/orange.
- Added a homepage/privacy static test to the test suite.
- Verified `public/play-games.html` is byte-for-byte identical to the uploaded `Play and Learn Games (1).html`.

## Existing core backend features retained
Customer accounts, catalogue and pricing, orders, Paystack test checkout and verification, webhooks, order tracking, manual delivery confirmation/failure/retry, delivery disputes, refund requests, 13-hour automatic refund queue, agent applications and approval, agent storefronts, Option A agent earnings, announcements, business settings, system health, alerts, local backups, TOTP setup, password change, audit log, CSV export and profit report.

## Verification performed
- JavaScript syntax checks: passed.
- Delivery confirmation static checks: 20/20.
- Delivery failure/retry static checks: 20/20.
- Delivery dispute static checks: 25/25.
- Backup UI static checks: 13/13.
- Previous admin privacy checks: 9/9.
- ZIP integrity: verified.
- Exact uploaded game comparison: passed.
- SQLite dispute/backup smoke checks: passed.

## Not yet verified
The full `npm test` run stops at `admin-security-test.js` because `express` is not installed in this isolated environment. Dependency installation timed out. Therefore runtime HTTP tests, login, TOTP, customer checkout, Paystack webhooks, automatic refunds, agent flows and browser/mobile end-to-end flows are not claimed as passed. Install dependencies in a normal Node.js 22.13+ environment and run `npm test`.

## Launch blockers
- Configure and test Paystack test credentials and webhook in sandbox.
- Connect email/SMS for password reset; current reset delivery is not operational.
- Connect external SMS/email/WhatsApp notifications; current notices are in-app only.
- SIM active/eligibility check requires a verified carrier/supplier interface.
- Supplier integration and automatic data fulfilment remain postponed.
- Verify actual wholesale cost and retail price for each bundle.
- Complete off-server backup and restore drill.
- Review privacy, terms, refund and delivery policies with an appropriately qualified local professional where required.
- Deploy to Render and complete a production smoke test. This package has not been deployed.

## Safe operating status
This is a development package, not a verified production store. Do not accept live payments or promise automatic data delivery until the launch blockers and full runtime tests are complete.

## Morning session update — 4 December 2026
- Updated the shared customer/account/administrator app (`public/app.html`) from the old navy-pink styling to the requested UADS green/orange palette.
- Added a dedicated `theme-regression-test.js` covering light/dark theme tokens, primary controls, accent colour and removal of legacy pink brand tokens.
- Added the theme regression test to `npm run test:static` so future changes are checked automatically.
- Re-ran the complete static test suite: all 111 static checks passed, including JavaScript syntax checks.
- Re-ran SQLite smoke tests: dispute schema/uniqueness and backup integrity/table verification passed. The remaining runtime tests are still blocked because `express` could not be installed in this isolated environment; dependency installation timed out.
- No live deployment was performed. No administrator login, Paystack, automatic refund payout, supplier, or agent end-to-end functionality is claimed newly verified in this session.

## Afternoon session update — 4 December 2026
- Reviewed the administrator entry path and sign-in flow across `server.js` and `public/app.html`.
- Added `admin-portal-static-test.js` to verify the public `/admin` route remains unavailable, the private entry path is configurable and validated, the entry response is noindex/no-store, the private route opens the administrator screen, and the sign-in UI uses the separate admin API and handles the two-step prompt.
- Added the new checks to `npm run test:static`.
- Runtime authentication still requires installed dependencies and a running Node.js environment; no successful live login is claimed. No production deployment was performed.

- Afternoon verification: all 119 static checks passed, including 8 new administrator entry/login-flow regression checks.
- SQLite dispute and backup smoke tests both passed again.
- The complete runtime authentication suite remains unverified because `express` dependencies are not installed in this environment. The project ZIP remains a development artifact and has not been deployed.


## Evening session update — 4 December 2026
- Updated `public/agent-dashboard.html`, `public/agent-store.html` and `public/agents.html` to the UADS green/orange palette; removed legacy pink theme tokens from all three agent-facing pages.
- Added `agent-portal-static-test.js` and included it in `npm run test:static`.
- Agent portal static checks passed 12/12. The expanded static suite passed all 131 checks.
- Review confirmed that agent application is available from the Agent Login page using “Apply to become an agent”; application status can be checked by phone. Agent login is restricted to active, approved accounts, so a pending application cannot sign in yet.
- The complete `npm test` command was also attempted. Static checks passed; SQLite dispute and backup smoke tests passed; the remaining SQLite admin-security test could not start because `express` is not installed in this environment. Receipt/profit runtime checks therefore remain unverified.
- No live deployment, real agent login, customer checkout, Paystack transaction, refund, supplier or automatic delivery test was performed.

## 4 December 2026 — Evening follow-up: setup preflight

**Built:** `.env.example`, `preflight.js`, and `npm run preflight`.
**Purpose:** Give the operator a repeatable, secret-safe check of runtime version, dependencies, administrator seed settings, private portal path, HTTPS URL, test-only Paystack key and backup directory.
**Tested:** JavaScript syntax and preflight execution.
**Blocked:** The full server suite cannot run in this isolated environment because required npm packages are absent and offline installation cannot retrieve them. No credentials, accounts, payment connection, supplier integration or deployment were created.


## Evening follow-up — 4 December 2026: preflight hardening

### Implemented
- Hardened `preflight.js` to reject the literal sample Paystack test-key placeholder and obvious placeholder administrator passwords.
- Added five isolated regression checks in `preflight-test.js`; the test confirms the preflight does not print supplied secret values.
- Added the new checks to the static test command.

### Verification
- Preflight regression tests: 5/5 passed.
- Full static suite: 136 checks passed.
- SQLite dispute and backup smoke tests passed.
- Full `npm test` stops at `admin-security-test.js` because `express` is missing from this environment. The receipt/profit runtime test was not reached.

### Current status and limits
- Built and locally tested: preflight configuration validation and regression tests.
- Not connected or verified: Paystack sandbox, real administrator login/TOTP, agent runtime flow, email/SMS, supplier delivery, automatic refunds and live deployment.
- This remains a development ZIP. Do not accept live customer payments or promise automatic data delivery based on these checks.

## 5 December 2026 — Readiness and storage-privacy hardening

### Implemented
- Extended the deployment preflight to reject a SQLite database path inside `public/`, preventing the database from being placed in the statically served directory by configuration mistake.
- Extended preflight to reject backup directories inside `public/` and to verify that the database parent directory already exists and is writable.
- Added an explicit `NODE_ENV=production` check so a live deployment configured in development mode is visibly warned about; production mode enables the server's Secure session-cookie attribute.
- Expanded isolated preflight regression coverage from five to eleven cases.
- Updated package version to 1.0.1 and recorded the upgrade in the cumulative log.

### Verification
- `npm run test:static`: passed, 142 individual checks.
- `node delivery-dispute-sql-test.js`: passed.
- `node backup-sqlite-smoke-test.js`: passed.
- `node --check` checks for server and supporting JavaScript: passed as part of the static suite.
- Full `npm test`: blocked at `admin-security-test.js` because `express` is not installed in this runtime; `receipt-profit-test.js` was not reached.

### Not completed / not claimed
- No live website changes or deployment were made.
- No administrator login, TOTP, Paystack transaction/refund, agent login, supplier delivery or mobile browser end-to-end test is claimed.
- Database-path preflight checks do not replace a verified backup restore drill or off-server backup.


## 5 December 2026 — Backup recovery drill enhancement
- Added `backup-restore-drill-test.js` and included it in the SQLite test command.
- Verified a temporary SQLite database can be backed up, copied into a separate restore target, opened, and queried successfully.
- Assertions cover SQLite `integrity_check`, representative customer/order/payment/refund/settings records, and an empty `foreign_key_check`.
- Result: isolated restore drill passed.
- Boundary: this is not a restore of the deployed UADS production database, does not verify off-server backup storage, and does not prove the admin backup endpoint works end-to-end.
- The full test command remains blocked when it reaches runtime tests requiring `express`, which could not be installed in this isolated environment.


## 5 December 2026 — Backup monitoring accuracy

- Corrected the health-monitor finding to `offsite-backup-not-verified`: the isolated SQLite backup/restore drill is now acknowledged as passed, while off-server storage and production-database recovery remain unverified.
- Added automatic resolution handling for the obsolete `backup-not-verified` alert fingerprint so an old misleading alert can be cleared on the next monitoring scan.
- Added `monitoring-backup-static-test.js` with regression checks for the updated wording and legacy alert handling.
- This is a monitoring/reporting correction; it does not create off-server backup storage or prove production recovery.


## Apex hardening update — 5 December 2026
- Health-monitor backup status corrected to reflect the passing isolated restore drill and the remaining off-server/production recovery gap.
- Regression test added for the finding and cleanup of the obsolete alert fingerprint.
- Static suite: 148/148 passed. SQLite dispute, backup smoke and isolated restore tests passed.
- Runtime HTTP tests remain blocked by the missing `express` dependency; no runtime login, TOTP, payment, refund or agent workflow is newly certified.
- No deployment or external service connection was performed.


## 5 December 2026 — Apex baseline + new-ideas integration

### Baseline selection
- Used `UADS_2026-12-05_APEX_HARDENED.zip` as the base because it contains the later 1.0.3 readiness, backup-restore drill, and backup-monitor hardening.
- Merged the repeat-last-order feature and additive 37-idea roadmap from the earlier ideas integration increment without replacing the APEX preflight, recovery, or monitoring work.

### Implemented in this increment
- Added a Repeat this order action only for orders whose payment status is Paid and order status is Delivered.
- Repeat flow loads the current catalogue, refuses unavailable bundles, pre-fills the prior recipient with HTML escaping, and requires the normal confirmation/new-order/payment flow.
- Added `repeat-order-static-test.js` and wired it into the existing APEX static test suite.
- Added `NEW-IDEAS-ROADMAP.md`; all 37 source ideas are tracked as additions, with dependencies and acceptance conditions.
- Preserved APEX package version history and advanced the merged package to version 1.0.4.

### Verification and limits
- Expanded static suite: **152/152 checks passed**, including all five repeat-order regression checks.
- APEX backup restore drill and monitoring hardening files remain included unchanged.
- No browser/mobile end-to-end test, live Paystack transaction, supplier connection, external notification connection, or production deployment is claimed.
- The other 36 ideas remain planned or represent existing capabilities; they are not claimed newly implemented by this merge.


## 5 December 2026 — Financial operations foundation (version 1.0.5)

### Implemented in source
- Added SQLite `operating_expenses` table and date/status index.
- Added admin-authenticated expense list/create endpoints with category, date, amount, method and length validation.
- Added reason-required expense voiding; original records remain in the ledger and actions are audit logged.
- Added an admin financial summary for payment collections, delivered revenue, entered wholesale costs, accrued agent earnings, operating expenses and estimated operating result. Missing wholesale costs are explicitly reported.
- Added the expense-entry UI and recent-expense list in the administrator Security & Reports area.
- Added `BUSINESS-STARTUP-AND-OPERATIONS.md` as a business establishment and operating-control checklist.

### Verification performed
- `node --check server.js`: PASS.
- `node --check admin-extras.js`: PASS.
- Focused finance static checks: 6/6 PASS.
- Full static suite: PASS — 158 individual `PASS` checks.
- ZIP integrity: to be checked after packaging.

### Not verified / not supplied
- Runtime HTTP/database integration of the new UI/API (dependencies are not installed in this environment).
- Statutory accounting, tax, legal or regulatory compliance.
- Real bank settlement, supplier costs, supplier integration, automated fulfilment or live Paystack.
- Production deployment or production restore.

The financial summary is an estimate and must not be treated as audited accounts or proof of cash available. Agent earnings are accrued, not proof of payout.


## 5 December 2026 — Customer help centre and installable public shell

### Implemented
- Added `public/faq.html` with clear customer guidance for orders, available networks, number-check limitations, payment confirmation, manual delivery, order tracking, refunds and support.
- Added `public/manifest.webmanifest` and UADS green/orange SVG app icons.
- Added an install prompt on the homepage when the browser supports the install event.
- Added `public/sw.js` with a deliberately narrow public-shell cache. API requests, the customer/admin app shell, and administrator paths are excluded from caching.
- Added homepage links to the help centre and FAQ service card.
- Added `pwa-faq-static-test.js` and wired it into the static suite.
- Removed generic adult-approval wording from the supplier checklist; it now calls for owner verification and qualified professional review where applicable.

### Verification
- `npm run test:static`: PASS. All existing static test groups passed, plus the new PWA/FAQ group (15/15).
- `node --check server.js`, `node --check public/sw.js` and `node --check pwa-faq-static-test.js`: PASS.
- SQLite dispute test, backup smoke test and isolated restore drill: PASS.
- Full `npm test`: BLOCKED at `admin-security-test.js` because `express` is not installed in this isolated runtime; receipt/profit runtime test was not reached.
- ZIP integrity: verified after packaging.

### Limits
- PWA installability depends on HTTPS, supported browser behavior and successful deployment. It has not been verified on a physical Android device.
- The service worker caches only public shell files; it does not make checkout, account, order tracking or admin operations available offline.
- FAQ is informational and does not replace the final published terms, refund policy or supplier-specific service commitments.
- No external supplier, payment, SMS, email or WhatsApp integration was added by this change.


## 5 December 2026 — Growth and operations backend foundation (v1.0.7)

### Implemented in this package
- Added server-side promo-code administration and a customer-authenticated discount quote endpoint. The quote is informational and is not yet applied to checkout.
- Added a persistent customer points ledger; one point per GH₵10 is credited only when an already-paid order is first confirmed delivered. Redemption is not implemented.
- Added purchase-verified review submission UI (paid and delivered orders only), admin moderation endpoints and public display API for approved reviews. Admin moderation controls are available.
- Added customer scheduled-order creation/list/cancellation UI and admin queue/status controls. Scheduling does not charge or deliver automatically.
- Added storage for English/Twi preference and marketing/price-alert consent. Complete translations and message integrations are outstanding. Added customer price-alert setup/list/removal; no automatic catalogue-change trigger or outbound alert is connected.
- Added an administrator daily sales report that separates payment collections, delivered revenue, refund requests and top bundles, with a dashboard control. Added admin daily-deal/flash-sale management and public homepage deal display.
- Added a provisional agent-tier report based on paid delivered order counts; it does not change pricing or grant rewards.
- Added reversible, reason-coded phone number blocking and enforced active blocks during order creation.
- Added 15 static regression checks for these changes.

### Tests actually performed
- Server JavaScript syntax check passed.
- New SQLite schema executed in an in-memory database; all eleven new tables were verified.
- New growth static checks passed 27/27. Customer-facing and administrator inline JavaScript passed `node --check`.
- Full `npm run test:static` passed: 175 individual static checks across all existing and new suites.

### Not verified / still blocked
- Runtime HTTP/authentication tests, UI/browser/mobile end-to-end tests and production smoke tests.
- Promo discount application/redemption, points redemption, referral anti-abuse hardening, scheduled automatic execution, public review display, and runtime end-to-end verification of the new customer/admin screens.
- Supplier API, automatic data delivery, SIM active/eligibility verification, supplier balances, Telecel/AT and other supplier-backed products.
- Paystack production checkout and automated refund payout.
- SMS/email/WhatsApp outbound notifications and complete English/Twi translations.
- Agent tier pricing/rewards and complete sub-agent settlement workflows.
- Render deployment and off-server production recovery drill.

This is a development upgrade. It is not a declaration that UADS is production-ready or that all outstanding roadmap items are complete.


## v1.0.8 update — 5 December 2026
- Implemented: public homepage customer-review section backed by the approved-review API; escaped user-submitted review text and bounded star rendering.
- Tested: full static suite passed; growth checks 29/29. SQLite dispute, backup smoke and isolated restore tests passed.
- Not tested: browser E2E, live API runtime, Paystack, suppliers, production deployment.
- Blocker: full SQLite suite stopped because Express is not installed in this environment.


## v1.0.9 update — 5 December 2026
- Added back-in-stock subscriptions for unavailable catalogue bundles. Admin reactivation with a valid price triggers an in-app notification to each active subscriber, then closes those subscriptions. Customers can list and cancel their alerts.
- Added public 30-day delivery-performance reporting using paid, completed orders with recorded timestamps. The homepage shows the average only when the sample contains at least five orders and displays the sample count and period.
- Added mark-all-notifications-read endpoint.
- Static checks added: 9/9 passed; full `npm run test:static` passed (204 reported assertions). Server syntax check passed.
- SQLite dispute, backup smoke and isolated restore tests passed. Full SQLite suite then stopped at the admin-security test because Express is not installed; later SQLite tests were not reached.
- Limits: notifications are in-app only; carrier delivery is not independently verified; performance is historical and not a promise. No supplier API, Paystack production, browser E2E or Render deployment was performed.


## v1.1.0 update — 5 December 2026
- Implemented: price-alert trigger in the authenticated admin catalogue update workflow. When a bundle is active and its new price is at or below an active customer's target, an in-app notification is created and the qualifying alert is deactivated to prevent repeat notifications. The admin response includes the notification count.
- Tested: server syntax and dedicated static regression checks.
- Not tested: live SQLite/Express HTTP flow, browser E2E, external messaging, or production deployment.
- Limits: this is in-app only; it does not send SMS, email or WhatsApp.


## v1.1.1 update — 5 December 2026
- Implemented: when a customer creates or updates a price alert, the endpoint immediately compares the current active catalogue price with the requested target. If the price already qualifies, UADS creates an in-app notification and deactivates the alert to avoid repeat notifications. Otherwise the alert remains active for later catalogue changes.
- Added four dedicated static regression checks, bringing the price-alert check file to 8 checks.
- `npm run test:static`: passed in full.
- `npm run test:sqlite`: dispute, backup smoke and isolated restore tests passed; suite stopped at `admin-security-test.js` because Express is not installed in this environment.
- Not tested: authenticated HTTP runtime, browser E2E, external messaging or production deployment.
- Limits: notification delivery remains inside the UADS notification centre; no SMS, email or WhatsApp provider is connected.


## OpenAI assistants — 5 December 2026 (v1.2.2)
Implemented in source: customer support assistant tab, admin business assistant panel, authenticated server endpoints, per-endpoint rate limits, configurable server-side API key/model, timeout and provider error handling. Admin assistant receives aggregate counts only; customer assistant receives only the submitted question. Neither assistant has operational tools or permissions. Chat transcripts are not stored.

Tests: `node --check server.js`, `node --check openai-assistant.js`, and `node openai-assistant-test.js` (7/7) passed.

Not yet verified: actual `OPENAI_API_KEY` is present in the UADS hosting environment; live OpenAI request; API budget controls; customer/admin browser workflows; deployment to Render. Add `OPENAI_API_KEY` and optionally `OPENAI_MODEL` to the private hosting environment. Do not paste the key into chat or public files. This package does not claim the live AI service is connected until the configuration and live request are checked.

## Verification limitations for v1.2.2
The complete static suite passed, including 7/7 mocked OpenAI client tests and 8/8 OpenAI integration static checks. The SQLite/runtime suite could not complete: it stops when `admin-security-test.js` requires Express, which is not installed in this execution environment. No live OpenAI API request, browser session, customer account flow, administrator session flow, or Render deployment was performed. These remain outstanding and are not represented as completed.


## 5 December 2026 — JUSTBUY/DATAPLUG supplier integration

### Implemented
- Direct provider-specific adapter for the uploaded DATAPLUG Cheap Data API: live package list, wallet balance, purchase, track-order and webhook-settings operations.
- Admin-only supplier wallet/catalogue test, package mapping refresh and webhook registration controls.
- Package mapping preserves provider identifiers and special size text where supported by the adapter. Standard MTN, Telecel and AirtelTigo integer-GB packages are imported; UADS retail prices are not overwritten.
- Supplier order IDs are persisted and reused for tracking. The first purchase is atomically claimed once; uncertain purchase responses are not blindly retried. Status polling runs every 45 seconds as a webhook fallback.
- Webhook HMAC, timestamp and duplicate-event checks are implemented.
- Unsupported SIM activity/eligibility claims were removed from order flow and admin UI.

### Verified in this environment
- Provider adapter mocked tests: 13/13 passed.
- Integration static tests: 23/23 passed.
- Server and adapter JavaScript syntax checks: passed.

### Not verified
- No DATAPLUG API key or webhook secret was configured in the package or hosting environment.
- No supplier wallet or live API call was made; no purchase was made.
- No live webhook delivery, supplier fulfilment, or production deployment was tested.
- The API docs do not provide SIM activity/eligibility verification.

### Required before enabling automatic delivery
1. Set `DATAPLUG_API_KEY` privately in Render.
2. Run the read-only wallet/catalogue check in Admin → Supplier & Network Integrations.
3. Refresh package mappings and set UADS retail prices; confirm every exact supplier package mapping.
4. Register the signed webhook and store its secret privately as `DATAPLUG_WEBHOOK_SECRET`.
5. Authorise and complete a controlled real purchase test, because `/purchase` immediately debits the supplier wallet.
6. Only then set `UADS_SUPPLIER_AUTO_DELIVERY=true` and restart the service.


## 5 December 2026 — DATAPLUG webhook registration route correction

- Corrected a discovered integration gap: the admin UI invoked a webhook-registration route that did not exist in the server.
- Added an admin-only route that validates the configured public HTTPS origin, calls the documented DATAPLUG `api-webhook-settings` action, and returns a newly generated signing secret only to the authenticated admin for private transfer into Render.
- Added a dedicated static regression test. This does not establish that the provider account is configured or that a live webhook can be delivered; those checks require the user's private supplier credentials and deployed HTTPS endpoint.

## 5 December 2026 — Agent storefront announcement placement

**Implemented:** Added the official UADS WhatsApp Channel link to the agent storefront navigation and storefront introduction. The copy states that the channel is for public announcements and that order/payment issues should use UADS customer support.

**Tested:** The WhatsApp placement regression suite now passes 8/8 checks, including both agent storefront placements. The complete static suite (`npm run test:static`) passed after the change.

**Not implemented:** This does not connect WhatsApp Business API, automated customer messaging, or order-delivery notifications.

**Deployment status:** Package update only; no production deployment was performed.


## v1.2.9 — 5 December 2026: Saved numbers, agent flyer and public recent deliveries

**Implemented:** Customer-private saved-number CRUD and customer UI; agent PNG flyer generator using the agent's live published price list and personal storefront link; privacy-safe recent-delivery endpoint and homepage section.

**Existing baseline capabilities:** 13-hour automatic refund queue and Paystack reconciliation; in-app price alerts; customer referral/share links; agent storefront links; daily sales-report API; supplier wallet read-only check; reversible blocked-number controls.

**Not connected:** Backup supplier failover (only one verified supplier adapter exists); automatic low-balance alert thresholds; scheduled report delivery to a phone; SMS/WhatsApp Business messaging and bundle-expiry reminders. These require a second verified provider or messaging service, private credentials, consent/opt-out and live tests.

**Safety:** Saved numbers are private to their owner and still require recipient confirmation at checkout. Public recent-delivery cards expose only network, bundle size and delivery time—no names, phone numbers or order references.

**Release status:** Source implementation only. No production deployment or external delivery test is claimed. Not cleared for live launch.

**Final v1.2.9 test result:** 342/342 static assertions passed; server and edited inline scripts passed syntax checks; SQLite schema/dispute/backup/restore smoke tests passed. Full `npm test` remains blocked at the Express-dependent admin-security test because Express is not installed in the current environment. No deployment or external provider messaging/supplier failover is claimed.

## 5 December 2026 — v1.3.0 supplier readiness
- **Implemented:** supplier attempt audit persistence; admin readiness and attempt-history endpoints; guarded GHS low-balance alert check; static safety tests.
- **Tested:** 363/363 static assertions and four isolated SQLite checks passed.
- **Not implemented/live:** second supplier adapter and automatic failover, external SMS/WhatsApp, scheduled phone report, real supplier transactions, live Paystack, deployment.
- **Blocker:** Express dependency unavailable in the isolated test environment; Express-dependent runtime tests did not run.
- Admin supplier panel now displays primary/backup readiness, failover guardrail, low-balance action and recent supplier attempts; static UI checks 8/8.

## v1.3.1 — Best-seller analytics (5 December 2026)
**Implemented:** Added an administrator-only best-seller analytics API with date-range filters, grouped by network and bundle size. It counts only orders that are both payment-verified as Paid and delivery-confirmed as Delivered, and uses delivery date for the selected period. The response labels GHS and the metric basis.

**Tested:** `node --check server.js` passed; `best-sellers-report-test.js` passed 5/5; complete `npm run test:static` passed.

**Not connected:** No automatic SMS/WhatsApp daily report delivery or bundle-expiry reminder service. No second supplier adapter or automatic failover is active. No production deployment or live payment/supplier transaction was performed.

**Release status:** Development package only. Full Express-dependent runtime suite remains blocked by missing Express in this isolated environment.


## Latest update — v1.3.2 (5 December 2026)
- Agent withdrawal admin transitions now re-read and validate status inside `BEGIN IMMEDIATE`, then verify the target status before commit. This protects against stale/concurrent admin actions.
- Rejection still requires a reason; marking a payout Paid still requires a verified transaction reference.
- Focused withdrawal static checks: 14/14 passed. Full suite results are in `PREDEPLOYMENT-TEST-REPORT.md`.
- This is a source-package upgrade only; no production deployment or real payout was performed.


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


## 5 December 2026 — v1.3.4 refund policy update
- Automatic refund eligibility now begins after 13 hours from the verified payment-confirmed timestamp for paid orders not confirmed delivered.
- Exact amount, agent/reseller coverage and provider-confirmed completion safeguards remain unchanged.
- Live Paystack refunds remain gated and were not exercised in this update.

## v1.3.6 — Delivery lifecycle consistency (5 December 2026)

**Implemented**
- Manual delivery confirmation now rechecks order state under an immediate SQLite write transaction and refuses to confirm orders with any automatic refund record or active/completed customer refund.
- The delivery update must affect exactly the eligible order before event history, audit records, loyalty points, referral rewards or customer notifications are processed.
- Supplier dispatch is blocked for orders with refund records. Supplier-reported success cannot overwrite refund or closed order states; conflicting outcomes are held for administrator reconciliation.
- Added delivery-status filter to the admin order list. Customer, public tracking and agent views read the same canonical delivery state and delivery timestamp.

**Verified**
- Full static suite: 367 PASS assertions; `npm run test:static` exited successfully.
- Delivery lifecycle consistency checks: 19/19.
- Refund/delivery lock checks: 11/11.
- SQLite schema, dispute, backup and restore stages passed.

**Not verified**
- `npm run test:sqlite` stopped at the Express-dependent admin security test because `express` is not installed in the isolated environment. Remaining runtime tests were not reached.
- No real supplier delivery, Paystack refund, browser end-to-end test or production deployment was performed.
- Manual confirmation records a staff assertion; it does not itself deliver data or independently verify network delivery.


## v1.3.8 update — 5 December 2026

A fail-closed administrator role gate now restricts the current administrator API to the existing `owner` role. This prevents any future or manually created non-owner role from receiving full administrator access by default. This is containment only; full least-privilege roles are not implemented. Static test added. Runtime authorization test could not run because Express is unavailable in the build environment.


## v1.4.1 — multi-network agent storefront pricing (6 December 2026)

### Implemented in source
- Added `agent_network_bundle_prices`, keyed by agent and exact `network_bundles.id`, with foreign keys and cascade cleanup. Existing MTN pricing remains in `agent_bundle_prices` and is not rewritten.
- Agent dashboard API now returns Telecel/AT bundle prices separately from MTN prices.
- Agent price editor supports exact additional-network bundle IDs, UADS minimum-price checks, and hide/show controls.
- Public agent storefront includes additional-network bundles only when supplier credentials and network enablement are configured.
- Agent order creation now resolves non-MTN agent prices against the exact selected network bundle; it keeps existing supplier configuration, bundle mapping and payment verification gates.
- Agent margin remains selling price minus UADS base price and is recorded on order creation; existing delivered-only earnings rules remain in place.

### Verification
- `agent-network-pricing-test.js`: schema, agent override, base-price fallback, hide state, foreign-key rejection and cascade cleanup passed. Static API/storefront/dashboard integration assertions passed.
- `node --check server.js`, `public/agent-store.html` inline script and `public/agent-dashboard.html` inline script passed.
- Full static suite is rerun for this release; see `PREDEPLOYMENT-TEST-REPORT.md`.
- Express-dependent runtime tests remain blocked in this environment if the declared `express` dependency cannot be installed. No live supplier purchase, payment, or Render deployment is claimed.


## v1.4.2 — network logo references and expanded research (6 December 2026)

### Implemented in source
- Added actual MTN, Telecel and AT network logo image references to the homepage and public agent storefront bundle cards. The source files are hosted on DataPlug's public website (`/img/mtn.png`, `/img/tel.png`, `/img/at.png`); they are not claimed to be operator-issued brand-media assets.
- Logo images have accessible alt labels, lazy loading, async decoding and an image-failure fallback that keeps the network name visible.
- Expanded competitor research with DataPlug's public customer purchase/tracking interface and public API capability references for DataConnectGH and FameTech.
- Added network-operator research notes on Telecel self-service and AT bundle eligibility/validity disclosures.

### Verification and limits
- `network-logo-assets-test.js` passed for all three network image references on both public card surfaces.
- Inline JavaScript syntax checks passed for homepage and agent storefront.
- The logo URLs were opened as image resources during research; the project uses remote URLs and does not bundle local copies. If the host changes, images may fail while the network label remains visible.
- Obtain operator brand guidance/permission before broader commercial rollout. No operator endorsement or partnership is implied.


## 6 December 2026 — v1.4.3 supplier contract safety gate

- Added `DATAPLUG_API_CONTRACT_VERIFIED`, default false in `.env.example` and `render.yaml`.
- Supplier adapter configuration is now considered connected only when both a private API key and the explicit contract-verification flag are present. Automatic delivery is also forced off unless both are present.
- Admin supplier status distinguishes credentials present from a verified API contract and explains the unresolved host/domain relationship.
- Deployment preflight blocks automatic delivery if the key or contract-verification flag is missing.
- Added regression checks for default-deny behaviour and updated the supplier bridge tests.
- This is a safety gate, not proof of provider identity or a working supplier connection. No supplier API request or purchase was made.


## Administrator-initiated refunds (v1.4.6)

An owner administrator can initiate a full refund immediately from any verified paid order in the Orders section, without waiting for the automatic 13-hour eligibility threshold. The action requires a reason and a second confirmation, submits the exact full order amount to the original Paystack transaction, records a stable refund reference before the provider call, blocks duplicate refund records, notifies the customer, and keeps the status Processing until Paystack confirms completion. If the provider response is uncertain, the same reference must be reconciled; do not submit a second refund. This feature requires a working Paystack connection and does not establish that credentials, billing, or production payout are configured.


## v1.4.6 — Administrator-initiated full refunds

Owner administrators can issue a full refund immediately for any verified paid order, without waiting for the automatic 13-hour threshold. The action requires a reason and confirmation, submits the exact amount to the original Paystack transaction, prevents duplicate refunds, notifies the customer, and waits for provider confirmation before Completed. Full refunds only; live Paystack operation and production deployment remain unverified.



## v1.4.9 — OpenAI deployment configuration

Added `OPENAI_API_KEY` as a private, unsynchronised Render Blueprint environment variable and set `OPENAI_MODEL` to the same safe default used in `.env.example` (`gpt-4o-mini`). Added a regression test to prevent the Blueprint and environment example from drifting apart. This prepares configuration only: it does not supply a key, connect to the OpenAI API, verify billing, or prove a live AI request.

## v1.4.8 — Feature visual presentation

Added a separate visual layer for existing customer, agent, administrator, reporting, refund, support, security, backup, monitoring and Play Zone areas. This is a presentation-only change; it does not activate or verify integrations or business workflows. See `FEATURE-VISUAL-RELEASE-v1.4.8.md`.

## v1.4.14 — Encrypted off-site backup foundation (2026-12-07)
- Added AES-256-GCM encryption for SQLite backup bytes before transmission to Google Drive.
- Added OAuth refresh, multipart Drive upload, download-after-upload, authenticated decryption and SHA-256 comparison.
- Added admin-authenticated manual upload, status endpoint that exposes configuration booleans only, and rate-limited bearer-token scheduled trigger for an external daily scheduler.
- Added administrator backup UI, environment placeholders, and key-recovery / scheduler documentation.
- Off-site cryptographic/provider mock and static route/configuration/UI tests passed. Full static regression suite passed.
- SQLite schema, dispute, local backup integrity and isolated restore tests passed. Express-dependent admin-security, receipt/profit and guest-checkout runtime tests remain blocked because Express is not installed in this workspace.
- No live Google Drive credentials, external scheduler, production backup or production restore drill. Not deployed.


## v1.4.15 — public static compression

Added `static-compression.js` using Node.js built-in zlib. Eligible public text assets negotiate Brotli or gzip; `Vary: Accept-Encoding` is preserved and compressed length is set. Existing short public cache revalidation remains. Private/API/app-shell, range, HEAD, already-encoded, non-text, sub-1 KiB and over-1 MiB responses are excluded. Dedicated tests pass 18/18. Full static regression suite passes. SQLite schema/dispute/backup smoke/isolated restore checks pass; Express-dependent HTTP runtime tests remain blocked because Express is not installed in this isolated workspace. No browser transfer-size/slow-network/Render validation; not deployed.


## v1.4.16 — first-run setup checklist and CSV catalogue import

- **Built:** owner-authenticated `/api/admin/setup-checklist` reports recorded setup progress for catalogue pricing, support contact, public policy links, Paystack test-mode configuration, local/off-site backup and restore evidence, and delivery/supplier readiness. The checklist explicitly distinguishes configured credentials from real sandbox/payment/webhook testing and keeps delivery readiness pending until independently verified.
- **Built:** administrator UI includes the setup progress panel, CSV template download, file selection, preview and explicit confirmation.
- **Built:** CSV importer supports MTN, TELECEL and AT; requires `network,gb,price,active`; accepts optional `code,description`; limits input to 8 KB and 100 data rows; validates headers, duplicate rows, network, GB range, positive GHS price and required non-MTN bundle codes.
- **Built:** preview makes no database changes. Import requires the SHA-256 of the exact previewed CSV, uses an immediate SQLite transaction, and rolls back all catalogue changes if any row fails. It does not change agent-specific prices. MTN stock/price alert notifications are preserved.
- **Tested:** CSV parser/validation 10/10; SQLite transaction/upsert/rollback tests 4/4; setup/API/UI static checks 13/13; JavaScript syntax checks passed.
- **Not tested:** authenticated Express HTTP runtime, browser file picker and visual UI, live SQLite production database behavior, customer notification delivery and Render runtime. The isolated workspace lacks installed Express dependencies for server-level runtime tests.
- **Not connected / not deployed:** no payment or supplier integration changed; GitHub and Render remain unchanged.
- **Safety:** CSV imports change customer-facing prices. The admin must review the preview and confirm. No credentials, customer records or production data are included in the package.


## v1.4.17 — Mobile Money-first checkout guidance

- **Built:** the customer order flow now displays a Mobile Money recommendation and tells the customer to select Mobile Money on the Paystack hosted page if that option is available for the transaction. Existing Paystack initialization and payment verification remain in place; no `channels` restriction is sent because actual merchant eligibility has not been confirmed.
- **Built:** UADS does not ask for or receive Mobile Money PINs or OTPs. The customer is warned not to pay again if charged while order status remains pending.
- **Built:** hosted payment navigation requires HTTPS and a Paystack hostname/subdomain.
- **Tested:** focused static safety checks 12/12 passed.
- **Not tested:** authenticated Express/browser runtime, live Paystack Mobile Money availability, sandbox transaction, signed webhook end-to-end and production logs.
- **Not deployed:** GitHub and Render unchanged.


## v1.4.19 implementation update
Eight business-growth features have been added to source. Details and precise verification boundaries are recorded in `UADS-MASTER-IDEA-AND-REQUIREMENTS-REGISTER.md`, `UADS-COMPLETION-REGISTER.md` and `UADS-v1.4.19-EIGHT-GROWTH-FEATURES-REPORT-2026-12-07.md`. Static checks pass; authenticated runtime, database migration, browser and deployment verification remain outstanding.


## v1.4.24 launch completion audit

The current launch gate is documented in `LAUNCH-COMPLETION-AUDIT-v1.4.24-2026-12-08.md`. Static suite passes; runtime HTTP testing is blocked by the missing local Express dependency. External Paystack, supplier, messaging-provider and production deployment checks remain unverified. Do not treat this source ZIP as production-ready.


## v1.4.26 six-priority feature update (8 December 2026)

The current ZIP carries forward the six agreed feature areas: saved recipient numbers, customer/agent sharing, agent flyer maker, 13-hour refund workflow, daily sales report and customer in-app notifications. This increment adds native device share-sheet support with clipboard/prompt fallback for customer referral and agent storefront links, and administrator daily-sales CSV export with Africa/Accra timezone and clear separation of refund requests from confirmed payouts.

Verification: 620 static checks passed, zero failed. The SQLite suite passed schema/migration, growth, dispute, backup smoke and isolated restore checks, then stopped at the admin-security test because Express was not installed. No live Paystack refund, external SMS/email/WhatsApp, supplier transaction, browser runtime or deployment is claimed.

## v1.4.28 — private messaging implementation

Private in-app messaging has been added for customer support, agent-to-own-customer conversations and administrator review/replies. The schema stores participant roles and IDs, and authenticated routes check the current participant before returning message history. Agents can initiate a conversation only with a customer who has an order attributed to that agent; agent customer lookup is limited to those customers and masks phone numbers. Customers may reference only their own orders. Messages are length-limited and cleaned; closed conversations reject replies. The customer, agent and admin interfaces include conversation views.

Focused static authorization/UI checks passed 15/15; SQLite schema, participant isolation, read-state and foreign-key checks passed; server and inline page syntax checks passed. Full HTTP runtime verification remains blocked because Express is absent from the extracted dependency directory and npm registry DNS is unavailable. Automated SMS, email and WhatsApp are not connected. Not deployed.

## v1.4.29 — approved Play Zone restoration and package repair

Restored the owner's approved 12-game collection: IDs 16, 6, 29, 66, 33, 38, 22, 86, 87, 92, 93 and 110. The hub omits excluded IDs 18, 58 and 75. Ten additional interactive local game flows were added for Bubble Shooter, Vocabulary Builder, Synonym Challenge, Geography Quiz, French Learning, Data Detective, UADS Business Tycoon, Scam Detective, Daily UADS Challenge and Quiz Battle; Draughts and Oware were retained. Added a selected-game static regression test. Also restored the missing `.env.example` template with safe-off defaults and placeholders only. The full static suite passed with 667 PASS lines and zero FAIL lines; root JS and public inline JS syntax checks passed. Independent SQLite checks passed through Daily Word, but the complete SQLite runtime suite still stops when it requires the unavailable Express package. No browser/device testing or deployment is claimed.


## v1.4.32 — role-specific navigation patch

Customer, agent and administrator navigation were aligned to the owner's requested role-specific destinations. The implementation is UI/navigation only; existing server-side access gates were preserved and not weakened. See `UADS-ROLE-SPECIFIC-NAVIGATION-RELEASE-v1.4.32-2026-12-08.md` for the recovered-baseline limitation, verification results and deployment status.


## v1.4.34 — Customer navigation and agent refund visibility (8 December 2026)

Updated customer bottom navigation to Buy Data, Track, Account, Agent, Help and More. Added agent dashboard links to Daily Word, Play Zone, storefront sharing and a new own-order refund-status panel. Added authenticated read-only `/api/agent/refunds`, filtering manual and 13-hour automatic refund records by the signed-in agent's `agent_id`; private customer contact details and administrator notes are omitted. Agents cannot approve or pay refunds. Focused navigation and refund tests pass (8/8 each), and an isolated SQLite test confirms that only the selected agent's refund records are returned. Full static suite passes with 723 PASS markers. The SQLite suite still stops at Express-dependent admin HTTP tests because Express is unavailable; `npm ci` failed with npm's `Exit handler never called` error. Browser/device E2E, external payment/supplier/messaging/backup tests, GitHub push and Render deployment were not performed. Full 19-section plan remains incomplete; see `UADS-MASTER-PLAN-19-SECTION-AUDIT-v1.4.34.md`.


## v1.4.39 consolidation

The supplier relationship pipeline and technical supplier directory now share a canonical supplier ID. Paystack/OpenAI admin credential portals and the agent messaging/content branch have been consolidated. This is a source candidate only; external credentials, runtime HTTP tests, mobile/browser acceptance, and deployment remain outstanding.

## v1.4.51 — Two-mode catalogue pricing (9 December 2026)
- Implemented persisted Normal Price and Percentage Markup settings in the admin Bundle Prices & Availability section.
- Catalogue price fields are explicitly UADS base/reference prices. Percentage mode calculates the customer price using base × (1 + markup/100), rounded to two decimals.
- New public catalogue responses, checkout pricing, promo quotes and price-alert comparisons use the calculated customer price. New orders snapshot both base and selling prices; prior orders are unchanged.
- Admin setting changes are activity-logged. Markup input is validated from above 0% through 500%.
- Focused pricing regression checks and static suite verification are recorded in the v1.4.51 release report. No live deployment or real-money checkout was performed.


## v1.4.52 — EXCELLENT assistant branding (9 December 2026)
The UADS AI assistant display name is EXCELLENT across customer, agent and admin interfaces. OpenAI remains the underlying provider; protected endpoints, credential handling and transaction restrictions are unchanged. See `UADS-EXCELLENT-ASSISTANT-BRANDING-v1.4.52-2026-12-09.md`. This release is not deployed.


## v1.4.53 — Official UADS customer support email (9 December 2026)
- Set amlalojonas18@gmail.com as the default support email, including fallback for existing blank saved settings.
- Added clickable email contact on the homepage and direct email links in the Help Centre and agent storefront. Admin editing remains available.
- This is a contact display/configuration update only; it does not connect an inbox or send/receive email automatically. Not deployed.


## v1.4.54 — Evidence-based transaction status and progress (9 December 2026)
- Added shared smart status indicators and an expandable four-stage order progress tracker to customer, agent and administrator order views, plus public delivery tracking.
- Green completion ticks are evidence-gated: payment requires Paid plus `payment_confirmed_at`; delivery requires Delivered plus `delivered_at`. A success-like status without its confirmation timestamp is shown as “Confirmation is missing”, never green.
- Pending, processing, failed/rejected and missing-confirmation states remain visually distinct. The UI derives each view from current server-returned status, so a later failed/reversed status removes the success tick on refresh.
- This is a presentation/progress update using existing server fields. It does not create a supplier integration, independently validate network delivery, or add new refund/withdrawal provider confirmations. Not deployed.


## v1.4.55 — Flexible catalogue stage 1 (2026-12-09)
Added canonical administrator-managed networks and free-form bundle records. This is a backend foundation only; public catalogue, checkout and agent migration are subsequent stages. No automatic supplier fulfilment is enabled.


## v1.4.56 — Flexible catalogue stage 2 (2026-12-09)
Added the administrator-facing Flexible Catalogue Manager for creating networks and custom bundle sizes, setting prices, and activating/deactivating catalogue entries. Public catalogue, checkout and agent migrations remain subsequent stages.


## v1.4.57 — Payment process stage 1: Paystack webhook credential hardening (9 December 2026)
The Paystack webhook now uses the credential-store-aware signing-secret accessor, ensuring encrypted admin-managed webhook credentials are honoured. Added a regression test. Existing transaction verification and duplicate-settlement safeguards remain unchanged. No live payment was made; not deployed.

## v1.4.58 Payment-to-order settlement guards
Implemented strict Paystack transaction-to-payment/order matching and eligibility checks, with idempotent duplicate handling and a Needs review state for successful but conflicting transactions. Added 11 settlement guard regression checks. No sandbox or live Paystack round-trip was performed; not deployed.


## v1.4.59 — Verified financial ledger
- Added an append-only double-entry GHS journal for verified Paystack payments, confirmed deliveries, agent earnings payable and provider-confirmed refunds.
- Added an authenticated read-only financial ledger/reconciliation endpoint.
- No live transfers, payout integration, supplier costs or historical auto-backfill were enabled.

## v1.4.60 — Refund and financial reconciliation
Implemented payer snapshots for authenticated Paystack checkout, guarded provider-confirmed refund matching, idempotent refund journal postings across refund completion paths, and an admin-only exception report for payment/delivery/refund ledger gaps and mismatches. This does not enable third-party payer checkout, payouts, or bank-balance verification. Not deployed.


## v1.4.61 — Supplier cost and agent earnings reconciliation
- Added an administrator-only, evidence-referenced supplier cost register for paid and delivered orders.
- Added agent earned, admin-recorded withdrawal and pending/reserved balance reconciliation.
- Kept manually entered costs and admin-marked withdrawals clearly distinguished from provider-confirmed activity.
- No live supplier purchases or money transfers are initiated.

## v1.4.62 — Consolidated financial reports and audit trail

Added an administrator-only date-filtered financial report covering confirmed payment journal totals, delivered sales revenue, agent earnings payable, refunds, recorded supplier costs, operating expenses, manually recorded payment fees, withdrawal records, daily journal activity and financial audit events. Added checks for missing journal postings and unbalanced events. Bank cash available, provider-verified fees and net profit remain explicitly unknown rather than inferred. This is a management report, not an audited statement; no live money movement was added.


## v1.4.63 — Secure withdrawal workflow stage 7 (10 December 2026)
Added owner-only, TOTP-protected one-use administrator invitations with 24-hour expiry and revocation. Invitees receive full owner-level access, explicitly disclosed; no least-privilege finance role exists yet. Added a separate TOTP-protected Processing transition requiring an administrator different from the approver. Provider evidence is restricted to the processing administrator and remains unverified; no manual Completed action or live transfer exists. Not deployed.


## v1.4.64 — Money process stage 8: provider-confirmed withdrawals (10 December 2026)
Added read-only Paystack transfer verification for agent payouts and UADS business-wallet withdrawals. Verification checks exact reference, success status, GHS amount, recipient name and account/mobile number. Removed manual agent Mark paid; a distinct administrator with fresh TOTP must verify after separate approval and processing. Provider references are globally unique and agent payout audit history is retained. No transfer initiation or live payout is enabled. Paystack direct settlements are excluded from the transfer endpoint and require separate settlement reconciliation. Not deployed.


## v1.4.65 — Paystack settlement reconciliation
- Added an administrator-only, read-only Paystack settlement list and transaction reconciliation screen.
- Matches provider settlement transaction references against local paid payments using exact amount, GHS currency and test/live environment.
- Saves provider snapshots separately from the financial ledger; does not infer bank cash, create withdrawal availability or initiate transfers.
- Reconciliation supports up to 1,000 transactions per request and flags truncation.
- See `UADS-MONEY-PROCESS-STAGE9-PAYSTACK-SETTLEMENT-RECONCILIATION-v1.4.65-2026-12-10.md`.
- Not deployed; live provider round-trip not performed.

## v1.4.66 — Finance exception review queue
A persistent admin-only queue now records settlement transaction mismatches for follow-up. Administrators can mark items Open, Under review or Closed with an audit note. Repeatedly observed closed mismatches reopen. This workflow does not correct payments or create cash balances. Bank reconciliation remains deferred because UADS has no bank account.


## v1.4.67 — Backend integration readiness

- Added production-SQL database integration coverage for the finance exception review queue (10 assertions).
- Full HTTP/API integration remains blocked because Express could not be installed in the build environment. No live payment calls or deployment.

## v1.4.68 — API integration readiness

- Added a dependency-aware API readiness diagnostic for finance exception routes. It checks lockfile consistency, route mounting behind the admin guard, and installed runtime dependencies.
- 7 structural checks passed. Runtime dependency check is explicitly BLOCKED (Express and bcryptjs unavailable); no HTTP/API integration pass is claimed.
- Dependency installation timed out. Next action in an environment with package-registry access: `npm ci`, then `npm run test:api-readiness`.

## v1.4.69 — CI workflow for dependency recovery

Added a GitHub Actions workflow for Node 22.16.0 to run `npm ci`, API readiness and `npm test` on push and pull request. The workflow is authored but has not been pushed or executed. Local `npm ci` timed out and offline installation lacks `wrappy@1.0.2`; authenticated API integration remains unverified.

## v1.4.71 — Fixed navigation

- Sticky header/navigation added to the administrator portal, agent dashboard and agent storefront pages.
- Package version, lockfile, version tests, source manifest and package checksums aligned at 1.4.71 (no v1.4.70 release exists).
- Static suite passes. Four SQLite tests that need Express and bcryptjs are blocked in this workspace (no registry access); no pass is claimed for them. No live payment calls or deployment.
