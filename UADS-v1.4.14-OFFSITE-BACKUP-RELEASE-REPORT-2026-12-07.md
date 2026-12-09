# UADS v1.4.14 — Encrypted off-site backup foundation

Date: 2026-12-07  
Project: Project 1 reference/testing website  
Baseline: UADS_OPERATIONS_UPGRADE_v1.4.13_2026-12-07.zip

## Delivered in source

- `offsite-backup.js` encrypts SQLite backup bytes with AES-256-GCM before transmission.
- Google OAuth refresh-token flow and Google Drive multipart upload are implemented.
- The uploaded object is downloaded again, decrypted and SHA-256 compared with the original local backup before success is recorded.
- `/api/admin/backups/offsite-status` exposes configuration booleans and last verified upload time only; it never returns credential values.
- `POST /api/admin/backups/offsite` is administrator-authenticated and rate-limited.
- `POST /api/backup/cron` requires a bearer token checked with `crypto.timingSafeEqual`, is rate-limited, and supports an external daily scheduler.
- Concurrent off-site backup attempts are blocked.
- The administrator backup section exposes the configuration state and manual encrypted-upload action.
- `.env.example` and `ENVIRONMENT-VARIABLES.md` document private configuration and key recovery requirements.

## Test evidence

- Off-site backup cryptographic and mocked provider test: PASS (including key validation and tamper detection).
- The mock verifies OAuth token exchange, upload, download, decryption and checksum match. It is not a live Google Drive connection.
- Off-site backup static route/configuration/UI checks: 12/12 PASS.
- Full `npm run test:static`: PASS.
- SQLite schema/migration, dispute, local backup smoke and isolated restore drill: PASS.
- Admin-security, receipt/profit and guest-checkout runtime tests: BLOCKED because Express is absent from this workspace.

## Explicitly not complete

- No Google Drive OAuth client, refresh token, encryption key, Drive folder or cron bearer token is installed.
- No real Drive upload was made.
- No external daily scheduler is configured. Render Free may sleep, so the application does not rely on an in-process daily timer.
- No production backup was copied, and no production restore drill was performed.
- Automated retention/deletion and alert delivery are not implemented.
- A successful upload checksum is not a full SQLite recovery test. The health alert remains until a separate restore is recorded.

## Security notes

The encryption key is independent of Google Drive credentials and must be stored separately with a secure recovery copy. Losing it makes backups unrecoverable. Credentials must be configured privately by the authorised account holder; never put them in Git, the ZIP, browser code, or chat.

## Deployment status

Built in source and mocked-tested. Not connected, not deployed, and not production-ready. Existing Project 1 GitHub and Render services are unchanged. Project 2 remains separate.
