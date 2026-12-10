# UADS Financial Ledger — v1.4.59
Date: 9 December 2026

## Implemented
- Added an append-only, idempotent, double-entry financial journal in GHS.
- Verified Paystack settlement posts debit to Paystack clearing and credit to customer funds pending fulfilment in the same database transaction as payment confirmation.
- Confirmed delivery posts release of the customer-funds liability and allocates UADS sales revenue and (where applicable) agent earnings payable. Both manual admin delivery confirmation and supplier-confirmed delivery use the journal.
- Provider-confirmed Paystack refunds post customer refund expense and credit Paystack clearing.
- Added authenticated admin read-only ledger endpoint `/api/admin/financial-ledger` and included journal balance/reconciliation status in the financial summary.
- Unique source references prevent duplicate journal postings. Each event must balance; invalid amounts or agent earnings above order amount are rejected.

## Accounting boundaries
- This journal records verified events; it does not initiate payments, transfers, refunds, or supplier purchases.
- Paystack clearing is a reconciliation account, not proof of bank settlement or withdrawable cash.
- Agent earnings payable are liabilities, not UADS revenue.
- Supplier wholesale costs, payment fees, tax, actual bank settlements, and agent payout confirmation are not yet fully reconciled by this stage. The operating result remains an estimate until those costs and provider statements are entered and reconciled.
- No historical orders are rewritten or auto-backfilled into the journal; only new verified events are posted.

## Tests
- Financial ledger unit/regression test: 8/8 passed.
- JavaScript syntax checks: passed.
- Full static regression suite: run for this release.
- Runtime Paystack sandbox, browser/mobile end-to-end, and full SQLite API integration remain unverified in this environment.

## Deployment
Not deployed. No live payment, refund, transfer, or withdrawal was made.
