const fs=require('fs');
const app=fs.readFileSync('public/app.html','utf8');
const agent=fs.readFileSync('public/agent-dashboard.html','utf8');
let pass=0,fail=0;function check(v,n){console.log(`${v?'PASS':'FAIL'} ${n}`);v?pass++:fail++}
const nav=app.match(/<nav class="admin-nav"[\s\S]*?<\/nav>/)?.[0]||'';
const agentNav=agent.match(/<nav class="portal-nav"[\s\S]*?<\/nav>/)?.[0]||'';
const requiredAdmin=['admin-summary','admin-growth','admin-setup','admin-prices','admin-reselling','admin-agents','admin-customers','admin-suppliers','admin-settings','admin-orders','admin-analytics','admin-payments','admin-refunds','admin-auto-refunds','admin-agent-withdrawals','admin-finance','admin-support','admin-disputes','admin-ai','admin-announce','admin-backups','admin-health','admin-extras','admin-two-step','admin-password','admin-profit-report','admin-export','admin-activity'];
const requiredAgent=['agent-storefront','agent-prices','agent-sales','agent-orders','agent-wallet','agent-history','agent-statements','agent-learning','agent-flyer','agent-customer-help','agent-private-messages','agent-security'];
check(['Overview','Orders','Customers','Agents','Finance','Suppliers','Support','Reports','Settings'].every(label=>nav.includes('>'+label+'</a>')),'admin dashboard exposes the nine requested primary navigation destinations');
check(requiredAdmin.every(id=>nav.includes(`href="#${id}"`)),'admin menu links to all existing business, finance, security and report sections');
check(requiredAdmin.filter(id=>!['admin-two-step','admin-password','admin-profit-report','admin-export','admin-activity'].includes(id)).every(id=>app.includes(`id="${id}"`)||app.includes(`sec.id='${id}'`)),'admin main navigation destinations exist in source');
check(['admin-two-step','admin-password','admin-profit-report','admin-finance','admin-export','admin-activity'].every(id=>app.includes(`id="${id}"`)),'admin security and reporting sub-sections have direct anchor destinations');
check(['Overview','My Sales','Customers','Earnings','Withdrawals','Storefront','Messages','Learning','Statements'].every(label=>agentNav.includes('>'+label+'</a>')),'agent dashboard exposes the nine requested primary navigation destinations');
check(requiredAgent.every(id=>agentNav.includes(`href="#${id}"`)),'agent menu links to storefront, sales, earnings, statements, learning, support and account security');
check(['agent-statements','agent-learning','agent-security','agent-withdrawals','agent-overview'].every(id=>agent.includes(`id="${id}"`)),'agent overview, withdrawals, statements, lessons and security destinations exist');
console.log(`Dashboard navigation checks: ${pass} PASS, ${fail} FAIL`);process.exitCode=fail?1:0;
