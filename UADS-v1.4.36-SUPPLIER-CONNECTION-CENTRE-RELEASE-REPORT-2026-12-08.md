# UADS v1.4.36 — Supplier Connection Centre

Date: 8 December 2026

## Delivered
- Added a private administrator-only supplier relationship directory for MTN, Telecel and AT.
- Added a supplier pipeline: Researching, Contacted, Negotiating, Documents requested, Verification, API testing, Connected (manual), Rejected.
- Added contact details, preferred contact channel, supplier relationship type, wholesale quote field for MTN 1GB, own-brand permission and API availability indicators.
- Added verification checklist fields for API documentation, authority/agreement, sandbox testing and delivery testing.
- Added a dated contact log with next action and optional follow-up date.
- Added administrator-protected list/create/update/contact-log APIs and audit events.
- Added the Supplier Connection Centre to Admin → Suppliers.

## Safety and scope
- No API keys, passwords, wallet PINs or OTPs are stored in supplier profiles or contact notes.
- No supplier has been added or marked verified by this release; the directory starts empty.
- The new pipeline does not connect an API, alter existing DATAPLUG credentials, route orders, or enable automatic delivery.
- Existing DATAPLUG integration code and delivery settings were preserved unchanged.
- Prioritisation guidance is direct MTN Ghana first, then Telecel Ghana and AT Ghana. Ordinary resellers and unverified middlemen should not be treated as direct/authorised suppliers.
- A manually checked verification box is an administrator record, not independent proof. Retain official evidence and test results before approving a supplier.

## Verification
- `node --check server.js`: PASS.
- Admin portal JavaScript syntax check: PASS.
- Supplier Connection Centre static regression test: PASS.
- SQLite schema smoke test: PASS (20 supplier profile columns; contact log and foreign-key checks passed).
- Full `npm run test:static`: PASS; all registered static regression checks completed successfully.
- `npm run test:sqlite`: prior SQLite suites and the new supplier relationship/contact-history test PASS; subsequent HTTP admin-security tests stop because Express is not installed in this workspace. Browser/mobile tests are NOT RUN.
- Supplier API, sandbox, webhook and live delivery tests: NOT RUN; no supplier credentials or contract were added.

## Release state
Prepared ZIP only. Not production-cleared. No GitHub push or Render deployment performed.
