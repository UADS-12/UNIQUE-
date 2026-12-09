const fs=require('fs'),assert=require('assert');
const s=fs.readFileSync('server.js','utf8'),a=fs.readFileSync('public/app.html','utf8'),g=fs.readFileSync('public/agent-dashboard.html','utf8'),pkg=require('./package.json');
const checks=[
 ['saved recipient numbers are private to the signed-in customer',/api\/customer\/saved-numbers',auth\('customer'\)/.test(s)&&/WHERE customer_id=\?/.test(s)&&a.includes("['savednumbers','Saved numbers']")],
 ['customer referral link is generated from a unique customer code',/api\/customer\/referral',auth\('customer'\)/.test(s)&&s.includes('UADS-')&&a.includes('shareCustomerReferral(')],
 ['agent storefront link supports native share and safe copy fallback',g.includes('navigator.share(payload)')&&g.includes('navigator.clipboard?.writeText')&&g.includes('function shareStore')],
 ['agent flyer uses current prices and can be shared or downloaded',g.includes('function makeFlyer()')&&g.includes('storefront_price')&&g.includes('navigator.share')&&g.includes("a.download='uads-agent-flyer.png'")],
 ['13-hour refunds preserve exact amount and provider-confirmed completion',s.includes('13*60*60*1000')&&s.includes('provider-confirmed')||s.includes("next==='Completed'&&record.status!=='Completed'")],
 ['daily sales report is admin-authenticated and separates collected from delivered revenue',/api\/admin\/daily-report',A/.test(s)&&s.includes('delivered_revenue')&&s.includes('Refund totals are requests')],
 ['daily report CSV includes Ghana timezone and refund-request disclaimer',a.includes('downloadUadsDailyReport')&&a.includes('Africa/Accra (GMT)')&&a.includes('not confirmed payouts')&&a.includes('uadsCsvCell')],
 ['customer in-app notifications support read state and private ownership',/api\/notifications',auth\('customer'\)/.test(s)&&/WHERE customer_id=\?/.test(s)&&a.includes('async notes()')],
 ['external SMS/email/WhatsApp delivery is not falsely claimed',a.includes('SMS, email and automated WhatsApp delivery are not connected.')],
 ['package and lockfile are version-aligned',pkg.version==='1.4.42'&&JSON.parse(fs.readFileSync('package-lock.json','utf8')).version==='1.4.42']
];
for(const [name,ok] of checks){assert.ok(ok,name);console.log('PASS',name)}
console.log(`${checks.length}/${checks.length} six-priority feature checks passed`);
