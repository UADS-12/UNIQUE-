# UADS v1.4.19 — Eight business-growth features

Date: 2026-12-07
Project: Project 1 experimental reference website
Base: v1.4.17 source ZIP. v1.4.18 remains a design/requirements pack.

## Implemented in source
1. Accra and Kumasi MTN data SEO pages, homepage links, sitemap and robots rules.
2. Public status page and sanitized `/api/public/status` endpoint. Configuration state is not represented as live transaction success.
3. Customer delivery tracking page using the existing protected reference + recipient-last-four tracking API; it displays actual recorded Paid/Sent/Delivered timestamps.
4. Admin-only win-back list for customers with `marketing_opt_in=1` and no paid order in 30 days; WhatsApp prefilled links require a human to open/send.
5. Paid-order sales aggregation by hour for a selected day and by weekday over 30 days.
6. School reopening, Black Friday and Christmas campaign presets; persisted templates; generated promo codes are disabled pending human review.
7. Authenticated monthly agent statement with paid/delivered sales, Option A earnings, withdrawal totals and CSV export.
8. Authenticated agent mini-lessons with persisted completion and badge only after all lessons are completed.

## Verification evidence
- Focused feature static tests: 16/16 passed.
- Focused SQLite behavior tests: 5/5 passed (opt-in filtering, hourly aggregation, agent statement reconciliation, disabled promo draft, lesson progress).
- `node --check server.js`: passed.
- Embedded JavaScript syntax checks: `public/app.html`, `public/agent-dashboard.html`, `public/status.html`, `public/delivery.html` passed.
- Full static regression suite: passed.
- Full authenticated runtime suite not completed: the isolated workspace lacks the Express dependency, and dependency installation timed out. Existing SQLite schema, delivery dispute, backup and restore tests passed before the runtime suite stopped at the missing Express module.
- No authenticated HTTP test, real SQLite migration/restore test, browser test, live WhatsApp send, search-engine indexing test or Render deployment has been verified.

## Status
Built and static-tested. Runtime connection and deployment pending. No customer messages sent, promo activated, live payment or supplier operation initiated.
