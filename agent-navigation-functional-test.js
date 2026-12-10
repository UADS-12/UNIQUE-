'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('public/agent-dashboard.html','utf8');
const nav=html.match(/<nav class="portal-nav"[\s\S]*?<\/nav>/)?.[0]||'';
const expected=['agent-overview','agent-sales','agent-customer-help','agent-wallet','agent-withdrawals','agent-storefront','agent-private-messages','agent-learning','agent-statements','agent-notifications','agent-announcements','agent-ai','agent-orders','agent-history','agent-prices','agent-flyer','agent-security','agent-refunds','agent-storefront-sharing'];
assert(nav,'Agent navigation exists');
for(const id of expected){assert(nav.includes('href="#'+id+'"'),'missing menu link '+id);assert(html.includes('id="'+id+'"'),'missing destination '+id)}
for(const href of ['/#dailyWordPopup','/play-games.html','/faq.html'])assert(nav.includes('href="'+href+'"'),'missing external destination '+href);
assert.equal((nav.match(/<a href=/g)||[]).length,22,'all 22 links must be direct');
assert(html.includes('class="agent-menu"')&&html.includes('agent-menu-icon')&&html.includes('agent-menu-panel'),'circular hamburger panel exists');
assert(html.includes("filterPortalNavigation(this, '.portal-nav')"),'search filters agent navigation');
assert(html.includes("document.querySelector('.agent-menu').open=false"),'selecting a destination closes the menu');
assert(html.includes('grid-template-columns:repeat(3,minmax(0,1fr))')&&html.includes('grid-template-columns:repeat(2,minmax(0,1fr))')&&html.includes('grid-template-columns:1fr'),'desktop/tablet/phone layouts exist');
console.log('PASS agent hamburger navigation: 22 destinations, all targets, search, close behavior and responsive layout');
