# UADS Flexible Catalogue — Stage 1 (v1.4.55)

Date: 2026-12-09

## Delivered in this stage
- Added a canonical catalogue network table that accepts administrator-defined network names.
- Seeded MTN, TELECEL and AT as initial network choices without creating any 1GB–30GB catalogue bundle records.
- Added canonical bundle records with free-form package labels (for example, 500MB, 1GB, 1.5GB, 50GB or another administrator-entered label), optional numeric size, optional base price, description and validity text.
- Added authenticated administrator API routes to list, create and edit networks and bundles. Deactivation is supported; records are not physically deleted.
- Unpriced bundles cannot be activated. Changes are written to the administrator activity log.
- New catalogue entries default to Manual fulfilment. This stage does not claim supplier connectivity or automatic data delivery.

## Not yet delivered
- Customer-facing catalogue migration and removal of legacy 1GB–30GB MTN cards.
- Customer checkout and order creation using canonical bundle IDs.
- Agent storefront and agent price-management migration.
- Admin visual management screen for the new catalogue.
- Supplier mapping and verified automatic fulfilment for custom bundles.

## Verification
- `node --check server.js` passed.
- `node flexible-catalogue-stage1-test.js` checks the schema, authenticated API routes, validation, audit logging and manual-fulfilment default.
- This is stage 1 only; full SQLite integration and end-to-end order tests remain required before calling the redesign complete.
- Not deployed.
