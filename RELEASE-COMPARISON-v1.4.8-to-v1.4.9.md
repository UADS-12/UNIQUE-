# Release comparison: v1.4.8 to v1.4.9

- **Render Blueprint:** declares `OPENAI_API_KEY` as `sync: false` and `OPENAI_MODEL` as `gpt-4o-mini`.
- **Regression protection:** adds a test asserting the Blueprint and `.env.example` remain aligned and that no real key is committed.
- **Release metadata:** package and lockfile versions updated to 1.4.9; release documentation updated.
- **No production claims:** API access, billing, GitHub push, Render deployment, and live end-to-end AI usage remain unverified.

## Verification status

- Static suite: 454 PASS, 0 FAIL.
- SQLite suite: schema, dispute, backup integrity and isolated restore checks passed; remaining tests blocked because `express` is not installed in this environment.
- Live OpenAI, payment, supplier, GitHub and Render deployment checks remain outstanding.
