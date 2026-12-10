# UADS v1.4.44 — Immediate Agent Self-Registration
Date: 8 December 2026

## Change
- Removed administrator approval as a prerequisite for becoming an agent.
- Public agent registration now creates an Active agent account immediately after validating the submitted details.
- Registration seeds the agent's initial bundle prices from the current UADS product catalogue.
- Registration starts an authenticated agent session, then the portal opens the agent dashboard.
- Removed the application-status checker and admin pending-application review controls/endpoints.
- Preserved administrator management, suspension, and existing agent controls.
- Existing agent announcement and private messaging features are retained.

## Safeguards
- Registration remains rate-limited (5 attempts per day per rate-limit identity).
- Ghana phone format, optional email format, unique phone/email/store slug, and password strength are validated.
- New accounts are Active by default; administrator can still suspend accounts for misuse.
- No API secrets or credentials are involved.

## Verification
- `node --check server.js`: PASS
- Extracted inline scripts from agent dashboard and admin app: syntax PASS
- `node agent-portal-static-test.js`: 20/20 PASS
- Full `npm run test:static`: pending final manifest refresh / rerun.
- No runtime server, browser/mobile E2E, or production deployment was performed.

## Deployment status
Source package only. The live UADS website has not been changed.
