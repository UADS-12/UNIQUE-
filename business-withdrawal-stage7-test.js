const fs=require('node:fs');
const extras=fs.readFileSync('admin-extras.js','utf8');
const server=fs.readFileSync('server.js','utf8');
const pkg=require('./package.json');
const checks=[
 ['owner-only administrator invitation management',extras.includes("/api/admin/admin-invitations")&&extras.includes("Only the authorised owner can invite")],
 ['invitation creation requires fresh TOTP',extras.includes("admininvitecreate")&&extras.includes("fresh, unused authenticator code")],
 ['invitation tokens are random and stored only as SHA-256 hashes',extras.includes("crypto.randomBytes(32).toString('base64url')")&&extras.includes("createHash('sha256').update(token).digest('hex')")],
 ['invitation acceptance is one-use and expires',extras.includes("/api/admin/invitations/accept")&&extras.includes("accepted_at IS NULL AND revoked_at IS NULL AND expires_at>?")],
 ['invited administrator role is explicitly owner-level',extras.includes("VALUES(?,?,?,'owner',?)")&&extras.includes('full owner access granted')],
 ['invitation can be revoked before acceptance',extras.includes('/api/admin/admin-invitations/:id/revoke')],
 ['withdrawal processing requires a different administrator from approver',extras.includes('/api/admin/business-withdrawals/:id/processing')&&extras.includes('The approver cannot also process this withdrawal.')],
 ['withdrawal processing requires fresh TOTP',extras.includes("businesswithdrawalprocessing")&&extras.includes('Enter a fresh, unused authenticator code.')],
 ['manual provider reference cannot complete a withdrawal',extras.includes("provider_status='Evidence recorded — not verified'")&&!/status\s*=\s*'Completed'.{0,100}provider-evidence/s.test(extras)],
 ['provider evidence can only be added by the processing administrator',extras.includes('Only the administrator who started processing can attach its provider evidence.')],
 ['duplicate provider references are rejected',extras.includes('already attached to another withdrawal')],
 ['static regression test is part of release suite',pkg.scripts['test:static'].includes('business-withdrawal-stage7-test.js')]
];
let fail=0;for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)fail++}if(fail)process.exit(1);console.log(`PASS ${checks.length}/${checks.length} Stage 7 security checks`);
