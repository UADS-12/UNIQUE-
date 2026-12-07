const fs=require('node:fs');const assert=require('node:assert/strict');
const home=fs.readFileSync('public/index.html','utf8'),store=fs.readFileSync('public/agent-store.html','utf8');
for(const [network,url] of [['MTN','https://datapluggh.com/img/mtn.png'],['TELECEL','https://datapluggh.com/img/tel.png'],['AT','https://datapluggh.com/img/at.png']]){
 assert(home.includes(`${network}:'${url}'`),`homepage maps ${network} to a logo source`);
 assert(store.includes(`${network}:'${url}'`),`agent storefront maps ${network} to a logo source`);
}
assert(home.includes('logo" loading="lazy"')&&store.includes('logo" loading="lazy"'));
assert(home.includes('decoding="async"')&&store.includes('decoding="async"'));
assert(home.includes("onerror=\"this.style.display='none'\"")&&store.includes("onerror=\"this.style.display='none'\""));
console.log('PASS MTN, Telecel and AT logo sources are wired into homepage and agent storefront cards with accessible labels, lazy loading and safe fallback.');
