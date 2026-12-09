# UADS v1.4.40 — Audit corrections and test instructions

Date: 8 December 2026

## Why this maintenance release exists
The v1.4.39 package was re-extracted and independently re-tested. This release corrects its release documentation and adds explicit dependency-install/test instructions. It does not claim that an unavailable runtime dependency has been fixed by changing application code.

## Reproduction
From the `uads_work` project directory, use Node.js 22.13 or newer and run:

```bash
npm ci
npm run test:static
npm run test:sqlite
npm test
```

`npm ci` must complete successfully before runtime/SQLite tests that import Express can run. Do not remove Express from the application or replace it with a fake server merely to make tests pass. If installation fails, check network access to the npm registry and retry; do not deploy until dependencies install cleanly.

## Independent audit results for v1.4.39 source
- ZIP archive integrity: passed.
- `npm run test:static`: passed, exit code 0; 803 PASS assertions reported.
- SQLite smoke tests before the Express-dependent stage: passed for supplier directory, integration schema, growth features, delivery disputes, SQLite backup and isolated restore drill.
- `npm run test:sqlite`: blocked at `admin-security-test.js` because `express` was not installed in the extracted audit environment.
- `npm ci --ignore-scripts --no-audit --no-fund`: could not complete within the available network/tool execution window. No dependency was fabricated or manually substituted.
- Secret scan: no actual private credential/keyring files were found in the package. Test/source files contain credential-pattern strings as fixtures and validation logic.

## Known release gates (not corrected by documentation)
- Full runtime/HTTP suite still needs a successful dependency installation and rerun.
- Real Paystack sandbox checkout, webhook, verification and refund round-trip remain untested.
- No supplier credentials were provided; only DATAPLUG has a reviewed adapter. Other suppliers require provider-specific adapters and verified API contracts.
- Production persistence, encryption-key backup/restore, HTTPS, mobile/browser end-to-end tests and full 19-section acceptance tests remain outstanding.
- No Git push or production deployment has occurred.

## Release status
**Audited development candidate — not production-cleared and not deployed.** Static tests are not proof of live integrations or end-to-end operation. Do not accept real payments or enable automatic fulfilment until the outstanding gates pass.
