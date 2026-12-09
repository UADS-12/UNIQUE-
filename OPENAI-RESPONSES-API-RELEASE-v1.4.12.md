# UADS OpenAI Responses API upgrade — v1.4.12

## What changed
- Migrated UADS customer and administrator AI requests from Chat Completions to `POST /v1/responses`.
- Added `store:false` so requests are stateless and are not stored as Responses API objects.
- Kept tools/function calling disabled: AI cannot perform transactions or modify UADS records.
- Preserved customer-session and administrator authentication, rate limits, privacy notices and aggregate-only admin metrics.
- Added Responses output parsing and token usage mapping.
- Improved handling for invalid credentials, temporary rate limits, usage/credit limits, provider failures, timeouts and empty responses.

## Test evidence
- OpenAI module mock tests: 10/10 passed.
- OpenAI integration static tests: 13/13 passed.
- Portable deployment regression checks: 13/13 passed.
- Full release static suite and runtime suite still require execution against this updated ZIP; do not infer their status from the targeted tests above.

## Not yet connected
No API key was installed or exposed. No live API request was made. API account access, billing/usage availability and production logs remain unverified. An authorised adult account holder must privately configure the production credential and any usage/spend controls.

## Official references
- https://developers.openai.com/api/docs/guides/migrate-to-responses
- https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety
- https://developers.openai.com/api/docs/guides/production-best-practices
