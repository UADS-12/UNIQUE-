# UADS v1.4.33 — Admin Supplier Portal Connection

## Scope
Builds on v1.4.32 and adds DATAPLUG supplier credential management directly inside the owner-only Admin Supplier Connection Centre, matching the OpenAI Admin Portal connection pattern.

## Built
- Added AES-256-GCM encrypted supplier API-key and webhook-secret storage using a separate private `.uads-supplier-keyring` file.
- Added owner-admin authenticated status, save, and disconnect endpoints with rate limits and audit logging. Secrets are never returned to the browser or written to logs.
- Wired the supplier adapter to use the encrypted Admin Portal credentials. Legacy environment credentials are not required for this flow.
- Added portal fields, explicit supplier identity/API-documentation acknowledgement, masked status, read-only test, and disconnect controls.
- Read-only test checks wallet balance and package catalogue only. It does not purchase data.
- Automatic delivery remains separately disabled unless the existing explicit `UADS_SUPPLIER_AUTO_DELIVERY` gate is enabled. No live routing was enabled by this release.
- Updated environment documentation to remove the env-only credential instruction.

## Verification
- Node syntax checks: passed.
- Full static suite: 667/667 checks passed (0 failures).
- Supplier credential encryption test: passed (5 assertions).
- Supplier Admin Portal static contract test: passed (16 assertions).
- Existing supplier bridge and readiness tests: run separately; no live supplier API call performed.
- Full runtime suite: not run in this package environment because dependencies are not installed (`express` is absent).
- Live supplier account, wallet, webhook and fulfilment: not verified.
- Deployment: not performed.

## Persistent storage requirement
Keep the SQLite database and `.uads-supplier-keyring` together on private persistent storage. Losing the keyring makes saved supplier credentials unrecoverable. Never copy the keyring into public assets, source control, or release ZIPs. Private keyring files are excluded from this package and ignored by Git.
