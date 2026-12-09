const fs=require('node:fs');
const app=fs.readFileSync('public/app.html','utf8');
const agent=fs.readFileSync('public/agent-dashboard.html','utf8');
const home=fs.readFileSync('public/index.html','utf8');
const store=fs.readFileSync('public/agent-store.html','utf8');
const checks=[
 ['administrator portal has the nine requested primary destinations',()=>{const nav=app.match(/<nav class="admin-nav"[\s\S]*?<\/nav>/)?.[0]||'';if(!nav)throw Error('admin nav missing');for(const x of ['Overview','Orders','Customers','Agents','Finance','Suppliers','Support','Reports','Settings'])if(!nav.includes('>'+x+'</a>'))throw Error('missing '+x);if(!nav.includes('<summary>More</summary>'))throw Error('secondary admin sections must be under More')}],
 ['administrator grouped navigation preserves all 31 section destinations',()=>{const nav=app.match(/<nav class="admin-nav"[\s\S]*?<\/nav>/)?.[0]||'';const count=(nav.match(/href="#admin-/g)||[]).length;if(count!==31)throw Error('found '+count+' admin destinations, expected 31')}],
 ['agent portal has all nine role-specific primary destinations',()=>{const nav=agent.match(/<nav class="portal-nav"[\s\S]*?<\/nav>/)?.[0]||'';if(!nav)throw Error('agent nav missing');for(const x of ['Overview','My Sales','Customers','Earnings','Withdrawals','Storefront','Messages','Learning','Statements'])if(!nav.includes('>'+x+'</a>'))throw Error('missing '+x);if(!nav.includes('<summary>More</summary>'))throw Error('secondary links must be grouped under More')}],
 ['agent portal navigation has working in-page destinations',()=>{for(const id of ['agent-storefront','agent-sales','agent-orders','agent-wallet','agent-history','agent-flyer','agent-prices','agent-customer-help'])if(!agent.includes('id="'+id+'"'))throw Error('missing target '+id)}],
 ['agent customer help does not imply agent access to private records',()=>{if(!agent.includes('Customer account records remain protected'))throw Error('privacy note missing');if(!agent.includes('Do not ask customers for passwords or Mobile Money PINs'))throw Error('safety note missing')}],
 ['public catalogue bundle cards have decorative styling',()=>{if(!home.includes('.card.bundle-card')||!home.includes('.network-chip'))throw Error('decorated card styles missing')}],
 ['agent storefront cards have matching decorative styling',()=>{if(!store.includes('.bundle-network')||!store.includes('bundle-price'))throw Error('agent card styling missing')}],
];
let failed=0;for(const [name,fn] of checks){try{fn();console.log('PASS '+name)}catch(e){failed++;console.log('FAIL '+name+': '+e.message)}}
console.log(`${checks.length-failed}/${checks.length} portal navigation checks passed.`);if(failed)process.exit(1);
