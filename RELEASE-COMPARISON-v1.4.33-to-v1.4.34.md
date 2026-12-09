# UADS release comparison — v1.4.33 to v1.4.34

Date: 8 December 2026

## Archive-level comparison

The previous v1.4.33 ZIP was opened and compared file-by-file against the v1.4.34 working tree using SHA-256 content hashes.

| Measure | Result |
|---|---:|
| Files in v1.4.33 | 209 |
| Files in v1.4.34 working tree | 217 |
| New files | 8 |
| Changed existing files | 18 |
| Deleted existing files | 0 |

## New files

- `UADS-MASTER-PLAN-19-SECTION-AUDIT-v1.4.34.md`
- `UADS-SOURCE-MANIFEST-v1.4.34-2026-12-08.sha256`
- `UADS-v1.4.34-RELEASE-REPORT-2026-12-08.md`
- `RELEASE-COMPARISON-v1.4.33-to-v1.4.34.md`
- `agent-refund-visibility-sql-test.js`
- `agent-refund-visibility-test.js`
- `expanded-customer-navigation-test.js`
- `source-manifest-test.js`

## Changed existing files

- `CHECKSUMS.sha256`
- `IMPLEMENTATION-REPORT.md`
- `UADS-COMPLETION-REGISTER.md`
- `UPGRADE-LOG.md`
- `core-half-verification-test.js`
- `feature-visuals-static-test.js`
- `free-render-config-test.js`
- `homepage-navigation-accessibility-test.js`
- `launch-completion-audit-test.js`
- `package-lock.json`
- `package.json`
- `public/agent-dashboard.html`
- `public/index.html`
- `public/uads-feature-visuals.css`
- `release-docs-test.js`
- `role-specific-navigation-release-test.js`
- `server.js`
- `six-priority-features-test.js`

## Preservation result

**No existing file was deleted.** The changed application code is limited to the requested customer navigation, agent dashboard shortcuts/refund visibility, and corresponding server endpoint. Other changed files update package version, regression tests, checksums, release documentation and current-version assertions. No payment, supplier, delivery, pricing, refund policy, or agent earnings calculation was changed.

This comparison proves file-presence preservation and identifies content changes. It does not prove every feature works at runtime or that every historical ZIP increment was fully merged into v1.4.33.

## Verification boundary

The v1.4.34 static suite passes 721 checks. Agent refund SQL isolation passes. Express-backed HTTP tests remain blocked by missing Express; browser/device E2E and external provider tests remain unverified. No GitHub push or Render deployment was performed.
