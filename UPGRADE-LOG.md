## v1.4.11 — DataPlug webhook secret and signature hardening (6 December 2026)

- Replaced the reference ZIP's older webhook registration behavior, which could return the signing secret to the browser, with disabled-first registration and server-side secret matching before enablement.
- The browser receives only the webhook URL and a confirmation that the secret remained server-side; no clipboard copy action is exposed.
- Enforced a 10-digit Unix-second webhook timestamp and retained the five-minute replay protection, raw-body HMAC, event-header matching, duplicate-event handling and terminal-state protections.
- Added focused webhook hardening and setup-safety regression tests; updated the release version and checksums.
- These tests do not prove a live DataPlug account or webhook event. The previously exposed chat secret is not reused. Automatic supplier purchases remain disabled.
- Production remains blocked by ephemeral Render Free SQLite storage and unverified live payment/supplier/AI integrations.

## v1.3.9 — administrator API route-guard regression coverage (5 December 2026)

- Added `admin-route-guard-test.js` to enumerate administrator API route declarations and assert that all endpoints except the rate-limited login route use `auth('admin')` or the shared authenticated middleware `A`.
- The test found 81 administrator route declarations, including duplicate/alias registrations; no unguarded administrator endpoint was found other than the deliberately public-to-login login handler, which has its dedicated rate limiter.
- This verifies route-level authentication coverage only. It does **not** implement role-specific least-privilege permissions; v1.3.8 remains fail-closed for all non-owner administrator roles.
- Updated package/lockfile version and release-documentation regression checks.
- Full static suite passed. Express-dependent runtime checks remain blocked by unavailable dependency installation. No live Paystack, supplier, or Render deployment test was performed.


## v1.3.8 — fail-closed administrator role gate (5 December 2026)

- Added an authenticated middleware guard that permits only the existing bootstrap `owner` role to access administrator endpoints. Unknown/future administrator roles receive HTTP 403 instead of silently inheriting full owner access.
- This is an interim security containment, **not** the completed role-based permission system. No administrator/sub-administrator creation or permission assignment is enabled. A complete route-to-permission matrix and runtime authorization tests remain required before adding other staff roles.
- Added `admin-role-gate-static-test.js` and included it in the static regression suite.
- Updated package and lockfile version to 1.3.8.
- Runtime security test remains unverified because Express dependencies could not be installed in this environment. Do not treat this release as production-cleared.

## 5 December 2026 — v1.3.7 full audit and release-documentation correction

**Code baseline:** `UADS_2026-12-05_DELIVERY_LIFECYCLE_CONSISTENCY_v1.3.6.zip`.
**Updated package:** `UADS_2026-12-05_FULL_AUDIT_RELEASE_DOCS_v1.3.7.zip`.

### Implemented
- Audited the v1.3.6 archive and compared it with v1.3.0 and v1.3.5.
- Corrected stale release labels in README and the implementation report; v1.3.6 was previously still described as v1.3.5 in those documents.
- Added `UADS-FULL-AUDIT-REPORT.md` covering version changes, test evidence, security/runtime limits, external integration gates and outstanding roadmap work.
- Added `release-docs-test.js` to ensure package version and release-document labels remain aligned and the 13-hour refund policy remains documented.
- Preserved all source files and workflows from v1.3.6; this increment does not enable live payments, supplier fulfilment or external notifications.

### Verification
- The v1.3.6 archive SHA-256 manifest verified before changes.
- Full static test suite rerun; results are recorded in `PREDEPLOYMENT-TEST-REPORT.md`.
- SQLite schema, dispute, backup and isolated restore checks rerun; Express-dependent tests remain blocked by unavailable dependency installation.
- Final ZIP integrity and SHA-256 manifest verified.

### Limitations
- No live provider calls, customer payments, supplier purchases, refunds, mobile-money payouts, external messages, production deployment or browser/mobile E2E were performed.
- v1.3.7 is an audited source package, not a live or production-cleared release.

## 5 December 2026 — v1.3.6 delivery lifecycle consistency (source baseline)

**Baseline:** `UADS_2026-12-05_AUTO_REFUND_DELIVERY_LOCK_v1.3.5.zip`.
**Updated package:** `UADS_2026-12-05_DELIVERY_LIFECYCLE_CONSISTENCY_v1.3.6.zip`.

### Implemented
- Manual delivery confirmation now re-reads the order inside an immediate transaction and rejects terminal/refund states and existing refund records.
- Supplier completion now checks the same refund/order-state locks before updating the canonical delivered state; conflicts move the supplier job to `Needs verification` instead of falsely marking the order delivered.
- Supplier delivery attempts are blocked by automatic refund records and active/completed manual refund records.
- Customer/admin/agent views use consistent delivery state and delivered timestamp; admin order filtering includes delivery status.
- Added `delivery-lifecycle-consistency-test.js` with 19 focused regression assertions.

### Verification recorded in v1.3.6
- Static suite: 367 reported PASS assertions; lifecycle test 19/19 and refund/delivery lock 11/11.
- SQLite schema, delivery dispute, backup smoke and isolated restore drill passed.
- Express-dependent runtime tests, browser/mobile E2E, supplier and Paystack live tests, and deployment were not verified.

## 5 December 2026 — v1.3.5 automatic-refund delivery lock

**Baseline:** `UADS_2026-12-05_AUTO_REFUND_13_HOURS_v1.3.4.zip`.
**Updated package:** `UADS_2026-12-05_AUTO_REFUND_DELIVERY_LOCK_v1.3.5.zip`.

### Implemented
- The 13-hour refund worker rechecks each eligible order inside an immediate SQLite transaction before creating a refund.
- A supplier job that is still locally queued, has no provider order ID and has no recorded attempts is atomically cancelled before the refund is queued. The supplier worker and reconciliation query will not submit or retry cancelled jobs.
- If a supplier job is Submitting, Accepted, Processing, Needs verification or otherwise has evidence of an attempt, UADS does not automatically refund it at the threshold. It records a reconciliation-required event and waits for the supplier outcome, preventing a possible data-plus-money double benefit.
- Once an automatic refund is queued, the order moves to `Refund Pending`; supplier processing checks the refund lock and refuses further local attempts.
- Exact payment amount and Paystack-confirmed completion requirements are preserved.
- Added `automatic-refund-delivery-lock-test.js` with 10 focused regression checks and included it in `npm run test:static`.

