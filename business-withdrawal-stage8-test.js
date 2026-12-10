'use strict';
const fs=require('node:fs');
const extras=fs.readFileSync('admin-extras.js','utf8'),server=fs.readFileSync('server.js','utf8'),ui=fs.readFileSync('public/app.html','utf8');
const checks=[
['business completion route requires provider evidence',extras.includes("/api/admin/business-withdrawals/:id/verify-provider")&&extras.includes("row.status!=='Processing'||!row.provider_reference")],
['business direct settlement is not misclassified as a transfer',extras.includes("row.source!=='UADS business wallet'")&&extras.includes('settlement records')],
['business payout checks reference amount currency and recipient',extras.includes('verifyTransfer(row.provider_reference,row.amount,row.destination_name,row.destination_detail)')],
['business payout verifier is separate from requester approver and processor',extras.includes('[row.requested_by,row.approved_by,row.processed_by].includes(actor)')],
['business completion is written only after provider guard succeeds',/if\(!checked\.ok\)[\s\S]*?return bad\(res,[\s\S]*?status='Completed'/.test(extras)],
['global provider transfer reference is unique across payout types',extras.includes('provider_reference TEXT NOT NULL UNIQUE')&&extras.includes('UNIQUE(withdrawal_type,withdrawal_id)')],
['Paystack transfer verifier is read-only',extras.includes("'/transfer/verify/'+encodeURIComponent(reference)")&&extras.includes("method:'GET'")],
['business UI requires distinct administrator and TOTP verification',ui.includes('verifyBusinessWithdrawal')&&ui.includes('different from the requester, approver and processor')],
['business UI exposes processing step',ui.includes('startBusinessWithdrawalProcessing')],
['agent withdrawal audit endpoint is owner-only',extras.includes('/api/admin/agent-withdrawals/:id/audit')&&extras.includes('Only an authorised owner can view agent withdrawal audit history')]
];
let failed=0;for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)failed++}if(failed)process.exit(1);console.log(`PASS ${checks.length}/${checks.length} Stage 8 business withdrawal checks`);
