process.env.DB_FILE=require('path').join(require('os').tmpdir(),'uads-route-order-test.sqlite');process.env.ADMIN_EMAIL='boss@uads.test';process.env.ADMIN_PASSWORD='Passw0rdOne';
const fs=require('fs');try{fs.unlinkSync(process.env.DB_FILE)}catch{}
const app=require('./server.js');
const srv=app.listen(0,async()=>{const base='http://127.0.0.1:'+srv.address().port;
let fails=0;const ok=(n,c)=>{if(!c)fails++;console.log((c?'PASS ':'FAIL ')+n)};
const get=async u=>(await fetch(base+u,{headers:{'x-requested-with':'uads'}})).status;
// Routes registered late in server.js must stay reachable: 401 means "exists, login needed"; 404 means unreachable.
ok('public status route is reachable',await get('/api/public/status')===200);
for(const u of ['/api/admin/growth/winback','/api/admin/growth/sales-by-hour','/api/admin/growth/campaign-templates','/api/agent/lessons','/api/agent/statements','/api/agent/notifications'])
  ok(u+' is reachable (needs login, not 404)',await get(u)===401);
ok('unknown API path still returns 404',await get('/api/does-not-exist')===404);
const html=fs.readFileSync('public/app.html','utf8');
ok('finance summary reads the field the server sends',html.includes('j.supplier_costs_recorded')&&!html.includes('j.wholesale_cost_entered'));
ok('date formatter is safe for empty and text values',html.includes("fd=d=>{if(d===null||d===undefined||d==='')return '—'"));
srv.close();process.exit(fails?1:0)});
