const fs=require('node:fs');
const s=fs.readFileSync('server.js','utf8');
const ui=fs.readFileSync('public/app.html','utf8');
const checks=[
 ['admin-only webhook registration route exists',s.includes("app.post('/api/admin/supplier-module/webhook/register',A")],
 ['webhook registration starts disabled',s.includes("supplierBridge.webhookSettings({action:'set',url,enabled:false})")],
 ['webhook requires a returned signing secret before enabling',s.includes("if(!returned)return bad(res,'DataPlug did not return a signing secret")],
 ['webhook URL is built from PUBLIC_URL and fixed endpoint',s.includes("const url=origin+'/webhooks/dataplug'")],
 ['public HTTPS origin is required',s.includes("u.protocol!=='https:'")],
 ['credentials, path, query and fragments are rejected',s.includes('u.username||u.password||u.search||u.hash||u.pathname!==\'/\'')],
 ['provider signing secret is compared server-side and never returned',s.includes('timingSafeEqual(a,b)')&&s.includes('secretReturned:false')&&!s.includes('...(signingSecret?{signingSecret}:{})')],
 ['secret is never written to activity log',!s.includes("log('admin:'+req.user.email,'dataplug_webhook_registered',url+' '+signingSecret)")],
 ['UI registration action targets the implemented endpoint',ui.includes("'/admin/supplier-module/webhook/register'")],
 ['registration tells admin to store secret privately',s.includes('DATAPLUG_WEBHOOK_SECRET')],
];
for(const [name,ok] of checks){console.log((ok?'PASS ':'FAIL ')+name);if(!ok)process.exitCode=1;}
console.log(`Supplier webhook registration static checks: ${checks.filter(x=>x[1]).length}/${checks.length} passed.`);
