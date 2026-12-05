const fs=require('fs'),assert=require('assert');
const home=fs.readFileSync('public/index.html','utf8'),app=fs.readFileSync('public/app.html','utf8'),store=fs.readFileSync('public/agent-store.html','utf8');
const url='https://whatsapp.com/channel/0029VbEEE8QCBtxKWb3Bv82s';
const checks=[
 ['homepage has the official WhatsApp channel CTA',home.includes(url)&&home.includes('Follow UADS WhatsApp channel')],
 ['footer links to official UADS announcements',home.includes('UADS announcements on WhatsApp')],
 ['customer notifications include the channel link',app.includes('UADS public announcements')&&app.includes(url)],
 ['customer support page includes the channel link',app.includes('For order problems, refunds or account issues')&&app.includes('Follow UADS on WhatsApp')],
 ['channel is clearly described as announcements, not private support',app.includes('not a private support chat')],
 ['automated WhatsApp delivery is not falsely claimed',app.includes('automated WhatsApp delivery are not connected')],
 ['agent storefront header links to official announcements',store.includes('aria-label="Store navigation"')&&store.includes(url)],
 ['agent storefront explains channel purpose and private support route',store.includes('official UADS WhatsApp announcement channel')&&store.includes('not a private support chat')]
];
for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);assert.ok(ok,name)}
console.log(`${checks.length}/${checks.length} WhatsApp channel placement checks passed.`);
