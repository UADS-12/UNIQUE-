# UADS Master Development Plan — 19-section evidence audit

**Package:** v1.4.39 (consolidated master source candidate based on v1.4.36 + v1.4.38)  
**Date:** 8 December 2026  
**Source inputs:** v1.4.34 Paystack portal, v1.4.35 agent messaging/content, v1.4.36 supplier relationship pipeline, and v1.4.38 multi-supplier credential integration  
**Deployment:** Not deployed. No GitHub push, Render deployment, real credentials, supplier API request, Paystack transaction, or live delivery performed.

## Release decision

**NOT COMPLETE / NOT CLEARED FOR PRODUCTION.** This consolidated source carries forward the owner's full 19-section plan. It updates the customer bottom navigation to Buy Data, Track, Account, Agent, Help and More; adds a role-scoped, read-only agent refund-status view for the agent's own attributed orders; and adds regression coverage. It does not claim all 19 sections are complete.

## 19-section status matrix

| # | Master-plan area | Evidence-based status | Remaining acceptance work |
|---:|---|---|---|
| 1 | Branding and identity | **Partially Built** — eight-colour styling and provisional blue/gold vector mark exist | Final owner-approved logo/poster/ad artwork; exact poster edit with Philippians 4:13; final favicon/app icon and complete cross-portal visual review |
| 2 | Homepage and public information | **Partially Built** — homepage, blog, FAQ, Accra/Kumasi SEO pages, status and delivery pages exist | Verify every requested homepage section and all destinations; reviews/promotions/content completeness; browser/mobile checks; no private agent directory or records |
| 3 | Data bundle cards | **Partially Built** — themed network cards and logo references exist | Verify every card displays only source-confirmed network, GB, GH₵ price, validity, delivery estimate and eligibility; no invented catalogue claims; responsive test |
| 4 | Separate customer/agent/admin navigation | **Partially Built** — customer bottom navigation now exposes Buy Data, Track, Account, Agent, Help and More; customer, agent and admin portal navigation/search foundations remain present | Map every requested menu item to a real feature; enforce role access server-side; test every link and direct route in browser/runtime |
| 5 | Accessibility and simple ordering | **Partially Built** — plain-language guide, speech option, responsive styling and homepage accessibility checks exist | Full order flow and assistive technology/browser tests; Ghanaian-language translations/audio only after validation; low-data performance checks |
| 6 | Daily Word of God | **Partially Built** — homepage popup now uses Ghana-date scheduling, admin create/edit/publish/hide controls, SQLite persistence and NIV-default short excerpts/paraphrases; static and SQLite tests pass | Enter and approve the actual daily content; complete authenticated HTTP/browser/mobile tests, accessibility/non-interference checks and day-boundary runtime test |
| 7 | Agent dashboard | **Partially Built** — sales, earnings, withdrawals, statements, lessons, storefront sharing, Daily Word/Play Zone shortcuts and a read-only own-order refund-status panel exist | Authenticated runtime tests; confirm monthly statement and Play & Learn end-to-end; password hash unchanged on logout; same password works after sign-out; role/tenant checks |
| 8 | Public agent storefront | **Partially Built** — storefront page and agent flyer/link features exist | Verify signup/login lifecycle and public/private boundary; no earnings, wholesale costs, admin data or other agents' records; complete checkout/tracking runtime |
| 9 | Customer/agent/admin communication | **Partially Built** — v1.4.29 adds private in-app customer/agent/admin conversations, participant-scoped history, read state and portal interfaces; 18 static checks and SQLite isolation test pass | Complete Express HTTP/browser cross-role tests; add conversation search/notifications; automated SMS/email/WhatsApp only after provider connection and delivery tests |
| 10 | Announcements and promotions | **Partially Built** — public notices/campaign draft foundations exist | Admin publish/schedule/expiry/dismiss flows; promo validation and redemption tests; ensure no checkout-blocking popup; consent/opt-out tests |
| 11 | Orders, payments and refunds | **Partially Built; external connection Blocked** — guest checkout, Paystack integration foundations, 13-hour refund rules and lifecycle safeguards exist | Express runtime tests; Paystack sandbox + signed webhook/reconciliation/refund tests; verify exact amounts and all refund statuses/reasons; no live payments until cleared |
| 12 | Supplier and delivery management | **Partially Built; external supplier verification Blocked** — canonical supplier directory now combines relationship tracking, contact history, product mappings and encrypted dashboard credential profiles; DATAPLUG adapter credential linkage is included | Verify each supplier identity/API contract; implement provider-specific adapters beyond DATAPLUG; complete read-only/sandbox tests, safe delivery, status reconciliation and delivery timing runtime checks; real SIM eligibility only if provider supports it |
| 13 | Play Zone and learning | **Selected collection built / static-audited** — exact 12 approved IDs are displayed with 10 added interactive learning/challenge games; excluded IDs 18, 58 and 75 are absent; selected-game static test passes | Complete browser/mobile play-through, accessibility/performance checks, persist and verify agent lesson progress/badges; verify each game mechanic in real browser |
| 14 | Growth and marketing | **Partially Built** — SEO pages, win-back consent foundation, reports and campaign drafts exist | Validate referral abuse controls, opt-in/out and 30-day win-back, scheduled orders, blocked numbers, sales-pattern accuracy, analytics and campaigns |
| 15 | Admin, security and monitoring | **Partially Built** — owner gate, 2FA foundations, audit logs, health/status, backup UI and reports exist | Full least-privilege RBAC, runtime auth tests, security event checks, continuous monitoring, external backup configuration and production restore drill |
| 16 | Privacy and role separation | **Partially Built / runtime proof Blocked** — static privacy/route guards exist | Test direct API access, cross-customer, cross-agent and admin denial/allow matrices using runtime server; inspect all aliases and data exports |
| 17 | Visual design and mobile experience | **Partially Built** — theme CSS, responsive elements and static accessibility tests exist | Complete customer/agent/admin visual review on actual phone and desktop browsers; final assets; contrast/keyboard/screen-reader/performance checks |
| 18 | Development, preservation and testing | **Partially Verified** — supplier relationship and technical connection records now share one canonical supplier ID; Paystack/OpenAI managed credential portals and agent messaging/content UI are integrated; 789 static assertions passed; Express-backed runtime HTTP/browser tests must pass before release | Complete remaining SQLite/runtime tests with Express dependency, browser/device testing, full manifest comparison, package-level feature tests and any release fixes; selected game IDs and exclusions now statically verified |
| 19 | Final release and 30-item checklist | **Not Complete** — checklist and evidence matrix now documented | Close all launch gates, obtain external account tests, complete full regression, approve package, then separately authorize deployment |