### Verification
- `node --check server.js`: passed.
- Delivery-lock regression checks: 10/10 passed.
- The 13-hour refund regression checks and complete cumulative static suite are recorded in the pre-deployment report.
- No live supplier cancellation, Paystack refund, HTTP runtime test or production deployment was performed.

### Safety limitation
A request already accepted by a supplier cannot be reliably cancelled by UADS unless that supplier exposes and confirms a cancellation operation. In that situation, UADS holds the refund until delivery status is reconciled; it does not falsely promise immediate refund at 13 hours.

# UNIQUE AND AUTHORISED DATA SHOP (UADS) — Core Website

This is the consolidated UADS development project.

**Current package:** v1.3.5 — 13-hour automatic refunds now lock unsubmitted supplier jobs and defer refunds when supplier acceptance is uncertain. See `UPGRADE-LOG.md` for exact changes and verification limits.

## Project structure
- `server.js` — Express + SQLite backend and API routes
- `public/index.html` — public customer-facing UADS homepage
- `public/app.html` — customer account, orders, refunds, support and administrator application shell
- `public/play-games.html` — exact Play and Learn Games page supplied by the owner
- `public/agent-dashboard.html`, `public/agent-store.html`, `public/agents.html` — agent application, dashboard and storefront pages
- `admin-extras.js` — administrator security, reports, receipt features and operating-expense ledger
- `BUSINESS-STARTUP-AND-OPERATIONS.md` — establishment checklist, operating controls and launch gates
- `public/faq.html` — customer help centre and FAQ
- `public/manifest.webmanifest`, `public/sw.js`, `public/icons/` — installable public-site PWA shell
- `totp.js` — authenticator-app two-step login
- `package.json` — runtime dependencies and test commands
- `*-test.js` — static and SQLite checks

## Core business decisions
- UADS full business name must be visible to customers.
- Initial catalogue focus: MTN Ghana, 1GB–30GB. Telecel and AirtelTigo packages become customer-orderable only after DATAPLUG mapping and UADS retail prices are configured.
- A provider-specific JUSTBUY/DATAPLUG Cheap Data API adapter is included for live package lookup, wallet balance, purchase, order tracking and signed webhooks. The API key and webhook secret are server-side only. The provider docs do not include SIM activity/eligibility verification. Automatic delivery remains disabled until the owner configures credentials, confirms wallet funds and mappings, and authorises a real test delivery.
- Paystack test/live configuration gates, webhook verification, transaction reconciliation and refund submission workflows exist in code; production is not connected until the account holder configures approved live credentials and webhook signing secrets privately.
- Recipient checks validate Ghana mobile format and common MTN prefixes only. The uploaded DATAPLUG API documentation does not provide SIM activity or eligibility verification.
- Agent earnings use Option A: agent selling price minus UADS base price. Earnings are not final until delivery is confirmed and refunds are excluded.
- Unconfirmed paid orders enter the automatic refund workflow after 13 hours. Before refunding, UADS cancels only supplier jobs that are still locally queued and have never been submitted. If the supplier request was submitted, accepted or has an uncertain outcome, refund is held for supplier reconciliation; the system must not issue both data and money. A refund lock blocks any further local supplier attempts. The exact recorded Paystack payment amount is requested. A queued or processing refund is not a completed refund; completion requires provider confirmation.

## Administrator privacy
- There is no administrator link on the public homepage.
- `/admin` deliberately returns Not Found.
- The private entry path is configured by the server environment variable `ADMIN_PORTAL_PATH`. If not set, the development default is `/uads-owner-console`. It is not linked publicly and sends noindex/no-cache headers.
- The entry path is not a security boundary. Administrator data and actions are protected by the separate administrator login, HttpOnly session cookie and server-side `auth('admin')` checks.
- Enable authenticator-app two-step login immediately after the first authorized administrator login.
- Use a strong unique administrator password. Never put credentials, OTPs, Paystack keys or database secrets in GitHub, browser files or chat.
- The customer/admin app shell is noindex and no-store. Do not expose admin links in public navigation or customer messages.

## Functional scope present in this project
- Customer registration/login and account session
- Product catalogue and owner-managed MTN prices
- Order creation and duplicate-order protection
- Paystack test-mode checkout, webhook signature checking and transaction verification
- Customer order history and public reference-only order tracking
- Delivery timing fields, manual delivery confirmation, failure history and manual retry
- Customer refund requests and delivery disputes
- Thirteen-hour automatic refund queue and Paystack refund processing
- Customer in-app notifications and support tickets
- Agent application, approval, login, storefront, agent prices and Option A earnings
- Business settings, announcements, system alerts, monitoring and local SQLite backups
- Admin password change, optional TOTP setup, activity log, CSV export and profit report
- Administrator-only operating-expense ledger with reason-required voiding and an estimated operating-result summary
- Isolated SQLite backup restore drill for integrity, core records, settings and foreign-key consistency
- Health monitoring now reports the remaining off-server/production recovery gap accurately; it no longer claims the isolated restore drill is missing.
- Customer FAQ/help centre page with ordering, network, payment, delivery, refund and support explanations
- Installable public-site PWA manifest, install prompt and conservative service worker cache (public shell only; API, account and admin pages are excluded)
- Play and Learn Games

## Setup and tests
- Node.js 22.13+ is required for `node:sqlite`.
- Install with `npm install`.
- Run `npm test`.
- Start with `npm start`.

Use Paystack test credentials for development. The payment code supports live mode only behind explicit production gates: an eligible/approved Paystack account, a live secret key stored privately, NODE_ENV=production, HTTPS PUBLIC_URL and PAYSTACK_LIVE_ENABLED=true. Do not accept real customer payments until Paystack sandbox, webhook, reconciliation, refund, backup/restore and mobile-browser tests have passed.

## Known launch blockers
1. Full runtime/API and browser end-to-end tests still need to run in a normal Node.js environment after dependencies install.
2. Paystack test credentials and webhook configuration must be set and tested privately.
3. Customer password-reset delivery is not connected to email or SMS.
4. SMS/email/WhatsApp outbound notifications are not connected; notifications are in-app only.
5. SIM active/eligibility verification is not available without a verified carrier/supplier interface.
6. The JUSTBUY/DATAPLUG API adapter is implemented, but the supplier account/key, webhook and automatic fulfilment have not yet been connected or live-tested.
7. A separate off-server backup and a restore drill against the deployed production database are still required; the included isolated SQLite drill is not a production restore test.
8. Actual wholesale costs, retail prices, policies, support contacts and tax/accounting treatment must be verified by the business owner with an appropriately qualified local professional where required.
9. The package has not been deployed to Render. A live deployment and production smoke test have not been verified.

