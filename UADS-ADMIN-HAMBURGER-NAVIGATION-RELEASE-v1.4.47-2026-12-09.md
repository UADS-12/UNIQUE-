# UADS v1.4.47 — Administrator hamburger navigation (9 December 2026)

## Change
- Added a circular hamburger control with three horizontal lines to the authenticated Admin dashboard header.
- Moved the existing administrator navigation into a compact, scrollable menu panel so administrators can jump to sections without scrolling through the full dashboard.
- Kept the existing nine primary destinations and all existing More links, including bundles/prices, refunds, payments, supplier management, announcements, Play Zone/content, backups, health, security and reports.
- Kept section search inside the menu. Selecting a navigation link closes the menu.
- Kept the navigation inside the admin dashboard render path; this is a navigation/layout change only. No payment, pricing, supplier, messaging, order or refund logic was changed.
- Preserved the agent and customer navigation unchanged.

## Verification
- `admin-hamburger-navigation-test.js`: 5/5 passed.
- `dashboard-navigation-completeness-test.js`: 7/7 passed.
- `admin-portal-static-test.js`: 8/8 passed.
- `portal-navigation-search-test.js`: 6/6 passed.
- `node --check server.js`: passed.
- ZIP integrity check: passed.

## Release status
Built as a source ZIP from the inspected v1.4.46 baseline. Not deployed. Live mobile/browser behavior still requires a real-device check after deployment.
