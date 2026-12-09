# UADS – Integrated New-Ideas Implementation Roadmap

**Date:** 5 December 2026  
**Source:** `UADS-NEW-IDEAS.txt` supplied by the user  
**Scope:** Additive roadmap. Existing UADS commitments remain in force.

## 1. Implementation order

### Phase 0 – Baseline protection and readiness
Before changing application code:
1. Obtain and verify the latest approved UADS working ZIP and repository revision.
2. Record the baseline file list, database schema, current features, and existing test results.
3. Create a recoverable backup and a dated upgrade-log entry.
4. Identify the current authentication, role-permission, order, payment, refund, notification, and reporting services.
5. Add each new feature behind role checks and feature flags where appropriate.

**Exit checks:** baseline identified; backup verified; existing customer, admin, agent, sub-agent, and higher-level access rules documented; regression test plan prepared.

### Phase 1 – Trust, support, and low-dependency customer improvements
Implement in this order, subject to the baseline architecture:
- WhatsApp chat button using the official UADS contact destination already configured in Business Settings.
- Installable web app (PWA), including manifest, icons, HTTPS checks, and offline-safe fallback; never imply purchases work offline.
- FAQ and “Report a problem” flow linked to an order where applicable.
- Customer order-status page using a secure order reference plus an appropriate verification step; do not reveal an order from phone number alone.
- Repeat last order, with a fresh confirmation of network, bundle, recipient, and price before payment.
- Verified customer reviews, displayed only after a completed eligible purchase and with moderation controls.
- Delivery-time display based on measured completed orders; show sample size and date range, and avoid promising a fixed delivery time.

**Exit checks:** no private order data leaks; customer can report a problem; status reflects actual order state; repeat-order confirmation prevents accidental purchases; reviews cannot be fabricated as verified purchases.

### Phase 2 – Admin visibility and operational protection
- Daily sales report to the configured admin contact, with timezone, date range, currency, totals, refunds, failed/pending orders, and delivery totals clearly separated.
- Best-sellers chart using completed and paid orders, with filters and a clear date range.
- Low supplier-balance warning only after a supplier wallet/API is legitimately connected and its balance can be read reliably. Until then show “not connected / unknown,” not an invented balance.
- Daily backups of orders and customer records, with encryption, restricted access, retention rules, backup logs, and a tested restore procedure.
- Block/risk-review numbers through an auditable, reversible admin control. Use reason codes and safeguards against mistaken blocking; do not treat a number as fraudulent solely because an order failed.

**Exit checks:** reports reconcile with transaction records; alerts do not claim unavailable supplier data; backup restore is tested; blocked-number decisions are logged and reversible.

### Phase 3 – Customer retention and promotions
- Promo codes with expiry, usage limits, eligible products, minimum spend, and abuse controls.
- Daily deals and flash sales with server-side start/end times, stock/eligibility rules, and accurate countdowns.
- Referral rewards issued only after a qualifying completed purchase; prevent self-referrals, duplicate accounts, and repeated reward claims.
- Customer points with a ledger, transparent earning/redemption rules, expiry policy if any, and protection against duplicate credit.
- SMS/WhatsApp order notifications and bundle-expiry reminders only with appropriate customer consent, opt-out, delivery logs, and rate limits.
- Price alerts for a selected bundle, with opt-in and unsubscribe controls.
- Back-in-stock notifications for paused products, only where stock/availability is actually tracked.

**Exit checks:** every reward and discount is traceable; pricing is recalculated server-side; notification consent and opt-out work; no alert is sent based on guessed availability.

### Phase 4 – Agent growth and commercial controls
- Bronze, Silver, and Gold agent levels based on published, measurable sales criteria and review periods.
- Tier pricing tied to the existing UADS base-price and agent-margin model; show agents their effective price and expected margin before order confirmation.
- Weekly agent ranking with consent/privacy settings and anti-manipulation checks; allow display names rather than exposing personal details.
- Agent sign-up fee remains **deferred** until legal, payment, refund, support, and business-model implications are reviewed and the owner explicitly approves it. Do not make payment a condition of testing agent registration.
- Customer and agent share links with safe referral attribution, expiry/abuse controls, and privacy-preserving analytics.

**Exit checks:** tier calculations are correct at every boundary; agents cannot change base prices or access other agents’ private data; rankings use verified completed sales; referral attribution cannot be self-awarded.

### Phase 5 – Product and service expansion
Enable only after supplier, pricing, fulfilment, support, and reconciliation readiness is proven:
- Airtime.
- Telecel and AT data (confirm the intended network naming and actual product availability before publishing).
- Bulk bundles for schools, shops, and offices.
- WAEC checker and similar vouchers.
- ECG, DStv, and GOtv bill payments.
- Data-plus-airtime combo packs.
- Social-media bundles, only if a supplier offers the exact products and terms.
- Night bundles, only if the supplier confirms eligibility, validity, and usage windows.

**Exit checks for each product:** verified supplier; current catalogue and price; clear validity/eligibility; successful sandbox or controlled test; idempotent order handling; reconciliation; customer receipt/status; failure/refund handling; admin reporting. Keep unavailable products hidden or clearly marked unavailable.

