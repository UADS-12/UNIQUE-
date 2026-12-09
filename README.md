# UNIQUE AND AUTHORISED DATA SHOP (UADS) — Core Website

## Independent deployment packaging

This ZIP is being prepared as a portable source package for a future, separate official GitHub repository and hosting service. It is not tied to the existing reference Render service. Start with `PORTABLE-DEPLOYMENT-KIT.md` and `ENVIRONMENT-VARIABLES.md` for an official import. The ZIP contains source and tests, but production still requires private credentials, durable database storage, verified provider integrations and an approved deployment.

**Current recovered-baseline patch:** v1.4.32. This package contains the role-specific customer, agent and administrator navigation update, built from the recoverable v1.4.29 source ZIP. The full static regression suite passes; SQLite/runtime checks reach the administrator HTTP tests but are blocked by the missing `express` dependency. This patch is not deployed or production-cleared. The historical v1.4.30/v1.4.31 ZIPs were unavailable, so the v1.4.30 floating support launcher is not claimed as included. Reconcile those files before treating v1.4.32 as the newest complete UADS package.

**Historical v1.4.0 release note:** carries forward the v1.3.9 source baseline and adds three expandable administrator navigation groups, three agent portal navigation groups, a restrained pink accent alongside green/orange, decorated customer/agent bundle cards, a public competitor feature benchmark, and regression tests. Existing business logic is preserved in this UI/research increment. No official network logo assets are claimed as installed, and agent storefront orders remain MTN-only until the required multi-network pricing schema upgrade is completed. Paystack, DATAPLUG, OpenAI, outbound notifications and production deployment are not newly connected by this release. See `COMPETITOR-BENCHMARK-2026-12-06.md`, `UPGRADE-LOG.md`, `IMPLEMENTATION-REPORT.md` and `UADS-FULL-AUDIT-REPORT.md`.

## Master requirements carry-forward
- Every new and previously agreed idea must be preserved in `UADS-MASTER-IDEA-AND-REQUIREMENTS-REGISTER.md` and the relevant detailed register. Every future ZIP must carry forward all non-superseded requirements and record evidence/status; see the carry-forward checklist.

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
- A provider-specific JUSTBUY/DATAPLUG Cheap Data API adapter is included for live package lookup, wallet balance, purchase, order tracking and signed webhooks. The API key and webhook secret are server-side only. SIM activity/eligibility verification is not implemented. The supplier API identity and endpoint contract remain unverified; supplier calls are blocked unless the explicit contract-verification gate is enabled after written provider confirmation.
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


### v1.4.19 — Eight business-growth and trust features
- Local search landing pages for MTN data customers in Accra and Kumasi, linked from the homepage and sitemap. Pages use honest catalogue-availability language and do not claim UADS is the cheapest.
- Public service status page backed by a sanitized status endpoint; it distinguishes configured integrations from verified transaction success.
- Customer delivery timeline page uses the existing reference-plus-recipient-last-four protected tracking endpoint and only displays timestamps actually recorded.
- Win-back list is limited to customers with explicit marketing opt-in and no paid order for at least 30 days. It creates human-reviewed WhatsApp links only; no messages are sent automatically.
- Sales by hour and weekday report uses paid orders only.
- School reopening, Black Friday and Christmas campaign presets save as drafts; a template can create a disabled promo code for review before activation.
- Agent monthly statement reports paid/delivered sales, Option A commission and withdrawals; CSV download is available.
- Agent mini-lessons record completion per authenticated agent; badge appears only after all lessons are marked complete.
- Verification: 16/16 focused static requirement checks, 5/5 focused SQLite behavior checks, full static regression suite, 85 root JavaScript syntax checks and embedded-page syntax checks passed. Authenticated Express/browser runtime and Render deployment are not yet verified.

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

Accounts are optional (v1.2.6): customers can buy as a guest on the main shop and on agent storefronts by giving a name, phone number and optional email, and can save an account with a password afterwards. Guests cannot use promo codes. Public tracking limits are stored in the database. Run `npm ci` first; `package-lock.json` is included. See `UPGRADE-LOG.md` for details and limits.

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


## Administrator-initiated refunds (v1.4.6)

