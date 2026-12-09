const fs=require('node:fs');
const server=fs.readFileSync('server.js','utf8');
const page=fs.readFileSync('public/agent-dashboard.html','utf8');
const route=server.match(/app\.get\('\/api\/agent\/refunds',[\s\S]*?\}\);/);
if(!route)throw new Error('Agent refund visibility route is missing');
const source=route[0];
const checks=[
 ['refund endpoint requires authenticated agent role',/auth\('agent'\)/.test(source)],
 ['manual refund records are restricted to the signed-in agent orders',/FROM refunds r JOIN orders o ON o\.id=r\.order_id WHERE o\.agent_id=\?/.test(source)],
 ['automatic refund records are restricted to the signed-in agent orders',/FROM agent_auto_refunds r JOIN orders o ON o\.id=r\.order_id WHERE o\.agent_id=\?/.test(source)],
 ['agent response omits customer contact and private admin notes',!/customer_phone|destination_phone|admin_note|customer_email/.test(source)],
 ['refund status navigation destination exists',/href="#agent-refunds"/.test(page)&&/id="agent-refunds"/.test(page)],
 ['agent refund panel explains customer/admin responsibility',/Customers submit refund requests; administrators review them/.test(page)],
 ['refund panel warns that request is not proof of payout',/not proof that money has been returned/.test(page)],
 ['agent dashboard loads its own refund status endpoint',/api\('GET','\/agent\/refunds'\)/.test(page)]
];
for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)process.exitCode=1}
console.log(`Agent refund visibility static checks: ${checks.filter(x=>x[1]).length}/${checks.length} PASS`);
