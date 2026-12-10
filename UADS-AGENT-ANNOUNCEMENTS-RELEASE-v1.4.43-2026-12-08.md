# UADS Agent Announcements Release — v1.4.43

Date: 8 December 2026

## Baseline
Built from the v1.4.42 announcement-popup hotfix package. The existing customer-facing UADS-wide announcement popup and private agent/customer messaging were preserved.

## Implemented in source
- Separate persistent `agent_announcements` table with per-agent ownership, active/pinned flags, schedule and expiry fields, moderation status, reason, actor and timestamp, and notification delivery marker.
- Agents can create and publish announcements directly to their own customers without routine admin approval.
- Agent audience is derived from customers with orders attributed to that agent; agents cannot choose arbitrary customers or other agents' audiences.
- Agents can list, hide, republish, pin/unpin, schedule, expire, and remove their own announcements.
- Customer account displays announcements from agents connected to that customer's orders. The customer feed excludes inactive, restricted, removed, not-yet-started, expired, and suspended-agent announcements.
- New announcements create in-app notifications for the agent's attributed customers. Scheduled announcements notify when first surfaced after their start time. This is in-app notification only; no SMS, WhatsApp, email or push integration is claimed.
- Admin can review all agent announcements, restrict, restore a restricted notice, or remove it. Removed notices cannot be restored through this endpoint.
- Admin can suspend an agent account from the moderation panel; existing admin agent status controls remain available.
- Agent announcements remain separate from official UADS-wide announcements and cannot trigger the public homepage announcement popup.
- Rate limits, content length limits, input cleaning, role authentication, audit logging and customer/agent audience scoping are included.

## Checks
- Agent announcement static checks: 18/18 PASS.
- Agent announcement SQLite audience/moderation smoke test: 5/5 PASS.
- `node --check server.js`: PASS.
- Inline script syntax checks for `public/app.html` and `public/agent-dashboard.html`: PASS.
- ZIP integrity and SHA-256: recorded in release manifest/checksum file.

## Not verified
- Full project static suite: PASS. The release documentation suite reported 80/80 checks; all subsequent static regression commands completed successfully, including the new 18/18 agent-announcement checks.
- The complete SQLite suite was started and passed the first six schema/backup groups, then stopped at `admin-security-test.js` because Express is not installed in this test environment (`MODULE_NOT_FOUND`). The new agent-announcement SQLite smoke test independently passed 5/5.
- Runtime HTTP/API tests, authenticated browser tests, Android/mobile tests, and customer/agent/admin end-to-end tests have not been run.
- No GitHub push or Render deployment was performed. This is a source ZIP, not a live website update.
- In-app notifications are stored in the database; no external messaging provider is connected by this feature.
