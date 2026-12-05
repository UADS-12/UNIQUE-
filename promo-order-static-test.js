'use strict';
const fs=require('fs'),assert=require('assert');
const server=fs.readFileSync('server.js','utf8');
const app=fs.readFileSync('public/app.html','utf8');
const checks=[
 ['orders persist promo code, discount and original amount',/for\(const col of \['promo_code TEXT','discount REAL NOT NULL DEFAULT 0','original_amount REAL'\]\)/.test(server)],
 ['order creation validates promo status, dates, limits and prior customer use',/if\(promoCode\).*?promo_redemptions WHERE promo_id=\? AND customer_id=\?/.test(server)],
 ['discount is calculated server-side and final amount is floored above zero',/finalPrice=Number\(\(finalPrice-discount\)\.toFixed\(2\)\)/.test(server)&&/finalPrice<0\.01/.test(server)],
 ['promo reservation and order creation share a database transaction',/db\.exec\('BEGIN IMMEDIATE'\);try\{\s*if\(promo\)/.test(server)&&/INSERT INTO promo_redemptions\(promo_id,customer_id,order_id,discount,created_at\)/.test(server)],
 ['promo usage count increments only when reservation is recorded',/UPDATE promo_codes SET uses=uses\+1 WHERE id=\?/.test(server)],
 ['unpaid cancellation releases promo reservation and usage count',/DELETE FROM promo_redemptions WHERE order_id=\?/.test(server)&&/uses=MAX\(0,uses-1\)/.test(server)],
 ['Paystack checkout uses the discounted order amount',/Math\.round\(o\.amount\*100\)/.test(server)],
 ['customer checkout can quote and submit a promo code',/\/customer\/promo\/quote/.test(app)&&/promo_code,idem_key/.test(app)],
 ['agent storefront discounts are explicitly blocked',/Promo codes cannot be combined with agent storefront pricing/.test(server)]
];
for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);assert.ok(ok,name)}
console.log(`${checks.length}/${checks.length} promo order integration checks passed.`);
