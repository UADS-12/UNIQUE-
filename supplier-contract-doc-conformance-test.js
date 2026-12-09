'use strict';
const fs=require('node:fs');
const bridge=fs.readFileSync('supplier-bridge.js','utf8');
const docs=fs.readFileSync('SUPPLIER-IDENTITY-VERIFICATION-2026-12-06.md','utf8');
const ui=fs.readFileSync('public/app.html','utf8');
const server=fs.readFileSync('server.js','utf8');
const env=fs.readFileSync('.env.example','utf8');
const checks=[
 ['API base URL is explicitly documented',docs.includes('https://api.dataplug.store/functions/v1')&&bridge.includes("const BASE='https://api.dataplug.store/functions/v1'" )],
 ['documented read-only endpoints are represented',bridge.includes("request('/get-packages")&&bridge.includes("request('/get-balance")],
 ['documented purchase and tracking endpoints are represented',bridge.includes("request('/purchase'")&&bridge.includes("request('/track-order?reference=")],
 ['documented webhook settings endpoint is represented',bridge.includes("request('/api-webhook-settings'")],
 ['documented Bearer authentication is used',bridge.includes("Authorization:'Bearer '+cfg.key")],
 ['documented HMAC timestamp and raw-body signature is checked',bridge.includes("update(ts+'.').update(rawBody)")&&bridge.includes("headers['x-webhook-signature']")],
 ['documentation distinguishes dpk progress key from API key',docs.includes('Delivery Progress key (`dpk_`) is separate')],
 ['owner acknowledgement gate remains default-off',env.includes('DATAPLUG_API_CONTRACT_VERIFIED=false')],
 ['admin UI does not call acknowledgement a live connection',ui.includes('Key + docs acknowledged')&&ui.includes('not a successful account connection')],
 ['admin API reports account status as unverified',server.includes('documentation supplied; account status unverified')],
 ['report does not claim supplier account or live fulfilment tested',docs.includes('Supplier account and live integration: NOT YET CONNECTED OR TESTED')]
];
for(const [name,ok] of checks)console.log(`${ok?'PASS':'FAIL'} ${name}`);
if(checks.some(x=>!x[1]))process.exit(1);
console.log(`${checks.length}/${checks.length} supplier documentation conformance checks passed.`);
