# UADS Money Process — Stage 13: CI Workflow for Dependency and API Test Recovery

Release: v1.4.69  
Date: 2026-12-10

## Purpose

The isolated build workspace cannot reliably reach the npm registry. A normal `npm ci` attempt timed out; an offline attempt failed because `wrappy@1.0.2` is not cached. Express and bcryptjs therefore remain unavailable here, so authenticated HTTP/API tests cannot be truthfully reported as passing.

## Change

Added `.github/workflows/uads-ci.yml`. On every push and pull request, a GitHub-hosted Ubuntu runner:

1. Checks out the repository.
2. Sets up Node.js 22.16.0 with npm caching.
3. Runs `npm ci --no-audit --no-fund` from the committed lockfile.
4. Runs `npm run test:api-readiness`.
5. Runs `npm test` (static and SQLite suites).

Added `ci-workflow-contract-test.js` to validate the workflow's required steps, bounded runtime, read-only repository permission and lack of payment/bank secrets.

## Verification in this workspace

- Stage 12 source ZIP SHA-256 verified before changes: `dda235c04657aeae51d440401ff916d034739511dfdf728f7756ae06fb2cbf6e`.
- Source ZIP integrity passed.
- `npm run test:static`: passed before Stage 13 changes.
- `npm run test:sqlite`: blocked at `admin-security-test.js` because Express is absent; earlier independent schema and backup/restore tests passed.
- `npm ci --ignore-scripts --no-audit --no-fund`: timed out.
- `npm ci --ignore-scripts --no-audit --no-fund --offline`: blocked because `wrappy@1.0.2` is not cached.
- The CI workflow contract test is run as part of the static suite in the release package.

## Important limits

The workflow has been authored and statically checked; it has NOT been pushed to GitHub or executed on a hosted runner. Therefore dependency recovery, authenticated API tests, and the complete SQLite suite remain pending. No live Paystack, supplier, bank, refund or withdrawal operation was performed. This release is not deployed.

## Next action

After this package is pushed to the correct UADS repository, inspect the GitHub Actions run. Only report API integration as passed if the hosted runner completes `npm ci`, API readiness and the complete `npm test` successfully.
