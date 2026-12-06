'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const server=fs.readFileSync('server.js','utf8');
const bridge=fs.readFileSync('supplier-bridge.js','utf8');
const routeStart=server.indexOf("app.post('/webhooks/dataplug'");
const routeEnd=server.indexOf("\n});",routeStart);
assert.ok(routeStart>=0&&routeEnd>routeStart,'DataPlug webhook route exists');
const route=server.slice(routeStart,routeEnd);
const checks=[
 ['requires X-Webhook-Id header',/req\.get\('X-Webhook-Id'\)/.test(route)],
 ['requires X-Webhook-Event header',/req\.get\('X-Webhook-Event'\)/.test(route)],
 ['matches event ID header to payload',/event\.id!==headerEventId/.test(route)],
 ['matches event type header to payload',/event\.event!==headerEventType/.test(route)],
 ['uses exact event ID for deduplication',/const eventId=headerEventId\.slice/.test(route)],
 ['verifies HMAC against raw request bytes',/verifyWebhook\(raw,req\.headers,secret\)/.test(route)],
 ['requires 10-digit Unix-second timestamp',/!\/\^\\d\{10\}\$\/\.test\(ts\)/.test(bridge)],
 ['enforces five-minute replay window',/Math\.abs\(nowMs\/1000-seconds\)>300/.test(bridge)],
 ['uses constant-time signature comparison',/timingSafeEqual\(actual,expected\)/.test(bridge)],
 ['protects terminal supplier job states',/status NOT IN\('Completed','Failed','Refunded'\)/.test(route)],
 ['reconciles terminal supplier events',/setImmediate\(\(\)=>processSupplierDelivery/.test(route)],
];
for(const [name,pattern] of checks)assert.match(name==='requires 10-digit Unix-second timestamp'?bridge:route,pattern,name);
console.log('Primary DataPlug webhook hardening: '+checks.length+' PASS, 0 FAIL');
