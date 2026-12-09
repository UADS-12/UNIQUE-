# UADS v1.4.41 — Official Brand Palette Application

Date: 2026-12-08

## Applied palette
The official UADS eight-colour identity is now defined centrally and applied to every customer-facing and portal HTML page: red, pink, orange, green, white, yellow, blue and gold.

## Implementation
- Added `public/uads-brand-palette.css` as the final shared stylesheet on every HTML page in `public/`.
- Centralized brand tokens and mapped existing legacy variables to the approved palette so older inline page styles are overridden consistently.
- Applied colour by meaning: blue primary actions and navigation; green success; red danger/failure; orange attention/accent; yellow and gold highlights and keyboard focus; pink secondary accent; white surfaces.
- Updated bundle network accents and status states while retaining readable contrast.
- Included dark-mode overrides and visible keyboard focus styling.
- Replaced the old theme regression checks with checks for all eight palette tokens and stylesheet loading on every public HTML page.

## Verification
- `node theme-regression-test.js`: 27/27 passed.
- `npm run test:static`: run after the theme change; any result is recorded separately and is not a production/browser visual test.
- Browser/mobile visual review, full SQLite runtime suite, live integrations and deployment have not been performed as part of this release.

## Release status
Built as a source ZIP. Not deployed. No live payment, supplier delivery, or production behaviour is claimed.
