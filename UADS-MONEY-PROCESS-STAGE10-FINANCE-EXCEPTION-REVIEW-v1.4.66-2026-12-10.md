# UADS Money Process — Stage 10: Finance Exception Review Queue (v1.4.66)

## Scope
This stage replaces the proposed bank-statement task, which is not applicable because UADS does not currently have a bank account. It adds a review workflow for Paystack settlement transactions that do not match local UADS payment records.

## Changes
- Added a persistent `uads_finance_exceptions` queue keyed by settlement, payment reference and mismatch reason.
- Settlement mismatches are saved when an administrator runs the existing read-only settlement reconciliation.
- Added admin-only list and review endpoints with `Open`, `Under review` and `Closed` states.
- Review actions require a note for `Under review` and `Closed`, are rate-limited and audit-logged.
- Repeatedly observed mismatches update their last-seen time; a previously closed mismatch reopens if it is observed again.
- Added an Admin Finance panel to filter and review saved exceptions.

## Safety boundaries
- Closing an exception records that an administrator reviewed it; it does not assert that the underlying payment problem was corrected.
- No payment, order, refund, settlement, ledger or cash-balance record is changed by the review action.
- No bank account, bank statement, bank login, bank balance or bank transfer is required or connected.
- No money is moved. No withdrawal availability is calculated.

## Verification
Focused static checks cover the queue schema, idempotent exception persistence, admin-only endpoints, required review notes, audit logging, reopening behavior and UI controls. Full static regression suite results are recorded in the release verification log. Full Express/SQLite integration and live Paystack checks remain separate requirements and must not be inferred from static tests.
