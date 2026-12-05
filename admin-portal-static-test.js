const fs=require('fs');
const s=fs.readFileSync(require('path').join(__dirname,'server.js'),'utf8');
const ui=fs.readFileSync(require('path').join(__dirname,'public','app.html'),'utf8');
let failed=0;
function ok(name,condition){console.log((condition?'PASS ':'FAIL ')+name);if(!condition)failed++;}
ok('public /admin route is not exposed',/app\.get\(['"]\/admin['"],\(req,res\)=>res\.status\(404\)/.test(s));
ok('private administrator path has a safe configurable default',/process\.env\.ADMIN_PORTAL_PATH\s*\|\|\s*['"]\/uads-owner-console['"]/.test(s));
ok('private path rejects malformed route values',s.includes('A-Za-z0-9_-')&&s.includes('{8,80}')&&s.includes('.test(candidate)')); 
ok('private route sets noindex and no-store headers',/app\.get\(ADMIN_PORTAL_PATH,[\s\S]{0,300}X-Robots-Tag[\s\S]{0,150}Cache-Control/.test(s));
ok('private route opens the shared app admin screen',/app\.get\(ADMIN_PORTAL_PATH,[\s\S]{0,400}res\.redirect\(302,'\/app\.html#admin'\)/.test(s));
ok('admin API login remains a separate server route',/app\.post\(['"]\/api\/admin\/login['"]/.test(s));
ok('admin login form submits credentials to the admin API helper',/api\('POST','\/admin\/login'/.test(ui));
ok('admin UI asks for authenticator code when server requires it',/if\(r\.j\.need_code\)\{[\s\S]{0,120}\$\('#codeBox'\)\.hidden=false/.test(ui));
process.exit(failed?1:0);
