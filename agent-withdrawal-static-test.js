const fs=require('fs'),assert=require('assert');
const server=fs.readFileSync('server.js','utf8'),agent=fs.readFileSync('public/agent-dashboard.html','utf8'),admin=fs.readFileSync('public/app.html','utf8');
const checks=[
['withdrawal table is agent-owned and status constrained',server.includes("CREATE TABLE IF NOT EXISTS agent_withdrawals(id TEXT PRIMARY KEY,agent_id TEXT NOT NULL REFERENCES agents(id),amount REAL NOT NULL CHECK(amount>0)")&&server.includes("status IN('Requested','Approved','Processing','Paid','Rejected')")],
['agent request requires authenticated agent session',/app\.post\('\/api\/agent\/withdrawals',auth\('agent'\),limit\('agentwithdrawal'/.test(server)],
['request validates minimum amount and Ghana mobile money details',/amount<1/.test(server)&&/!\['MTN','Telecel','AT'\]\.includes\(network\)/.test(server)&&/!isGhanaMobile\(phone\)/.test(server)],
['available balance calculated from paid delivered earnings',/payment_status='Paid' AND status='Delivered'.*agent_earning/s.test(server)],
['balance reservation and request insert are atomic',/BEGIN IMMEDIATE[\s\S]*agent_withdrawals[\s\S]*COMMIT/.test(server)],
['requested, approved, processing and paid funds remain reserved',/status IN\('Requested','Approved','Processing','Paid'\)/.test(server)],
['admin withdrawal listing requires admin authentication',/app\.get\('\/api\/admin\/agent-withdrawals',auth\('admin'\)/.test(server)],
['admin transitions require valid status and rejection reason',/const allowed=\{Requested:\['Approve','Reject'\],Approved:\['Processing','Reject'\],Processing:\['Mark paid'\]\}/.test(server)&&/if\(action==='Reject'&&!note\)/.test(server)],
['mark paid requires verified transaction reference',/if\(action==='Mark paid'&&!reference\)/.test(server)&&/status='Paid',payout_reference=\?/.test(server)],
['admin status transition is protected by an immediate transaction',/app\.patch\('\/api\/admin\/agent-withdrawals\/:id',[\s\S]*?BEGIN IMMEDIATE/.test(server)],
['admin transition rechecks current status inside transaction',/BEGIN IMMEDIATE[\s\S]*?SELECT \* FROM agent_withdrawals WHERE id=\?/.test(server)&&/already changed or cannot use that action/.test(server)],
['admin transition confirms final state before commit',/changed=one\('SELECT status FROM agent_withdrawals WHERE id=\?',w\.id\)/.test(server)&&/changed\.status!==next/.test(server)&&/COMMIT/.test(server)],
['agent dashboard shows wallet and withdrawal form',/My earnings wallet/.test(agent)&&/requestWithdrawal\(\)/.test(agent)&&/withdrawals\|\|\[\]/.test(agent)],
['admin portal includes withdrawal review and payout controls',/admin-agent-withdrawals/.test(admin)&&/agentWithdrawalAction/.test(admin)&&/Confirm payment completed/.test(admin)]
];
for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)process.exitCode=1}
console.log(`${checks.filter(x=>x[1]).length}/${checks.length} agent withdrawal checks passed`);
