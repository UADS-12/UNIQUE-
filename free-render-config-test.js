const fs=require('node:fs');
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
const lock=JSON.parse(fs.readFileSync('package-lock.json','utf8'));
const guide=fs.readFileSync('FREE-RENDER-DEPLOYMENT-v1.4.10.md','utf8');
const checks=[
 ['release version is 1.4.19',pkg.version==='1.4.19'],
 ['lockfile matches release version',lock.version===pkg.version&&lock.packages[''].version===pkg.version],
 ['no Render Blueprint is present',!fs.existsSync('render.yaml')],
 ['guide explicitly retains the Free service',guide.includes('Free plan')],
 ['guide warns about ephemeral local storage',guide.includes('ephemeral')],
 ['guide forbids paid upgrades',guide.includes('Do not upgrade')],
 ['guide forbids deploying with real payments before storage is durable',guide.includes('Do not accept real customer payments')]
];
for(const [name,ok] of checks)console.log(`${ok?'PASS':'FAIL'} ${name}`);
if(checks.some(x=>!x[1]))process.exit(1);
console.log(`${checks.length}/${checks.length} free Render configuration checks passed.`);
