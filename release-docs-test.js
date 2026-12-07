const fs=require('node:fs');
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
const lock=JSON.parse(fs.readFileSync('package-lock.json','utf8'));
const readme=fs.readFileSync('README.md','utf8');
const report=fs.readFileSync('IMPLEMENTATION-REPORT.md','utf8');
const audit=fs.readFileSync('UADS-FULL-AUDIT-REPORT.md','utf8');
const log=fs.readFileSync('UPGRADE-LOG.md','utf8');
const checks=[
 ['package version is 1.4.19',pkg.version==='1.4.19'],
 ['lockfile version matches package',lock.version===pkg.version&&lock.packages[''].version===pkg.version],
 ['README current package identifies v1.4.19',readme.includes('**Current package:** v1.4.19')],
 ['implementation report identifies v1.4.19',report.includes('(v1.4.19)')],
 ['full audit is included',audit.includes('UADS Full Project Audit')],
 ['upgrade log records v1.4.19',log.startsWith('## v1.4.19 — source release and documentation alignment')],
 ['13-hour refund policy is explicit',/after 13 hours/.test(readme)&&/13-hour automatic refund policy/.test(audit)],
 ['release does not claim production deployment',audit.includes('NOT CLEARED')&&audit.includes('not verified')]
];
for(const [name,ok] of checks)console.log(`${ok?'PASS':'FAIL'} ${name}`);
if(checks.some(x=>!x[1]))process.exit(1);
console.log(`${checks.length}/${checks.length} release documentation checks passed.`);
