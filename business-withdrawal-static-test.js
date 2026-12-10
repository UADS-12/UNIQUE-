const fs=require('node:fs');
const api=fs.readFileSync('admin-extras.js','utf8');
const ui=fs.readFileSync('public/app.html','utf8');
const checks=[
 ['separate business wallet ledger exists',api.includes('uads_business_wallet_ledger')],
 ['business withdrawal register is separate from agent withdrawals',api.includes('uads_business_withdrawals')],
 ['request supports Paystack direct and UADS wallet sources',api.includes("'Paystack direct settlement','UADS business wallet'")],
 ['only owner role can access withdrawal operations',/a\.role!=='owner'/.test(api)],
 ['approval requires a different administrator',api.includes('row.requested_by===withdrawalActor(req)')],
 ['approval requires enabled authenticator and fresh unused code',api.includes('!a.totp_enabled')&&api.includes('step<=Number(a.totp_last||0)')],
 ['manual provider evidence remains unverified',api.includes("Evidence recorded — not verified")],
 ['no route allows manual completion',!api.includes("/complete')")],
 ['audit records are append-only through exposed endpoints',api.includes('uads_business_withdrawal_audit')&&!/DELETE FROM uads_business_withdrawal_audit/.test(api)],
 ['wallet balance is explicitly unavailable until verified',api.includes('available_balance:null')],
 ['finance UI explains customer and agent funds are excluded',ui.includes('Customer and agent funds are excluded.')],
 ['admin UI provides a request register and audit history',ui.includes('requestBusinessWithdrawal()')&&ui.includes('showBusinessWithdrawalAudit')]
];
for(const [name,pass] of checks)console.log(`${pass?'PASS':'FAIL'} ${name}`);
if(checks.some(x=>!x[1]))process.exit(1);
console.log(`${checks.length}/${checks.length} business-withdrawal static checks passed.`);
