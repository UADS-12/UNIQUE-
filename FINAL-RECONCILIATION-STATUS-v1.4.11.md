# Final Reconciliation Status — 2026-12-07

The preserved v1.4.11 ZIP has passed the static test suite, selected SQLite schema/dispute/backup/restore tests, and JavaScript syntax checks (71/71 files passed `node --check`).

The exact ZIP's HTTP/runtime tests for admin security, receipt/profit, and guest checkout remain blocked because npm registry DNS resolution failed (`EAI_AGAIN`) and the local dependency directory does not contain usable Express or bcryptjs. These are blocked, not passed.

The ZIP and GitHub main are different snapshots. Six key files differ: server.js, package.json, package-lock.json, supplier-bridge.js, public/app.html, and preflight.js. GitHub Actions success on main applies to package version 1.3.9, not exact ZIP v1.4.11.

A full source import has not been completed. The GitHub connector supports individual UTF-8 files and Git object operations but no direct local ZIP upload. Direct Git network access from the execution environment also failed DNS resolution for github.com. Therefore this PR remains a documentation-only review checkpoint.

Safety status: main unchanged; Render unchanged; PR #4 and PR #5 unmerged; supplier automatic delivery remains disabled; no live supplier purchase or production payment test was performed.

Remaining: transfer the exact archive through a functioning Git upload path, review the complete diff, install dependencies in a network-enabled trusted environment, run the blocked runtime tests, then rerun CI before considering merge or deployment.