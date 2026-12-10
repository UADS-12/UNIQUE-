# UADS Money Process — Stage 4: Refund and Financial Reconciliation

**Release:** v1.4.60  
**Date:** 9 December 2026  
**Baseline:** v1.4.59 verified financial ledger

## Delivered

- Added a persistent `payer_customer_id` snapshot to each Paystack payment record. New checkouts capture the authenticated customer account that initiated the payment; existing records are backfilled from the order owner because the current checkout only allows that owner to initiate payment.
- Refund ledger posting now uses the actual confirmed refund amount, not the order total, and includes both the provider refund evidence and original Paystack payment reference.
- Refund journal entries are inserted atomically and idempotently.
- Automatic refund webhook, automatic refund reconciliation, customer-requested refund, and administrator-initiated refund completion paths post to the financial ledger after provider confirmation.
- Added a Paystack refund guard. A `processed` status alone is insufficient: the refund reference, GHS currency and amount must match. If the provider supplies an original transaction reference, it must match the original payment. Any mismatch remains Processing for review.
- Added the authenticated `/api/admin/financial-reconciliation` report. It flags missing payment/delivery/refund journal entries, payer mismatches, order/payment amount mismatches and unbalanced journal events.

## Important limits

- The current checkout supports payment initiated by the signed-in customer who owns the order. Third-party payer checkout and agent-funded checkout are not currently implemented. The reconciliation report says so rather than pretending the system can identify a payer it never captured.
- Refunds are sent against the original verified Paystack transaction reference, so the provider controls the return destination/method where supported.
- This stage does not transfer funds, confirm bank balances, settle supplier costs, or add a bank/MoMo payout connection.
- Historical completed refunds are not automatically backfilled into the journal. The reconciliation report flags missing entries for administrator review; do not fabricate provider evidence.
- Not deployed. No live payment or refund was initiated for testing.
