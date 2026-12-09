# UADS Supplier API Onboarding Pack

Use this pack to collect the technical and commercial information required before a supplier-specific adapter can be built. It does not connect a supplier, validate a supplier's claims, or authorize live purchases.

## 1. Supplier identity and authorization
- Registered business/provider name and official website.
- Business contact and technical support escalation contact.
- Written confirmation that the provider is authorized to supply the requested networks and bundles.
- Supported networks: MTN, Telecel and/or AT; supported regions and recipient restrictions.
- Official API documentation URL and API base URL (HTTPS only).

## 2. API contract
Request official documentation and sample JSON for each supported operation:
- Authentication: supported method, token scope, expiry, rotation and revocation.
- Health/readiness: a non-mutating endpoint suitable for a connection test.
- Wallet/balance: response fields, currency and low-balance semantics.
- Catalogue: network, SKU, data size, validity, price, eligibility and availability fields.
- Purchase: exact required fields, recipient format, client reference/idempotency key and accepted response.
- Tracking: order lookup key and all possible statuses, including uncertain/pending states.
- Webhooks: event types, signing algorithm, timestamp tolerance, event ID and retry policy.

## 3. Failure and duplicate safety
The provider must explain what happens when a request times out after it may have been accepted. UADS must be able to reconcile by a stable client reference before any retry. Do not retry a purchase when acceptance is uncertain unless the provider confirms idempotency or definitively confirms the first request was not accepted.

## 4. Sandbox and commercial details
- Sandbox/test credentials and a non-production test wallet.
- Test bundle SKUs for each intended network.
- Wholesale prices, currency, taxes/fees, minimum balance and funding/settlement process.
- Rate limits, timeout guidance, maintenance notices and support response times.
- Cancellation/refund/failed-delivery policy and dispute process.

## 5. UADS acceptance gates
1. Review the official documentation and verify the provider identity independently.
2. Create a supplier-specific adapter; do not send requests to arbitrary URLs from a generic admin form.
3. Store secret values only in the hosting provider's private environment/secrets facility. Store only environment-variable names in the UADS database.
4. Run syntax, contract, security, schema and read-only sandbox tests.
5. Verify exact product mappings and prices; leave unknown validity/eligibility fields unknown.
6. Test status reconciliation, signed webhooks, duplicate event handling and timeout recovery.
7. Obtain explicit owner approval for a controlled low-risk live test.
8. Enable live routing only after evidence is recorded and the supplier has passed the acceptance gates.

## 6. Never send through ordinary chat
Do not send UADS admin passwords, customer data, production API keys, secret tokens, webhook secrets or database files to a supplier in ordinary WhatsApp/email chat. Configure secrets privately in the hosting environment.

## 7. Copy-ready supplier message

**Subject: UADS supplier API integration information request**

Hello,

We are preparing to connect UNIQUE AND AUTHORISED DATA SHOP (UADS) to an authorised data-bundle supplier. Please share your official API documentation and confirm whether you support a secure business-to-business integration.

Please provide: (1) your official API base URL and documentation; (2) supported networks and exact bundle catalogue/SKUs; (3) authentication method and secure credential setup process; (4) read-only balance and catalogue endpoints; (5) purchase and order-status endpoints with sample request/response formats; (6) webhook events and signature verification; (7) idempotency and duplicate-order handling; (8) sandbox/test account and test wallet; (9) fees, minimum balance, rate limits and settlement terms; (10) cancellation/refund rules and technical support contact.

Please do not send live passwords or API secrets in this chat. We will configure credentials privately after reviewing and approving your official documentation. We will not place live customer orders until the integration has passed controlled tests.

Thank you,
UNIQUE AND AUTHORISED DATA SHOP (UADS)