An owner administrator can initiate a full refund immediately from any verified paid order in the Orders section, without waiting for the automatic 13-hour eligibility threshold. The action requires a reason and a second confirmation, submits the exact full order amount to the original Paystack transaction, records a stable refund reference before the provider call, blocks duplicate refund records, notifies the customer, and keeps the status Processing until Paystack confirms completion. If the provider response is uncertain, the same reference must be reconciled; do not submit a second refund. This feature requires a working Paystack connection and does not establish that credentials, billing, or production payout are configured.


## v1.4.6 — Administrator-initiated full refunds

Owner administrators can issue a full refund immediately for any verified paid order, without waiting for the automatic 13-hour threshold. The action requires a reason and confirmation, submits the exact amount to the original Paystack transaction, prevents duplicate refunds, notifies the customer, and waits for provider confirmation before Completed. Full refunds only; live Paystack operation and production deployment remain unverified.



## v1.4.9 — OpenAI deployment configuration

Added `OPENAI_API_KEY` as a private, unsynchronised Render Blueprint environment variable and set `OPENAI_MODEL` to the same safe default used in `.env.example` (`gpt-4o-mini`). Added a regression test to prevent the Blueprint and environment example from drifting apart. This prepares configuration only: it does not supply a key, connect to the OpenAI API, verify billing, or prove a live AI request.

## v1.4.8 — Feature visual presentation

Added a separate visual layer for existing customer, agent, administrator, reporting, refund, support, security, backup, monitoring and Play Zone areas. This is a presentation-only change; it does not activate or verify integrations or business workflows. See `FEATURE-VISUAL-RELEASE-v1.4.8.md`.

## Current deployment target (v1.4.11)
Use the existing Render `UNIQUE-` Free service only. This release intentionally contains no Render Blueprint. See `FREE-RENDER-DEPLOYMENT-v1.4.10.md` and `WEBHOOK-SECURITY-RELEASE-v1.4.11.md`. Local SQLite on Render Free is ephemeral; do not accept real customer payments or rely on customer records until durable storage is solved and verified.


Previous Project 1 upgrade: v1.4.13 added the minimal `/health` route, 30-minute stuck-order detection, static asset cache revalidation and records eight new owner-approved features in the master register. See `UADS-v1.4.13-OPERATIONS-RELEASE-REPORT-2026-12-07.md` for honest status; several features remain planned.


Latest Project 1 upgrade: v1.4.14 adds encrypted Google Drive off-site backup capability, owner-only manual and bearer-token scheduled upload endpoints, and download/decrypt/checksum verification. It is not connected to a real Drive account and is not production-ready until a live upload, separate restore drill, retention policy and scheduler are verified.


Latest Project 1 upgrade: v1.4.16 adds an owner-only first-run setup checklist and CSV price import for MTN, Telecel and AT. CSV upload is preview-only until confirmed, validates headers/rows/prices/network codes/duplicates, binds confirmation to the previewed file SHA-256, and applies all catalogue changes in one SQLite transaction with rollback on failure. MTN stock/price alerts are preserved; agent-specific prices are untouched. Dedicated parser tests pass 10/10, SQLite transaction tests 4/4 and setup static checks 15/15. Express HTTP/browser integration is not yet verified. v1.4.15 compression remains eligible-public-assets-only; its production performance is unmeasured.


Latest Project 1 upgrade: v1.4.17 presents Mobile Money as the recommended option on the Paystack hosted checkout when available. The flow does not force an unsupported payment channel, never requests PINs/OTPs, warns customers not to pay again while a payment is uncertain, and validates the hosted URL as HTTPS on a Paystack domain. Focused static tests pass 12/12. Actual merchant Mobile Money availability, sandbox transaction, webhook and browser/Render runtime remain unverified; no deployment was made.


## v1.4.21 navigation and accessibility increment

This increment adds a fixed customer quick-navigation bar, an expandable More menu covering the public customer pages, removes the public agent directory entry point from the homepage, adds a simple six-step ordering guide with optional browser speech, improves network-coloured bundle cards, and preserves the provisional logo and daily-word work from v1.4.20. The full role-specific navigation audit and remaining admin/agent feature work are still in progress.


### v1.4.22 — dashboard navigation completeness increment
Added direct administrator navigation links for two-step login, password change, net profit, expenses, CSV export and recent activity, plus an agent account-security shortcut. This is a navigation increment only; planned messaging and other not-yet-built features remain clearly pending.

## Full master-plan status

For the owner's complete 19-section scope, evidence-based status matrix and 30-item release checklist, see `UADS-MASTER-PLAN-19-SECTION-AUDIT-v1.4.28.md`. The package remains a source/testing build, not a production-cleared deployment.

