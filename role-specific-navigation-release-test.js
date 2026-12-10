'use strict';
const fs=require('node:fs');
const home=fs.readFileSync('public/index.html','utf8');
const account=fs.readFileSync('public/app.html','utf8');
const agent=fs.readFileSync('public/agent-dashboard.html','utf8');
const pkg=require('./package.json');
const adminNav=account.match(/<nav class="admin-nav"[\s\S]*?<\/nav>/)?.[0]||'';
const agentNav=agent.match(/<nav class="portal-nav"[\s\S]*?<\/nav>/)?.[0]||'';
const customerNav=home.match(/<nav class="links customer-primary-nav"[\s\S]*?<\/nav>/)?.[0]||'';
const accountNav=account.match(/<nav class="customer-nav"[\s\S]*?<\/nav>/)?.[0]||'';
const checks=[
 ['customer homepage has six primary destinations',['Home','Buy Data','Track','Account','News','Help'].every(x=>customerNav.includes('>'+x+'</a>'))],
 ['customer account area has the same six destinations',['Home','Buy Data','Track','Account','News','Help'].every(x=>accountNav.includes('>'+x+'</a>'))],
 ['agent dashboard has nine primary destinations',['Overview','My Sales','Customers','Earnings','Withdrawals','Storefront','Messages','Learning','Statements'].every(x=>agentNav.includes('>'+x+'</a>'))],
 ['administrator dashboard has nine primary destinations',['Overview','Orders','Customers','Agents','Finance','Suppliers','Support','Reports','Settings'].every(x=>adminNav.includes('>'+x+'</a>'))],
 ['administrator menu exposes all 31 destinations as direct links',!adminNav.includes('<summary>More</summary>')&&(adminNav.match(/<a href=/g)||[]).length===31],
 ['agent hamburger menu exposes all 22 destinations as direct links',!agentNav.includes('<summary>More</summary>')&&(agentNav.match(/<a href=/g)||[]).length===22&&['agent-orders','agent-history','agent-prices','agent-flyer','agent-security','agent-notifications','agent-announcements','agent-ai','agent-refunds','agent-storefront-sharing'].every(x=>agentNav.includes('href="#'+x+'"'))],
 ['agent hamburger menu has circular icon, searchable panel and close-on-selection',agent.includes('class="agent-menu"')&&agent.includes('agent-menu-icon')&&agent.includes('agent-menu-panel')&&agent.includes("document.querySelector('.agent-menu').open=false")],
 ['agent withdrawal destination exists',agent.includes('id="agent-withdrawals"')],
 ['agent private messages, lessons and statements remain wired',agent.includes('id="agent-private-messages"')&&agent.includes('id="agent-learning"')&&agent.includes('id="agent-statements"')],
 ['customer and agent menus do not expose administrator section destinations',!customerNav.includes('admin-')&&!agentNav.includes('admin-')],
 ['release version and navigation tests are wired',pkg.version==='1.4.69'&&pkg.scripts['test:static'].includes('role-specific-navigation-release-test.js')]
];
let fail=0;for(const [name,ok] of checks){console.log((ok?'PASS ':'FAIL ')+name);if(!ok)fail++}
console.log(`Role-specific navigation release checks: ${checks.length-fail}/${checks.length} PASS`);process.exitCode=fail?1:0;
