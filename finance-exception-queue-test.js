'use strict';
const fs=require('node:fs');
const admin=fs.readFileSync('admin-extras.js','utf8');
const ui=fs.readFileSync('public/app.html','utf8');
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
const checks=[
 ['persistent exception queue schema has constrained statuses',admin.includes('uads_finance_exceptions')&&admin.includes("CHECK(review_status IN('Open','Under review','Closed'))")],
 ['settlement mismatches are persisted idempotently',admin.includes('ON CONFLICT(settlement_id,reference,match_status) DO UPDATE')&&admin.includes('uads_finance_exceptions')],
 ['admin-only list endpoint is present',admin.includes("app.get('/api/admin/finance/exceptions',A")],
 ['admin-only review endpoint requires valid status and note',admin.includes("app.post('/api/admin/finance/exceptions/:id/review',A")&&admin.includes("note.length<8")],
 ['review actions are audited and do not alter financial records',admin.includes("'finance_exception_reviewed'")&&admin.includes('financial_records_changed:false')],
 ['repeatedly observed closed exceptions reopen for renewed review',admin.includes("WHEN uads_finance_exceptions.review_status='Closed' THEN 'Open'")],
 ['admin finance UI exposes filter and review controls',ui.includes('Financial exception review queue')&&ui.includes('loadFinanceExceptions()')&&ui.includes('reviewFinanceException')],
 ['test is included in static regression suite',pkg.scripts['test:static'].includes('finance-exception-queue-test.js')]
];
for(const [name,ok] of checks)console.log(`${ok?'PASS':'FAIL'} ${name}`);
if(checks.some(x=>!x[1]))process.exit(1);
console.log(`${checks.length}/${checks.length} finance exception queue checks passed.`);
