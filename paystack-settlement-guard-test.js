'use strict';
const assert=require('node:assert/strict');
const {validateSettlement}=require('./paystack-settlement-guard');
const payment={reference:'UADS_123',amount:12.5,status:'Pending'};
const order={ref:'UADS-ORDER-1',customer_id:'customer-1',amount:12.5,payment_status:'Unpaid',status:'Awaiting Payment'};
const tx={reference:'UADS_123',status:'success',currency:'GHS',domain:'test',amount:1250,metadata:{order_ref:'UADS-ORDER-1',customer_id:'customer-1'}};
let passed=0;function test(name,fn){fn();passed++;console.log('PASS',name)}
test('accepts matching first-time verified payment',()=>assert.deepEqual(validateSettlement({payment,order,tx,mode:'test'}),{ok:true,already:false}));
test('rejects mismatched payment reference',()=>assert.equal(validateSettlement({payment,order,tx:{...tx,reference:'other'},mode:'test'}).ok,false));
test('rejects incorrect currency',()=>assert.equal(validateSettlement({payment,order,tx:{...tx,currency:'USD'},mode:'test'}).ok,false));
test('rejects incorrect transaction amount',()=>assert.equal(validateSettlement({payment,order,tx:{...tx,amount:1249},mode:'test'}).ok,false));
test('rejects payment record amount mismatch',()=>assert.equal(validateSettlement({payment:{...payment,amount:11},order,tx,mode:'test'}).ok,false));
test('rejects another order metadata',()=>assert.equal(validateSettlement({payment,order,tx:{...tx,metadata:{...tx.metadata,order_ref:'OTHER'}},mode:'test'}).ok,false));
test('rejects another customer metadata',()=>assert.equal(validateSettlement({payment,order,tx:{...tx,metadata:{...tx.metadata,customer_id:'other'}},mode:'test'}).ok,false));
test('rejects cancelled order even when provider says success',()=>assert.equal(validateSettlement({payment,order:{...order,status:'Cancelled'},tx,mode:'test'}).ok,false));
test('rejects failed or pending provider transaction',()=>assert.equal(validateSettlement({payment,order,tx:{...tx,status:'pending'},mode:'test'}).ok,false));
test('recognises exact duplicate after settlement',()=>assert.deepEqual(validateSettlement({payment:{...payment,status:'Paid'},order:{...order,payment_status:'Paid',status:'Payment Confirmed'},tx,mode:'test'}),{ok:true,already:true}));
test('rejects wrong environment',()=>assert.equal(validateSettlement({payment,order,tx:{...tx,domain:'live'},mode:'test'}).ok,false));
console.log(`${passed}/${passed} settlement guard checks passed`);