## Morning update — 4 December 2026
The shared customer/account/administrator interface now uses the UADS green/orange brand palette in both light and dark mode. A theme regression test is included in `npm run test:static`. The latest morning static suite passed all 111 checks. Runtime HTTP tests still require installing the declared npm dependencies in a normal Node.js environment; see `IMPLEMENTATION-REPORT.md` for exact verification limits.


Afternoon update (4 December 2026): administrator entry-path static regression checks are included in `admin-portal-static-test.js` and `npm run test:static`.


## Upgrade history

See `UPGRADE-LOG.md` for the cumulative, dated record of changes in each delivered ZIP.

### Afternoon session — 4 December 2026
- Added `admin-portal-static-test.js` and included it in `npm run test:static`.
- The test checks private administrator route configuration and validation, the hidden public `/admin` route, noindex/no-store response headers, redirect to the administrator screen, separate admin API login, and the two-step authentication prompt.
- Verification recorded: 119 static checks passed; SQLite dispute and backup smoke tests passed.
- Runtime authentication and live deployment remain unverified. See `IMPLEMENTATION-REPORT.md` and `UPGRADE-LOG.md`.


### Evening session — 4 December 2026
- Updated the agent dashboard, public agent directory and agent storefront to the UADS green/orange brand palette, removing the remaining legacy pink tokens from those pages.
- Added `agent-portal-static-test.js` to `npm run test:static`. It checks the agent application endpoint, rate limit, active-account login rule, application/status UI, customer registration in agent checkout, storefront links and theme consistency.
- The new agent portal regression checks passed 12/12. The expanded static suite now contains 131 checks.
- The agent application form was already present in `public/agent-dashboard.html`; applicants submit an application and must wait for administrator approval before agent login becomes available.
- Full agent registration/approval/login and customer checkout remain unverified at runtime. This evening package has not been deployed.

### Setup readiness check
After installing dependencies with `npm install`, copy `.env.example` to `.env`, fill only the required server-side values in your private environment, and run `npm run preflight`. The preflight does not reveal secret values. It checks dependencies, private admin path, first-owner seed settings, HTTPS, Paystack test/live gates, the Paystack webhook signing-secret check, the automatic-refund safety gate, supplier HTTPS endpoint and backup-directory privacy. Never commit `.env` or share passwords, API keys, OTPs or PINs.


### Latest preflight validation update
The preflight rejects the sample Paystack key and obvious placeholder administrator passwords. Run `npm run test:static` to execute its five regression checks along with the existing static suite. A passing preflight does not prove that a Paystack account, live payment flow, administrator login or deployment is operational.

## Deployment preflight and storage safety
Run `npm run preflight` before configuring or deploying the service. The check verifies the supported Node.js version, installed dependencies, administrator seed settings, private administrator path format, Paystack test-key placeholder status, HTTPS public URL, database parent writability, and that both the SQLite database and backup directory are outside `public/`. It also warns when `NODE_ENV` is not `production`; set `NODE_ENV=production` on the live service so session cookies receive the `Secure` attribute. The preflight does not connect Paystack, create accounts, deploy the service, or prove that a backup can be restored.


### 5 December 2026 — Backup recovery test upgrade
- Added `backup-restore-drill-test.js` and wired it into `npm run test:sqlite`.
- The isolated drill creates a temporary SQLite source database, takes a SQLite online backup, restores a copy to a separate database file, and verifies integrity, representative customer/order/payment/refund/settings records, and foreign-key consistency.
- This test validates SQLite backup/restore mechanics only. It does not test the live admin backup endpoint, a deployed production database, off-server storage, or disaster-recovery credentials.


## Latest merged increment — 5 December 2026 (v1.0.4)
- The current package combines the APEX 1.0.3 readiness, backup restore, and backup-monitor hardening with the customer Repeat this order improvement.
- Repeat this order is available only for Paid + Delivered orders, uses current catalogue pricing, blocks unavailable bundles, and requires normal confirmation for a new order.
- `NEW-IDEAS-ROADMAP.md` tracks all 37 additional ideas. Roadmap entries are not claims of implementation.
- Run `npm run test:static` to include repeat-order regression checks. Full runtime and production deployment remain separate verification steps.


### 5 December 2026 — Financial operations foundation
- Added an administrator-only operating-expense ledger with date, category, description, amount, payment method and optional receipt reference.
- Added reason-required voiding instead of silent deletion; all create/void actions are audit logged.
- Added a financial summary that separates payments collected from delivered-order revenue and estimates an operating result after entered wholesale costs, accrued agent earnings and recorded operating expenses.
- Added the ledger and summary to the administrator Security & Reports area.
- Added `BUSINESS-STARTUP-AND-OPERATIONS.md` with establishment, daily/weekly/monthly controls and launch gates.
- Added six focused static regression checks.
- Limits: this is not statutory accounting; missing costs and external obligations affect results. No legal registration, tax status, supplier authorization, bank setup, payment activation or production deployment is created by these files.


## Latest package update — v1.2.5
Customer promo codes are wired into standard customer checkout with server-side pricing and transactional usage reservation. Public order tracking now requires the order reference plus the last four recipient digits, uses a rate-limited POST endpoint, and returns limited status information. See `UPGRADE-LOG.md`, `IMPLEMENTATION-REPORT.md` and `UADS-COMPLETION-REGISTER.md` for exact tests and blockers. Runtime HTTP tests, live Paystack/supplier operations and deployment remain unverified.

Accounts are optional (v1.2.6): customers can buy as a guest on the main shop and on agent storefronts by giving a name, phone number and optional email, and can save an account with a password afterwards. Guests cannot use promo codes. Public tracking limits are stored in the database. Run `npm install` first; `package-lock.json` is included. See `UPGRADE-LOG.md` for details and limits.

Latest package: v1.2.5. See `UPGRADE-LOG.md` and `UADS-COMPLETION-REGISTER.md` for verified changes and outstanding work.

