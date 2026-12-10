# UADS v1.4.49 — Agent dashboard navigation expansion

## User issue
The agent dashboard navigation exposed only nine primary links and hid other tools under a More dropdown. The user reported that finding features was difficult and that navigation items did not reliably take them to the corresponding functions.

## Changes built
- Added a circular three-line hamburger menu to the private agent dashboard, matching the administrator menu interaction.
- Exposed 22 direct destinations: Overview, My Sales, Customers, Earnings, Withdrawals, Storefront, Messages, Learning, Statements, Notifications, Announcements, OpenAI agent assistant, Recent Orders, Earnings History, Storefront Prices, Store Flyer, Account Security, Refund Status, Storefront Sharing, Daily Word of God, Play Zone and UADS Help Centre.
- Removed the hidden More dropdown. All 19 in-dashboard destinations now point to existing section IDs; Storefront Sharing has its own anchor around the existing copy-link action. The three remaining destinations open the existing homepage Daily Word, Play Zone page and Help Centre.
- Added searchable links, close-on-selection behavior, keyboard focus styling and responsive 3-column desktop / 2-column mobile / 1-column narrow-phone layouts.
- Kept customer and administrator navigation separate. Did not change agent login, password, earnings, withdrawals, orders, messaging or storefront business logic.

## Verification
- Focused agent navigation test verifies all 22 links, all 19 in-page target IDs, external destinations, search, menu close behavior and responsive breakpoints.
- Existing agent portal, dashboard navigation, role-specific navigation, navigation search and logout-password static tests pass.
- Full static suite: passed (`npm run test:static`, including the complete release regression chain and the new agent navigation test).
- Extracted inline agent-dashboard JavaScript syntax check: passed.
- SQLite/integration suite not run because this navigation-only change does not alter database or API behavior.
- ZIP release only; not deployed. Live browser and phone verification remain outstanding.
