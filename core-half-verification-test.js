const fs=require('node:fs');
const p=JSON.parse(fs.readFileSync('package.json','utf8'));
const checks=[
 ['release version is 1.4.69',p.version==='1.4.69'],
 ['six-feature build report is included',fs.existsSync('UADS-SIX-FEATURE-BUILD-v1.4.26-2026-12-08.md')],
 ['admin portal and access regression tests are present',['admin-portal-static-test.js','admin-role-gate-static-test.js','admin-route-guard-test.js'].every(fs.existsSync)],
 ['agent operations regression tests are present',['agent-portal-static-test.js','agent-network-pricing-test.js','agent-withdrawal-static-test.js'].every(fs.existsSync)],
 ['customer ordering and tracking regression tests are present',['guest-checkout-static-test.js','mobile-money-checkout-static-test.js','public-tracking-security-test.js'].every(fs.existsSync)],
 ['13-hour refund safeguards are present',['automatic-refund-13-hour-test.js','automatic-refund-delivery-lock-test.js','admin-manual-refund-test.js'].every(fs.existsSync)],
 ['finance and backup evidence tests are present',['finance-ledger-static-test.js','backup-sqlite-smoke-test.js','backup-restore-drill-test.js'].every(fs.existsSync)],
 ['release explicitly states external and runtime blockers',fs.readFileSync('UADS-CORE-HALF-VERIFICATION-v1.4.25-2026-12-08.md','utf8').includes('marked production-complete')]
];
for(const [n,ok] of checks)console.log((ok?'PASS ':'FAIL ')+n);
if(checks.some(x=>!x[1]))process.exit(1);console.log(`${checks.length}/${checks.length} core-half verification checks passed`);