## 30-item release checklist

1. [x] Confirm v1.4.26 is the latest saved Library package available at start of this increment.
2. [x] Verify the source ZIP SHA-256 against the recorded v1.4.26 digest.
3. [x] Verify ZIP archive integrity.
4. [x] Preserve the v1.4.26 source tree as the code baseline.
5. [x] Add this 19-section evidence matrix.
6. [x] Record unresolved work instead of marking it complete.
7. [x] Run the full static test script.
8. [x] Record static test exit code 0.
9. [x] Run SQLite schema/migration smoke test.
10. [x] Run growth SQL tests.
11. [x] Run dispute SQL tests.
12. [x] Run SQLite backup integrity test.
13. [x] Run isolated backup restore drill.
14. [ ] Complete admin security HTTP/runtime test — blocked: Express package unavailable; offline npm install failed because wrappy@1.0.2 is not cached.
15. [ ] Complete receipt/profit HTTP/runtime test — blocked by same missing Express dependency.
16. [ ] Complete guest checkout HTTP/runtime test — blocked by same missing Express dependency.
17. [ ] Complete full authenticated browser tests — not run.
18. [ ] Complete real Android/mobile and desktop visual checks — not run.
19. [ ] Complete customer/agent/admin direct API privacy matrix — not run end-to-end.
20. [ ] Verify agent sign-out preserves password hash — static source check passed; authenticated sign-out/re-login runtime proof pending.
21. [ ] Verify agent signup/login/storefront complete lifecycle — runtime proof pending.
22. [x] Restore and statically verify the approved 12-game collection; IDs 18, 58 and 75 are excluded. Browser/mobile play-through remains pending.
23. [ ] Verify all 19 sections against the live running application — not run.
24. [ ] Verify final artwork/poster with owner approval — pending owner-approved asset.
25. [ ] Configure and complete Paystack sandbox payment/webhook/refund — credentials/account action required.
26. [ ] Verify live Paystack capability only after sandbox passes — not run.
27. [ ] Verify supplier identity, credentials, balance and safe delivery test — external account action required.
28. [ ] Verify real SMS/email/WhatsApp notifications and full role-scoped messaging HTTP/browser delivery — in-app messaging is built and static/SQLite-tested in v1.4.29; provider delivery and authenticated runtime tests remain pending.
29. [ ] Verify external backup upload, recovery and scheduled monitoring — credentials and external restore pending.
30. [ ] Final owner approval and separately authorized deployment — not performed.

