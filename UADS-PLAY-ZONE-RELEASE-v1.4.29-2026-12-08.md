# UADS v1.4.29 — Play Zone collection restoration

Date: 8 December 2026
Baseline: v1.4.28

## Implemented

Restored the exact owner-approved 12-game collection:

| ID | Game |
|---:|---|
| 16 | Draughts (Checkers) |
| 6 | Bubble Shooter |
| 29 | Vocabulary Builder |
| 66 | Synonym Challenge |
| 33 | Geography Quiz |
| 38 | French Learning Game |
| 22 | Oware (Mancala) |
| 86 | Data Detective |
| 87 | UADS Business Tycoon |
| 92 | Scam Detective |
| 93 | Daily UADS Challenge |
| 110 | Quiz Battle |

Explicitly excluded: 18 Ludo, 58 IQ-Style Puzzle Challenge and 75 Guess the Country.

The ten additional game flows run locally in the Play Zone and do not depend on external embeds. Data Detective uses educational bundle-size and safe-purchasing questions; Business Tycoon is a fictional cash/stock exercise; Scam Detective teaches recognition and avoidance of suspicious messages and requests for secrets.

## Additional packaging fix

Added `.env.example`, which had been referenced by the environment and backup tests but was absent from the v1.4.28 ZIP. It contains placeholders only, sets Paystack live mode, automatic refunds, supplier contract verification and supplier auto-delivery to false, and contains no production credentials.

## Verification

- Selected game audit: passed (12 approved IDs, 3 exclusions, 12 hub cards and routes).
- Full static suite: full static suite: rerun after final packaging; target count is 667 PASS lines, 0 FAIL, exit code 0.
- SQLite focused checks: schema, growth, disputes, backup integrity, restore drill, private messaging and Daily Word passed on v1.4.28 baseline; no new database changes in v1.4.29.
- All root JavaScript syntax checks passed. All inline JavaScript blocks in public HTML pages passed syntax checks.
- Express HTTP/browser/device tests: blocked because dependencies are unavailable in the isolated environment.

## Release status

Source/testing increment only. Not deployed. Not production-cleared. Paystack, supplier, external notifications and Google Drive credentials remain unconfigured and must not be represented as live.
