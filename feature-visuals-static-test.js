const fs=require('fs'); const path=require('path');
const pub=path.join(__dirname,'public');
const pages=fs.readdirSync(pub).filter(x=>x.endsWith('.html'));
const css=fs.readFileSync(path.join(pub,'uads-feature-visuals.css'),'utf8');
let fail=0; const check=(ok,msg)=>{console.log((ok?'PASS ':'FAIL ')+msg);if(!ok)fail++};
check(pages.length===14,'all fourteen active public HTML pages discovered');
for(const page of pages){const s=fs.readFileSync(path.join(pub,page),'utf8');check(s.includes('/uads-feature-visuals.css'),`${page} links feature visuals`)}
for(const id of ['bundles','track','admin-orders','admin-refunds','admin-support','admin-settings','admin-backups','admin-health','admin-finance']) check(css.includes(`#${id}`),`feature styling includes #${id}`);
check(css.includes('prefers-reduced-motion:reduce'),'reduced-motion accessibility rule exists');
check(css.includes('--uads-blue')&&css.includes('--uads-gold')&&css.includes('--uads-red')&&css.includes('--uads-pink')&&css.includes('--uads-orange')&&css.includes('--uads-green')&&css.includes('--uads-yellow'),'approved eight-colour design tokens exist');
const pkg=require('./package.json'), lock=require('./package-lock.json');
check(pkg.version==='1.4.69'&&lock.version==='1.4.69'&&lock.packages[''].version==='1.4.69','package and lock versions aligned at 1.4.69');
process.exitCode=fail?1:0;
