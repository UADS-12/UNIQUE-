const fs=require('fs');
const app=fs.readFileSync('public/app.html','utf8');
let pass=0,fail=0;function check(v,n){console.log(`${v?'PASS':'FAIL'} ${n}`);v?pass++:fail++}
const nav=app.match(/<nav class="admin-nav"[\s\S]*?<\/nav>/)?.[0]||'';
const links=[...nav.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)];
const required=['Overview','Orders','Customers','Agents','Finance','Suppliers','Support','Reports','Settings','Setup checklist &amp; CSV import','Bundles &amp; prices','Reselling &amp; wholesale costs','Payments','Refund requests','Automatic refunds','Agent withdrawals','Private messages','Delivery disputes','AI Assistant','Growth tools','Announcements','Daily Word of God','Play Zone, Learning &amp; Website Content','Database backups','System health','Security &amp; reports overview','Two-step login','Change admin password','Net profit report','Export orders (CSV)','Recent activity'];
check(app.includes('<details class="admin-menu">')&&app.includes('aria-label="Open administrator menu"'),'admin page has an accessible circular hamburger menu');
check((app.match(/class="admin-menu-icon"/g)||[]).length===1&&(app.match(/<i><\/i>/g)||[]).length===3,'hamburger icon contains exactly three horizontal lines');
check(app.includes('class="admin-menu-panel"')&&app.includes('id="adminNavSearch"'),'menu opens a scrollable panel with section search');
check(links.length>=30&&required.every(x=>nav.includes('>'+x+'</a>')),'menu exposes the full set of 31 admin destinations directly, without hiding them under More');
check(links.filter(m=>m[1].startsWith('#')).every(m=>new RegExp('id=["\\\']'+m[1].slice(1)+'["\\\']').test(app)),'every in-page menu link has a matching section or feature anchor');
check(links.some(m=>m[1]==='/admin-content.html'),'Play Zone and website content link opens its separate admin content page');
check(app.includes('onclick="if(event.target.closest(\'a\'))document.querySelector(\'.admin-menu\').open=false"')&&app.includes("if(h.startsWith('admin-'))"),'choosing a section closes the menu and existing hash navigation scrolls to the target');
check(app.includes('function filterPortalNavigation(input,selector)')&&app.includes("filterPortalNavigation(this, '.admin-nav')"),'search filters the complete direct-link menu');
console.log(`Admin hamburger navigation checks: ${pass} PASS, ${fail} FAIL`);process.exitCode=fail?1:0;
