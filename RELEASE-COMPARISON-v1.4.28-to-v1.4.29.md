# Release comparison — v1.4.28 to v1.4.29

- Baseline: `UADS_PRIVATE_MESSAGING_ROLE_SCOPED_v1.4.28_2026-12-08.zip`
- New release: v1.4.29
- Files in baseline: 197
- Files in current source before new release manifests: 202
- Baseline files missing from current source: **0**
- New files: `.env.example`, `RELEASE-COMPARISON-v1.4.28-to-v1.4.29.md`, `UADS-MASTER-PLAN-19-SECTION-AUDIT-v1.4.29.md`, `UADS-PLAY-ZONE-RELEASE-v1.4.29-2026-12-08.md`, `selected-play-zone-test.js`
- Existing non-superseded files were preserved.

## Functional changes

1. Restored the exact approved 12-game Play Zone selection and added 10 new local interactive game flows.
2. Excluded game IDs 18, 58 and 75 from the public Play Zone hub.
3. Added the missing `.env.example` safe placeholder template.
4. Added selected-game regression coverage and updated package/release version to 1.4.29.

## Verification

- `npm run test:static`: 667 PASS lines, 0 FAIL, exit code 0.
- Selected Play Zone audit: passed.
- All root JavaScript syntax checks: passed.
- All public HTML inline JavaScript syntax checks: passed.
- Independent SQLite checks for schema, growth, disputes, backup integrity, restore, private messaging and Daily Word: passed.
- Full `npm run test:sqlite`: stopped at `admin-security-test.js` because `express` is unavailable. Do not interpret the earlier SQLite checks as a complete runtime suite.
- No browser/device tests, external payment/supplier/provider tests or production deployment were performed.
