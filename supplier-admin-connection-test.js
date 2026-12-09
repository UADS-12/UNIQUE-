'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const server=fs.readFileSync('server.js','utf8'),ui=fs.readFileSync('public/app.html','utf8');
const checks=[
 ['encrypted supplier credential store is imported',server.includes("require('./supplier-credential-store')")],
 ['saved DATAPLUG profile is bridged into the reviewed adapter',server.includes('supplierCredentialStore.save(db,{apiKey:profile.apiKey,webhookSecret:profile.webhookSecret})')],
 ['adapter configuration reads server-side encrypted credentials',server.includes('const supplierStatus=()=>{const saved=supplierCredentialStore.get(db)')&&server.includes('supplierBridge.setConfigProvider(supplierStatus)')],
 ['credential save route is admin protected',server.includes("app.put('/api/admin/suppliers/:id/credentials',A")],
 ['credential disconnect route is admin protected',server.includes("app.delete('/api/admin/suppliers/:id/credentials',A")],
 ['DATAPLUG read-only test remains admin protected',server.includes("app.post('/api/admin/supplier-module/test',A")],
 ['automatic delivery stays disabled until separate approval',server.includes('automaticRoutingEnabled:false')],
 ['dashboard uses per-supplier password inputs',ui.includes('supApiKey-${x.id}')&&ui.includes('saveSupplierProfileCredentials')],
 ['legacy single-supplier credential form is removed',!ui.includes('uadsSupplierApiKey')&&!server.includes("app.put('/api/admin/supplier-connection',A")]
];
for(const [name,ok] of checks)console.log(`${ok?'PASS':'FAIL'} ${name}`);
console.log(`${checks.filter(x=>x[1]).length}/${checks.length} supplier credential bridge checks passed.`);
if(checks.some(x=>!x[1]))process.exit(1);
