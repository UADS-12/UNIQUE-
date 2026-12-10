# UADS Money Process — Stage 9: Paystack Settlement Reconciliation (v1.4.65)

## Scope
Adds a read-only administrator workflow to retrieve Paystack settlement batches and compare the transactions included in a settlement with UADS's locally verified payment records.

## Implementation
- `GET /api/admin/paystack/settlements` retrieves paginated settlements with optional status and date filters. Only the main integration settlement account is queried (`subaccount=none`).
- `GET /api/admin/paystack/settlements/:id/reconcile` retrieves settlement transactions in pages of 100 (up to 1,000 per request) and compares exact references, paid status, amount in pesewas, GHS currency, and test/live domain against local payment records.
- Settlement and transaction snapshots are stored in separate Paystack reconciliation tables. They are not financial-ledger cash entries.
- The admin Finance panel displays provider-reported settlement amounts, transaction matches, and exceptions.
- API requests are read-only. No transfer, refund, payment, or bank-account action is initiated.

## Safety and accounting boundaries
- A Paystack `success` settlement record is provider-reported settlement evidence, not an independently inspected bank statement.
- No bank cash balance is inferred.
- Provider settlement totals and fees are displayed as reported, but are not posted into the UADS ledger by this release.
- Local payment matching requires exact transaction reference, locally Paid status, exact amount in minor currency units, GHS, and matching environment domain.
- The reconciliation does not claim that all funds are available to withdraw.
- Transaction pages are capped at 1,000 per request; larger batches are flagged as truncated.

## Verification
- Settlement snapshot schema checks: 4 checks.
- Pure settlement validation and matching tests: 15 checks.
- Static integration/UI checks: 8 checks.
- Full static regression suite run for the release.
- ZIP integrity and SHA-256 checks run.
- Full SQLite/API integration and live Paystack sandbox round-trip are not claimed unless separately completed.

## Deployment
Not deployed. No live Paystack account query or money movement was performed during package creation.
