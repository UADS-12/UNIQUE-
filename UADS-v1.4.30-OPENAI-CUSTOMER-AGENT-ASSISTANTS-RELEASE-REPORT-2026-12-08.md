# UADS v1.4.30 — OpenAI Customer & Agent Assistants

## Scope
- Adds AI Assistant to the customer dashboard navigation for guest and registered customer views. The existing customer API remains customer-authenticated.
- Adds a dedicated OpenAI Agent Assistant section and navigation item to the authenticated agent dashboard.
- Adds `/api/agent/ai`, protected by `auth('agent')` and a per-agent rate limit.
- Adds an agent-specific system instruction covering storefront use, pricing rules, Option A earnings, customer communication, learning, statements and withdrawals.
- Does not attach customer records, private agent account records, order data, or payment data to the assistant request.
- Keeps the API key server-side in `OPENAI_API_KEY`; no browser key field is introduced.

## Verification
- Focused customer/agent UI and route static test: 5 checks.
- `node --check server.js` and `node --check openai-assistant.js` pass.
- Live OpenAI API call, browser/mobile UI test, and production deployment are not performed.

## Setup requirements
The authorised account holder must configure `OPENAI_API_KEY` as a private Render environment secret and confirm API billing/limits. The admin connection test must succeed before treating the assistants as operational.
