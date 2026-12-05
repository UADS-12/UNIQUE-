const fs=require('node:fs');
const s=fs.readFileSync('public/app.html','utf8');
const checks=[
  ['Repeat action is limited to paid, delivered MTN orders',/o\.payment_status==='Paid'&&o\.status==='Delivered'&&\(o\.network\|\|'MTN'\)==='MTN'\?`<br><button class="g" onclick="repeatOrder/],
  ['Repeat flow reloads current catalogue prices',/async function repeatOrder\(gb,recipient\)[\s\S]*?api\('GET','\/products'\)/],
  ['Repeat flow blocks unavailable bundles',/if\(!p\|\|!p\.available\)/],
  ['Recipient is prefilled using HTML escaping',/value="\$\{esc\(recipient\)\}"/],
  ['Repeat flow creates a new order through normal confirmation path',/chooseBundle\(Number\(gb\),Number\(p\.price\),recipient\)/],
];
let failed=0;
for(const [name,re] of checks){const ok=re.test(s);console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)failed++}
if(failed)process.exit(1);console.log(`${checks.length}/${checks.length} repeat-order checks passed`);
