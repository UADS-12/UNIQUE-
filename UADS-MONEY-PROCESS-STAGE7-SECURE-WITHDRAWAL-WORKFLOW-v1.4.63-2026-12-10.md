# UADS Money Process Stage 7 — Secure administrator and withdrawal workflow (v1.4.63)

Date: 10 December 2026

## Implemented
- Added owner-only administrator invitations protected by fresh authenticator verification, random one-use tokens, hashed token storage, a 24-hour expiry, revocation, and password creation on acceptance.
- Invitation recipients receive the existing full owner-level administrator role. This is intentionally disclosed in the invitation response; it is not a least-privilege finance role. Only a trusted adult business administrator should receive such access.
- Added a separately authenticated Processing transition for approved business withdrawals. Processing must be performed by an administrator different from the approver and requires fresh TOTP.
- Provider evidence can only be attached by the administrator who started processing; duplicate references are rejected. Evidence remains explicitly unverified.
- No endpoint marks a business withdrawal Completed. No bank, Mobile Money or Paystack transfer is initiated. Provider confirmation integration remains a later stage.

## Security boundaries and limitations
- Existing admin authentication still permits owner accounts only. A complete least-privilege permission matrix is not implemented.
- Invitations are returned once as a token to the logged-in owner; no email is sent automatically. The token must be shared privately with a trusted adult.
- Invite acceptance creates an account but does not automatically enable TOTP. The new administrator must sign in and enable authenticator two-step verification before financial approval or processing.
- This release is not deployed or live-tested. Do not use it to move real funds.

## Tests
- Added 12 static security regression assertions.
- Full static suite and syntax checks are run during packaging.
- Live provider transfer and full server integration tests are not performed.
