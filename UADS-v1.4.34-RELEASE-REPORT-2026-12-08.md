# UADS v1.4.34 — Customer navigation and agent refund visibility

Date: 8 December 2026

## Changes made

- Updated the public customer bottom navigation to the latest requested primary destinations: Buy Data, Track, Account, Agent and Help, with More retained. Home remains in the header/brand navigation. News, Daily Word, Play Zone, guides, status, policies and other resources remain reachable through More.
- Added agent dashboard More shortcuts for own-order refund status, Daily Word, Play Zone and storefront sharing. Existing sign-out remains available in the dashboard header.
- Added authenticated read-only `GET /api/agent/refunds` for manual customer refund requests and 13-hour automatic refund records linked only to orders owned by the authenticated agent. The endpoint does not expose customer contact details or administrator notes. It does not allow agents to approve, reject or pay refunds.
- Added focused static and SQLite tenant-isolation regression tests.

## Verification

- Customer bottom-navigation test: 8/8 PASS.
- Agent refund visibility static test: 8/8 PASS.
- Agent refund SQL tenant-isolation test: PASS for manual and automatic refunds; no cross-agent records returned.
- Inline JavaScript syntax checks: `public/index.html`, `public/app.html`, and `public/agent-dashboard.html` passed.
- Full `npm run test:static`: exit 0; 723 PASS markers; no failing test.
- `npm run test:sqlite`: schema/migration, growth, dispute, backup, restore, messaging, Daily Word and new refund-isolation SQL stages passed. The suite then stopped at `admin-security-test.js` because the required `express` package is absent. A new `npm ci` attempt failed with npm's `Exit handler never called` error. No dependency was fabricated or replaced.

## Unverified / blocked

- No authenticated HTTP test of the new endpoint or full customer/agent/admin direct-URL/API denial matrix.
- No browser automation, Android device, screen-reader, portrait/landscape or light/dark visual E2E.
- Paystack is not sandbox/live-verified; supplier account/API delivery is not connected/live-tested; SIM eligibility requires an authorized provider; outbound SMS/email/WhatsApp Business is not connected.
- Final owner-approved brand artwork, approved logo/favicon/app icon and final poster/ad assets remain outstanding.
- Full least-privilege admin staff permissions, agent notifications, agent-initiated refund workflow, admin content management for Play Zone/learning/SEO/blog, customer rewards redemption, supplier failover and scheduled external reports remain incomplete or not verified.
- Off-site backup provider credentials and production restore are not verified.
- No GitHub push or Render deployment was performed.

## Release decision

**NOT COMPLETE / NOT CLEARED FOR PRODUCTION.** v1.4.34 is a targeted source update. It does not close all 19 sections or the 30-item release checklist. Preserve the 13-hour refund policy, Option A agent earnings formula, current supplier/payment safety gates, agent password on sign-out, and all existing customer/agent/admin data boundaries.
