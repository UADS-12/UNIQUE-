const fs=require('fs');
const server=fs.readFileSync('server.js','utf8');
const ui=fs.readFileSync('public/app.html','utf8');
const readme=fs.readFileSync('README.md','utf8');
const checks=[
 ['automatic refund threshold is 13 hours',/julianday\('now'\)-julianday\(o\.payment_confirmed_at\)>=13\.0\/24/.test(server)],
 ['old 8-hour threshold is absent from active worker',!/julianday\('now'\)-julianday\(o\.payment_confirmed_at\)>=8\.0\/24/.test(server)],
 ['admin UI states 13-hour policy',/Automatic 13-hour refunds/.test(ui)&&/after 13 hours from verified payment/.test(ui)],
 ['customer notification states 13 hours',/within 13 hours/.test(server)],
 ['provider refund note states 13 hours',/stated 13-hour period/.test(server)],
 ['README states 13-hour threshold',/after 13 hours/.test(readme)],
 ['exact payment amount remains used',/payment_amount\|\|o\.amount/.test(server)],
 ['provider confirmation remains required',/providerStatus==='processed'/.test(server)],
 ['live automatic refund safety gate remains',/PAYSTACK_AUTO_REFUNDS_ENABLED!=='true'/.test(server)]
];
let failed=0;for(const [name,ok] of checks){console.log((ok?'PASS':'FAIL')+' '+name);if(!ok)failed++;}
console.log(`${checks.length-failed}/${checks.length} checks passed`);if(failed)process.exit(1);
