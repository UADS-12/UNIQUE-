# UADS v1.4.32 — Admin-Managed OpenAI Connection Centre

## Scope
This release changes OpenAI credential setup from hosting-environment configuration to an owner-only connection form inside Admin Portal → OpenAI Connection Centre.

## Implemented
- Admin-only, rate-limited endpoints to save, inspect status, test and remove the OpenAI connection.
- API key submitted over the site's HTTPS connection and encrypted with AES-256-GCM before storage in the private SQLite settings table.
- Random 256-bit encryption key created in a separate mode-0600 keyring file, by default beside `DB_FILE` and outside the public directory.
- Full key is never returned to the browser and is not written to activity logs; status exposes only a masked suffix.
- Model selection is stored separately in private settings.
- Customer, agent and admin assistants use the saved admin-managed credential; production routes no longer depend on `OPENAI_API_KEY` or `OPENAI_MODEL` environment variables.
- Admin can disconnect and remove the saved credential.
- Explicit live connection test remains separate from the saved/configured state.

## Storage and deployment requirement
`DB_FILE` must point to private persistent storage. The encryption keyring file must remain on the same private persistent volume (or another backed-up private persistent path) across restart, redeploy and instance replacement. The default keyring path is a hidden file beside the database. If the database or keyring is lost, the credential cannot be decrypted and must be entered again. Protect backups because the database contains the encrypted credential and the keyring is the decryption key.

## Verification boundaries
- Automated encryption/storage tests and source-level authorization checks are included.
- A successful static or local test does not establish a live OpenAI connection.
- No API key was supplied or saved, no paid OpenAI request was made, no live service was changed and no deployment was performed.
- Before production use: verify persistent storage configuration, deploy with approval, sign in as owner, save the key, run the live test with billing approval, and test customer/agent assistants.
