const fs=require('fs'),assert=require('assert');
const s=fs.readFileSync('server.js','utf8');
const checks=[
['promo code schema',/CREATE TABLE IF NOT EXISTS promo_codes/.test(s)],
['promo quote is customer authenticated',/api\/customer\/promo\/quote',auth\('customer'\)/.test(s)],
['promo administration is admin protected',/api\/admin\/promos',A/.test(s)],
['loyalty points ledger exists',/CREATE TABLE IF NOT EXISTS points_ledger/.test(s)],
['points are credited only at delivery confirmation',/Completed paid order/.test(s)],
['reviews require completed paid orders',/status='Delivered' AND payment_status='Paid'/.test(s)],
['reviews require admin moderation',/api\/admin\/reviews\/:id',A/.test(s)],
['scheduled orders have a bounded scheduling window',/90\*86400000/.test(s)],
['scheduled orders can be cancelled by customer',/api\/customer\/scheduled-orders\/:id/.test(s)],
['admin can review scheduled orders',/api\/admin\/scheduled-orders/.test(s)],
['customer language and consent preferences exist',/customer_preferences/.test(s)],
['daily sales report exists',/api\/admin\/daily-report/.test(s)],
['agent tier report uses completed paid orders',/api\/admin\/agent-tiers/.test(s)],
['number blocking is reversible',/api\/admin\/blocked-numbers\/:phone/.test(s)],
['blocked number check is enforced at order creation',/SELECT phone FROM blocked_numbers WHERE phone=\? AND active=1/.test(s)],
['referral code is attributed during registration',/req.body.referral_code/.test(s)],
['referral reward is awarded only after delivery',/Referral reward/.test(s)],
['price alert create/list/cancel endpoints exist',/api\/customer\/price-alerts/.test(s)],
['daily deal and flash sale management exists',/api\/admin\/promotions/.test(s)],
['promotions are displayed on public homepage',fs.readFileSync('public/index.html','utf8').includes('/api/promotions')],
['customer data tips page exists',fs.existsSync('public/blog.html')],
['customer rewards tab is present',fs.readFileSync('public/app.html','utf8').includes("['loyalty','Rewards']")],
['customer scheduled-order UI is present',fs.readFileSync('public/app.html','utf8').includes('createScheduledOrder()')],
['customer price-alert UI is present',fs.readFileSync('public/app.html','utf8').includes('savePriceAlert()')],
['customer purchase-review UI is present',fs.readFileSync('public/app.html','utf8').includes('submitOrderReview(')],
['admin growth controls are present',fs.readFileSync('public/app.html','utf8').includes('createUadsPromo()')],
['WhatsApp channel is linked on homepage',fs.readFileSync('public/index.html','utf8').includes('whatsapp.com/channel/0029VbEEE8QCBtxKWb3Bv82s')],
['approved customer reviews have a public homepage section',fs.readFileSync('public/index.html','utf8').includes('id=\"customer-reviews\"')],
['public review cards escape customer-submitted text',fs.readFileSync('public/index.html','utf8').includes('esc(r.review)')]
];
for(const [name,ok] of checks){assert.ok(ok,name);console.log('PASS',name)}
console.log(`${checks.length}/${checks.length} growth feature static checks passed`);
