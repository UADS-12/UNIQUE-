# UADS payment and supplier integration contract — v1.2.1

This document describes what the code now supports and what an external provider must still supply. It is not proof that a provider account is connected.

## 1. Paystack production payments

UADS now supports separate test/live key validation:

- Test key: `sk_test_...`; use only in a test environment.
- Live key: `sk_live_...`; requires `NODE_ENV=production`, `PUBLIC_URL` using HTTPS, and `PAYSTACK_LIVE_ENABLED=true`.
- Keep the secret key and webhook signing secret only in the hosting provider's private environment-variable settings. Never put them in source code, browser code, ZIP notes, or chat.
- Configure the Paystack dashboard webhook to `https://YOUR-LIVE-DOMAIN/api/paystack/webhook`.
- The preferred webhook signature is the current timestamped `Paystack-Signature` header, verified against the raw request body using `PAYSTACK_WEBHOOK_SECRET` (`whsec_...`) with a five-minute timestamp window. The older `X-Paystack-Signature` using the secret key is retained only as a fallback during migration. The event is then independently verified with Paystack before an order is marked paid.
- UADS checks the reference, success status, GHS currency, payment environment, and exact expected amount before fulfilment.
- An admin reconciliation action and scheduled reconciliation re-check pending transactions with Paystack.

Paystack's documentation recommends webhook-driven fulfilment and server-side transaction verification. See [Verify payments](https://paystack.com/docs/v2/gh/payments/online/verify-payments), [Webhooks](https://paystack.com/docs/payments/webhooks/), and [Ghana payment methods](https://paystack.com/docs/v2/gh/payments).

## 2. Paystack refunds

- Customer-requested refunds must be reviewed and approved by an administrator.
- Moving an approved request to `Processing` submits a refund request to Paystack, using a stable UADS refund reference to prevent duplicate submissions.
- The automatic 13-hour undelivered-order refund worker is separate. It only submits in live production when `PAYSTACK_AUTO_REFUNDS_ENABLED=true` is explicitly set.
- A refund is marked `Completed` only when Paystack reports `processed` by webhook or reconciliation. A queued/processing response is not proof of completion; even after `processed`, Paystack says the customer's bank may take up to 10 business days to post the funds.
- If a request times out, UADS looks up the same stable refund reference before another submission. Do not manually create a second refund for the same order.
- Paystack `needs-attention` responses map to `Under review`, not `Failed`. This signals that an administrator must inspect the provider response; UADS does not collect bank details or claim the refund is complete.

