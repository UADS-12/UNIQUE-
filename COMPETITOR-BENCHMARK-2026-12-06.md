# UADS Competitor Feature Benchmark — 6 December 2026

## Purpose and method
This is a public-website feature benchmark for improving UADS. It records features publicly advertised or described by the platforms below. It is **not** an independent proof that the features work, that the providers are authorized suppliers, or that their API terms permit UADS to resell services. Before adopting any integration, UADS must inspect the provider's current terms, API documentation, security controls, pricing, support arrangements and sandbox/live test results.

## Platforms reviewed

| Platform | Publicly described features | Potential UADS lesson | Verification caveat |
|---|---|---|---|
| DataMart Ghana | Agent storefront, custom prices, wallet withdrawals, sub-agents, order/customer/earning tracking, WhatsApp ordering and automatic wallet refunds | Build a complete agent business toolkit and clearer refund tracking | Website and FAQ claims only; refund and delivery behavior not independently tested |
| BundleZoneGH | Wallet top-up, personal store link, own prices, margin tracking, order history/receipts, MoMo withdrawals and developer API | Improve one-wallet operations, receipts and self-service agent storefront management | Public feature claims; API and payouts not tested |
| EasyData GH | Three networks, wallet, agent pricing tiers, live carrier status, Paystack/SeevPlus top-ups, automatic rejected-order refunds and API access | Consider tiered wholesale prices and honest pre-order service status | Public marketing claims; carrier checks and refund behavior not independently tested |
| FameTech | Package lookup, single and bulk orders, number verification endpoint, order polling, wallet balance, USSD storefront, airtime/bills/results/AFA services | Evaluate verified-number response, bulk orders and additional service categories | API docs are public; no account or live API test performed |
| ASBData Ghana | Branded agent websites, optional app storefront, agent wallet, commissions, sales dashboard and MoMo payouts | Improve agent branding and shareable storefront experience | Public plan descriptions; plan costs and payout operation not independently verified |
| MTN Source GH | Three-network catalogue, Paystack checkout, wallet, order history, order references, reseller storefronts, sub-agents and API | Make order status and reseller workflow clearer | Public website claims; no checkout or fulfilment test performed |
| DataMines Ghana | Reseller API, wallet-funded orders, product/order-status endpoints and webhooks | Compare supplier APIs for clear wallet and delivery event handling | Documentation reviewed only; no credentials or live test |
| Qwiktop | Sandbox API keys, virtual wallet, package lookup, orders, wallet, bills and signed webhooks | Require sandbox-first integration testing before live activation | Public API description; sandbox not accessed |
| Bundle Wasp | API for networks, bundle catalogue, orders, paginated history, order status and wallet | Require stable order references, pagination and clear error responses | Public API documentation only; no calls performed |
| CafersHub | Personal storefront, custom markup above base cost and Paystack checkout | Keep agent markup calculation transparent | Public marketing page only |
| Techlink Business | Storefront services beyond data, including airtime, ECG, water, TV, exam results, fibre and AFA | Research future adjacent services after data delivery is reliable | Public marketing page only; no service integrations tested |

## Recommended UADS priorities

### Priority 1 — reliability and trust
- Show accurate order states, timestamps and clear reasons for delays or failures.
- Keep payment verification separate from delivery confirmation.
- Keep refunds tied to the original order and mark complete only after verified payout confirmation.
- Add an integration status page that distinguishes configured, connected, sandbox-tested and live-tested.
- Continue off-server backup and production restore testing before live launch.

### Priority 2 — agent business tools
- Complete multi-network agent pricing and agent storefront ordering; current source supports MTN agent orders only.
- Give agents a clear storefront setup flow, preview, share link, receipts, earnings ledger and withdrawal history.
- Consider optional agent tiers only after unit economics, supplier costs and support capacity are known.
- Do not add sub-agent commissions until the accounting and authorization model is fully tested.

### Priority 3 — customer experience
- Guest checkout, clear network choice, recipient confirmation and order reference tracking.
- Use genuine network logo assets only after source and trademark/usage permissions are checked.
- Add clear package validity/availability only where supplier data confirms it.
- Keep forms short, buttons large, low-data and mobile-friendly.

### Priority 4 — expansion
- Evaluate airtime, bill payments, exam services and USSD only after data catalogue, supplier, payment and refund flows pass end-to-end tests.
- Compare supplier APIs for sandbox access, signed webhooks, idempotency, order status, package mapping, wallet reconciliation and support escalation.

## UADS baseline gap register

