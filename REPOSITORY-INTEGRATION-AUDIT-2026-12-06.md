# UADS repository integration audit — 6 December 2026

## Scope
Compared the primary repository `UADS-12/UNIQUE-` against the legacy reference repository `UADS-12/UNIQUE-AND-AUTHORISED-DATA-`. This audit was performed on isolated review branches; neither default branch was changed.

## Decision
Keep `UNIQUE-` as the sole master application source. Keep `UNIQUE-AND-AUTHORISED-DATA-` as a read-only historical/reference source. Do not merge the legacy application wholesale: the primary repository contains substantially newer backend and UI code.

## Directly verified comparisons
- Primary `server.js`: 181,071 characters; legacy `server.js`: 96,126 characters. Different revisions; primary is materially larger and is the master implementation.
- Primary `admin-extras.js`: 14,951 characters; legacy: 8,759 characters. Primary contains the newer admin implementation.
- `totp.js` is identical in both repositories (same Git blob SHA).
- `public/play-games.html` in primary and root `play-games.html` in legacy are identical (same Git blob SHA). The Play Zone is already present in the primary app; copying it again would be redundant.
- `public/agents.html` in primary and root `agents.html` in legacy are identical.
- Primary `public/agent-dashboard.html` and `public/agent-store.html` differ from the older root-level legacy versions. Preserve the primary versions; use legacy only for feature reference.
- Primary README documents the current 13-hour automatic-refund policy, supplier readiness gates, Paystack safeguards, customer privacy and known production blockers. Legacy README contains an obsolete 8-hour refund threshold and older integration assumptions. Do not copy legacy policy text into primary.

## Integration actions
1. Preserve the primary repository's current application source.
2. Treat legacy agent pages and older documentation as reference material only.
3. Keep the identical Play Zone page in its current primary path; no duplicate file is needed.
4. Do not replace primary server routes, admin portal, payment/refund code, or agent dashboard with legacy versions.
5. Continue the v1.4.9 release-candidate work separately from production deployment.

## Verification boundaries
This is a repository-content comparison using GitHub file/blob metadata and source reads. It is not a browser end-to-end test, dependency-installed runtime test, production API test, payment test, supplier purchase, or Render deployment.

## Outstanding blockers
- The primary repository branch still needs the complete v1.4.9 release source synchronized from the validated release package; this audit does not claim that synchronization is complete.
- Full runtime tests require the declared dependencies to install successfully.
- Production SQLite persistence is unsafe on the inspected Render Free service without durable storage or a supported external database.
- Paystack, supplier and OpenAI live connections remain unverified until credentials are configured privately and authorised end-to-end tests are completed.
- No deployment should occur until the persistence and integration gates are resolved.
