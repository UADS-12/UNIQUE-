# UADS v1.4.35 — Agent Notifications, Admin Content & Messaging Foundation

## Scope
Built from the v1.4.34 working baseline. Supplier integration is explicitly excluded. No GitHub push or Render deployment is part of this release.

## Implemented
- Persistent agent-only notification records with unread count, read-one/read-all actions, timestamps and role-scoped API queries.
- Agent notifications are generated for storefront orders (payment is not implied), administrator replies in agent conversations, withdrawal status changes and agent-learning updates.
- Admin content portal for the exact 12 approved Play Zone game IDs. Admin can enable/hide only; arbitrary game IDs cannot be added.
- Admin CRUD for agent learning lessons. Existing progress is preserved by stable lesson ID; inactive lessons are hidden from agent learning views.
- Admin-managed website content with plain-text validation, draft/published status and optional start/expiry times. Public API exposes published, currently active content only.
- Play Zone reads the active game configuration and hides disabled games; direct navigation to a disabled game returns to the game hub.
- Provider-ready communications status page for SMS, SMTP email and Meta WhatsApp Cloud API environment variables, with secrets never displayed.
- Internal message outbox can store a test record but external dispatch is hard-disabled. No external SMS, email or WhatsApp message is sent by this release.

## Preserved
- 13-hour automatic refund rule.
- Agent Option A earnings calculation.
- Agent logout/password preservation behavior.
- Existing private messages, customer notifications, Daily Word, announcements, Play Zone game content and other v1.4.34 features.
- Supplier code/configuration is not intentionally modified.

## Verification boundaries
- JavaScript syntax checks and static regression checks are required before packaging.
- Full runtime/API tests require installed locked dependencies and an authenticated test database; if unavailable, report as blocked rather than passed.
- No browser/mobile end-to-end, provider-send, Paystack, supplier, GitHub, or Render deployment test is claimed.

## External setup still required
Choose and configure an SMS gateway, SMTP/email provider and/or Meta WhatsApp Cloud API privately. Secrets must be added to the hosting environment, never pasted into public code or displayed in the admin UI. External sending remains disabled until a provider adapter and consent-safe end-to-end tests are completed.

## Recorded test results
- `npm run test:static`: **715 PASS output lines, 0 FAIL lines, exit code 0**.
- New focused static regression: agent notification privacy/role-scoping, approved-game admin controls, learning CRUD, published website content, and disabled external outbox: PASS.
- New SQLite schema smoke: agent notification tenant isolation/read state, game toggles, website drafts and disabled outbox: PASS.
- Existing SQLite migration, growth, dispute, backup/restore, private messaging, Daily Word and agent-refund SQL tests: PASS through the agent-refund test and new v1.4.35 schema smoke.
- Remaining HTTP/runtime tests are **BLOCKED** because `express` is not installed in this workspace (`MODULE_NOT_FOUND`). No substitute dependency was used.
- ZIP integrity and SHA-256 checksums are generated and verified after packaging.
