'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const home=fs.readFileSync('public/index.html','utf8'),app=fs.readFileSync('public/app.html','utf8'),server=fs.readFileSync('server.js','utf8');
const checks=[
 ['homepage provides floating support and official channel shortcuts',home.includes('uads-floating-support')&&home.includes('https://whatsapp.com/channel/0029VbEEE8QCBtxKWb3Bv82s')],
 ['floating support stays above the announcement backdrop and remains tappable',/\.uads-floating-support\{position:fixed;z-index:100;/.test(home)&&/\.announcement-popover-backdrop\{position:fixed;inset:0;z-index:90;/.test(home)],
 ['account floating support is rendered after customer authentication',/function renderCustomerFloatingSupport\(\)/.test(app)&&/renderCustomerFloatingSupport\(\);\s*app\.innerHTML/.test(app)],
 ['live support opens the existing private Messages tab',/tab='messages';dash\(\)/.test(app)],
 ['account launcher links only to the official public WhatsApp channel',app.includes('https://whatsapp.com/channel/0029VbEEE8QCBtxKWb3Bv82s')],
 ['launcher is removed outside the customer dashboard',/if\(h!=='dash'\)hideCustomerFloatingSupport\(\)/.test(app)&&app.includes('hideCustomerFloatingSupport()')],
 ['customer private messages remain protected by authenticated server routes',server.includes("app.get('/api/customer/conversations',auth('customer')")&&server.includes("app.post('/api/customer/conversations',auth('customer')")],
 ['no WhatsApp API integration is claimed',!app.includes('WhatsApp API connected')&&!home.includes('WhatsApp API connected')]
];let failed=0;for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)failed++}console.log(`Floating support regression: ${checks.length-failed}/${checks.length} PASS`);process.exitCode=failed?1:0;
