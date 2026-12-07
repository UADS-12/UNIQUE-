# UADS Environment Variable Register

Configure values privately in the hosting provider's environment settings. `.env.example` contains placeholders only and is not automatically loaded by this application. Do not commit `.env` or share secrets in chat.

| Variable | Purpose | Initial safe setting / notes |
|---|---|---|
| `NODE_ENV` | Runtime mode | `production` only on official live service |
| `PORT` | HTTP listener port | Let host supply this |
| `PUBLIC_URL` | Canonical public URL | Exact official HTTPS URL |
| `DB_FILE` | SQLite database file | Private persistent writable storage, outside `public/` |
| `UADS_BACKUP_DIR` | Local backup directory | Private persistent path; also copy backups off-site |
| `ADMIN_EMAIL` | First owner account seed | Configure privately |
| `ADMIN_PASSWORD` | First owner account seed | Generate a unique password privately |
| `ADMIN_PORTAL_PATH` | Unlinked owner entry path | Private path; not a substitute for authentication |
| `PAYSTACK_SECRET_KEY` | Paystack API credential | Start with sandbox; live key only after approval |
| `PAYSTACK_TEST_IN_PRODUCTION` | Explicit sandbox override | `false` unless a reviewed production sandbox test needs it |
| `PAYSTACK_LIVE_ENABLED` | Live payment gate | `false` until launch approval |
| `PAYSTACK_WEBHOOK_SECRET` | Paystack webhook signature | Configure privately and verify end to end |
| `PAYSTACK_AUTO_REFUNDS_ENABLED` | Automatic refund gate | `false` until sandbox refund workflow is tested |
| `DATAPLUG_API_CONTRACT_VERIFIED` | Supplier contract gate | `false` until API contract is independently verified |
| `DATAPLUG_API_KEY` | Supplier API credential | Do not configure until approved supplier access is verified |
| `DATAPLUG_WEBHOOK_SECRET` | Supplier webhook signature | Configure privately after verified registration |
| `UADS_SUPPLIER_NETWORKS` | Enabled network labels | `MTN,TELECEL,AT`; mapping still needs verification |
| `UADS_SUPPLIER_AUTO_DELIVERY` | Automatic supplier purchase gate | `false` until separately approved end-to-end test |
| `UADS_SUPPLIER_LOW_BALANCE_GHS` | Optional wallet alert threshold | Only meaningful with verified GHS balance response |
| `OPENAI_API_KEY` | OpenAI API credential | Optional; verify usage/billing access |
| `OPENAI_MODEL` | Model identifier | `gpt-4o-mini` default; availability must be checked |

The application currently has no `.env` loader dependency. For local development, export variables in the shell before `npm start`; on hosting, use private environment settings. Never store production secrets in the repository or ZIP.


## Encrypted Google Drive backups (v1.4.14)

- `UADS_GDRIVE_CLIENT_ID`, `UADS_GDRIVE_CLIENT_SECRET`, `UADS_GDRIVE_REFRESH_TOKEN`: Google OAuth credentials for a restricted Drive integration. Use the minimum `drive.file` scope and configure these only in the hosting provider's private environment settings.
- `UADS_GDRIVE_FOLDER_ID` (optional): a dedicated private Drive folder the OAuth identity can write to.
- `UADS_BACKUP_ENCRYPTION_KEY`: base64-encoded 32-byte AES-256-GCM key. Generate and store it privately, separately from Google Drive. Keep a protected recovery copy; losing this key makes uploaded backups unrecoverable. Never include it in the ZIP, repository, or chat.
- `UADS_BACKUP_CRON_TOKEN`: long random bearer token for an external scheduler to call `POST /api/backup/cron` once daily. Send it only in the `Authorization: Bearer` header, never in a URL.

The app encrypts each SQLite backup before upload and downloads the uploaded object again to decrypt and compare its SHA-256 with the source. This is an upload-integrity test, not yet a full production SQLite restore drill. Configure a separate recovery test before treating the backup system as production-ready. No retention deletion is automated in this release.
