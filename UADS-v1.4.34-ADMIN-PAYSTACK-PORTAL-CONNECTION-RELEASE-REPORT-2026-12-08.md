# UADS v1.4.34 — Admin Paystack Portal Connection

**Date:** 8 December 2026  
**Baseline:** v1.4.33 Admin Supplier Portal Connection  
**Release:** v1.4.34  
**Deployment:** Not deployed; no GitHub push performed.

## Built
- Added an owner-only Paystack Connection Centre inside Admin Portal → Payments.
- Added encrypted server-side storage for the Paystack secret key and optional webhook signing secret using AES-256-GCM and a separate private `.uads-paystack-keyring` file.
- Added save, masked status, read-only connection test, and disconnect endpoints.
- Added a read-only test against Paystack's balance endpoint. It does not create charges, transfers, refunds, or supplier purchases.
- Existing checkout initialization, transaction verification, webhook verification, and refund flows now read portal-managed credentials when present; legacy environment configuration remains a fallback only when no portal-managed credentials have been saved.
- Added explicit safeguards for live-key confirmation, HTTPS production URL, and production runtime; production sandbox keys remain blocked unless separately approved.
- Updated environment and deployment documentation; keyrings are excluded by the existing `.uads-*-keyring` ignore/package rule.

## Security and operational notes
- Secret values are never returned to the browser or written to activity logs.
- Keep the database and `.uads-paystack-keyring` together on private persistent storage and include both in a protected recovery plan.
- Only an authorised adult account holder should obtain and approve the payment credentials and any live-payment activation.
- Saving a key or passing the read-only API test does not prove a customer checkout, webhook delivery, transaction verification, refund, or production payment is working.
- No key was supplied or saved during this build. No live or sandbox API request was made. No payment was created.

## Verification
- Full static suite: **669 PASS, 0 FAIL**.
- Paystack encrypted credential-store tests: **9/9 passed**.
- Paystack Admin Connection Centre static contract tests: **18/18 passed**.
- Existing Paystack configuration tests: **5/5 passed**; webhook signature tests: **6/6 passed**.
- Six SQLite schema/backup smoke tests passed before the runtime suite reached `admin-security-test.js`; that test could not start because `express` is not installed in this build environment. The complete runtime SQLite suite is therefore **blocked**, not passed.
- Live Paystack API test, sandbox checkout/webhook round-trip, mobile browser test, and production deployment remain outstanding.