## v1.4.28 — private in-app messaging

Adds private customer support conversations, agent-to-own-customer messaging and administrator review/replies. Threads are stored in SQLite and scoped by authenticated participant IDs. Agent access is limited to customers with orders attributed to that agent; customer order references must belong to the signed-in customer. Automated WhatsApp/SMS/email remains unconnected. Focused static and SQLite isolation checks pass; Express HTTP runtime and browser tests remain blocked until dependencies are available. See `UADS-PRIVATE-MESSAGING-RELEASE-v1.4.28-2026-12-08.md`.


## v1.4.28 private messaging and Daily Word administration

Adds role-scoped private in-app conversations for customers, agents and administrators, plus admin-managed Daily Word scheduling by Ghana date with NIV as the default version and short excerpt/paraphrase safeguards. Static suite and focused SQLite tests pass. Express HTTP runtime, browser/device, external provider and production deployment gates remain open. See `UADS-PRIVATE-MESSAGING-RELEASE-v1.4.28-2026-12-08.md` and `UADS-MASTER-PLAN-19-SECTION-AUDIT-v1.4.28.md`.


## v1.4.29 — approved Play Zone collection and environment template

Restores the owner's exact approved 12-game Play Zone collection: 16 Draughts, 6 Bubble Shooter, 29 Vocabulary Builder, 66 Synonym Challenge, 33 Geography Quiz, 38 French Learning Game, 22 Oware, 86 Data Detective, 87 UADS Business Tycoon, 92 Scam Detective, 93 Daily UADS Challenge and 110 Quiz Battle. Explicitly excluded IDs 18 (Ludo), 58 (IQ-Style Puzzle Challenge) and 75 (Guess the Country) are not shown. The new learning/challenge games have local interactive play flows and do not require external game embeds. Adds the missing `.env.example` template with safe defaults and no real secrets. Static regression suite includes a selected-game audit. Browser/device and authenticated runtime checks remain open; this is not a production-cleared release. See `UADS-PLAY-ZONE-RELEASE-v1.4.29-2026-12-08.md`.


## v1.4.32 — role-specific navigation patch

Adds the six customer navigation destinations, nine agent destinations and nine administrator destinations, with secondary features grouped under More. See `UADS-ROLE-SPECIFIC-NAVIGATION-RELEASE-v1.4.32-2026-12-08.md`. This patch was built from the recoverable v1.4.29 ZIP; the historical v1.4.30/v1.4.31 binaries were unavailable, so the v1.4.30 floating support launcher is not claimed as included. It is not deployed or production-cleared.


## v1.4.35 — Agent notifications, admin content and messaging foundation (8 December 2026)

Adds private persistent agent notifications (storefront order, support reply, withdrawal status and learning updates), admin controls for the approved 12 Play Zone games, editable agent lessons with preserved progress, and draft/published website content with scheduling. The Play Zone follows active-game settings. Adds SMS/SMTP/Meta WhatsApp environment-status checks and a local outbox, but external dispatch is intentionally disabled; no external message is sent. Supplier integration remains excluded. See `UADS-v1.4.35-RELEASE-REPORT-2026-12-08.md`. Runtime dependencies are not installed in this workspace; HTTP, browser/mobile and external provider tests remain open. No GitHub push or Render deployment.

## v1.4.36 — Supplier Connection Centre (8 December 2026)

Adds an administrator-only supplier relationship pipeline in Admin → Suppliers for direct MTN Ghana, Telecel Ghana and AT Ghana contacts. It records official contact details, wholesale quotes (including MTN 1GB), contact history and follow-up dates, API availability, own-brand permission and verification milestones. It does not store API secrets, add a supplier, connect an API, dispatch orders or enable automatic delivery. Existing DATAPLUG integration remains unchanged. See `UADS-v1.4.36-SUPPLIER-CONNECTION-CENTRE-RELEASE-REPORT-2026-12-08.md`.


## v1.4.39 consolidated source candidate

The v1.4.39 source consolidates v1.4.35–v1.4.38 work, unifies supplier relationship and connection records, and restores the Paystack/OpenAI admin credential portals. It is not deployed or production-cleared. See `UADS-v1.4.39-MASTER-CONSOLIDATION-REPORT-2026-12-08.md` and `UADS-MASTER-PLAN-19-SECTION-AUDIT-v1.4.39.md`.
