const fs=require('node:fs');
const index=fs.readFileSync('public/index.html','utf8');
const app=fs.readFileSync('public/app.html','utf8');
const server=fs.readFileSync('server.js','utf8');
const checks=[
 ['public homepage contains no admin URL',!index.includes('/app.html#admin')],
 ['public homepage contains no Super Admin demo section',!index.includes('Super Admin')],
 ['public homepage contains no owner catalogue demo section',!index.includes('OWNER CATALOGUE CONTROL')],
 ['public homepage contains no Admin navigation label',!/>\s*Admin\s*</i.test(index)],
 ['shared app page is marked noindex',/name=["']robots["'] content=["']noindex, nofollow, noarchive["']/.test(app)],
 ['server sends no-store and X-Robots headers for app page',server.includes("'X-Robots-Tag':'noindex, nofollow, noarchive','Cache-Control':'no-store, private'")],
 ['admin API login exists',server.includes("app.post('/api/admin/login'")],
 ['admin API middleware enforces authenticated admin sessions',server.includes("const A=auth('admin')")],
 ['public /admin shortcut does not redirect to admin login',server.includes("app.get('/admin',(req,res)=>res.status(404).send('Not found.'))")],
];
let failed=0;for(const [name,ok] of checks){console.log((ok?'PASS ':'FAIL ')+name);if(!ok)failed++;}
console.log(`${checks.length-failed}/${checks.length} privacy checks passed.`);if(failed)process.exit(1);