- **Added in v1.1.1:** new price alerts immediately check the current catalogue price and notify the customer if the target is already met; alerts are closed after notification. Admin price updates continue to trigger qualifying saved alerts. Notifications are in-app only.
- **Added in v1.1.0:** admin catalogue price changes trigger saved customer price alerts.
- **Added in v1.0.9:** back-in-stock in-app alerts, measured 30-day delivery-time display (minimum five completed orders), and mark-all-notifications-read endpoint.


## v1.2.0 integration foundation
- Paystack production key gate, current timestamped webhook-signature verification, pending-payment reconciliation, provider-backed approved refunds, idempotent refund references and refund reconciliation. Production money movement remains disabled unless the live account and explicit environment gates are configured.
- JUSTBUY/DATAPLUG Cheap Data API adapter for live package lookup, wallet balance, purchase, order tracking and signed webhooks. The API does not provide SIM activity/eligibility verification. Automatic dispatch is off until private credentials, mappings, wallet funds and an authorised test are confirmed; see `INTEGRATION-CONTRACT.md`.
- Separate Telecel and AT bundle catalogue and network-aware customer order flow; MTN supplier bundle-code mapping.
- Static tests cover provider configuration and mocked supplier adapter responses. No live provider call or deployment is claimed.

Verification note: the full static regression suite passes, and the integration schema, dispute, backup and isolated restore smoke tests pass. Runtime API tests still require installing the declared dependencies. No live Paystack or supplier credentials are included.


### OpenAI assistants
Version 1.2.2 adds customer and admin AI assistants. Configure `OPENAI_API_KEY` (and optionally `OPENAI_MODEL`) as private server environment variables. The key must never be exposed in browser code or committed. The assistant is advisory only and cannot perform business transactions. See `INTEGRATION-CONTRACT.md`.

## 5 December 2026 — v1.3.6 delivery lifecycle consistency
- Hardened manual delivery confirmation: the order is re-read inside `BEGIN IMMEDIATE`; confirmation is refused if the order has entered refund/closed status or if any automatic refund record or active/completed customer refund exists. The update must affect a row before events, points, referral rewards or notifications are written.
- Hardened supplier delivery: supplier dispatch is blocked when any automatic refund record exists or a customer refund is active. A supplier success response cannot overwrite refund/closed order states; a conflict is retained as `Needs verification` for administrator reconciliation.
- Added delivery-status filtering to the administrator order list. Customer orders/tracking and agent order history continue to use the canonical order delivery status and delivery timestamp; agent delivered counts and earnings remain tied to confirmed delivered orders.
- Added `delivery-lifecycle-consistency-test.js` (19/19 passed) and expanded refund/delivery lock checks (11/11 passed).
- Verification: full `npm run test:static` passed with 367 PASS assertions; `node --check server.js` passed as part of the suite. Four SQLite/schema/backup/restore test stages passed before the suite reached `admin-security-test.js` and stopped because `express` is not installed in this isolated environment. Remaining Express-dependent runtime tests were not run.
- No real supplier delivery, Paystack refund, browser session, or production deployment was performed. Manual delivery confirmation is an audited staff confirmation; it does not itself send data or independently verify network delivery.


## v1.4.0 — portal navigation, theme and competitor benchmark (6 December 2026)

### Starting point
- Exact baseline inspected: `UADS_2026-12-05_ADMIN_ROUTE_GUARD_v1.3.9.zip` (302,364 bytes; 163 ZIP entries).
- Preserved this source tree as the sole upgrade base. No earlier ZIP was used.

### Implemented
- Administrator portal navigation grouped into three expandable sections, retaining all 22 original destinations.
- Agent portal navigation grouped into three expandable sections with working page anchors and a customer-help note that does not expose private customer records.
- Restored a restrained pink accent alongside green and orange across the public, agent and admin interfaces; updated dark-mode surfaces.
- Improved visual treatment of homepage and agent storefront bundle cards.
- Added `COMPETITOR-BENCHMARK-2026-12-06.md` with 11 public platform feature comparisons, UADS gaps, recommendations and source URLs.
- Added `portal-navigation-static-test.js`; updated theme and agent portal tests.

### Verification
- Inline JavaScript syntax checks for all four edited HTML files passed.
- Portal navigation static checks passed 7/7.
- Full static suite and exact totals are recorded in `PREDEPLOYMENT-TEST-REPORT.md` after final rerun.
- `npm test` did not complete: the SQLite suite reached the Express-dependent `admin-security-test.js` and failed because `express` was unavailable. The attempted `npm ci` did not complete in this environment.

### Not done / not claimed
- Official MTN, Telecel and AT logo files are not installed. The card treatment is improved, but real network logos are still outstanding.
- Agent storefront Telecel/AT ordering remains unsupported by the existing schema and server guard; this needs a dedicated network-aware migration.
- No Paystack, DATAPLUG or OpenAI live credentials were configured or tested.
- No real payment, data delivery, refund, Render deployment or production smoke test was performed.

### Release classification
Source ZIP only. Not cleared for production.


## v1.4.1 — multi-network agent storefront pricing (6 December 2026)

### Starting point
- Exact baseline: `UADS_2026-12-06_PORTAL_THEME_COMPETITOR_AUDIT_v1.4.0.zip`.
- No earlier package was used. All existing v1.4.0 files and features were carried forward.

### Implemented
- Network-aware agent pricing for exact Telecel/AT bundle records.
- Agent dashboard pricing controls for additional networks.
- Agent storefront cards and checkout now pass the selected network and bundle code.
- Server-side order pricing uses the agent's network-specific price or falls back to the UADS base price; below-base prices are rejected.
- Supplier/network configuration and exact-package checks remain mandatory.

### Verification
- Dedicated SQLite/static agent-network-pricing test passed.
- JavaScript syntax checks passed for server and both agent pages.
- Complete static suite and runtime-suite limitation recorded in the release test report.

### Not done / not claimed
- Live Telecel/AT ordering cannot be demonstrated until DATAPLUG is configured with valid supplier funds, package mappings and delivery permissions.
- No official network logos, live Paystack/OpenAI connection, production deployment or production smoke test are claimed by this release.


## v1.4.2 — network logo references and expanded research (6 December 2026)

