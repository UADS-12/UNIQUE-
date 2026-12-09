# UADS v1.4.28 — Private role-scoped messaging

**Release type:** Source implementation increment. **Deployment:** Not deployed.

## Implemented

- Added persistent SQLite conversations and messages with explicit participant identities, role constraints, timestamps, read state and foreign keys.
- Added authenticated customer, agent and administrator inbox/list/detail/reply endpoints.
- Agent-created conversations are restricted to customers with an order attributed to that agent. The agent customer list is similarly derived only from that agent's orders and masks phone numbers.
- Customer-created conversations can optionally reference only an order owned by that customer. When that order has an agent attribution, the thread is shared with that agent; otherwise it is routed to the administrator inbox.
- Administrators can review conversations, reply and close threads.
- Customer account, agent dashboard and administrator portal now expose message views and reply controls.
- Messages are cleaned and limited to 4,000 characters. Closed conversations reject new replies. Conversation detail endpoints verify the authenticated participant before returning message history.

## Verification

- Private messaging static authorization/UI checks: **18/18 passed**.
- Private messaging SQLite schema, participant-isolation, read-state and foreign-key test: **passed**.
- `node --check server.js`: passed.
- Agent logout regression: passed; logout deletes only the current session record and does not change or delete `password_hash`.
- Inline JavaScript syntax checks for customer and agent pages: passed.
- Full static suite: **661 PASS output lines, 0 FAIL lines; exit code 0**.
- Full HTTP runtime suite: blocked in this isolated environment because the Express package directory is empty and network DNS prevents fetching npm packages. No fake Express substitute was introduced.

## Boundaries and remaining work

- No automatic SMS, email or WhatsApp delivery is included. These are in-app conversations only.
- Runtime HTTP tests with Express, authenticated cross-role/cross-tenant browser tests, and real-device tests remain required.
- Customer-agent conversations are visible to the authorised administrator. Public users cannot access conversation endpoints.
- No provider credentials, production records, GitHub repository, Render service or live deployment were changed.


## Additional v1.4.28 Daily Word administration

- Added SQLite-backed Daily Word entries with one scheduled entry per Ghana calendar date.
- Added public `/api/daily-word/today` lookup using the `Africa/Accra` date, plus administrator-authenticated list/create/edit/publish/hide endpoints.
- Added administrator scheduling and editing controls; NIV is the default version. Verse excerpts are limited to 20 words, with original encouragement/paraphrase supported.
- Homepage now uses the scheduled entry when available, otherwise a clearly labelled NIV-reference paraphrase fallback; dismissal remains per Ghana date and the popup does not block checkout.
- Daily Word admin static checks: **10/10 passed**. SQLite scheduling, uniqueness, publication-state and integrity test: **passed**.
- Actual content entry and authenticated HTTP/browser/mobile/non-interference tests remain pending.