| Area | Current source evidence | Status / next action |
|---|---|---|
| Administrator navigation | 22 section links previously appeared as a single flat row | Updated to three expandable groups in this increment; static regression test added |
| Agent navigation | Agent dashboard had a long ungrouped page | Updated with three grouped jump-navigation sections and help guidance; customer records remain admin-protected |
| Visual palette | Green/orange theme was present; pink was intentionally absent in older checks | Reintroduced restrained pink accent token and decorative accents; test updated |
| Bundle cards | Homepage and agent store had plain bundle cards and network text labels | Added card decoration and clear network chips. **Official MTN, Telecel and AT logo assets are not yet installed**; do not describe logos as implemented |
| Agent network coverage | `/api/orders` explicitly rejects agent storefront orders for networks other than MTN; price table is keyed only by agent and GB | Major feature gap; requires a safe multi-network pricing schema migration and end-to-end tests before claiming agent Telecel/AT support |
| Paystack | Configuration is gated by private environment credentials | Not connected or live-tested until owner configures credentials privately and sandbox tests pass |
| DATAPLUG | Adapter and static tests exist | No supplier credentials, wallet confirmation or authorized live delivery test; not connected/live-tested |
| OpenAI | Server-side assistant integration and static tests exist | API key and usage availability must be privately configured and end-to-end tested; UI status is not proof of operation |
| External notifications | In-app notifications exist | Email/SMS/WhatsApp outbound automation not connected |
| SIM eligibility | Format and common MTN-prefix checks only | SIM activity/eligibility verification unavailable from the currently documented supplier interface |
| Backups | Local SQLite backup and isolated restore drill exist | Off-server backup and production restore drill still required |
| Deployment | Source ZIP only in this work session | No Render deployment or production smoke test performed |

## Sources reviewed
- DataMart agent dashboard: https://agent.datamartgh.shop/
- DataMart about: https://www.datamartgh.shop/about
- DataMart FAQ: https://www.datamartgh.shop/faq
- BundleZoneGH: https://bundlezonegh.com/
- EasyData GH: https://www.eazydatagh.com/
- FameTech data API: https://fametechgh.com/developers/data-bundles
- FameTech home: https://fametechgh.com/
- ASBData: https://asbdataghana.com/
- MTN Source: https://mtnsourcegh.com/
- DataMines API: https://www.dataminesgh.com/developers.php
- Qwiktop API: https://qwiktop.com/data-reseller-api-ghana
- Bundle Wasp API: https://bundlewasp.com/api-documentation/
- CafersHub: https://www.cafershub.com/
- Techlink Business: https://business.techlinkgh.com/

## Research limits
This is an initial public-web benchmark, not an exhaustive survey of every Ghanaian data platform. Some sites may show different features after login or by agent tier. Public claims can change and may be incomplete. UADS should repeat this benchmark before choosing a provider or launching a new service category.

## Additional research — network storefronts and API alternatives (6 December 2026)

### DataPlug public storefront observation
The public DataPlug Ghana storefront displays MTN, AT and Telecel network selection, receiver-number entry, purchase controls and an order-tracking lookup. Its public page also exposes network image assets at `/img/mtn.png`, `/img/at.png`, and `/img/tel.png`. This confirms the user-facing network names and logo-image references, but does not independently prove its API's authentication, wallet, purchase, webhook or fulfilment guarantees. The UADS adapter's exact API contract still requires supplier-provided documentation and a controlled test. Source: https://datapluggh.com/ and the three linked image assets.

### Additional API benchmark candidates (research only; not selected or connected)
- **DataConnectGH Console API v2:** public reference describes network/package listing, single and bulk purchases, number verification, and signed outbound webhooks. The webhook specification includes timestamp validation, HMAC-SHA256 signing, order status codes and retry behaviour. Evaluate only after account access, pricing, network coverage and commercial terms are verified. Source: https://www.dataconnectgh.com/api-reference
- **FameTech Data Bundles API:** public developer page advertises live package listing, single purchase, bulk purchase up to 100 recipients, number verification, order-status lookup, wallet balance, and reseller USSD options. These are provider-advertised capabilities; verify through a sandbox/account and contract before considering. Source: https://fametechgh.com/developers/data-bundles

### Network operator feature observations
- **Telecel Ghana:** its public site presents voice/data bundles, Telecel Cash, Telecel Play self-service, and business solutions. Its site also links to mobile bundle plans and customer support. UADS can learn from clear bundle categories and self-service navigation without implying that UADS is the network operator. Source: https://telecel.com.gh/
- **AT Ghana:** its public website describes data, airtime and combo purchasing through its self-care app. Its help/FAQ pages show that some offers have time windows, eligibility conditions, gifting and rollover rules. UADS bundle cards should show validity, time restrictions and eligibility only when the supplier confirms those details for the exact package. Source: https://www.at.com.gh/ and https://www.at.com.gh/faq

### Logo asset provenance and commercial-use caution
The homepage and public agent storefront now reference the actual network marks displayed on DataPlug's public storefront image URLs. These are third-party hosted image assets, not an official MTN/Telecel/AT brand-media package. They are used only to identify the network; they must not imply endorsement or partnership. Obtain permission/brand guidance or replace with approved operator-supplied assets before a large-scale commercial rollout. Remote-hosted logos may fail if the source host changes; the UI hides a failed image while retaining the network name.