### Starting point
- Exact baseline: `UADS_2026-12-06_MULTI_NETWORK_AGENT_PRICING_v1.4.1.zip`.
- No older package used; all v1.4.1 files and features carried forward.

### Implemented
- Homepage and public agent storefront cards now display actual MTN, Telecel and AT logo images from the public DataPlug website image URLs, with accessible labels and image-failure fallback.
- Added `network-logo-assets-test.js` to the static suite.
- Expanded competitor benchmark with DataPlug public storefront observations, DataConnectGH and FameTech API documentation, and operator self-service/offer-rule observations.

### Not done / not claimed
- Logo image files are remote-hosted and are not an official operator media-kit bundle; confirm commercial brand-use requirements.
- No live supplier API, wallet, purchase, webhook or delivery verification was performed.
- No production deployment or live payment test was performed.


## v1.4.5 — OpenAI API connection verification controls (6 December 2026)

- Built directly from v1.4.4; no existing files removed.
- Replaced deprecated OpenAI `max_tokens` with `max_completion_tokens`; captured token usage when returned.
- Added an admin-only, rate-limited live API test endpoint with a fixed test prompt and explicit UI confirmation before using API credits.
- Updated AI status and customer/admin privacy messaging.
- Added `OPENAI-INTEGRATION-REVIEW-2026-12-06.md` and the v1.4.4-to-v1.4.5 comparison report.
- Mock OpenAI unit test: 7/7 PASS; OpenAI integration static checks: 13/13 PASS. No real API call, key validation, billing check or production test was performed.

## v1.4.4 — supplier documentation conformance review (6 December 2026)

- Built directly from v1.4.3; no files removed.
- Reconciled the supplier identity report against the owner-supplied `justbuy-api-docs-all.txt` and the user's earlier acceptance of JUSTBUY/DATAPLUG. The manual explicitly identifies `https://api.dataplug.store/functions/v1` and documents the core API endpoints, Bearer auth and webhook signing contract.
- Corrected misleading admin/UI/report wording: the API documentation is supplied and matches the adapter, while account activation, credentials, wallet, webhook and live delivery remain untested.
- Kept the default-off owner acknowledgement gate and separate automatic-delivery gate.
- Added `supplier-contract-doc-conformance-test.js`; included it in `npm run test:static`.
- No live supplier request, purchase, Paystack transaction, OpenAI call or deployment was performed.

## v1.4.3 — fail-closed supplier contract verification (6 December 2026)

- Carried forward v1.4.2 without removing existing project files or features.
- Added `DATAPLUG_API_CONTRACT_VERIFIED=false` by default. Supplier adapter calls require both the private API key and explicit contract verification; automatic delivery cannot be active without both.
- Updated the admin supplier panel and readiness messaging to state that the public storefront host and adapter API host relationship is not independently verified.
- Updated deployment preflight and regression tests to enforce the default-deny supplier gate.
- Corrected the `.env.example` refund comment to the current 13-hour policy.
- No live supplier request, purchase, payment, webhook registration, production deployment or production smoke test was performed.


## Administrator-initiated refunds (v1.4.6)

An owner administrator can initiate a full refund immediately from any verified paid order in the Orders section, without waiting for the automatic 13-hour eligibility threshold. The action requires a reason and a second confirmation, submits the exact full order amount to the original Paystack transaction, records a stable refund reference before the provider call, blocks duplicate refund records, notifies the customer, and keeps the status Processing until Paystack confirms completion. If the provider response is uncertain, the same reference must be reconciled; do not submit a second refund. This feature requires a working Paystack connection and does not establish that credentials, billing, or production payout are configured.


## v1.4.6 — Administrator-initiated full refunds

Owner administrators can issue a full refund immediately for any verified paid order, without waiting for the automatic 13-hour threshold. The action requires a reason and confirmation, submits the exact amount to the original Paystack transaction, prevents duplicate refunds, notifies the customer, and waits for provider confirmation before Completed. Full refunds only; live Paystack operation and production deployment remain unverified.



## v1.4.9 — OpenAI deployment configuration

Added `OPENAI_API_KEY` as a private, unsynchronised Render Blueprint environment variable and set `OPENAI_MODEL` to the same safe default used in `.env.example` (`gpt-4o-mini`). Added a regression test to prevent the Blueprint and environment example from drifting apart. This prepares configuration only: it does not supply a key, connect to the OpenAI API, verify billing, or prove a live AI request.

## v1.4.8 — Feature visual presentation

Added a separate visual layer for existing customer, agent, administrator, reporting, refund, support, security, backup, monitoring and Play Zone areas. This is a presentation-only change; it does not activate or verify integrations or business workflows. See `FEATURE-VISUAL-RELEASE-v1.4.8.md`.

## v1.4.10 — Existing Render Free service; Blueprint removed
- Removed the active `render.yaml` Blueprint and its Blueprint-specific test/documentation from the release surface.
- Added an explicit Free-plan deployment guide and regression tests.
- No paid Render plan, disk, or database is requested.
- Production launch remains blocked until durable database storage and live integrations are independently verified.


## v1.4.12 — OpenAI Responses API transport upgrade (2026-12-07)
- Migrated the UADS AI assistant request from Chat Completions to the Responses API recommended for new projects.
- Added stateless request setting (`store:false`), Responses output parsing, usage mapping, and clearer quota/rate/credential error handling.
- Expanded mocked OpenAI tests.
- No API key was added, no live API call was made, and no production service was changed.


## v1.4.13 — Operations foundations and new ideas register (2026-12-07)

Added `/health`, 30-minute stuck paid-order admin finding, conservative public static asset cache headers with ETag/Last-Modified, and regression checks. Registered all eight new owner-approved ideas with explicit implementation states and safety requirements. External backups, compression, first-run CSV setup, MoMo-priority checkout, network verification, and agent QR/status artwork remain planned/not connected.


## v1.4.14 — encrypted off-site backup foundation (2026-12-07)
- Added AES-256-GCM encrypted Google Drive backup upload with OAuth refresh, download-after-upload verification, authenticated decryption and source SHA-256 comparison.
- Added admin-only manual backup and a bearer-token protected scheduled trigger endpoint. The daily schedule is supplied by an external scheduler, not an in-process timer, because Render Free may sleep.
- Added configuration and key-recovery documentation; no credentials or keys are included.
- Mocked provider flow and cryptographic tests pass. Live Drive connection, retention automation and separate production restore drill are not yet verified.


