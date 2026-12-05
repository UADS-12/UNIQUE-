const fs=require('fs'),path=require('path'),assert=require('assert');
const root=__dirname,html=fs.readFileSync(path.join(root,'public','index.html'),'utf8'),server=fs.readFileSync(path.join(root,'server.js'),'utf8'),app=fs.readFileSync(path.join(root,'public','app.html'),'utf8'),game=fs.readFileSync(path.join(root,'public','play-games.html'),'utf8');
const checks=[
 ['public homepage has full UADS business name',html.includes('UNIQUE AND AUTHORISED DATA SHOP')],
 ['public homepage has no admin login link or portal path',!/(\/admin|#admin|owner-console|administrator login)/i.test(html)],
 ['public homepage has no demo wallet or placeholder finance controls',!/(demo only|wallet balance|top-up choice|add demo product)/i.test(html)],
 ['public catalogue loads active server products',html.includes("fetch('/api/products'")&&html.includes('p.available')],
 ['public announcements load from server',html.includes("fetch('/api/announcements'")],
 ['public order tracking uses the public tracking endpoint',html.includes("fetch('/api/track'") && html.includes('trackLast4')],
 ['customer actions link to authenticated customer app',html.includes('/app.html#login')],
 ['agent registration and dashboard are linked',html.includes('/agent-dashboard#apply')&&html.includes('/agent-dashboard')],
 ['exact Play and Learn Games page is linked',html.includes('/play-games.html')&&game.includes('Play and Learn Games')],
 ['phone verification limitation is disclosed',html.includes('does not verify SIM activity or network eligibility')],
 ['dynamic text is HTML-escaped',html.includes('const esc=')&&html.includes('replace(/[&<>')],
 ['admin entry path is configurable and not linked publicly',server.includes('process.env.ADMIN_PORTAL_PATH')&&server.includes('app.get(ADMIN_PORTAL_PATH')],
 ['legacy public /admin route is disabled',server.includes("app.get('/admin',(req,res)=>res.status(404)")],
 ['admin API actions require admin authentication',server.includes("const A=auth('admin')")],
 ['shared app is noindex and not cached',server.includes("X-Robots-Tag':'noindex, nofollow, noarchive")&&server.includes("Cache-Control':'no-store, private")],
 ['customer and admin sessions use HttpOnly cookies',server.includes('HttpOnly; SameSite=Strict')],
];
let failed=0;for(const [name,ok] of checks){console.log((ok?'PASS ':'FAIL ')+name);if(!ok)failed++;}
console.log(`${checks.length-failed}/${checks.length} homepage/privacy checks passed.`);if(failed)process.exit(1);
