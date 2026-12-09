# UADS v1.4.11 — DataPlug webhook test hardening
Date: 6 December 2026

## Built
- Registration first saves the provider webhook URL with delivery disabled.
- The server compares the provider-returned signing secret with `DATAPLUG_WEBHOOK_SECRET` using a constant-time comparison before enabling the webhook.
- The signing secret is never included in the browser response, copied by browser UI, or written to the activity log.
- Webhook timestamps must be exactly 10-digit Unix seconds and within the five-minute replay window.
- Header event ID/type must agree with the signed payload; duplicate events are deduplicated and terminal delivery states are protected.
- Added focused regression tests for webhook signature handling and secret setup safety (11/11 hardening assertions and 8/8 setup-safety assertions).

## Test boundary
The complete static suite passed (exit code 0), including 11/11 webhook-hardening assertions and 8/8 setup-safety assertions. They do not prove the provider account, API key, webhook registration, or a live DataPlug test event. The exposed chat secret is not reused. Use only a temporary test credential configured privately for this reference project if provider-side testing is authorised. Keep automatic supplier purchases disabled.

## Deployment boundary
This ZIP is a reference/testing release artifact. It is not automatically deployed to Render by creating the ZIP. Render's current service is connected to GitHub commit `124a7ab1ad13dc736ea58e3d55bb4b58f40b8c61`, which contains the webhook hardening changes. Do not treat the ZIP and deployed source as identical without a verified source comparison.

## Outstanding release blockers
- SQLite schema, dispute SQL, backup creation/integrity and isolated restore checks passed. Administrator security, receipt/profit and guest-checkout runtime tests remain blocked because Express is unavailable in the local test environment. An `npm ci` attempt failed with an npm CLI exit-handler error, so the full runtime suite is not marked passed.
- Render Free local SQLite storage is ephemeral; durable customer/order storage and verified off-server backups are not in place.
- Paystack, OpenAI and DataPlug live end-to-end integrations are not verified.
