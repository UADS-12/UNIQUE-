# UADS Money Process Stage 5 — Supplier Cost and Agent Earnings Reconciliation

Release: v1.4.61 — 2026-12-09

## Scope
- Adds an administrator-only supplier cost register for paid, confirmed-delivered orders.
- Requires supplier name, positive GHS amount, unique supplier transaction reference and an evidence reference.
- Records who entered each cost and when; records remain in the audit history if voided.
- Adds agent earnings reconciliation: earned on paid and delivered orders, admin-recorded paid withdrawals, pending/reserved withdrawals and unreserved balance.
- Updates financial summary to show recorded supplier costs separately from legacy per-GB estimates.

## Safety and accounting boundaries
- This is manual bookkeeping, not a live supplier purchase or independent supplier confirmation.
- An evidence reference is supplied by the administrator and must be checked against the source document/provider statement.
- Agent withdrawals marked Paid in UADS are labelled admin-recorded and are not treated as provider-confirmed payouts.
- No payment, supplier purchase, refund or withdrawal is initiated by this release.
- Missing supplier costs are not silently assumed to be zero.

## Verification
- Supplier/agent finance static checks: 11/11.
- Supplier cost SQLite schema, unique reference, void audit and recorded-balance smoke test: passed.
- Existing static regression suite: to be recorded after execution.
- SQLite integration suite: to be recorded after execution.
