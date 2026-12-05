# UNIQUE AND AUTHORISED DATA SHOP (UADS) — Core Website

This is the consolidated UADS development project.

**Current package:** v1.3.9 — v1.3.6 delivery-lifecycle safeguards plus a complete baseline comparison, audit register, corrected release documentation and a documentation-consistency regression test. The code baseline remains the supplied v1.3.6, including the 13-hour automatic-refund workflow and delivery/refund conflict locks; no new production integrations are claimed. v1.3.9 adds automated coverage that all administrator API route declarations are behind the authenticated administrator middleware (except the rate-limited login route). This does not yet provide role-specific least-privilege permissions. See `UPGRADE-LOG.md` and `UADS-FULL-AUDIT-REPORT.md`.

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


Latest working source package: v1.3.6 (5 December 2026). See `UPGRADE-LOG.md`, `IMPLEMENTATION-REPORT.md` and `PREDEPLOYMENT-TEST-REPORT.md` for verified delivery lifecycle safeguards and outstanding runtime blockers.
