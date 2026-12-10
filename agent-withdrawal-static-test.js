'use strict';
const fs=require('node:fs');
const server=fs.readFileSync('server.js','utf8'),agent=fs.readFileSync('public/agent-dashboard.html','utf8'),admin=fs.readFileSync('public/app.html','utf8');
const checks=[
['withdrawal table is agent-owned and status constrained',server.includes("CREATE TABLE IF NOT EXISTS agent_withdrawals(id TEXT PRIMARY KEY,agent_id TEXT NOT NULL REFERENCES agents(id),amount REAL NOT NULL CHECK(amount>0)")&&server.includes("status IN('Requested','Approved','Processing','Paid','Rejected')")],
['agent request requires authenticated agent session',/app\.post\('\/api\/agent\/withdrawals',auth\('agent'\),limit\('agentwithdrawal'/.test(server)],
['request validates Ghana mobile money details',/!\['MTN','Telecel','AT'\]\.includes\(network\)/.test(server)&&/!isGhanaMobile\(phone\)/.test(server)],
['available balance uses paid delivered earnings',/payment_status='Paid' AND status='Delivered'.*agent_earning/s.test(server)],
['balance reservation and request insert are atomic',/BEGIN IMMEDIATE[\s\S]*agent_withdrawals[\s\S]*COMMIT/.test(server)],
['requested, approved, processing and paid funds remain reserved',/status IN\('Requested','Approved','Processing','Paid'\)/.test(server)],
['admin withdrawal listing requires admin authentication',/app\.get\('\/api\/admin\/agent-withdrawals',auth\('admin'\)/.test(server)],
['only owner can approve or process agent payouts',/Only an authorised owner can manage agent withdrawals/.test(server)],
['approval and processing require fresh authenticator codes',/totp\.verify\(admin\.totp_secret,req\.body\.code\)/.test(server)&&/Enter a fresh, unused authenticator code/.test(server)],
['approval and processing require different administrators',/w\.approved_by===actor/.test(server)&&/different administrator from the approver/.test(server)],
['manual Mark paid action is removed',!server.includes("Processing:['Mark paid']")&&!server.includes("action==='Mark paid'")],
['provider verification uses Paystack read-only transfer endpoint',/\/transfer\/verify\//.test(server)&&/method:'GET'/.test(server)&&server.includes("require('./paystack-transfer-guard')")],
['provider confirmation checks amount, currency and recipient',/validateTransfer\(\{transfer,expectedReference:reference,expectedAmount:row\.amount,expectedRecipientName:row\.destination_name,expectedAccount:row\.destination_phone,currency:'GHS'\}\)/.test(server)],
['provider verifier differs from approver and processor',/\[row\.approved_by,row\.processed_by\]\.includes\(actor\)/.test(server)],
['provider verification requires fresh TOTP',/const step=totp\.verify\(admin\.totp_secret,req\.body\.code\)/.test(server)],
['provider transfer references are globally unique',fs.readFileSync('admin-extras.js','utf8').includes('uads_provider_transfer_confirmations')&&fs.readFileSync('admin-extras.js','utf8').includes('provider_reference TEXT NOT NULL UNIQUE')],
['agent payout audit history is retained',server.includes('agent_withdrawal_audit')&&server.includes('Provider confirmed — Paid')],
['admin UI offers Paystack verification instead of manual completion',admin.includes('Verify transfer with Paystack')&&!admin.includes('Confirm payment completed')],
['agent dashboard labels historical Paid records without provider confirmation',agent.includes('Paid — legacy record; provider confirmation missing')&&server.includes('provider_status,provider_confirmed_at,verified_by')],
['legacy Paid withdrawals remain reserved in statements and reports',server.includes('Legacy UADS Paid records without provider confirmation are treated as pending/under review')&&fs.readFileSync('admin-extras.js','utf8').includes("status='Paid' AND COALESCE(provider_status,'')<>'success — independently verified'")],
['agent dashboard still shows withdrawal wallet and request flow',/My earnings wallet/.test(agent)&&/requestWithdrawal\(\)/.test(agent)&&/withdrawals\|\|\[\]/.test(agent)],
['Paystack verifier and status are injected into admin module',/admin-extras'\)\(\{[\s\S]*paystackRequest,paystackStatus\}\)/.test(server)]
];
let failed=0;for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)failed++}if(failed)process.exit(1);console.log(`PASS ${checks.length}/${checks.length} provider-confirmed withdrawal checks`);
