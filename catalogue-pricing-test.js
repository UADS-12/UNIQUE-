const fs=require('node:fs');
const assert=require('node:assert/strict');
const server=fs.readFileSync('server.js','utf8');
const ui=fs.readFileSync('public/app.html','utf8');
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
const pricing=require('./catalogue-pricing');
assert.equal(pricing.calculateCustomerPrice(8,{mode:'percentage',markupPercent:20}),9.6,'20% markup on GH₵8 must be GH₵9.60');
assert.equal(pricing.calculateCustomerPrice(8,{mode:'normal',markupPercent:20}),8,'Normal mode must preserve the fixed price');
assert.equal(pricing.calculateCustomerPrice(8.005,{mode:'percentage',markupPercent:0}),8.01,'prices must round to two decimals');
assert.equal(pricing.calculateCustomerPrice(null,{mode:'percentage',markupPercent:20}),null,'missing base prices remain unavailable');
assert.equal(pricing.normalizePricingSettings({mode:'percentage',markupPercent:999}).markupPercent,500,'markup must be capped at 500%');
console.log('PASS pure pricing calculations, rounding, null handling and markup bounds');
const checks=[
 ['pricing settings persist in the database',server.includes("key='catalogue_pricing'")&&server.includes('savePricing=')],
 ['normal and percentage modes are validated',server.includes("!['normal','percentage'].includes(mode)")],
 ['markup is bounded and rounded',server.includes('markup<0||markup>500')&&server.includes('markupPercent:Number(markup.toFixed(2))')],
 ['percentage price uses base price plus markup',server.includes('cataloguePricing.calculateCustomerPrice(base,readPricing())')&&fs.existsSync('catalogue-pricing.js')],
 ['normal mode preserves the entered price',pricing.calculateCustomerPrice(8,{mode:'normal'})===8],
 ['public catalogue returns calculated customer prices',server.includes("app.get('/api/products'")&&server.includes('price:customerPrice(p.base_price)')],
 ['new customer orders snapshot base and final selling prices',server.includes('base_price,selling_price,agent_earning')&&server.includes('p.price,orderPrice,agent?Math.max(0,Number(orderPrice)-Number(p.price)):0')],
 ['pricing changes do not rewrite existing orders',!server.includes('UPDATE orders SET amount=')&&server.includes('Existing orders retain their recorded amounts.')],
 ['administrator can save pricing settings',server.includes("app.patch('/api/admin/pricing-settings'")&&ui.includes('saveCataloguePricing()')],
 ['admin UI offers both methods and explains the calculation',ui.includes('Normal Price — enter a fixed price')&&ui.includes('Percentage Markup — calculate from base price')&&ui.includes('GH₵8.00 base price + 20% = GH₵9.60')],
 ['price alerts and promo quotes use calculated customer prices',server.includes('const currentPrice=customerPrice(p.price)')&&server.includes('publicPrice=customerPrice(x.price)')],
 ['pricing regression test is registered',pkg.scripts['test:static'].includes('catalogue-pricing-test.js')]
];
for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);assert.ok(ok,name)}
console.log(`PASS ${checks.length}/${checks.length} catalogue pricing checks`);