### Phase 6 – Language and content growth
- English/Twi language switch, with reviewed translations for checkout, pricing, errors, policies, and support—not only the homepage.
- Blog/tips section with accurate, maintained help content and no unsupported claims.

**Exit checks:** language choice persists appropriately; critical transactional wording is translated consistently; articles have owners/review dates and do not expose private data.

## 2. Complete source-idea register (37 ideas)

| # | Source idea | Phase | Key dependency / acceptance condition |
|---:|---|---|---|
| 1 | Promo codes | 3 | Server-side validation, limits, expiry, audit trail |
| 2 | Order status page | 1 | Secure lookup; never phone-number-only disclosure |
| 3 | Customer reviews | 1 | Completed-purchase verification and moderation |
| 4 | Repeat last order | 1 | Reconfirm recipient, product, network, and price |
| 5 | Scheduled orders | 5 | Reliable scheduler, payment timing, cancellation and failure rules; explicit customer confirmation |
| 6 | Airtime | 5 | Supplier and fulfilment integration verified |
| 7 | Telecel and AT data | 5 | Confirm network/product naming and supplier availability |
| 8 | Bulk bundles | 5 | Business pricing, volume rules, and fulfilment capacity |
| 9 | WAEC vouchers and similar cards | 5 | Authorized voucher source and secure delivery |
| 10 | ECG, DStv and GOtv bill payments | 5 | Authorized bill-payment provider and reconciliation |
| 11 | Data plus airtime combo packs | 5 | Both component products reliably fulfil; clear split status/refunds |
| 12 | Social-media bundles | 5 | Exact supplier catalogue and terms verified |
| 13 | Night bundles | 5 | Supplier-confirmed usage window and validity |
| 14 | Referral reward | 3 | Qualifying completed purchase and abuse prevention |
| 15 | SMS or WhatsApp notices and bundle reminders | 3 | Consent, opt-out, delivery logs, rate limits |
| 16 | Daily deals | 3 | Server-controlled schedule and valid price |
| 17 | Customer points | 3 | Auditable points ledger and redemption rules |
| 18 | Flash sales | 3 | Server-side countdown and eligibility enforcement |
| 19 | Price alerts | 3 | Customer opt-in and unsubscribe |
| 20 | Back-in-stock notifications | 3 | Reliable product availability state |
| 21 | Bronze, Silver, Gold agent levels | 4 | Published criteria and tier calculation tests |
| 22 | Agent sign-up fee | 4 – deferred | Owner approval and policy/business review first |
| 23 | Weekly agent ranking | 4 | Verified sales and privacy controls |
| 24 | Daily sales report | 2 | Reconciled order/payment/refund data and timezone |
| 25 | Low supplier-balance warning | 2 | Real supplier balance feed; otherwise show unknown |
| 26 | Best-sellers chart | 2 | Completed paid orders and date filters |
| 27 | Block bad numbers | 2 | Auditable, reversible risk controls and reason codes |
| 28 | Daily backup | 2 | Encryption, restricted access, restore testing |
| 29 | Automatic refund | 1 / existing policy | Use the updated UADS 13-hour rule; completion only after verified confirmation |
| 30 | FAQ and report-a-problem button | 1 | Support workflow and order association |
| 31 | Live recent-purchases popup | 1 | Privacy-safe, delayed/aggregated display; no real names or phone numbers without explicit consent |
| 32 | Delivery time shown | 1 | Measured data, sample size, date range, no guarantee |
| 33 | WhatsApp chat button | 1 | Official UADS contact destination |
| 34 | Install as an app | 1 | PWA readiness, HTTPS, icons, safe offline fallback |
| 35 | English and Twi language switch | 6 | Reviewed translations across critical flows |
| 36 | Customer and agent share links | 4 | Attribution, abuse controls, privacy-safe analytics |
| 37 | Blog or tips page | 6 | Accurate content, review dates, SEO basics |

## 3. Cross-cutting requirements

### Security and privacy
- Apply role-based access to every new admin/agent function.
- Minimize customer data shown in dashboards, reports, notifications, and public widgets.
- Protect order lookups against enumeration and unauthorized disclosure.
- Record admin changes, reward issuance, discounts, refunds, and risk blocks in an audit log.
- Rate-limit public endpoints and notification triggers.

### Payments, orders, and refunds
- Never treat a browser redirect or screenshot as proof of payment.
- Use verified payment-provider status and idempotency controls.
- Keep payment, order, supplier fulfilment, and refund states distinct.
- Preserve the updated 13-hour automatic-refund requirement; refund completion requires verified confirmation.

### Supplier readiness
- Do not simulate a supplier connection as live.
- Keep supplier balance, product availability, and delivery state as Unknown when no trusted feed exists.
- Test retries, duplicate callbacks, timeouts, partial failures, and reconciliation before production use.

### Reporting and backups
- Reports must identify the period, timezone, data source, and status definitions.
- Backups are not complete until restoration has been tested and documented.

