# UADS v1.4.33 — Navigation and support reconciliation

Date: 8 December 2026

## Changes

- Restored the floating Live Support and official WhatsApp channel shortcuts to the homepage and authenticated customer dashboard from the recovered v1.4.30 source.
- Live Support opens the existing customer Messages tab; it does not introduce a new messaging workflow.
- The WhatsApp shortcut opens the public UADS announcement channel only. No WhatsApp Business/API integration is claimed.
- Customer floating controls are removed when navigating to login/authentication or administrator routes.
- Preserved v1.4.32 role-specific customer, agent and administrator navigation and existing business logic.
- Added a seven-check floating-support regression test to the static suite.

## Verification

- ZIP integrity and internal checksums: passed on the v1.4.32 input package.
- Full static regression suite after reconciliation: 699 PASS markers, exit code 0, no failing test.
- Focused floating-support regression: 7/7 passed.
- SQLite/runtime suite: schema, growth, dispute, backup, restore, private messaging and Daily Word stages passed; administrator HTTP tests remain blocked because Express is not installed.
- Dependency installation attempt timed out; Express and bcryptjs remain unavailable in this isolated environment.
- Browser/device end-to-end navigation, direct URL runtime denial, payment sandbox, supplier live delivery and external messaging remain unverified.

## Known limitations carried forward

- The recovered v1.4.32 baseline did not contain the v1.4.30 dashboard floating support controls; this release restores them.
- The v1.4.32 release report states it was based on v1.4.29 and was not a verified merge of v1.4.30/v1.4.31. This release restores the floating support feature and retains the v1.4.32 navigation work, but it is not represented as a full binary merge of every intermediate package.
- Existing feature foundations do not imply that all services are production-ready or connected. Paystack and supplier credentials/sandbox tests remain external gates.

**Status: ZIP-only source update. Not pushed to GitHub and not deployed. Not production-cleared.**
