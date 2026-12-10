# UADS Money Process Stage 8 — Provider-confirmed withdrawals

**Release:** v1.4.64  
**Date:** 10 December 2026  
**Baseline:** v1.4.63 Secure Withdrawal Workflow  
**Deployment:** Not deployed

## Implemented

- Added a read-only Paystack transfer verification guard. It accepts only provider status `success`, exact transfer reference, exact GHS minor-unit amount, matching recipient name and exact account/mobile number. Ghana local mobile numbers and +233 form are normalized for comparison. Missing recipient details fail closed.
- Added independent verification routes for agent payouts and UADS business-wallet withdrawals. Completion requires an administrator different from the requester/approver/processor as applicable, plus a fresh unused authenticator code.
- Added a global unique provider-reference register and a dedicated agent withdrawal audit trail. Earnings statements and reconciliation reports separate provider-confirmed payouts from older unverified Paid records.
- Removed the agent administrator's manual `Mark paid` action. New agent payouts are marked Paid only after successful provider verification. Historical rows already marked Paid are explicitly labelled legacy/unverified in agent and admin screens, excluded from verified-paid totals, and remain reserved until reconciled.
- Updated administrator screens to show the Paystack verification workflow and audit history.
- UADS business withdrawals sourced from the Paystack direct-settlement route are deliberately not verified through the transfer endpoint; they require a separate settlement-record reconciliation workflow.

## Safety boundaries

- No transfer initiation endpoint or payout API was added. Verification calls use Paystack's read-only transfer verification endpoint only.
- No live payment credentials were used, and no live transfer was initiated.
- A transfer with wrong amount, currency, reference, recipient name or recipient account remains uncompleted. Provider/API errors leave the request in Processing.
- A successful Paystack transfer verification proves the provider-reported transfer result, not that UADS has sufficient business cash or that the original withdrawal request was financially authorised outside the recorded workflow.

## Verification

- `paystack-transfer-guard-test.js`: 12/12 checks.
- `paystack-transfer-stage8-test.js`: 20/20 checks.
- `business-withdrawal-stage8-test.js`: 10/10 checks.
- `withdrawal-provider-schema-test.js`: 5/5 SQLite schema checks.
- Full static regression suite run separately; results recorded in the release notes after execution.
- The focused SQLite migration/schema smoke test passed. The full application/SQLite integration and Paystack sandbox round-trip were not completed in this environment.

## Remaining work

- Implement a separate read-only settlement reconciliation for Paystack direct settlements.
- Verify provider-specific transfer response shapes and recipient fields in a Paystack test account before production use.
- Complete full SQLite/API tests and adult-supervised account configuration before any real payouts.
