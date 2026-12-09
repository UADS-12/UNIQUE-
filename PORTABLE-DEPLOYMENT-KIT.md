# UADS Portable Deployment Kit

**Package baseline:** v1.4.11  
**Purpose:** prepare this ZIP to be independently imported into a new Git repository and deployed to a separately created hosting service when the official launch is approved.

This guide is platform-neutral. It does not create hosting resources, change the current Render service, connect credentials, or authorise a live launch.

## 1. What “independent” means

The extracted project contains application source, public assets, dependency lockfile, tests, preflight checker, integration notes and deployment instructions. It does not need the old reference website to run.

Keep these separate from source:
- GitHub repository and hosting service ownership
- administrator password and private route
- Paystack keys and webhook signing secret
- DataPlug credentials and webhook signing secret
- OpenAI API key and account billing/usage access
- persistent database storage and off-site backups
- domain/DNS and production approval

The ZIP is portable source code, not a complete production environment. Never put secrets, customer records, production databases or backups into the ZIP or Git repository.

## 2. Requirements

- Node.js **22.13 or newer**
- npm compatible with installed Node.js
- Hosting with persistent writable storage for SQLite, or a separately engineered and tested durable database migration
- HTTPS for any public deployment
- Private environment-variable configuration at the host

The application uses Node's built-in SQLite API and the `express` and `bcryptjs` packages. Use the committed `package-lock.json` and `npm ci` for reproducible dependency installation.

## 3. Prepare a clean local copy

1. Download and extract the latest approved UADS ZIP.
2. Open a terminal in the folder containing `package.json`.
3. Check `node --version` and `npm --version`.
4. Install exact locked dependencies: `npm ci`.
5. Run static and SQLite tests: `npm test`.
6. Run deployment preflight: `npm run preflight`.
7. Review every warning. Preflight does not prove provider accounts, credentials, webhooks, database durability or live transactions work.

Do not deploy if dependency installation, tests or a blocking preflight check fails. If package installation is blocked by network access, record it as blocked rather than passed.

## 4. Create a separate official Git repository

When Project 1 is approved for transfer:

1. An authorised repository owner creates a new, empty official UADS repository.
2. Extract the approved ZIP into a clean folder.
3. Confirm `.env`, databases, backups and `node_modules` are absent.
4. Initialise Git and commit the complete project:

   ```bash
   git init
   git add .
   git status --short
   git commit -m "Import verified UADS release"
   git branch -M main
   git remote add origin https://github.com/OWNER/NEW-UADS-REPOSITORY.git
   git push -u origin main
   ```

5. Replace the example remote with the official repository URL supplied by its owner. Do not use the reference repository by accident.
6. Confirm the repository contains `server.js`, `package.json`, `package-lock.json`, `public/`, tests and deployment documents.

The import is not complete until the pushed commit is compared with the ZIP source manifest and the intended branch is confirmed.

## 5. Hosting configuration

For a Node web service:

- **Build command:** `npm ci`
- **Start command:** `npm start`
- **Node version:** 22.13 or newer
- **Auto-deploy:** keep disabled until the first official deployment has been reviewed, if the platform offers that control

Do not create a paid resource, database, disk, Blueprint or replacement service without explicit approval from the authorised account holder.

### Persistent storage is a launch gate

The application currently uses SQLite. Set `DB_FILE` to a private, persistent writable volume outside `public/`. Set `UADS_BACKUP_DIR` to a private persistent path. Verify that the platform preserves the database across restart, redeploy and instance replacement.

An ephemeral filesystem is not acceptable for real customer/order data. A backup written only to the same server volume is not an off-site disaster-recovery backup. Prove off-site backup and restore before live business use.

## 6. Environment variables

Use `ENVIRONMENT-VARIABLES.md` as the configuration register. Configure values only in the host's private environment settings or a secure local shell.

Never send secrets to ChatGPT, place them in source code, commit `.env`, or include them in screenshots. Any credential previously exposed in chat must be treated as compromised and replaced by the authorised account holder.

Start with `NODE_ENV=production`, host-supplied `PORT`, exact official HTTPS `PUBLIC_URL`, persistent private `DB_FILE` and `UADS_BACKUP_DIR`, and a privately generated administrator account and private route.

Keep these switches off until separately approved and verified:
- `PAYSTACK_LIVE_ENABLED=false`
- `PAYSTACK_AUTO_REFUNDS_ENABLED=false`
- `DATAPLUG_API_CONTRACT_VERIFIED=false`
- `UADS_SUPPLIER_AUTO_DELIVERY=false`

OpenAI remains optional. A model name or settings field is not proof of a working API connection. A real authorised API call and production log review are required before marking it connected.

## 7. Integration and launch verification

- [ ] Public homepage and customer pages load over HTTPS.
- [ ] Private admin route is not linked publicly; `/admin` is not an alternative login.
- [ ] Admin authentication, session security and authenticator two-step verification work.
- [ ] Unauthenticated requests cannot access admin APIs.
- [ ] Customer registration, guest checkout, order creation and tracking work.
- [ ] Paystack sandbox checkout and signed webhook are verified end to end.
- [ ] Refund requests, 13-hour eligibility, manual refund and provider-confirmed completion are tested.
- [ ] Agent approval, login, storefront pricing, Option A earnings and withdrawals are tested.
- [ ] Supplier identity and API contract are confirmed from authoritative provider documentation.
- [ ] Supplier catalogue, package mapping, signed webhook and delivery status are verified with safe test events.
- [ ] Any supplier test purchase is separately authorised; automatic delivery stays off until duplicate/uncertain outcomes are reconciled.
- [ ] OpenAI API call succeeds with an authorised key; usage/billing access and production logs are checked.
- [ ] Database survives restart/redeploy and an off-site backup restore drill succeeds.
- [ ] Monitoring, error logging and alert paths are verified.
- [ ] Mobile browser testing is complete.
- [ ] Final source commit, ZIP checksum, test report and deployment record are archived.

Do not accept real customer payments or enable automatic data delivery until relevant launch gates pass.

## 8. Release transfer record

For each official release, record:
- ZIP filename and SHA-256
- Git repository URL, branch and commit SHA
- Node.js and npm versions
- `npm ci` and `npm test` results, including blocked tests
- preflight result and warnings
- hosting service and deployment identifiers (never credentials)
- persistent database path and restore-test result
- payment, supplier and AI status: Planned / Built / Connected / Tested / Deployed
- explicit approval by the authorised account holder

## 9. Current known blockers

- The v1.4.11 ZIP and the old GitHub `main` branch were previously found to contain different application source. This kit allows the official repository to be imported from the approved ZIP instead of assuming the old repository is authoritative.
- Remaining runtime tests were previously blocked by dependency installation/network DNS failure. Rerun them after `npm ci`.
- DataPlug's HTTP 200 test event did not prove a real supplier order status was processed.
- Paystack live processing, DataPlug live delivery, OpenAI live API usage, off-site backups and durable production storage have not been fully verified.
- Render Free local storage is ephemeral; it is not suitable for production SQLite customer/order records without a separately verified durable-storage solution.

**Status:** deployment portability documentation and source packaging only. Not a production-ready certification and not a deployment.
