# UADS v1.4.37 — Multi-supplier dashboard credential profiles

## Built
- Added owner-admin-only credential profiles for each supplier directory record.
- Admins can save an API key/token, optional API secret, and optional webhook signing secret directly on each supplier card in Admin → Suppliers.
- All profile fields are encrypted server-side using AES-256-GCM and the existing private `.uads-supplier-keyring`; raw values are never returned to the browser or written to audit logs.
- Added authenticated status, save, and disconnect endpoints with rate limits on credential mutations and audit events.
- Supplier directory now reports whether encrypted dashboard credentials are saved, rather than treating an environment-variable name as proof of a connection.
- Existing DATAPLUG-specific integration and Paystack portal remain in the package.

## Important limits
- Saving credentials is not the same as a successful API connection. A supplier-specific adapter, reviewed API contract, endpoint/authentication details, and read-only test are required for each provider.
- DATAPLUG remains the only reviewed supplier adapter in this release. Other suppliers can have credentials saved in the dashboard, but cannot be marked connected for purchases or routed automatically until their adapter is implemented and tested.
- No generic arbitrary-URL test was added; this avoids turning the admin panel into an unrestricted server-side request proxy.
- No supplier credentials were entered. No API request, purchase, order routing, webhook registration, or live delivery was performed.
- Automatic delivery remains subject to the existing separate safety gate.

## Storage and deployment
- Keep the SQLite database and `.uads-supplier-keyring` together on private persistent storage. Losing the keyring makes encrypted supplier profiles unrecoverable.
- Keyring files are not included in the ZIP and must never be committed to source control or shared.
- ZIP prepared for review only. No GitHub push or Render deployment performed.

## Verification
- `node --check server.js`: PASS.
- `node --check supplier-credential-store.js`: PASS.
- `node supplier-credential-store-test.js`: PASS (5 assertions).
- `node supplier-admin-connection-test.js`: PASS (17 assertions).
- `node supplier-multi-credential-profile-test.js`: PASS (17 assertions).
- Full `npm run test:static`: PASS, 671 PASS / 0 FAIL; inline admin-page JavaScript syntax check: PASS.
- `npm run test:sqlite`: SQLite schema, backup, and restore checks passed through the backup drill; HTTP/admin runtime checks then stopped because the workspace does not have the `express` dependency installed. Runtime API tests therefore remain incomplete.
