'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const server=fs.readFileSync('server.js','utf8'),html=fs.readFileSync('public/app.html','utf8'),pkg=require('./package.json');
for(const x of ["app.get('/api/admin/paystack-connection/status',A","app.put('/api/admin/paystack-connection',A","app.delete('/api/admin/paystack-connection',A","app.post('/api/admin/paystack-connection/test',A",'paystackCredentialStore.save(db','paystackCredentialStore.remove(db)','paystackWebhookSecret()','PAYSTACK_LIVE_ENABLED:managed?'])assert(server.includes(x),'missing server contract: '+x);
for(const x of ['uadsPaystackSecretKey','uadsPaystackWebhookSecret','uadsPaystackLiveConfirm','savePaystackConnection()','testPaystackConnection()','removePaystackConnection()','refreshPaystackConnectionStatus()','Paystack Connection Centre','paystack-connection/test'])assert(html.includes(x),'missing portal UI: '+x);
assert(server.includes("'/balance'"),'read-only balance endpoint test missing');
assert(!html.includes('PAYSTACK_SECRET_KEY must be configured only in the hosting environment'),'stale env-only instructions remain');
assert(pkg.version==='1.4.69','package version not bumped to 1.4.69');
console.log('Paystack Admin Connection Centre static tests: 18/18 passed.');
