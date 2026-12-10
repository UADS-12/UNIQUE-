'use strict';
const fs=require('node:fs');
const admin=fs.readFileSync('admin-extras.js','utf8');
const ui=fs.readFileSync('public/app.html','utf8');
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
const checks=[
 ['settlement list uses Paystack read-only GET endpoint',admin.includes("paystackRequest('/settlement?'+params.toString(),{method:'GET'")],
 ['settlement transactions use read-only paginated GET endpoint',admin.includes("/settlement/${encodeURIComponent(id)}/transactions?perPage=100&page=${page}")],
 ['only GHS and matching environment can be eligible',fs.readFileSync('paystack-settlement-reconciliation.js','utf8').includes("currency === 'GHS' && domainMatches(domain, mode) && status === 'success'")],
 ['transaction matching checks exact reference, local paid status and amount',admin.includes("SELECT id,reference,amount,status FROM payments WHERE reference=?")&&fs.readFileSync('paystack-settlement-reconciliation.js','utf8').includes("Number(tx.amount) !== expected")],
 ['settlement snapshots are persisted separately from ledger',admin.includes('uads_paystack_settlements')&&admin.includes('uads_paystack_settlement_items')&&!admin.includes('financialLedger.recordSettlement')],
 ['settlement reconciliation does not claim bank confirmation or create cash balance',admin.includes('bank_deposit_confirmed:false')&&admin.includes('ledger_updated:false')],
 ['finance UI has read-only settlement reconciliation panel',ui.includes('Paystack settlements — read-only reconciliation')&&ui.includes('loadPaystackSettlements()')&&ui.includes('reconcilePaystackSettlement')],
 ['new settlement tests are included in static suite',fs.existsSync('paystack-settlement-reconciliation-test.js')&&pkg.scripts['test:static'].includes('paystack-settlement-reconciliation-test.js')]
];
for(const [name,ok] of checks)console.log(`${ok?'PASS':'FAIL'} ${name}`);
if(checks.some(x=>!x[1]))process.exit(1);
console.log(`${checks.length}/${checks.length} Paystack settlement static checks passed.`);