## 4. Definition of done for every feature
A feature may be labelled **Implemented** only when code and required data changes exist. It may be labelled **Tested** only when documented tests pass. It may be labelled **Connected** only when the real external service is authorized and functioning. It may be labelled **Deployed** only after deployment is confirmed. It may be labelled **Live** only after a production smoke test verifies the user journey.

For each feature, record:
1. Files/modules changed.
2. Database migration and rollback plan, if applicable.
3. Roles and permissions affected.
4. Happy-path, failure-path, security, and regression tests.
5. Evidence and unresolved limitations.

## 5. Current implementation status — 5 December 2026
- Ideas source inspected: **Yes**.
- Source ideas registered: **37 of 37**.
- Latest confirmed working code baseline retrieved: `UADS_EVENING_SESSION_2026-12-04_PREFLIGHT_HARDENED.zip`.
- Repeat last order: **implemented in source and static-tested**; browser/runtime test and deployment remain pending.
- Remaining new ideas: **planned or existing only; not claimed built by this increment**.
- Static regression suite: **141 checks passed**.
- SQLite dispute and backup smoke tests: **passed**.
- Full runtime test: **blocked because express is not installed in the isolated test environment**.
- Website deployed: **No evidence of deployment**.

## 6. Next implementation sequence
Continue from the newly delivered code ZIP, not the earlier baseline. Next priorities are WhatsApp contact integration using the configured business setting, PWA installability, FAQ/report-a-problem improvements, then the secure customer order-status experience. Preserve all pre-existing UADS requirements and update the implementation log and tests with each increment.

## Owner-approved operations and growth ideas — 2026-12-07

Carry these eight requirements into every future release:

1. Daily off-server backup to a verified external destination, with restore drills and alerts (highest priority).
2. Minimal `/health` route; uptime pingers are monitoring tools, not a guarantee of keeping Render Free awake.
3. Gzip/Brotli compression and safe static caching; authenticated pages and API responses remain private/no-store.
4. First-run setup checklist plus validated CSV price import with preview and rollback — **Built and unit/static-tested in v1.4.16; Express/browser runtime verification remains outstanding.**
5. Prominent Paystack-supported Mobile Money checkout option; never collect MoMo PINs or OTPs — **customer guidance built and static-tested in v1.4.17; actual channel availability and sandbox payment remain unverified.**
6. Recipient-number confirmation and carefully labelled network estimate; number portability means prefixes alone cannot confirm a network.
7. Admin alert for paid undelivered orders after 30 minutes; no change to the 13-hour refund policy.
8. Agent storefront QR code and shareable WhatsApp status price image generated from current approved prices.

v1.4.13 implements `/health`, 30-minute stuck-order detection and short revalidation caching. Compression, external backups and the remaining UI features are still planned/not connected. See the master register and v1.4.13 release report for exact states.


### v1.4.14 — encrypted off-site backup foundation
- Added AES-256-GCM encrypted Google Drive upload support with OAuth refresh and download/decrypt/SHA-256 verification.
- Added owner-authenticated manual upload and a bearer-token scheduled trigger endpoint. The daily scheduler is external by design because Render Free may sleep.
- Added private environment configuration documentation. No Drive secrets or encryption key are packaged.
- Live Drive connection, external scheduler, retention automation and production restore drill remain outstanding.


### v1.4.15 — compression and cache update
- **Built and unit-tested:** Brotli/gzip negotiation for eligible public static text assets; 18/18 dedicated tests pass.
- **Preserved:** 5-minute public asset cache revalidation and private `/app.html` no-store policy.
- **Not yet verified:** real Express HTTP transfer, browser/slow-network performance and Render behavior. No deployment.


### v1.4.16 — first-run setup and bulk pricing

- **Built:** owner-only first-run checklist with explicit configuration-vs-test distinctions.
- **Built:** CSV template, preview, validation, exact-file SHA-256 confirmation, transactional import and rollback for MTN/Telecel/AT catalogue prices.
- **Tested:** parser 10/10; SQLite transaction tests 4/4; setup static tests 15/15.
- **Not tested:** authenticated Express route integration, real browser flow and production catalogue import.


### v1.4.17 — Mobile Money-first checkout guidance

The customer flow now presents Mobile Money as the recommended method and instructs customers to select it on Paystack if available. It keeps the existing Paystack hosted checkout, does not force an unverified payment channel, warns against duplicate payment while status is uncertain, and validates HTTPS Paystack checkout URLs. Actual channel availability, sandbox transaction, webhook and browser runtime remain untested.


## Owner-approved growth features — 2026-12-07
1. Accra and Kumasi local SEO pages — Built; static-tested; indexing not measured.
2. Public service status — Built; static-tested; configured integrations are not live transaction proof.
3. Customer delivery timeline — Built; static-tested; actual event timestamps only.
4. 30-day win-back list — Built; static-tested; explicit marketing opt-in and manual WhatsApp review only.
5. Sales by hour/day — Built; static-tested; paid orders only.
6. Campaign templates — Built; static-tested; disabled promo drafts only until human review.
7. Monthly agent statements — Built; static-tested; operational statement, not tax invoice.
8. Agent mini-lessons — Built; static-tested; completion badge after all lesson records.
