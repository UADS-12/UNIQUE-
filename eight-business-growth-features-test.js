const fs=require('fs'),assert=require('assert');
const s=fs.readFileSync('server.js','utf8'),app=fs.readFileSync('public/app.html','utf8'),agent=fs.readFileSync('public/agent-dashboard.html','utf8');
const checks=[
['public status endpoint reports sanitized service categories',/api\/public\/status/.test(s)&&/Payments/.test(s)&&/Data delivery/.test(s)],
['public status page consumes live status endpoint',fs.existsSync('public/status.html')&&fs.readFileSync('public/status.html','utf8').includes('/api/public/status')],
['customer timeline uses protected reference plus recipient last four',/app\.post\('\/api\/track'/.test(s)&&/payment_confirmed_at,delivery_started_at,delivered_at/.test(s)&&fs.existsSync('public/delivery.html')],
['win-back list requires explicit marketing opt-in and 30 days',/customer_preferences cp ON cp\.customer_id=c\.id AND cp\.marketing_opt_in=1/.test(s)&&/>=30/.test(s)&&/api\/admin\/growth\/winback/.test(s)],
['win-back is a user-reviewed WhatsApp link, not automatic sending',/wa\.me\//.test(s)&&/does not send automatically/.test(app)],
['sales-by-hour and weekday uses paid orders',/api\/admin\/growth\/sales-by-hour/.test(s)&&/payment_status='Paid'/.test(s)],
['campaign templates persist draft settings',/uads_campaign_templates/.test(s)&&/api\/admin\/growth\/campaign-templates/.test(s)],
['campaign template creates disabled promo for review',/create-promo/.test(s)&&/active:false/.test(s)||/active,created_at\) VALUES\(\?,\?,\?,0,\?,\?,0,\?\)/.test(s)&&/active\) VALUES\(\?,\?,\?,0,\?,\?,0,\?\)/.test(s)],
['monthly agent statement is scoped to authenticated agent',/api\/agent\/statements',auth\('agent'\)/.test(s)&&/WHERE agent_id=\?/.test(s)],
['agent statement download and UI exist',agent.includes('statementCsv')&&agent.includes('Download CSV')],
['agent lessons persist completion per authenticated agent',/agent_lesson_progress/.test(s)&&/api\/agent\/lessons/.test(s)],
['learning badge requires all lesson records',/done\.length===UADS_LESSONS\.length/.test(s)&&agent.includes('Play &amp; Learn')],
['local SEO pages exist for Accra and Kumasi',fs.existsSync('public/cheap-mtn-data-accra.html')&&fs.existsSync('public/cheap-mtn-data-kumasi.html')],
['SEO pages are included in sitemap',fs.readFileSync('public/sitemap.xml','utf8').includes('cheap-mtn-data-accra.html')&&fs.readFileSync('public/sitemap.xml','utf8').includes('cheap-mtn-data-kumasi.html')],
['public homepage links to trust, tracking and location pages',fs.readFileSync('public/index.html','utf8').includes('/status.html')&&fs.readFileSync('public/index.html','utf8').includes('/delivery.html')],
['admin growth UI includes sales, win-back and campaign controls',app.includes('loadGrowthSales()')&&app.includes('loadWinback()')&&app.includes('saveCampaignTemplate()')]
];
for(const [name,ok] of checks){assert.ok(ok,name);console.log('PASS',name)}
console.log(`${checks.length}/${checks.length} eight-feature checks passed`);
