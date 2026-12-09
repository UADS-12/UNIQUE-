const fs=require('node:fs');
const html=fs.readFileSync('public/index.html','utf8');
const css=fs.readFileSync('public/uads-feature-visuals.css','utf8');
const nav=html.match(/<nav class="uads-bottom-nav"[\s\S]*?<\/nav>/)?.[0]||'';
const checks=[
 ['bottom navigation has Buy Data',/href="#bundles"[^>]*aria-label="Buy data"/.test(nav)],
 ['bottom navigation has Track',/href="#track"[^>]*aria-label="Track order"/.test(nav)],
 ['bottom navigation has Account',/href="\/app\.html#dash"[^>]*aria-label="Customer account"/.test(nav)],
 ['bottom navigation has Agent portal',/href="\/agent-dashboard"[^>]*aria-label="Agent portal"/.test(nav)],
 ['bottom navigation has Help',/href="#support"[^>]*aria-label="Help and support"/.test(nav)],
 ['More menu remains available',/id="moreNavButton"/.test(nav)],
 ['bottom navigation uses six responsive columns',/\.uads-bottom-nav\{[^}]*grid-template-columns:repeat\(6,minmax\(0,1fr\)\)/.test(css)],
 ['News and learning remain in More menu',/href="#announcements"/.test(html)&&/href="\/blog\.html"/.test(html)]
];
for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)process.exitCode=1}
console.log(`Expanded customer navigation checks: ${checks.filter(x=>x[1]).length}/${checks.length} PASS`);
