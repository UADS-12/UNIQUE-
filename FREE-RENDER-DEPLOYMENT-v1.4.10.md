# UADS v1.4.10 — Existing Render Free Service (No Blueprint)

## Deployment policy
- Keep the existing Render web service `UNIQUE-` on the Free plan.
- Do not upgrade the existing Free service. Do not use `render.yaml`, Blueprint sync, Starter, paid disks, or paid database products.
- Do not create a replacement Render service.
- Deploy only by updating the existing GitHub repository/branch connected to the current service, after review and backup.

## Critical storage limitation
The application currently uses Node's built-in synchronous SQLite database. On Render Free, the service filesystem is ephemeral and may be reset during restart, redeploy, or spin-down. This means a local SQLite database on the Free service is not durable. Backups written to the same local filesystem are also not disaster-recovery backups.

**Do not accept real customer payments or store live customer/order records on this deployment until durable storage has been implemented and verified.** A free external database may be evaluated as a separate engineering task, but it must be compatible with the application's SQLite API or the database layer must be safely migrated and fully tested. Do not silently change database providers.

## Existing service environment
Keep existing settings unless an authorised maintainer verifies a required change. Never print or commit secret values. Relevant names include:
- `NODE_ENV`
- `DB_FILE` (local SQLite path only; not durable on Free)
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `ADMIN_PORTAL_PATH` (note: inspect and correct any legacy typo such as `ADIM_PORTAL_PATH`)
- `PUBLIC_URL`
- `OPENAI_API_KEY` and `OPENAI_MODEL` (live connection remains unverified)
- `PAYSTACK_SECRET_KEY` (not configured/verified in the inspected production service)
- `DATAPLUG_API_KEY` and `DATAPLUG_WEBHOOK_SECRET` (not configured/verified)

Set secrets only in the provider dashboard. Never paste them into chat or GitHub.

## Safe deployment sequence
1. Confirm the existing service remains Free and auto-deploys from the intended repository and branch.
2. Confirm the GitHub source update is reviewed and committed to the connected branch.
3. Deploy to the existing service only after the storage blocker is resolved or the release is explicitly restricted to a non-customer test environment.
4. Inspect build and runtime logs; verify `/` and health endpoints.
5. Verify administrator access, customer/agent portals, order lifecycle, tracking, refund controls and backup/restore in a non-production test environment.
6. Test Paystack sandbox and supplier test/safe-read-only functions only after their credentials and contracts are verified.
7. Perform a real OpenAI API call only after an authorised account owner configures an eligible key and billing/usage access; verify logs and actual response.
8. Keep supplier auto-delivery and live payment acceptance disabled until the full end-to-end tests pass.

## Current release boundary
This package removes the paid-plan Blueprint configuration. It does not itself solve ephemeral SQLite storage, connect Paystack/DataPlug/OpenAI production credentials, or prove a successful live customer transaction. Those items remain blocked/unverified.
