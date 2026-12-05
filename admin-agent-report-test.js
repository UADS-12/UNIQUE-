'use strict';
const fs=require('fs'),assert=require('assert');
const server=fs.readFileSync('server.js','utf8'),admin=fs.readFileSync('public/app.html','utf8');
const checks=[
 ['agent detail endpoint is admin authenticated',/app\.get\('\/api\/admin\/agents\/:id',auth\('admin'\)/.test(server)],
 ['agent detail endpoint returns not found for unknown id',/api\/admin\/agents\/:id[\s\S]*?Agent not found\./.test(server)],
 ['agent report includes order counts and delivery states',/total_orders[\s\S]*?paid_orders[\s\S]*?delivered_orders[\s\S]*?paid_waiting[\s\S]*?failed_orders/.test(server)],
 ['agent report counts verified paid sales and delivered earnings',/payment_status='Paid'[\s\S]*?agent_earning/.test(server)],
 ['agent report includes withdrawal totals and recent requests',/withdrawalTotals[\s\S]*?recentWithdrawals/.test(server)],
 ['agent report includes recent attributed orders',/recentOrders=q\('SELECT ref,gb,network,amount,status,payment_status,delivery_status/.test(server)],
 ['agent report does not select password hashes',/SELECT id,name,slug,phone,email,status,created_at FROM agents/.test(server)],
 ['admin portal provides a full agent report action',/View full agent report/.test(admin)&&/loadAgentDetails\(id\)/.test(admin)],
 ['agent report UI displays sales, earnings and delivery counts',/Agent performance report/.test(admin)&&/paid_sales/.test(admin)&&/delivered_orders/.test(admin)&&/s\.earned/.test(admin)],
 ['agent list retrieval errors are displayed instead of silently appearing empty',/AG_LOAD_ERROR[\s\S]*?Agent information unavailable/.test(admin)],
];
for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)process.exitCode=1}
console.log(`${checks.filter(x=>x[1]).length}/${checks.length} admin agent report checks passed`);