## Actual verification performed for this increment

- v1.4.26 ZIP SHA-256: `20f74f309ab228dca4fc5a020bef68edd81d6f42d2528f9a69a3a4bd729f41cf` (matched recorded digest).
- `unzip -t`: passed; no archive errors.
- `npm run test:static` on v1.4.29: exit code **0**, 661 PASS output lines and 0 FAIL lines.
- Independent SQLite checks passed: integration schema/migration, growth SQL, dispute SQL, backup integrity, isolated restore drill and new private messaging schema/participant-isolation/read-state/foreign-key test. `npm run test:sqlite` then stopped at `admin-security-test.js` because Node could not resolve `express`.
- `npm ci --no-audit --no-fund` timed out. Direct access to `registry.npmjs.org` failed DNS resolution, and the extracted `node_modules/express` directory is empty. No dependency was fabricated or substituted.
- `node --check server.js` and inline customer/agent page JavaScript syntax checks passed. Private messaging static checks passed 18/18; agent logout password-preservation static test passed.
- No live Paystack transaction/refund, supplier purchase, SMS/email/WhatsApp send, Google Drive backup, production API/browser test, Render log check or deployment was performed.

## Hard launch blockers

1. Install dependencies successfully and complete all runtime tests; fix any failures.
2. Complete authenticated browser and device testing for customer, agent and admin portals.
3. Verify all route/API role boundaries, including cross-agent/customer access.
4. Verify agent password/session logout behavior and complete agent signup/storefront lifecycle.
5. Complete authorized Paystack sandbox and supplier delivery/refund lifecycle tests.
6. Complete real external backup and restore verification.
7. Complete owner-approved final artwork; Play Zone selection is now confirmed and statically restored.
8. Obtain owner approval of the final package before any deployment.

**Release status: SOURCE PACKAGE / AUDIT UPDATE ONLY — NOT PRODUCTION CLEARED, NOT DEPLOYED.**


## v1.4.34 additional evidence

- The exact approved Play Zone IDs are represented in the public hub: 16, 6, 29, 66, 33, 38, 22, 86, 87, 92, 93 and 110.
- Excluded IDs 18, 58 and 75 are not present in the public game hub.
- New interactive local game flows cover Bubble Shooter, Vocabulary Builder, Synonym Challenge, Geography Quiz, French Learning, Data Detective, UADS Business Tycoon, Scam Detective, Daily UADS Challenge and Quiz Battle. Draughts and Oware are retained.
- `selected-play-zone-test.js` passes. This is static/source verification only; browser/device game play has not been performed.
- Added `.env.example` with documented placeholder keys and safe-off defaults; no real credentials are included.


## v1.4.34 incremental implementation evidence

- Customer bottom navigation now matches the latest requested destinations: Buy Data, Track, Account, Agent, Help and More. Home remains available from the brand/header navigation; News, Daily Word, Play Zone, learning and policy destinations remain in More.
- Agent dashboard More now links to own-order refund status, Daily Word, Play Zone, storefront sharing and the existing help/security destinations.
- Added authenticated `GET /api/agent/refunds`. It returns only manual and automatic refund records whose order has `agent_id` equal to the signed-in agent. The response intentionally excludes customer contact fields and administrator notes. It is a read-only status view; customers still submit requests and administrators review them.
- Focused static tests: agent refund visibility 8/8; expanded customer navigation 8/8. Agent refund SQL isolation test confirms manual and automatic refund rows are restricted to the selected agent. Inline JavaScript syntax checks for customer, agent and admin shells passed.
- Full `npm run test:static`: exit 0, 723 PASS markers, no failing test.
- `npm run test:sqlite`: existing schema, growth, dispute, backup, restore, messaging and Daily Word stages pass; the new agent refund SQL isolation test also passes. The suite then remains blocked at `admin-security-test.js` because Express is not installed. A fresh `npm ci` attempt failed in npm itself (`Exit handler never called`); no fake dependency was substituted.
- No browser/Android/device E2E, authenticated HTTP role matrix, Paystack sandbox, supplier transaction, external messaging, external backup, GitHub push or Render deployment was performed.

**Release status remains NOT COMPLETE / NOT PRODUCTION-CLEARED.** This is a source-package increment, not completion of the 19-section plan.
