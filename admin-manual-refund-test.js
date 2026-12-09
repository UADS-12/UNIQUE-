'use strict';
const fs=require('fs'),server=fs.readFileSync('server.js','utf8'),ui=fs.readFileSync('public/app.html','utf8');
const checks=[
 ['owner-authenticated admin endpoint',/app\.post\('\/api\/admin\/orders\/:ref\/refund',A,limit\('adminmanualrefund'/.test(server)],
 ['manual route requires verified paid order and transaction reference',/o\.payment_status!==\s*'Paid'/.test(server)&&/SELECT \* FROM payments WHERE order_id=\? AND status='Paid'/.test(server)],
 ['manual refund does not check 13-hour threshold',!server.slice(server.indexOf("app.post('/api/admin/orders/:ref/refund'"),server.indexOf("app.get('/api/admin/tickets'",server.indexOf("app.post('/api/admin/orders/:ref/refund'"))).includes('13.0/24')],
 ['duplicate customer and automatic refunds are blocked',/SELECT id FROM refunds WHERE order_id=\? AND status IN/.test(server.slice(server.indexOf("app.post('/api/admin/orders/:ref/refund'"),server.indexOf("app.get('/api/admin/tickets'",server.indexOf("app.post('/api/admin/orders/:ref/refund'"))))&&/SELECT id FROM agent_auto_refunds WHERE order_id=\?/.test(server.slice(server.indexOf("app.post('/api/admin/orders/:ref/refund'"),server.indexOf("app.get('/api/admin/tickets'",server.indexOf("app.post('/api/admin/orders/:ref/refund'"))))],
 ['full exact order amount sent in pesewas',/amount:Math\.round\(Number\(o\.amount\)\*100\)/.test(server)],
 ['stable provider refund reference saved before request',/provider_refund_reference\) VALUES\(\?/.test(server)],
 ['uncertain provider response is not retried blindly',/Provider response uncertain; reconciliation must check this same reference before any retry/.test(server)],
 ['customer notified and audit logged',/notify\(o\.customer_id,'Refund initiated'/.test(server)&&/manual_full_refund/.test(server)],
 ['admin order UI exposes manual full refund action',/initiateAdminRefund\(/.test(ui)],
 ['admin UI requires reason and explicit confirmation',/Reason for issuing a full refund/.test(ui)&&/Send a FULL refund/.test(ui)]
];let failed=0;for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)failed++}console.log(`${checks.length-failed}/${checks.length} passed`);process.exitCode=failed?1:0;
