'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync('server.js','utf8');
const route=source.slice(source.indexOf("app.post('/api/paystack/webhook'"),source.indexOf("app.get('/api/",source.indexOf("app.post('/api/paystack/webhook'")));
assert(route.includes('webhookSecret:paystackWebhookSecret()'),'Paystack webhook must use the credential-store-aware webhook secret accessor.');
assert(!route.includes('webhookSecret:process.env.PAYSTACK_WEBHOOK_SECRET'),'Webhook route must not bypass managed encrypted credentials.');
assert(source.includes("const paystackWebhookSecret=()=>paystackCredentials().webhookSecret||'';"),'Managed credential accessor must read the encrypted credential store when enabled.');
console.log('Paystack managed webhook-secret regression checks: 3/3 passed.');
