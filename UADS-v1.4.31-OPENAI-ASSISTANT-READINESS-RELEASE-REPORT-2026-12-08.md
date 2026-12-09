# UADS v1.4.31 — OpenAI assistant readiness visibility

## Baseline
Built from the preserved Library release `UADS_OPENAI_CUSTOMER_AGENT_ASSISTANTS_v1.4.30_2026-12-08.zip`.

## Changes built
- Admin-only `/api/admin/ai/status` now reports separate readiness metadata for the customer, agent and admin assistant routes.
- Each role entry identifies its route, required authenticated role, whether the server-side API key is configured, and whether a live connection has been verified.
- The Admin OpenAI Connection Centre now displays these three role-specific statuses after refresh.
- UI wording explicitly distinguishes route/key readiness from a successful live provider request.
- No browser API-key field was added; the key remains read from the server environment only.
- Package and lockfile version updated to 1.4.31; focused readiness test added.

## Verification
- OpenAI Connection Centre static checks: 12/12 passed.
- Customer/agent dashboard checks: 5/5 passed.
- OpenAI assistant readiness checks: 9/9 passed.
- OpenAI Responses API unit tests: 10/10 passed.
- `node --check server.js`: passed.
- Full static suite: 602/602 checks passed (exit code 0), including the nine new assistant-readiness checks and the new release-report integrity check.
- SQLite suite: schema, migration, growth SQL, dispute SQL, backup creation and isolated restore checks passed; it then stopped at `admin-security-test.js` because `express` is not installed in this local runtime. The locked dependency is declared in `package.json` and `package-lock.json`; no substitute or bypass was used.

## Not completed / not claimed
- No OpenAI API key was created, entered or retrieved.
- No live OpenAI request or billing check was performed.
- No Render environment variables were changed.
- No live browser/mobile end-to-end test was performed.
- Full authenticated HTTP/runtime tests remain incomplete because the local `express` dependency is not installed.
- No deployment, GitHub push or production change was performed.

## Required before assistants can be called operational
An authorised account holder must configure the private `OPENAI_API_KEY` in the hosting environment, review API billing and usage limits, restart the service, then approve and complete the explicit Admin Connection Centre live test. After that, test customer and agent flows in their actual authenticated dashboards.
