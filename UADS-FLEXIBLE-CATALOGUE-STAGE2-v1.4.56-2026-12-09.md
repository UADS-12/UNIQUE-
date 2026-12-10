# UADS Flexible Catalogue — Stage 2 (v1.4.56)

Date: 2026-12-09

## Delivered
- Added an administrator-facing Flexible Catalogue Manager inside Admin → Bundles & prices.
- Administrators can add network names, activate/deactivate networks, add bundles with arbitrary size labels, enter optional numeric size, set UADS base price, and provide validity/description text.
- Existing canonical bundle entries can be edited and activated/deactivated.
- UI warns that new catalogue entries use manual fulfilment until a supplier connection and exact package mapping are separately verified.
- Legacy price tools remain available during the staged migration so existing order flows are not silently broken.

## Verification
- Stage 2 static regression test checks admin UI, API calls, custom labels, editing and manual fulfilment warning.
- Full static regression suite is run for this release.
- Stage 1 SQLite schema smoke test remains documented in the Stage 1 report.
- Customer-facing catalogue, checkout, agent pricing and historical-order integration are not yet migrated.
- Not deployed.