## v1.4.15 — public static compression (2026-12-07)

- Added native Node.js zlib compression middleware for eligible public static text assets, preferring Brotli then gzip based on `Accept-Encoding`.
- Added `Vary: Accept-Encoding`, compressed content length, and removed the uncompressed strong ETag on compressed responses.
- Explicitly bypasses APIs, private app shell, private/no-store/no-transform responses, range and HEAD requests, already encoded responses, non-text assets, small assets and bodies above 1 MiB.
- No dependency added. Dedicated tests: 18/18 passed. Full Express HTTP/browser/Render performance tests not run; not deployed.


## v1.4.16 — first-run setup checklist and CSV price import (2026-12-07)

- Added owner-only first-run setup progress API and dashboard checklist.
- Added CSV template download, preview, validation, and explicit confirmation for MTN, Telecel and AT catalogue prices.
- CSV import is limited to 8 KB / 100 rows, checks duplicate rows and required codes, binds import to the exact previewed CSV SHA-256, and applies all rows atomically with SQLite rollback.
- Preserved MTN stock/price alert behavior and agent-specific prices.
- Tests: CSV parser 10/10; SQLite import/rollback 4/4; setup static 13/13.
- Authenticated Express/browser runtime and production import remain untested; no GitHub or Render deployment.


## v1.4.17 — Mobile Money-first checkout guidance (2026-12-07)
- Added a customer-facing Mobile Money recommendation before redirecting to Paystack hosted checkout.
- Does not force payment channels; customer selects Mobile Money only if Paystack offers it for that transaction.
- Added PIN/OTP safety language, pending-payment duplicate-charge warning and HTTPS Paystack-host validation.
- Focused static tests: 12/12 passed. Live channel capability, sandbox payment/webhook, browser runtime and deployment remain unverified.


## v1.4.19 — Eight business-growth and trust features (7 December 2026)
- Added Accra/Kumasi local SEO landing pages, public status page, customer delivery timeline page, opt-in-only 30-day win-back list, paid sales by hour/weekday analytics, campaign presets with disabled promo-code draft creation, monthly agent statements with CSV export, and agent mini-lessons with persistent completion badge.
- Added admin/agent authenticated APIs and SQLite tables where required. Public status output is sanitized; win-back never sends messages; campaign promos remain disabled until reviewed.
- 16/16 focused static checks passed. Full runtime/API/browser tests and Render deployment are still outstanding.


## v1.4.21 — customer navigation and accessibility increment
- Added a mobile-first five-item customer quick navigation and expandable More menu with links to existing customer information pages.
- Replaced homepage agent directory exposure with Agent Login / Become an Agent entry points.
- Added a plain-language six-step ordering guide and optional browser speech playback.
- Added network-coloured bundle card presentation and clearer purchase wording; validity and restrictions are not invented.
- Preserved v1.4.20 logo, theme and Daily Word additions.
- Admin/agent full navigation inventory, server-side privacy tests and runtime/browser checks remain pending.


## v1.4.22 — dashboard navigation completeness
- Added direct admin navigation links to security and reporting sub-sections, including two-step login, password change, net profit, expenses, CSV export and recent activity.
- Added the existing agent password/security section to the agent navigation.
- Added focused dashboard navigation regression coverage.
- No placeholder links were added for messaging or features that do not yet exist.

## v1.4.23 — portal navigation search (2026-12-08)
- Added section search to the administrator portal so authorised staff can quickly find existing pages such as orders, refunds, prices, reports and security.
- Added section search to the agent portal for storefront, prices, sales, wallet, statements, lessons and support destinations.
- Search filters only navigation links; it does not grant access or change server-side permissions. Clearing search restores the full menu.
- Added accessible labels, live result counts and a focused regression test.
- Browser/screen-reader runtime and deployment remain unverified.


## v1.4.24 — consolidated launch completion audit (2026-12-08)
- Added an evidence-based launch completion audit and mandatory acceptance gates.
- Updated the master requirements register and completion register without removing prior requirements.
- Static regression suite: 592 PASS, 0 FAIL.
- SQLite suite: schema, growth, disputes and isolated backup/restore stages passed; runtime admin security stage blocked because `express` was unavailable after dependency installation timed out.
- No payment, supplier, external messaging, GitHub or Render production operation was performed. Release remains not launch-cleared.

## v1.4.25 — core-half verification milestone (2026-12-08)
- Added an evidence-based report for the first operational half: admin, agent, customer checkout/tracking, refunds, finance and reliability foundations.
- Updated package and lockfile versions to 1.4.25.
- Confirmed the full static suite completes successfully. SQLite suite is partially blocked by missing Express after backup/restore checks passed; dependency installation timed out.
- Messaging, admin-managed Daily Word scheduling, external payment/supplier verification and deployment remain explicitly outstanding.


## v1.4.26 — six priority features build (2026-12-08)
- Carried forward saved recipient numbers, agent flyer generation, 13-hour refund safeguards, daily sales reporting and customer in-app notifications from the verified v1.4.25 baseline.
- Added native device share-sheet support for customer referral links and agent storefront links, with clipboard/prompt fallback.
- Added administrator daily-sales CSV download. Export includes Africa/Accra timezone, collected payments, delivered revenue, pending paid orders, failed orders, refund requests and top bundles. It clearly labels refund request amounts as not confirmed payouts and neutralizes spreadsheet formula-leading cells.
- Added focused six-feature regression coverage and updated package/lock versions.
- Focused checks: six-priority 10/10; saved numbers 6/6; agent flyer 5/5; automatic refund 9/9; manual refund 10/10; server syntax passed. Full static and SQLite suite outcomes are recorded separately after execution.
- External SMS/email/automated WhatsApp, live Paystack refunds, browser runtime and production deployment remain unverified/not connected.

## Full 19-section master-plan audit addendum — 8 December 2026

- Preserved the v1.4.26 application source baseline without deleting or rewriting existing feature code.
- Added `UADS-MASTER-PLAN-19-SECTION-AUDIT-v1.4.28.md`, an evidence-based status matrix for all 19 owner-approved sections and a 30-item release checklist.
- Added `master-plan-audit-test.js` and included it in the static test script.
- Verification: v1.4.26 archive checksum and ZIP integrity verified; full static suite exit 0; five SQLite schema/SQL/backup/restore stages passed before Express-dependent runtime tests stopped because `express` was unavailable. Dependency installation timed out.
- This increment is documentation/audit only. No payment, supplier, notification, external backup, browser/device, production or Render deployment integration was newly connected or tested. Not production-cleared; not deployed.

