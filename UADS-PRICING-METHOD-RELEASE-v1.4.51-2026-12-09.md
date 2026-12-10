# UADS v1.4.51 — Two-mode catalogue pricing

## Implemented
- Added persisted administrator pricing settings with two modes: Normal Price and Percentage Markup.
- Normal Price uses the exact UADS base price entered for each bundle as the customer price.
- Percentage Markup calculates customer price as `base price × (1 + markup percentage / 100)`, rounded to two decimal places.
- Added an administrator control in Bundle Prices & Availability to select the method and set a markup from above 0% up to 500%.
- Clarified that MTN and Telecel/AT catalogue inputs are UADS base prices. Public catalogue prices, new checkout quotes and new order amounts use the selected pricing method.
- Preserved base price and selling price snapshots on new orders. Existing orders are not rewritten when pricing settings change.
- Updated promo quotes, price-alert calculations and reselling margin calculations to use customer-facing prices where relevant.
- Pricing setting changes are recorded in the administrator activity log.

## Verification
- JavaScript syntax checks passed. Focused catalogue pricing regression checks passed 12/12. The full static regression suite passed with exit code 0, including the release documentation, navigation, security and catalogue pricing checks.
- The SQLite/HTTP integration suite started successfully and passed its initial schema, migration, growth-feature, dispute and backup checks, then stopped at `admin-security-test.js` because the workspace does not have the `express` dependency installed. No end-to-end HTTP pricing test or live checkout test is claimed.
- This is a ZIP release only. It has not been deployed to Render and no live customer price change has been made.

## Important operating note
In Percentage Markup mode, the entered catalogue amount is the UADS base/reference price used for the calculation. The percentage is a markup, not a discount. Review each base price and the calculated public price before enabling the method for customers.
