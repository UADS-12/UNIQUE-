# JUSTBUY / DATAPLUG supplier identity and API contract review — 6 December 2026

## Evidence already supplied by the owner

- The Library contains the owner-supplied file `justbuy-api-docs-all.txt` (uploaded 5 December 2026). Its **CHEAP DATA API DOCUMENTATION** section explicitly names the base URL `https://api.dataplug.store/functions/v1`.
- The same documentation specifies Bearer API-key authentication and the endpoints `/get-packages`, `/get-balance`, `/purchase`, `/get-orders`, `/track-order` and `/api-webhook-settings`. It also documents supported network identifiers, package fields, wallet debit behaviour, order states, the 65-second duplicate-order limit, webhook headers and HMAC-SHA256 signature verification.
- The owner previously accepted JUSTBUY/DATAPLUG as UADS's intended supplier. UADS must preserve this supplier choice; do not silently replace it with a similarly named provider.
- The UADS adapter base URL and its core package, balance, purchase, tracking and webhook paths match the supplied Cheap Data API documentation. The API host is therefore **documented**, not an endpoint guessed from the code.

## Separate storefront and asset question

- Public research also found a storefront at `https://datapluggh.com/` showing network selection, a purchase form and order tracking. This is a different hostname from `api.dataplug.store`.
- The supplied API documentation establishes the API hostname, but the material reviewed does not independently establish that `datapluggh.com` is operated by the same legal supplier or that its logo images are approved brand assets. Keep those storefront/logo provenance questions separate from the documented API contract.

## What remains unverified

1. The supplier's legal/business identity and official support contact.
2. Whether the owner's supplier account and API key are active and authorised for UADS.
3. Current API wallet balance and the exact networks/packages enabled for this account.
4. A live read-only catalogue and wallet response from the owner's account.
5. Webhook registration, returned `whsec_` secret, test event delivery and signature acceptance on the deployed UADS HTTPS domain.
6. A separately authorised low-value purchase and confirmed final delivery/refund reconciliation.
7. Whether the public storefront hostname and its image assets belong to the same supplier.

## UADS safeguards in v1.4.4

`DATAPLUG_API_CONTRACT_VERIFIED` remains `false` by default. It is an owner-controlled acknowledgement that the supplied API documentation has been reviewed and the UADS adapter mapping is approved; it is **not** evidence that the account, key, wallet, network catalogue, webhook or live delivery has been tested. The adapter requires both the private `DATAPLUG_API_KEY` and this acknowledgement before read-only API calls. Automatic purchase dispatch additionally requires `UADS_SUPPLIER_AUTO_DELIVERY=true`. Keep automatic delivery off until account checks, exact package mapping, webhook verification and a separately authorised live test are complete.

Never send API keys, webhook secrets, passwords, OTPs or payment credentials in chat. Configure secrets only in the private hosting environment. The Delivery Progress key (`dpk_`) is separate from the main API key and must never be substituted for it.

## Decision

**API documentation: SUPPLIED AND REVIEWED.** **Supplier account and live integration: NOT YET CONNECTED OR TESTED.** The API host and documented endpoints are supported by the owner's supplied documentation; the public storefront/logo relationship and live account status remain unverified. No live supplier calls or purchases were performed during this review.
