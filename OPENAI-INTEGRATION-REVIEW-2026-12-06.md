# UADS OpenAI integration review — 6 December 2026

## Source review

- UADS sends server-side requests to `https://api.openai.com/v1/chat/completions` using `OPENAI_API_KEY` from the private environment.
- The current OpenAI API reference still lists the Chat Completions endpoint. It recommends trying the Responses API for new projects, but Chat Completions remains documented. The separate Assistants API was sunset in August 2026; UADS does not use that retired API.
- OpenAI marks `max_tokens` as deprecated and recommends `max_completion_tokens`; UADS now uses `max_completion_tokens: 350`.
- The code uses a 20-second timeout, limits customer/admin requests to 1,200 characters, rate-limits both endpoints, and caps the answer length.
- The customer endpoint is session-authenticated. The admin endpoint and live connection test require administrator authentication.
- Admin requests attach only aggregate operational counts/sums; no customer names, phone numbers, emails, order references or payment credentials are included in the metrics object. The admin free-text question can still contain personal details, so the admin UI now warns against entering them.
- Customer messages are sent to OpenAI; UADS does not attach customer order/account records. The customer UI now discloses this and warns users not to submit private details.
- No model tools are enabled; AI cannot take actions or change UADS records. AI answers must be checked by a human before use.

## Changes in v1.4.5

1. Replaced deprecated `max_tokens` with `max_completion_tokens`.
2. Return provider token-usage counts when available.
3. Added `POST /api/admin/ai/test`, protected by admin authentication and a three-per-hour rate limit. It sends a fixed short test prompt and verifies the expected response.
4. Added an explicit confirmation in the admin UI before the test because it may use API credits.
5. Changed status wording to distinguish an API key being present from a successful live connection test.
6. Added customer/admin privacy notices about what is sent to OpenAI and what must not be entered.

## Test evidence

- `openai-assistant-test.js`: mocked request verifies endpoint, Bearer header, model, `max_completion_tokens`, response extraction, usage extraction and 429 handling.
- `openai-integration-static-test.js`: checks session/admin authorization, live-test endpoint authorization, UI wiring, privacy notice and truthful status wording.
- These are mocked/static checks only. They do not establish a working API key, billing availability, successful real API request or production connection.

## Still required

- Configure an authorised API key privately in the hosting environment.
- The authorised account holder must confirm that API usage/billing is available and set appropriate spend limits.
- Run the explicit live test and record a real successful response plus token usage.
- Inspect Render production logs after deployment for 401, 429, timeout and other errors.

## Official references

- OpenAI Chat Completions API reference: https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create
- OpenAI Responses API reference: https://developers.openai.com/api/reference/resources/responses/methods/create
- OpenAI API pricing: https://platform.openai.com/pricing/
- OpenAI Terms of Use: https://platform.openai.com/terms-of-use/

**Status: source changes built; live API connection and billing remain unverified.**


## 2026-12-07 — Responses API upgrade

The UADS customer and admin assistant transport has been upgraded from Chat Completions to the OpenAI Responses API, which OpenAI recommends for new projects. The integration remains stateless and sends `store: false`; it does not enable tools, function calling, web search, file search, or actions against UADS records.

Implementation details:
- `POST https://api.openai.com/v1/responses` with `instructions`, `input`, `max_output_tokens`, and `store:false`.
- Parses both the Responses `output[].content[].output_text` shape and top-level `output_text` when returned.
- Maps Responses usage (`input_tokens`, `output_tokens`, `total_tokens`) into the existing UADS token-usage fields.
- Distinguishes credential rejection, rate limiting, usage/credit-limit errors, provider failures, timeout and empty response.
- Keeps API key server-side and continues sending only aggregate operational metrics for admin prompts.
- Mocked tests cover the request shape, storage-off setting, response parsing, token usage and key error classes.

**Status:** Responses API code built and mocked tests passed. A real API connection, account access, billing/usage availability and production log review remain unverified.
