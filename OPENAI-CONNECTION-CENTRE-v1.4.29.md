# UADS OpenAI Connection Centre — v1.4.29

## What changed
- Added an administrator-facing OpenAI Connection Centre with a guided three-step setup.
- Added direct links to the official OpenAI API key page and Render dashboard.
- Explained that ChatGPT subscriptions and API billing are separate and that API requests may incur charges.
- Clarified that the API key must be added as a private hosting environment secret (`OPENAI_API_KEY`), never through a browser field or ordinary chat.
- Documented optional `OPENAI_MODEL` configuration.
- Added a refreshable status display and retained the explicit live API test.
- Added static regression checks for the setup flow and server-side credential handling.

## Security and behaviour
- The API key remains server-side and is never returned to the browser.
- The admin status and live test endpoints remain administrator-only; the test is rate-limited.
- A configured key is not labelled connected until the live test returns a valid response.
- Live test requests may consume API usage; an authorised account holder must approve them.
- No API key was created, no provider request was made, and no hosting settings were changed in this release.

## Verification limits
The static test validates source-level presence and guards. It does not prove that the deployed Render service has a key, that the OpenAI project has billing/usage enabled, or that a live API request succeeds. Browser/mobile testing and production deployment remain outstanding.
