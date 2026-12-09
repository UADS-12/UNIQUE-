# UADS installation and test checklist

Requirements: Node.js 22.13 or newer and npm.

1. Extract the ZIP.
2. Open a terminal in the `uads_work` directory.
3. Run `npm ci` and wait for it to finish successfully.
4. Run `npm run test:static`.
5. Run `npm run test:sqlite`.
6. Run `npm test` as the combined check.
7. If any step fails, save the complete terminal output and do not deploy.

Never put supplier API keys, Paystack secrets, OpenAI keys, or encryption keyring files in the ZIP or source repository. Configure production secrets only through the protected server-side configuration workflow and an authorised account holder.

Passing static tests alone does not establish that payments, supplier delivery, refunds, or production hosting work.
