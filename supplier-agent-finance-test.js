'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync('admin-extras.js','utf8');
const server=fs.readFileSync('server.js','utf8');
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
const checks=[
 ['supplier costs require paid, delivered order evidence',/payment_status='Paid' AND status='Delivered' AND delivery_status='Delivered' AND delivered_at IS NOT NULL/.test(source)],
 ['supplier costs require supplier and evidence references',/supplierRef.length<3\|\|evidence.length<3/.test(source)],
 ['supplier transaction references are unique',/supplier_reference TEXT NOT NULL UNIQUE/.test(source)],
 ['supplier costs can be voided with an audit reason',/supplier-costs\/:id\/void/.test(source)&&/voided_by=\?,voided_at=\?,void_reason=\?/.test(source)],
 ['supplier costs are clearly described as manually recorded',/not independently verified with a supplier/.test(source)],
 ['agent earnings count only paid delivered orders',/payment_status='Paid' AND o.status='Delivered' AND o.delivery_status='Delivered' AND o.delivered_at IS NOT NULL/.test(source)],
 ['verified agent payouts are separated from legacy Paid records',/provider_confirmed_paid/.test(source)&&/legacy_paid_unverified/.test(source)&&/not silently treated as verified/.test(source)],
 ['financial summary separates supplier cost records from legacy estimates',/supplier_costs_recorded/.test(source)&&/legacy_wholesale_estimate/.test(source)],
 ['supplier costs are not treated as live supplier purchases',!/supplierBridge\.(createOrder|purchase)/.test(source)],
 ['new reconciliation routes are admin protected',/app\.get\('\/api\/admin\/agent-earnings-reconciliation',A/.test(source)&&/app\.post\('\/api\/admin\/supplier-costs',A/.test(source)],
 ['new test is included in static suite',pkg.scripts['test:static'].includes('supplier-agent-finance-test.js')]
];
for(const [name,ok] of checks){assert.ok(ok,name);console.log('PASS',name)}
console.log(`PASS ${checks.length}/${checks.length} supplier and agent finance checks`);
