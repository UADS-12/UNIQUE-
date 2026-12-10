'use strict';
const fs=require('fs'),assert=require('assert');
const server=fs.readFileSync('server.js','utf8');
const dash=fs.readFileSync('public/agent-dashboard.html','utf8');
const store=fs.readFileSync('public/agent-store.html','utf8');
const shops=fs.readFileSync('public/agents.html','utf8');
for(const [name,fn] of [
 ['public agent application endpoint exists',()=>assert(server.includes("app.post('/api/agent/apply'"))],
 ['agent application is rate limited',()=>assert(server.includes("app.post('/api/agent/apply',limit('agentapply'"))],
 ['agent login endpoint exists',()=>assert(server.includes("app.post('/api/agent/login'"))],
 ['agent login only accepts active accounts',()=>assert(server.includes("AND status='Active'"))],
 ['agent dashboard provides application action',()=>assert(dash.includes('Apply to become an agent'))],
 ['agent dashboard submits application to API',()=>assert(dash.includes("'/agent/apply'"))],
 ['agent self-registration explains immediate activation',()=>assert(dash.includes('No admin approval is required'))],
 ['agent self-registration automatically opens the new dashboard',()=>assert(dash.includes('Opening your agent dashboard')&&dash.includes('location.reload()'))],
 ['agent self-registration creates Active agent record immediately',()=>assert(server.includes("name,slug,phone,email,hash,'Active',at"))],
 ['agent self-registration creates default bundle prices',()=>assert(server.includes('SELECT gb,price,active FROM products'))],
 ['agent self-registration starts an authenticated agent session',()=>assert(server.includes("startSession(res,'agent',id)"))],
 ['admin agent application approval endpoints removed',()=>assert(!server.includes('/api/admin/agent-applications'))],
 ['agent application status checker removed',()=>assert(!dash.includes('Check application')&&!dash.includes('/agent/applications/status')&&!dash.includes('function checkApplication'))],
 ['agent dashboard submits credentials to agent login API',()=>assert(dash.includes("'/agent/login'"))],
 ['public agent storefront does not expose an agent login link',()=>assert(!store.includes('href="/agent-dashboard"')&&!store.includes('Agent Login'))],
 ['agent storefront lets customers buy without an account and still supports login',()=>assert(store.includes('guestBuy')&&store.includes('/guest/start')&&store.includes('customerLogin'))],
 ['agent directory links to storefronts',()=>assert(shops.includes('href="/agent/${encodeURIComponent'))],
 ['agent pages use the approved green/orange/pink palette',()=>{for(const x of [dash,store]){assert(x.includes('--green:#16834A'));assert(x.includes('--orange:#F28C28'));assert(x.includes('--pink:#D9468B'));}}],
 ['agent dashboard exposes all 22 destinations directly in the hamburger panel',()=>{const nav=dash.match(/<nav class="portal-nav"[\s\S]*?<\/nav>/)?.[0]||'';for(const h of ['Overview','My Sales','Customers','Earnings','Withdrawals','Storefront','Messages','Learning','Statements','Notifications','Announcements','EXCELLENT assistant','Recent Orders','Earnings History','Storefront Prices','Store Flyer','Account Security','Refund Status','Storefront Sharing','Daily Word of God','Play Zone','UADS Help Centre'])assert(nav.includes('>'+h+'</a>'));assert(!nav.includes('<summary>More</summary>'));assert(dash.includes('class="agent-menu"')&&dash.includes('agent-menu-panel')&&dash.includes('agent-menu-icon'));}],
 ['agent dashboard links to customer help without exposing private records',()=>{assert(dash.includes('Customer account records remain protected'));assert(dash.includes('href="/faq.html"'));}],
]){try{fn();console.log('PASS '+name)}catch(e){console.error('FAIL '+name+': '+e.message);process.exitCode=1}}
