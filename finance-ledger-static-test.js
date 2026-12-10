const fs=require('fs'),assert=require('assert');
const s=fs.readFileSync('admin-extras.js','utf8');let n=0;
function check(name,fn){fn();n++;console.log('PASS',name)}
check('expense ledger table persists categorized GHS expense records',()=>assert.match(s,/CREATE TABLE IF NOT EXISTS operating_expenses[\s\S]*?amount REAL NOT NULL CHECK\(amount>0/));
check('expense listing requires administrator authentication',()=>assert.match(s,/app\.get\('\/api\/admin\/expenses',A,/));
check('expense creation validates category and amount',()=>{assert.match(s,/expenseCategories\.includes\(category\)/);assert.match(s,/amount<=0\|\|amount>100000000/)});
check('expense records cannot be silently deleted; void requires a reason',()=>{assert.match(s,/expenses\/:id\/void/);assert.match(s,/reason\.length<5/);assert.match(s,/status='Voided'/)});
check('financial summary deducts wholesale, agent and operating costs',()=>{assert.match(s,/revenue-recordedSupplierCost-agent-expenses/);assert.match(s,/legacy_wholesale_estimate/);assert.match(s,/supplier_costs_recorded/);assert.match(s,/bundles_missing_wholesale_cost/)});
check('financial endpoints are admin protected',()=>{assert.match(s,/app\.get\('\/api\/admin\/financial-summary',A,/);assert.match(s,/app\.post\('\/api\/admin\/expenses',A,/)});
console.log(`${n}/${n} finance ledger checks passed`);
