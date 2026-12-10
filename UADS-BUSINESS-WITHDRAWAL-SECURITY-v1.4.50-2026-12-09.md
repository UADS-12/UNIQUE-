# UADS Business Withdrawal Security — v1.4.50

Date: 2026-12-09  
Baseline: `UADS_AGENT_NAVIGATION_FUNCTIONAL_v1.4.49_2026-12-09.zip`

## Delivered in this package

- Added a separate UADS business withdrawal request register; it is not the agent-withdrawal table.
- Supports two recorded source choices: Paystack direct settlement and UADS business wallet.
- Supports bank and Mobile Money destination records.
- Added a separate business-wallet ledger schema for future independently verified entries. No endpoint in this release can fabricate or manually add a verified balance.
- Business-wallet balance is explicitly reported as unavailable until an independently verified funding/ledger connection exists.
- Only the owner role can use the register.
- Approval requires a different authorised administrator from the requester, enabled authenticator two-step verification, and a fresh unused code.
- Requests, approvals, rejections and provider-evidence submissions are recorded in a separate audit history and the existing activity log.
- Provider references entered manually are labelled unverified evidence. There is no manual completion endpoint.
- The register explicitly excludes customer funds, agent funds, and estimated profit from available business funds.
- Added finance UI for recording requests, reviewing requests, rejecting with reasons, and viewing audit history.

## Deliberate limitations / not live

- This is a record-and-control scaffold only. It does not initiate Paystack transfers, bank payouts, or Mobile Money payouts.
- It does not read a verified Paystack transfer balance or business-wallet balance.
- No request can be marked Completed by a user or by entering a transaction reference.
- Provider-side verification and an authorised adult business owner's review are prerequisites before any real-money feature can be considered.
- The existing agent-withdrawal payout workflow was not modified in this release; its manually entered payout-reference limitation remains a separate issue.

## Verification

- `business-withdrawal-static-test.js`: 12/12 passed.
- Full `npm run test:static` regression suite: passed.
- JavaScript syntax checks for `admin-extras.js`, `server.js`, the integration test, and both inline scripts in `public/app.html`: passed.
- The HTTP/SQLite integration test was added as `business-withdrawal-test.js` but could not be executed in this environment because dependency installation did not complete (`express` was unavailable). It is not claimed as passed. The SQLite integration suite is therefore still open.
- ZIP integrity, source manifest and package checksums were verified after the report was finalized.

## Deployment status

Not deployed. This is a development ZIP only. The live UADS website is unchanged by this package.