See [Paystack Refunds](https://paystack.com/docs/payments/refunds/) and [Refund API](https://paystack.com/docs/api/refund/). If Paystack returns `needs-attention`, the refund requires additional bank details through Paystack's documented retry process; UADS does not collect or store bank account details in this workflow. Refund eligibility, fees, funding and timing remain subject to Paystack's account and channel rules.

## 3. JUSTBUY/DATAPLUG Cheap Data API integration

The uploaded supplier documentation identifies the Cheap Data API at `https://api.dataplug.store/functions/v1`. UADS now has a provider-specific server adapter for these documented endpoints. This is not a direct MTN/Telecel/AT carrier connection; the provider must be authorised and funded to fulfil the selected networks.

Private hosting environment variables:

- `DATAPLUG_API_KEY`: private API key. Never place it in browser code, GitHub, logs, ZIP notes or chat.
- `DATAPLUG_WEBHOOK_SECRET`: signing secret returned when the webhook is first configured. Store it privately.
- `UADS_SUPPLIER_NETWORKS`: enabled UADS networks (`MTN,TELECEL,AT` by default).
- `UADS_SUPPLIER_AUTO_DELIVERY`: keep `false` until read-only checks, package mappings and a separately authorised live delivery test pass.
- `PUBLIC_URL`: HTTPS public UADS origin, used to register `https://YOUR-DOMAIN/webhooks/dataplug`.

Implemented API operations:

- `GET /get-packages` — retrieves live supplier packages and wholesale prices. The admin catalogue refresh maps standard integer-GB MTN, Telecel and AirtelTigo packages to UADS bundles. It does not overwrite UADS retail prices. Special/minutes bundles and unsupported fractional sizes are skipped rather than guessed.
- `GET /get-balance` — read-only supplier wallet check.
- `POST /purchase` — sends a supplier purchase only after UADS payment verification and only when `UADS_SUPPLIER_AUTO_DELIVERY=true`. The supplier wallet is charged immediately. The UADS job stores the returned `order_id` and tracks that ID; if the purchase response is ambiguous, the job enters `Needs verification` and UADS does not blindly submit another purchase.
- `GET /track-order?reference=ORDER_ID` — reconciles statuses. Only `delivered` marks the UADS order delivered. `failed` and `refunded` are final supplier statuses requiring UADS order review.
- `POST /api-webhook-settings` — UADS admin action registers the signed webhook. Provider webhooks are accepted at `/webhooks/dataplug`.

Webhook security:

- UADS verifies HMAC-SHA256 over `TIMESTAMP + "." + RAW_BODY` using `DATAPLUG_WEBHOOK_SECRET`, checks the five-minute timestamp window and uses constant-time comparison.
- Event IDs are stored to suppress duplicate deliveries. The provider's webhook retries should be answered with a 2xx response.
- After registering the webhook, copy the returned signing secret directly into Render as `DATAPLUG_WEBHOOK_SECRET`, then restart the service. Do not share it in ChatGPT.

Admin operations are available in the Supplier & Network Integrations panel: read-only wallet/catalogue test, catalogue refresh, webhook registration and supplier delivery queue. Catalogue refresh never sets customer-facing retail prices. Newly imported Telecel/AT packages remain unavailable until UADS retail prices are set.

**Not supported by the uploaded API documentation:** live SIM activity or subscriber eligibility verification. UADS therefore performs only Ghana mobile-number format/prefix checks and does not claim that a SIM is active or eligible. The docs do not provide a separate sandbox endpoint or a free purchase simulation. A real `/purchase` call debits the supplier wallet immediately, so no purchase is submitted during this code build.

## 4. Network catalogue and fulfilment safeguards

The MTN catalogue remains owner-priced. The Telecel and AT catalogue stores provider package mappings separately; imported packages do not become customer-orderable until UADS assigns a retail price. Supplier package names and `size_gb_text` values are preserved exactly when the provider requires them. Provider wholesale prices are shown separately from UADS selling prices.

Automatic delivery is gated by the server environment variable `UADS_SUPPLIER_AUTO_DELIVERY`. It must remain `false` until the owner verifies the provider account, API key, available wallet balance, package mapping, supplier authorisation, customer-facing prices, webhook secret and a separately approved low-value real delivery. A successful read-only API check does not prove delivery works.

## OpenAI assistant integration (v1.2.2)
- Configure `OPENAI_API_KEY` and optionally `OPENAI_MODEL` in the private hosting environment. Never put the key in public files or commit it.
- Customer endpoint: authenticated `POST /api/ai/customer`; admin endpoint: authenticated `POST /api/admin/ai`. Both are rate limited and use the server-side OpenAI Chat Completions API.
- Customer messages are not enriched with customer records. Admin requests receive aggregate counts/sums only; no names, phone numbers, emails, order references or payment credentials are sent.
- No tools or operational actions are available to the model. It cannot approve refunds, alter prices, verify payments, mark delivery, or trigger supplier orders. Conversations are not persisted by this integration.
- Health/configuration endpoints are authenticated. If no key is configured, the UI explains the missing server setting and requests fail closed with HTTP 503.
- Set usage/budget limits in the OpenAI Platform project and monitor usage. API usage is billed separately from ChatGPT.


## 5. OpenAI assistant integration — 6 December 2026 review

- UADS uses the supported `POST https://api.openai.com/v1/chat/completions` endpoint with a server-side Bearer API key. OpenAI's current API reference still documents Chat Completions, while recommending the Responses API for new projects. The existing integration is not the retired Assistants API.
- Updated the token cap from deprecated `max_tokens` to `max_completion_tokens`.
- Customer messages are sent to OpenAI for response generation; UADS does not attach customer account/order records. The customer UI now tells users not to enter names, phone numbers, passwords, OTPs, payment PINs or other private details.
- Administrator questions and aggregate metrics are sent to OpenAI. Aggregate metrics exclude customer identifiers; administrators are warned not to include personal customer details in free text.
- Added a rate-limited, admin-only live API connection test. It sends one fixed short prompt, checks the expected response, and displays model/token usage where returned. The button requires explicit confirmation because it may use API credits.
- API-key presence is no longer described as a successful connection. The status panel says the live connection has not yet been tested.
- No tools or operational actions are exposed to the model. It cannot approve refunds, alter prices, verify payments, mark delivery, or trigger supplier orders. Human review is required for AI output.
- Keep `OPENAI_API_KEY` only in the private hosting environment. Configure usage/spend limits in the OpenAI Platform and monitor API usage; API usage is billed separately from ChatGPT.
