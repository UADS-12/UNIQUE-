# UADS v1.4.21 — Customer Navigation and Accessibility Increment

Date: 8 December 2026

## Baseline and package correction
- Built from the complete v1.4.19 source baseline while carrying forward the v1.4.20 provisional blue/gold visual identity, icon assets and Daily Word of God work.
- Corrected the v1.4.20 archive layout issue: the source tree is at the ZIP root, with `package.json` and `server.js` directly at the root.
- Existing source files, business features and tests were retained; new files are additive except for documented homepage/navigation and release metadata edits.

## Built in this increment
- Fixed customer bottom navigation with Home, Buy Data, Track, Help and More.
- Expandable More menu links to offers, recent deliveries, delivery performance, reviews, announcements, Daily Word of God, games, data guides, FAQ, service status, delivery guide, local SEO pages, customer account and agent access.
- Removed the public agent directory entry points from the homepage. The homepage retains Agent Login and Become an Agent.
- Added a plain-language six-step ordering guide and optional browser speech playback with written fallback.
- Added network-specific decorative bundle-card styles, clearer GB/price emphasis and Buy now wording. No unverified validity, eligibility or delivery promises were added.
- Added a simple About UADS explanation.
- Updated the master requirements register, README, upgrade log, release metadata and regression tests.

## Verification
- New homepage navigation/accessibility checks: 10/10 passed.
- Daily Word of God static checks carried forward: 16/16 passed.
- Full `npm run test:static`: passed, exit code 0; 578 PASS output lines and 0 FAIL output lines in the captured log.
- `node --check server.js`: passed.
- `node --check index-browser-check.js`: passed.
- ZIP integrity: checked after archive creation.
- Source manifest and checksum verification: passed after final archive assembly.

## Not yet built or verified
- Complete source-to-route inventory for every homepage, agent and admin feature.
- Full admin and agent navigation redesign and role-specific navigation completeness audit.
- End-to-end server authorization and cross-agent privacy tests for all new navigation paths.
- Final approved logo artwork and separate advertisement artwork; current vector mark remains provisional.
- Admin-managed Daily Word verse creation/scheduling and persistence. Current daily rotation remains client-side.
- Full Ghanaian-language translations and human-reviewed audio instructions.
- Browser/device visual acceptance tests, screen-reader tests and the remaining runtime/SQLite integration suite. SQLite schema, dispute, backup integrity and isolated restore checks passed; the suite stopped at `admin-security-test.js` because `express` is not installed in this local environment.
- Live Paystack, supplier, messaging, Render or production deployment.

## Deployment status
Not deployed. No Render service, GitHub branch, payment credential, supplier credential or production setting was changed. This is a development source ZIP only.