## v1.4.28 — Private role-scoped messaging (2026-12-08)
Added persistent customer/agent/admin in-app conversations, participant-scoped APIs, customer and agent inbox interfaces, administrator review/reply/close controls, atomic thread creation, read state, rate limits and a 4,000-character message cap. Agents can contact only customers with orders attributed to them. Customer order references are verified against the signed-in customer. The API does not return participant database IDs. Agent sign-out remains session-only and a static regression protects the stored password hash. Static suite: 661 PASS output lines, 0 FAIL; focused messaging static checks 18/18; messaging SQLite isolation test passed. Express HTTP tests remain blocked by unavailable local dependency and npm registry DNS. Automated external messaging is not connected. Not deployed.


The same v1.4.28 package also adds administrator-managed Daily Word scheduling: SQLite persistence with one entry per Africa/Accra date, public daily lookup, admin create/edit/publish/hide UI, NIV default, 20-word excerpt cap and paraphrase support. Homepage uses the scheduled content first and a clearly labelled paraphrase fallback. Daily Word admin static checks pass 10/10 and its SQLite schedule/uniqueness/publication test passes. Content entry and browser/runtime testing remain pending.

## v1.4.29 — 2026-12-08

Restored the approved 12-game Play Zone collection, excluded IDs 18, 58 and 75, added ten local interactive games, added a selected-game regression test, and restored the missing safe `.env.example` file. Static suite: 667 PASS, 0 FAIL. Full runtime remains blocked by unavailable Express dependency; no deployment performed.


## v1.4.32 — role-specific navigation patch (2026-12-08)

Added the six required customer navigation destinations, the nine agent destinations, and the nine administrator destinations. Kept less-used sections in More, retained navigation search, and preserved existing anchor destinations. Added focused regression coverage. Source baseline is the recoverable v1.4.29 ZIP; historical v1.4.30/v1.4.31 binaries were not available, so the floating support launcher from v1.4.30 is not claimed as included. Static and runtime test outcomes and deployment limits are documented in `UADS-ROLE-SPECIFIC-NAVIGATION-RELEASE-v1.4.32-2026-12-08.md`. No GitHub push or Render deployment was made.

## v1.4.33 — Navigation and support reconciliation (8 December 2026)
- Restored customer floating Live Support and official WhatsApp channel shortcuts from recovered v1.4.30 source into the v1.4.32 role-navigation package.
- Added a seven-check static regression test.
- Full static suite: 699 PASS markers, exit 0. SQLite/runtime suite remains blocked at admin HTTP tests by missing Express. No browser E2E, external integration test, push or deployment claimed.


## v1.4.34 — Customer navigation and agent refund visibility (8 December 2026)
- Customer bottom navigation now exposes Buy Data, Track, Account, Agent, Help and More; Home remains in the header and secondary destinations remain in More.
- Agent More adds Daily Word, Play Zone, storefront sharing and own-order refund status.
- Added authenticated read-only `/api/agent/refunds`, scoped by the signed-in agent's `agent_id`; customer contact data and admin notes are excluded.
- Focused tests: customer navigation 8/8, agent refund static 8/8, agent refund SQL tenant-isolation PASS. Full static suite: 723 PASS markers, exit 0.
- SQLite suite passes through the new refund SQL test but stops at admin HTTP tests because Express is missing. Fresh npm ci failed with npm's Exit handler error. No browser E2E, external provider connection, push or deployment.


## v1.4.35 — Agent notifications, admin content and messaging foundation (8 December 2026)

Adds private persistent agent notifications (storefront order, support reply, withdrawal status and learning updates), admin controls for the approved 12 Play Zone games, editable agent lessons with preserved progress, and draft/published website content with scheduling. The Play Zone follows active-game settings. Adds SMS/SMTP/Meta WhatsApp environment-status checks and a local outbox, but external dispatch is intentionally disabled; no external message is sent. Supplier integration remains excluded. See `UADS-v1.4.35-RELEASE-REPORT-2026-12-08.md`. Runtime dependencies are not installed in this workspace; HTTP, browser/mobile and external provider tests remain open. No GitHub push or Render deployment.

## v1.4.36 — Supplier Connection Centre
- Added admin-only supplier relationship records, pipeline stages, network coverage, contact history, follow-up dates and verification checklist.
- Kept direct network / authorised supplier priority; credentials remain outside the application database.
- No supplier API connection or automated order delivery enabled.


## v1.4.39 — Master consolidation

Combined v1.4.35/v1.4.36 agent and supplier relationship features with v1.4.38 managed credential portals; unified supplier records; removed duplicate app sections/functions and duplicate server route declarations; added regression coverage. Not deployed; provider and runtime tests still required.

## v1.4.41 — Official UADS eight-colour palette
- Added the shared official brand palette stylesheet to every public HTML page.
- Applied red, pink, orange, green, white, yellow, blue and gold with semantic use and contrast-conscious text.
- Added theme regression checks covering every public HTML page.

## v1.4.42 — Floating OpenAI assistant
- Added a persistent Ask OpenAI floating launcher and compact chat panel to authenticated customer, agent and admin dashboards.
- Kept each role on its existing protected server endpoint; no browser-side secret key.
- Added mobile positioning, accessible controls, privacy warning and static regression test.
- Live OpenAI connection and deployment remain unverified.

## v1.4.43 — Agent announcements for each agent's own customers
- Added direct agent publishing, editing, scheduling, pinning, hiding and removal for their own customer audience.
- Added customer account feed and in-app notifications, kept separate from UADS-wide homepage announcements.
- Added admin misuse moderation (restrict/restore/remove) and agent suspension shortcut; no routine approval gate.
- Added 18 static regression checks and 5 SQLite audience/moderation smoke checks.


## v1.4.47 — Administrator hamburger navigation (9 December 2026)
- Added a circular three-line hamburger menu to the admin dashboard.
- Moved existing admin navigation, More links and section search into a compact scrollable panel.
- Preserved all existing destinations and kept customer/agent navigation unchanged.
- Navigation-only change; no payment, pricing, supplier, messaging, order or refund logic changed.
- Focused navigation regression tests passed. Not deployed; real-device verification remains open.


