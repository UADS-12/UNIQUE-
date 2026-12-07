const fs=require('node:fs');
const app=fs.readFileSync('public/app.html','utf8');
const agent=fs.readFileSync('public/agent-dashboard.html','utf8');
const home=fs.readFileSync('public/index.html','utf8');
const store=fs.readFileSync('public/agent-store.html','utf8');
const checks=[
 ['administrator portal has exactly three grouped sections',()=>{const nav=app.match(/<nav class="admin-nav"[\s\S]*?<\/nav>/)?.[0]||'';if(!nav)throw Error('admin nav missing');if((nav.match(/<details/g)||[]).length!==3)throw Error('expected 3 admin groups');for(const x of ['Business &amp; Platform Management','Orders &amp; Financial Management','Support, Security &amp; System Management'])if(!nav.includes(x))throw Error('missing '+x)}],
 ['administrator grouped navigation preserves all 23 section destinations',()=>{const nav=app.match(/<nav class="admin-nav"[\s\S]*?<\/nav>/)?.[0]||'';const count=(nav.match(/href="#admin-/g)||[]).length;if(count!==23)throw Error('found '+count+' admin destinations, expected 23')}],
 ['agent portal has exactly three grouped sections',()=>{const nav=agent.match(/<nav class="portal-nav"[\s\S]*?<\/nav>/)?.[0]||'';if(!nav)throw Error('agent nav missing');if((nav.match(/<details/g)||[]).length!==3)throw Error('expected 3 agent groups');for(const x of ['My Storefront &amp; Products','Sales &amp; Earnings','Customers &amp; Support'])if(!nav.includes(x))throw Error('missing '+x)}],
 ['agent portal navigation has working in-page destinations',()=>{for(const id of ['agent-storefront','agent-sales','agent-orders','agent-wallet','agent-history','agent-flyer','agent-prices','agent-customer-help'])if(!agent.includes('id="'+id+'"'))throw Error('missing target '+id)}],
 ['agent customer help does not imply agent access to private records',()=>{if(!agent.includes('Customer account records remain protected'))throw Error('privacy note missing');if(!agent.includes('Do not ask customers for passwords or Mobile Money PINs'))throw Error('safety note missing')}],
 ['public catalogue bundle cards have decorative styling',()=>{if(!home.includes('.card.bundle-card')||!home.includes('.network-chip'))throw Error('decorated card styles missing')}],
 ['agent storefront cards have matching decorative styling',()=>{if(!store.includes('.bundle-network')||!store.includes('bundle-price'))throw Error('agent card styling missing')}],
];
let failed=0;for(const [name,fn] of checks){try{fn();console.log('PASS '+name)}catch(e){failed++;console.log('FAIL '+name+': '+e.message)}}
console.log(`${checks.length-failed}/${checks.length} portal navigation checks passed.`);if(failed)process.exit(1);
