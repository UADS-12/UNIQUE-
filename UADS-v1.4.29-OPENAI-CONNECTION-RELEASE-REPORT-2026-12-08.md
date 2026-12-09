# UADS v1.4.29 OpenAI Connection Centre — Release Report

**Base:** v1.4.28 supplier API onboarding package.

**Delivered:** Admin connection setup instructions; OpenAI and Render dashboard links; secure `OPENAI_API_KEY` environment-variable guidance; optional `OPENAI_MODEL` guidance; status refresh; existing administrator-only live API test; static regression test.

**Security:** No key entry in browser, no secret returned to client, no key committed, and no OpenAI credentials generated. The live test remains rate-limited and requires explicit approval because it can consume API usage.

**Not done:** No API key created or configured; no OpenAI live request; no billing check; no Render environment change; no deployment; no browser/mobile E2E. A key-present status is not proof of a successful connection.

**Next owner action:** An authorised account holder must configure the project API key as a private Render environment variable named `OPENAI_API_KEY`, restart the service, then use the admin portal's live connection test.
