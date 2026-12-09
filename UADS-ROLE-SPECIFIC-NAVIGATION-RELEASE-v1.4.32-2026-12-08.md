# UADS v1.4.32 — Role-specific navigation patch

Date: 8 December 2026

## Scope delivered

Implemented the three separate role navigation systems in the recoverable v1.4.29 source:

- **Customer:** Home, Buy Data, Track, Account, News, Help. The homepage and customer account shell use the same six destinations. The existing mobile quick-navigation bar and More panel are preserved.
- **Agent:** Overview, My Sales, Customers, Earnings, Withdrawals, Storefront, Messages, Learning, Statements. Less-used agent tools remain under More. Existing customer privacy guidance and session-only logout/password preservation are retained.
- **Administrator:** Overview, Orders, Customers, Agents, Finance, Suppliers, Support, Reports, Settings. The remaining administrator tools remain under More, including refunds, payments, private messages, disputes, Daily Word, backups, health, security and exports.

The agent and administrator navigation search functions continue to filter labels and announce result counts. The existing server-side authentication and role gates were not changed by this navigation-only patch.

## Source baseline and recovery limitation

- Baseline used: `UADS_APPROVED_PLAY_ZONE_AND_PACKAGE_REPAIR_v1.4.29_2026-12-08.zip`.
- Baseline SHA-256: `bb9d132de56d01f0d0b2a25910d26e663f19ff120c810521cfdc7adf01fcd5f0`.
- The historical v1.4.30 floating-support ZIP and v1.4.31 cleanup ZIP were recorded in prior conversation history but their binary files were not available in the current Library or working container. This package is therefore a recovered-baseline navigation patch, **not a verified merge of v1.4.31**.
- In particular, do not assume the v1.4.30 floating Live Support/WhatsApp launcher is present in this archive. It must be reconciled from the original v1.4.30/v1.4.31 source before this patch is treated as the newest complete UADS package.

## Verification

- Full static regression suite: exit code 0; 691 PASS markers in the captured output and no failing test.
- Focused navigation checks: customer 12/12; portal navigation 7/7; dashboard navigation 7/7; dedicated role-navigation release test 10/10; navigation search 6/6; agent portal and logout/password-preservation checks passed.
- Inline JavaScript syntax: homepage, customer/admin app shell and agent dashboard passed 3/3.
- SQLite/runtime suite: schema, growth, dispute, backup, restore, private messaging and Daily Word stages passed; administrator HTTP runtime tests then stopped because `express` is not installed in this environment. No HTTP runtime pass is claimed.
- Browser/device navigation testing: not performed.
- Live payment, supplier delivery and external messaging: not tested or connected by this patch.
- GitHub push: not performed.
- Render deployment: not performed.

## Deployment status

**Not deployed. Not production-cleared.** This patch changes navigation presentation and preserves existing destinations; it does not establish that all dashboard APIs, permissions or external integrations are production-ready. Reconcile the missing v1.4.30/v1.4.31 binary baseline and complete dependency-installed runtime/browser testing before deployment.
