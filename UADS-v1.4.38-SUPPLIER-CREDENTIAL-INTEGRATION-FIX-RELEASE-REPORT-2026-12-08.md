# UADS v1.4.38 — Supplier dashboard credential integration fix

## Correction
- Fixed a functional gap in v1.4.37: credentials saved from a supplier directory card for the DATAPLUG provider were stored in the per-supplier profile but were not connected to the DATAPLUG adapter's credential source.
- Saving the DATAPLUG profile now updates the encrypted adapter credential store and records the reviewed-documentation acknowledgement in the same SQLite transaction.
- Removing the DATAPLUG profile now removes both the profile credentials and the adapter credentials and clears the acknowledgement, so subsequent supplier calls fail closed.
- Other supplier profiles remain encrypted and manageable from the dashboard. They are not marked connected or enabled for orders until a provider-specific adapter, verified API contract, and successful read-only test exist.
- The dashboard still does not perform arbitrary URL probing. This prevents the server from becoming an unrestricted request proxy.

## Verification
- `node --check server.js`: PASS.
- `node supplier-credential-store-test.js`: PASS, 5 assertions.
- `node supplier-admin-connection-test.js`: PASS, 16 assertions.
- `node supplier-multi-credential-profile-test.js`: PASS, 24 assertions, including regression checks for linking/disconnecting DATAPLUG credentials.
- `node supplier-directory-test.js`: PASS, 18 assertions.
- `node supplier-directory-sql-test.js`: PASS, 5 assertions.
- `npm run test:static`: PASS, exit 0.
- ZIP integrity and checksum are recorded in the package checksum files.

## Not verified / production blockers
- Runtime HTTP suite remains incomplete because Express is not installed in this audit workspace; `npm run test:sqlite` must be rerun in an environment with all locked dependencies installed.
- No supplier credentials were entered, no supplier API request was made, no wallet or package catalogue was queried, and no live purchase or delivery was attempted.
- DATAPLUG adapter compatibility still requires the account holder's provider credentials and successful read-only test.
- Every other supplier needs its own reviewed API contract and adapter. Saving credentials alone is not a live connection.
- No GitHub push or Render deployment was performed. This is a corrected release candidate, not a live production deployment.
- Keep the SQLite database and `.uads-supplier-keyring` together on private persistent storage. The keyring is not included in the ZIP and must never be committed or shared.
