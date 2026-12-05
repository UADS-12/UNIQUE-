const fs=require('node:fs');
const source=fs.readFileSync('server.js','utf8');
const checks=[
 ['administrator role is loaded from the database',/SELECT id,email,role FROM admins WHERE id=\?/.test(source)],
 ['unknown administrator roles fail closed',/if\(kind==='admin'&&req\.user\.role!=='owner'\)return res\.status\(403\)/.test(source)],
 ['role gate runs inside authenticated middleware',source.indexOf("if(kind==='admin'&&req.user.role!=='owner')")>source.indexOf('const auth=kind=>')],
 ['bootstrap owner role remains explicit',/ADMIN_EMAIL\.toLowerCase\(\),bcrypt\.hashSync\(process\.env\.ADMIN_PASSWORD,10\),'owner'/.test(source)],
 ['gate documents incomplete permission matrix',source.includes('until the complete least-privilege permission matrix is implemented and runtime-tested')]
];
for(const [name,ok] of checks)console.log(`${ok?'PASS':'FAIL'} ${name}`);
if(checks.some(x=>!x[1]))process.exit(1);
console.log(`${checks.length}/${checks.length} administrator role-gate checks passed.`);
