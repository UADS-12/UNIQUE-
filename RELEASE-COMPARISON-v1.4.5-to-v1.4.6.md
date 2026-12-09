# UADS release comparison: v1.4.5 to v1.4.6

Date: 2026-12-06

## Change

Added an owner-admin action in the Orders section: **Issue manual full refund**. It is available for verified paid orders regardless of whether 13 hours have elapsed. The admin must enter a reason and confirm the irreversible payment-provider request. The server:

- requires owner-admin authentication and rate-limits the endpoint;
- requires a verified paid order and its original verified Paystack transaction;
- refuses duplicate active/completed customer refunds and any existing automatic-refund record;
- records a unique provider refund reference and a Processing record before calling Paystack;
- sends the exact full order amount in GHS to the original transaction;
- notifies the customer and writes an admin audit event;
- does not claim completion until Paystack confirms it;
- retains the same reference after an uncertain provider response and explicitly prevents blind duplicate retries.

This is a full-refund action, not a partial-refund editor. Existing customer-request and 13-hour automatic-refund workflows are preserved.

## Validation

- New manual-refund static test: 10/10.
- Full static suite: rerun recorded in the release test output.
- `node --check server.js`: passed.
- SQLite schema, dispute, backup smoke, and isolated restore tests: passed.
- Remaining SQLite runtime tests stopped at `admin-security-test.js` because Express is not installed in the working environment (`MODULE_NOT_FOUND`). No dependency shim was used.
- No live Paystack refund, production deployment, or customer-facing production smoke test was performed. Paystack credentials and payout readiness remain unverified.

## Status

Source package only. Not cleared for production deployment until dependency installation and full runtime tests, Paystack test-mode refund verification, deployment, and post-deployment checks are complete.
