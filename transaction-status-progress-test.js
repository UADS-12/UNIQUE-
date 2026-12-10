const fs=require('node:fs'),assert=require('node:assert');
const js=fs.readFileSync('public/uads-transaction-status.js','utf8');
const app=fs.readFileSync('public/app.html','utf8'),agent=fs.readFileSync('public/agent-dashboard.html','utf8'),delivery=fs.readFileSync('public/delivery.html','utf8');
let n=0;function c(name,ok){assert.ok(ok,name);n++;console.log('PASS',name)}
c('payment success requires Paid plus provider-confirmation timestamp',/s==='paid'&&verifiedAt/.test(js));
c('Paid without confirmation remains warning, not success',/s==='paid'\)return \['warning','alert-circle','Confirmation is missing'\]/.test(js));
c('delivery success requires Delivered plus delivery timestamp',/s==='delivered'&&verifiedAt/.test(js));
c('Delivered without confirmation remains warning, not success',/s==='delivered'\)return \['warning','alert-circle','Confirmation is missing'\]/.test(js));
c('failed or rejected states use danger styling',/Failed or rejected/.test(js)&&/uads-state-danger/.test(fs.readFileSync('public/uads-transaction-status.css','utf8')));
c('processing and pending states are distinct',/Still being processed/.test(js)&&/Not yet completed/.test(js));
c('progress tracker records payment, order, delivery and delivery confirmation stages',/Payment received/.test(js)&&/Order created/.test(js)&&/Data delivery/.test(js)&&/Delivery confirmed/.test(js));
c('customer order list displays evidence-based badges and progress',/UADSStatus\.badge\('payment'/.test(app)&&/UADSStatus\.progress\(o\)/.test(app));
c('admin order list displays evidence-based badges and progress',/View verified progress/.test(app)&&/UADSStatus\.progress\(o\)/.test(app));
c('agent order list displays evidence-based badges and progress',/UADSStatus\.progress\(o\)/.test(agent));
c('public order tracker uses the shared verified progress component',/UADSStatus\.progress\(x\)/.test(delivery));
c('shared component is loaded before each portal inline application',app.indexOf('uads-transaction-status.js')<app.indexOf('<script>\nconst $='));
c('agent portal loads shared component before its inline application',agent.indexOf('uads-transaction-status.js')<agent.indexOf('const $='));
console.log(`\n${n}/${n} transaction status/progress checks passed.`);
