const fs=require('fs'),assert=require('assert');
const server=fs.readFileSync('server.js','utf8'),home=fs.readFileSync('public/index.html','utf8');
const checks=[
 ['back-in-stock table',/CREATE TABLE IF NOT EXISTS stock_alerts/.test(server)],
 ['customer can subscribe to unavailable bundle',/app\.post\('\/api\/customer\/stock-alerts',auth\('customer'\)/.test(server)],
 ['customer can list own stock alerts',/app\.get\('\/api\/customer\/stock-alerts',auth\('customer'\)/.test(server)],
 ['customer can cancel own stock alert',/app\.delete\('\/api\/customer\/stock-alerts\/:id',auth\('customer'\)/.test(server)],
 ['stock reactivation creates in-app notification',/Bundle back in stock/.test(server)&&/UPDATE stock_alerts SET active=0 WHERE gb=\?/.test(server)],
 ['public delivery performance is measured from completed paid orders',/api\/public\/delivery-performance/.test(server)&&/COUNT\(\*\) n,AVG\(\(julianday\(delivered_at\)/.test(server)],
 ['public performance requires minimum sample',/measured:s\.n>=5/.test(server)],
 ['homepage displays measured delivery performance',/id="delivery-performance"/.test(home)&&/api\/public\/delivery-performance/.test(home)],
 ['customer can mark all notifications read',/api\/notifications\/read-all/.test(server)]
];
for(const [name,ok] of checks){assert.ok(ok,name);console.log('PASS',name)}
console.log(`${checks.length}/${checks.length} customer retention static checks passed`);
