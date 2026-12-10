const fs=require('node:fs');
const p=' .github/workflows/uads-ci.yml'.trim();
const s=fs.readFileSync(p,'utf8');
const checks=[
 ['workflow runs on push and pull requests',s.includes('  push:')&&s.includes('  pull_request:')],
 ['workflow uses read-only repository permissions',s.includes('permissions:\n  contents: read')],
 ['workflow pins Node 22.16.0',s.includes("node-version: '22.16.0'")],
 ['workflow installs from the committed lockfile',s.includes('npm ci --no-audit --no-fund')],
 ['workflow checks API readiness before full suite',s.includes('npm run test:api-readiness')&&s.includes('npm test')],
 ['workflow has bounded execution time',s.includes('timeout-minutes: 20')],
 ['workflow does not require payment secrets',!s.includes('PAYSTACK_SECRET_KEY')&&!s.includes('BANK_PASSWORD')]
];
for(const [n,ok] of checks)console.log(`${ok?'PASS':'FAIL'} ${n}`);
if(checks.some(x=>!x[1]))process.exit(1);
console.log(`${checks.length}/${checks.length} CI workflow checks passed.`);
