# UADS v1.4.58 — Payment-to-order settlement guards
Date: 9 December 2026

## Implemented
- Added a shared Paystack settlement validator for payment reference, provider success status, GHS currency, configured environment, integer minor-unit amount, payment-record amount, and optional order/customer metadata.
- A first-time settlement is accepted only while the payment attempt is Pending and the order remains Unpaid and Awaiting Payment.
- Exact duplicate notifications after a verified settlement are idempotent and do not create a second payment event or delivery dispatch.
- A successful provider transaction that conflicts with the order/payment state is marked Needs review and logged; it is not used to mark the order paid or start delivery.
- Customer verification remains scoped to the signed-in customer's own payment reference. Webhook processing uses the same settlement guard.

## Tests
- Added 11 standalone settlement-guard regression checks.
- Existing Paystack webhook and managed-secret tests remain in the static suite.
- This release does not perform a live charge, refund or payout.

## Not verified / limitations
- No Paystack sandbox round-trip, browser checkout, webhook delivery, or production database integration test was run in this build environment.
- A payment marked Needs review requires administrator reconciliation; this code does not automatically refund it.
- No real-money transfer is enabled by this release. Not deployed.
