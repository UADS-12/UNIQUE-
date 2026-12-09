# UADS v1.4.42 — Floating OpenAI Assistant

Date: 2026-12-08

## User-requested change
Added a persistent floating **Ask OpenAI** launcher to authenticated customer, agent and administrator dashboards. The launcher sits in the lower-right corner and opens a compact chat panel.

## Role-specific routing and access
- Customer dashboard posts only to `/api/ai/customer` and first checks the authenticated `/api/me` session.
- Agent dashboard posts only to `/api/agent/ai` and first checks `/api/agent/me`.
- Administrator dashboard posts only to `/api/admin/ai` and first checks `/api/admin/stats`.
- Existing server-side role protections and rate limits remain in force. No API key is placed in browser JavaScript or HTML.
- The assistant is informational only; the widget does not execute purchases, change records or perform account actions.

## Interface and privacy
- Fixed floating launcher labelled “Ask OpenAI”.
- Expandable chat panel, close control, send state, response/error bubbles and accessible live region.
- Responsive mobile positioning; customer launcher is offset above the existing Live Support/WhatsApp controls.
- Clear warning not to enter passwords, OTPs, Mobile Money PINs, payment details or customer personal data.
- Uses the existing UADS palette: blue, green, orange, white, red/pink focus accents and gold details.

## Verification
- `node --check public/uads-floating-ai.js`: passed.
- `node uads-floating-openai-test.js`: 9/9 static assertions passed.
- `npm run test:static`: passed; 820 PASS assertions in the captured run, including the new floating-widget regression checks.
- `node source-manifest-test.js`: 271 source-manifest entries and 272 package checksum entries verified.
- The test confirms the role-specific routes, authentication checks, absence of browser-side API key material, privacy messaging, responsive styling and protected server endpoints.
- No live OpenAI request was made as part of this build. The administrator must ensure the OpenAI API credential is configured and complete the existing live connection test before expecting generated answers.
- Browser/device visual review, full SQLite runtime suite and deployment have not been performed.

## Release status
Built as a source ZIP; not deployed. This release does not claim a verified live OpenAI connection.
