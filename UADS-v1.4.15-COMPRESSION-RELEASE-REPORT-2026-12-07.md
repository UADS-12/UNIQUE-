# UADS v1.4.15 — Compression Release Report

**Date:** 7 December 2026  
**Project:** Project 1 reference/testing website  
**Baseline:** `UADS_OFFSITE_BACKUP_UPGRADE_v1.4.14_2026-12-07.zip`  
**Package:** `UADS_COMPRESSION_UPGRADE_v1.4.15_2026-12-07.zip`

## What changed

- Added `static-compression.js`, using Node.js built-in `zlib`; no dependency or paid service was added.
- Public static text assets can be served using Brotli (`br`) or gzip according to the request's `Accept-Encoding`.
- Adds `Vary: Accept-Encoding`; updates `Content-Length` for compressed bytes and removes the original uncompressed strong ETag from compressed responses.
- Keeps existing public asset cache policy (`public, max-age=300, must-revalidate`).
- Safety exclusions: `/api` routes, `/app.html`, private/no-store/no-transform responses, range requests, HEAD requests, already-encoded responses, non-text assets, files below 1 KiB, and responses exceeding 1 MiB are not compressed.

## Evidence

- `static-compression-test.js`: **18/18 passed** (encoding negotiation, gzip/Brotli decode equality, small/large assets, private/API/app/range/HEAD bypass, already-encoded and non-text responses, Vary preservation).
- `node --check server.js` and `node --check static-compression.js`: passed.
- Full `npm run test:static`: passed.
- SQLite schema/migration, dispute, local backup integrity and isolated restore checks: passed. The subsequent Express-dependent admin-security test is blocked because Express is not installed in this isolated workspace.
- No Express dependency or other package added.

## Verification limits

- Express HTTP integration was not run in this isolated workspace; Express is not installed here.
- No browser transfer-size test, real slow-network measurement, Render test, or production log review was performed. Therefore performance improvement in production is **not claimed**.
- This is not deployed. GitHub and Render remain unchanged. Project 2 remains separate.

## Status

- Compression middleware: **Built**.
- Middleware unit-style regression tests: **Tested (18/18)**.
- Express integration / browser / production performance: **Not tested**.
- Connected to live hosting: **No**.
- Deployed: **No**.
