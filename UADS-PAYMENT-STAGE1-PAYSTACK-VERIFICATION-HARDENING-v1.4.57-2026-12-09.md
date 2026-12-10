# UADS Money Process — Stage 1 (v1.4.57)

## Scope
Hardened the existing Paystack payment-verification webhook so it uses the same credential-store-aware accessor as the rest of the payment integration.

## Change
- The Paystack webhook now reads its signing secret through `paystackWebhookSecret()`.
- When credentials are managed in UADS, the encrypted stored webhook secret is therefore used; the route no longer bypasses it by reading only `process.env`.
- Existing signature verification, server-side Paystack transaction verification, GHS amount matching, order/payment atomic update, and duplicate-settlement protection remain in place.
- Added a regression test to prevent the webhook route from bypassing managed credentials again.

## Safety and limitations
- No Paystack credentials were read, changed, or exposed.
- No customer was charged; no live transaction or refund was created.
- This release does not prove the live Paystack account, webhook delivery, or checkout round-trip. Those require a controlled test transaction and authorised account-holder oversight.
- The existing payment lifecycle was inspected and retained; this stage is a targeted security correction, not a claim that the entire financial system is complete.
- Not deployed.
