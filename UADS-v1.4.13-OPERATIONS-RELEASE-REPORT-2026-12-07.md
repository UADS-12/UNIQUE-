# UADS v1.4.13 — Operations foundations and new feature register

Date: 2026-12-07
Project: Project 1 reference/testing website only
Baseline: UADS v1.4.12

## Implemented in source

- Added public `GET /health`, returning only `{"status":"ok"}` after a database reachability query, or HTTP 503 with `{"status":"unavailable"}`. No secrets, customer information or infrastructure details are exposed.
- Added a 30-minute paid-undelivered-order system finding for admin review. It excludes delivered, failed, cancelled and refund-locked states. It does not trigger a refund and does not change the 13-hour policy.
- Added short (5-minute) public static asset caching with mandatory revalidation and ETag/Last-Modified support. The authenticated app shell remains `no-store`.
- Added a regression test for the health, cache and stuck-order source guards.

## Newly registered features not yet implemented

The master register now contains all eight owner-approved ideas. Off-server Google Drive/Postgres backup, compression, first-run checklist/CSV upload, MoMo-priority checkout, number/network confirmation, and agent QR/WhatsApp artwork are planned/design work only. Do not describe these as live features.

## Verification status

- Health/cache/stuck-order static checks: **9/9 passed**.
- Stuck-order SQL fixture test: **passed**; it identifies aged paid undelivered orders and excludes delivered, refund-locked and unpaid orders.
- Full static regression suite: **passed**.
- SQLite schema/migration, delivery-dispute, backup smoke and isolated restore drills: **passed**.
- Admin-security, receipt/profit and guest-checkout runtime tests: **blocked** because Express is not installed in this verification workspace (`Cannot find module express`). No live HTTP runtime test is claimed.
- Live Render health check, compression performance, external backup/restore and checkout integration: not tested or deployed.

## Deployment boundary

This ZIP is Project 1 source only. It does not update GitHub or Render. Render Free remains unchanged. No paid resources, external storage credentials, payment settings or supplier settings are changed.
