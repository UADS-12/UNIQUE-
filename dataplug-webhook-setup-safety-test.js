'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const server=fs.readFileSync('server.js','utf8');
const ui=fs.readFileSync('public/app.html','utf8');
const uiStart=ui.indexOf('async function registerSupplierWebhook()');
const uiEnd=ui.indexOf('\nasync function checkSupplierBalanceAlert',uiStart);
assert.ok(uiStart>=0&&uiEnd>uiStart,'DataPlug webhook registration UI function exists');
const uiFn=ui.slice(uiStart,uiEnd);
const start=server.indexOf("app.post('/api/admin/supplier-module/webhook/register'");
const end=server.indexOf("\n});",start);
assert.ok(start>=0&&end>start,'DataPlug webhook registration route exists');
const route=server.slice(start,end);
const checks=[
 ['requires server-side DataPlug API key',/if\(!c\.configured\)/.test(route)],
 ['requires webhook secret before registration',/if\(!c\.webhookSecret\)/.test(route)],
 ['initially registers webhook disabled',/action:'set',url,enabled:false/.test(route)],
 ['compares returned secret with configured secret',/timingSafeEqual\(a,b\)/.test(route)],
 ['enables webhook only after secret check',route.indexOf("action:'enable'")>route.indexOf('timingSafeEqual(a,b)')],
 ['does not return signing secret to browser',!/\{signingSecret\}/.test(route)],
 ['does not expose a browser copy action',!uiFn.includes('r.j.signingSecret')&&!uiFn.includes('navigator.clipboard.writeText')],
 ['UI confirms secret stays server-side',ui.includes('The signing secret was kept on the server and was not sent to this browser.')],
];
for(const [name,passed] of checks)assert.ok(passed,name);
console.log('DataPlug webhook setup safety: '+checks.length+' PASS, 0 FAIL');