## v1.4.48 — Complete and connected administrator navigation (9 December 2026)
- Expanded the admin hamburger panel to 31 directly visible feature destinations; removed the hidden More dropdown from the admin menu.
- Verified every in-page destination has a matching feature anchor; Play Zone/content opens its existing separate admin content page.
- Added responsive 3-column desktop, 2-column mobile and 1-column narrow-phone menu layout. Search covers all links; selecting a link closes the panel and invokes existing section navigation.
- Customer and agent navigation remain unchanged. No business logic changed.
- Focused navigation and portal checks passed. Full suite remains under verification. Not deployed.


## v1.4.49 — Agent dashboard navigation expansion (9 December 2026)
- Added circular hamburger navigation to the private agent dashboard, matching the admin menu pattern.
- Expanded the agent menu to 22 direct destinations and removed the hidden More dropdown.
- Verified all 19 in-dashboard anchors exist and linked Daily Word, Play Zone and Help Centre to their existing pages.
- Added searchable navigation, close-on-selection and responsive desktop/mobile layouts.
- No agent account, earnings, withdrawal, order, payment or storefront business logic changed.
- Release is a ZIP only; not deployed.


## v1.4.50 — UADS business withdrawal security scaffold (9 December 2026)
- Added a separate business withdrawal request register and business-wallet ledger schema for future verified entries. Supports Paystack direct settlement and UADS business wallet as recorded sources, plus bank and Mobile Money destination details.
- Owner-only controls; requester cannot approve their own request; approval requires a different owner account and a fresh authenticator code. Requests, approvals, rejections and provider evidence are audited.
- Manually entered provider references remain unverified; no manual completion route or live transfer integration is included. The business-wallet balance remains unavailable until independently verified. Customer and agent funds are excluded.
- Added static and HTTP/SQLite regression tests. Static test passed 12/12. HTTP/SQLite integration and full regression suites remain unverified because dependencies could not be installed in this workspace. Not deployed. See `UADS-BUSINESS-WITHDRAWAL-SECURITY-v1.4.50-2026-12-09.md`.

## v1.4.51 — Two-mode catalogue pricing (9 December 2026)
- Added Normal Price and Percentage Markup settings for UADS catalogue pricing.
- Added persistent server-side pricing configuration, validated markup limits, two-decimal rounding and activity logging.
- Public customer prices and new order amounts use the selected method; base and selling prices are retained on new order records. Existing orders are not changed.
- Added pricing regression coverage. ZIP release only; not deployed.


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

## v1.4.58 — Payment-to-order settlement guards (9 December 2026)
Added strict shared settlement validation for reference, provider success, GHS currency, environment, payment-record and order amount, optional order/customer metadata, and eligible order state. Successful-but-conflicting transactions are marked Needs review instead of triggering paid status or delivery. Duplicate verified callbacks remain idempotent. Sandbox/live end-to-end tests were not run; not deployed.


## v1.4.59 — Verified financial ledger
- Added an append-only double-entry GHS journal for verified Paystack payments, confirmed deliveries, agent earnings payable and provider-confirmed refunds.
- Added an authenticated read-only financial ledger/reconciliation endpoint.
- No live transfers, payout integration, supplier costs or historical auto-backfill were enabled.

## v1.4.60 — Money process stage 4: refund and financial reconciliation (9 December 2026)
- Captures the authenticated customer account that initiated Paystack checkout as the payment payer snapshot; existing records are backfilled from the order owner under the current owner-only checkout rule.
- Refund journal entries now use the actual confirmed amount, original payment reference and provider evidence, with atomic/idempotent posting.
- Automatic, customer-requested and administrator-initiated refund completion paths now post to the ledger only after a provider response passes the refund reference, amount and GHS checks.
- Added an administrator-only financial reconciliation report for missing journal events, payer gaps, amount mismatches and unbalanced events.
- Third-party/agent payer checkout is not supported by the current payment initiation flow. No live transfers; not deployed.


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

## v1.4.66 — Money Process Stage 10: Finance Exception Review Queue (10 December 2026)

- Skipped bank-statement reconciliation because UADS does not currently have a bank account.
- Added a persistent admin review queue for Paystack settlement transactions that fail to match local payment records.
- Added Open / Under review / Closed states, required review notes, audit logging, repeat-observation reopening and a Finance dashboard panel.
- Review status does not change payment, refund, order, settlement, ledger or cash records; closing an item is not proof of correction.
- No bank account connection, bank statement, money movement or withdrawal availability is implemented.


## v1.4.67 — Money Process Stage 11: Backend Integration Readiness (10 December 2026)

- Added a database integration test that extracts and executes the actual finance-exception schema and settlement upsert SQL from `admin-extras.js`.
- Verified idempotent upserts, review-state preservation, closed-item reopening, duplicate prevention, status constraints, filtering, and separation from financial tables (10 assertions).
- Added the test to `npm run test:sqlite`.
- Express installation could not be completed in the build environment; full HTTP/API integration remains unverified. Earlier SQLite smoke tests passed before the existing suite reached the missing Express dependency.
- No live Paystack calls, bank connection, money movement or deployment.


## v1.4.68 — Money Process Stage 12: API Integration Readiness (10 December 2026)

- Added a dedicated API readiness diagnostic for package/lock consistency, required finance exception routes and administrator middleware mounting.
- The diagnostic reports missing runtime dependencies as BLOCKED (not passed) and gives the `npm ci` recovery command.
- Structural checks passed 7/7. Express and bcryptjs were not installed; the installation attempt timed out. Real HTTP/session/API integration remains unverified.
- No live Paystack calls, bank connection, money movement or deployment.

### v1.4.69 — Hosted CI workflow

Added a locked-dependency GitHub Actions test workflow. It must be pushed to the correct repository and run successfully before API integration can be marked verified. No deployment or live payment operation was performed.

### v1.4.71 — Fixed navigation

Header and menu now stay visible while scrolling in `public/app.html`, `public/agent-dashboard.html` and `public/agent-store.html`. Package and lock versions, version tests, source manifest and `CHECKSUMS.sha256` were regenerated for 1.4.71. No v1.4.70 release exists. Four SQLite tests that need Express remain blocked until `npm ci` can run with registry access. No deployment or live payment operation was performed.
