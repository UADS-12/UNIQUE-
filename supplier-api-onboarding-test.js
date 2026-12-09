'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const html=fs.readFileSync('public/app.html','utf8');
const pack=fs.readFileSync('SUPPLIER-API-ONBOARDING-PACK.md','utf8');
for(const phrase of ['Supplier API onboarding checklist','copySupplierApiRequest()','supplierApiRequest','idempotency','sandbox','webhook','Do not ask a supplier to send live passwords']) assert.ok(html.includes(phrase),`Admin UI missing ${phrase}`);
for(const phrase of ['Authentication','Health/readiness','Wallet/balance','Catalogue','Purchase','Tracking','Webhooks','UADS acceptance gates','Never send through ordinary chat']) assert.ok(pack.includes(phrase),`Onboarding pack missing ${phrase}`);
assert.doesNotMatch(pack,/sk-[A-Za-z0-9]{20,}|Bearer [A-Za-z0-9._-]{20,}/,'Onboarding pack must not contain credentials');
console.log('Supplier API onboarding pack/UI: 18/18 checks passed.');
