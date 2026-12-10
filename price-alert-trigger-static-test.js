const fs=require('fs'),assert=require('assert');
const s=fs.readFileSync('server.js','utf8');
const route=s.slice(s.indexOf("app.put('/api/admin/products/:gb'"),s.indexOf('// Manual delivery failure'));
const create=s.slice(s.indexOf("app.post('/api/customer/price-alerts'"),s.indexOf("app.get('/api/customer/price-alerts'"));
const checks=[
 ['catalogue update selects active price alerts at or below the new price',/FROM price_alerts WHERE gb=\? AND active=1 AND target_price>=\?/.test(route)],
 ['qualifying price alerts create customer in-app notifications',/Your data price alert was reached/.test(route)&&/notify\(w.customer_id/.test(route)],
 ['price alerts are deactivated after notification to prevent repeats',/UPDATE price_alerts SET active=0 WHERE gb=\? AND active=1 AND target_price>=\?/.test(route)],
 ['admin update reports the number of price alerts notified',/priceAlertsNotified/.test(route)],
 ['new alert immediately checks the calculated customer price',/Number\(currentPrice\)<=target/.test(create)&&/customerPrice\(p.price\)/.test(create)],
 ['already-reached target creates an in-app notification',/Your data price alert is already reached/.test(create)&&/notify\(req.user.id/.test(create)],
 ['already-reached alert is closed to prevent duplicate notification',/UPDATE price_alerts SET active=0 WHERE customer_id=\? AND gb=\?/.test(create)],
 ['response distinguishes immediate trigger from waiting alert',/triggered:true/.test(create)&&/triggered:false/.test(create)]
];
for(const [n,ok] of checks){assert.ok(ok,n);console.log('PASS',n)}
console.log(`${checks.length}/${checks.length} price-alert trigger checks passed`);
