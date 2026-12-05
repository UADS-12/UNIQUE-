'use strict';
const fs=require('fs'),assert=require('assert');
const server=fs.readFileSync('server.js','utf8'),html=fs.readFileSync('public/index.html','utf8');
const checks=[
 ['legacy reference-only public tracking is disabled',/app\.get\('\/api\/track\/:ref',[\s\S]*?status\(405\)/.test(server)],
 ['new public tracking endpoint is rate limited',/app\.post\('\/api\/track',dbLimit\('publictrack',8,9e5\)/.test(server)],
 ['order reference format is validated',/\^UADS-\[0-9\]\{8\}-\[A-F0-9\]\{12\}\$/.test(server)],
 ['recipient last four digits are required and matched server-side',/\^\\d\{4\}\$/.test(server)&&/substr\(recipient,-4\)=\?/.test(server)],
 ['lookup returns only limited order status fields',/SELECT id,ref,gb,network,status,payment_status,delivery_status,created_at,payment_confirmed_at,delivery_started_at,delivered_at FROM orders WHERE ref=\? AND substr\(recipient,-4\)=\?/.test(server)],
 ['order history is scoped by matched order ID',/SELECT status,at FROM order_events WHERE order_id=\? ORDER BY id/.test(server)],
 ['public form asks for recipient verification digits',/id="trackLast4"/.test(html)],
 ['public form sends tracking reference and last four digits by POST',/fetch\('\/api\/track',\{method:'POST'/.test(html)&&/JSON\.stringify\(\{ref,last4\}\)/.test(html)],
 ['public tracking explains verification without exposing full phone',/full phone number and account details are not displayed/.test(html)]
];
for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);assert.ok(ok,name)}
console.log(`${checks.length}/${checks.length} public tracking security checks passed.`);
