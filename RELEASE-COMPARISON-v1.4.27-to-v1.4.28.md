# Release comparison — v1.4.27 to v1.4.28

## v1.4.27 retained
- Full owner-approved 19-section scope matrix and 30-item launch checklist.
- Evidence-based partial/build/test/deployment distinctions and external blockers.
- No deployment or production credentials changed.

## v1.4.28 added
- Persistent SQLite conversations and messages for customer, agent and administrator roles.
- Authenticated participant-scoped inbox, conversation detail, read-state and reply endpoints.
- Agent-to-own-customer initiation restricted to customers with agent-attributed orders; own-customer lookup only, with masked phone numbers.
- Customer support conversation creation, optional order reference verified against the signed-in customer's orders, and reply interface.
- Administrator conversation review, reply and close controls.
- Atomic creation of each conversation and its first message; cleaned 4,000-character message limit; rate limits; closed-thread reply lock.
- Message API responses omit participant database IDs.
- Agent navigation now includes private messages. Agent logout static regression verifies that sign-out ends only the session and leaves the stored password hash untouched.

## Verification boundary
- Static suite: 661 PASS output lines, 0 FAIL lines, exit code 0.
- Focused private messaging static checks: 18/18.
- SQLite participant isolation, read-state and foreign-key test: passed.
- Daily Word admin static checks: 10/10; SQLite schedule/uniqueness/publication test: passed.
- Server and inline customer/agent page syntax checks: passed.
- Existing SQLite suite stops at the Express-dependent admin security test because Express is missing from the extracted `node_modules`; npm registry DNS resolution failed during install attempt.
- Automated SMS/email/WhatsApp, Paystack sandbox, supplier delivery, real browser/device tests, production backups and Render deployment remain unverified.

**This is a source-package increment, not a production-ready or deployed release.**
