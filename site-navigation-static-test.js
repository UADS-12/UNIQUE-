const fs=require('node:fs');
let fails=0;const ok=(n,c)=>{if(!c)fails++;console.log((c?'PASS ':'FAIL ')+n)};
const pages=['blog','content','faq','play-games','delivery','status','agents','agent-store','cheap-mtn-data-accra','cheap-mtn-data-kumasi'];
const css=fs.readFileSync('public/uads-site-nav.css','utf8');
ok('shared navigation stylesheet exists',css.includes('nav.uads-site-nav'));
ok('navigation wraps instead of hiding links',/\.uads-nav-links\{[^}]*flex-wrap:wrap/.test(css));
for(const p of pages){
  const h=fs.readFileSync(`public/${p}.html`,'utf8');
  ok(`${p}: has main navigation with a label`,new RegExp('<nav class="uads-site-nav" aria-label="'+(p==='agent-store'?'Store navigation':'UADS main navigation')+'">').test(h));
  ok(`${p}: loads shared navigation stylesheet`,h.includes('href="/uads-site-nav.css"'));
  ok(`${p}: has skip link pointing to an existing id`,(()=>{const m=h.match(/class="uads-skip" href="#([\w-]+)"/);return !!m&&new RegExp(`id=["']?${m[1]}["' >]`).test(h)})());
  for(const [t,href] of [['Home','"/"'],['Buy Data','"/#bundles"'],['Track Order','"/#track"'],['Delivery','"/delivery.html"'],['Service Status','"/status.html"'],['Help','"/faq.html"'],['Data Tips','"/blog.html"'],['Play Games','"/play-games.html"'],['Agent Stores','"/agents.html"'],['My Account','"/app.html#dash"']])
    ok(`${p}: links to ${t}`,new RegExp(`<a href=${href}[^>]*>${t}</a>`).test(h));
  ok(`${p}: has quick-links footer`,h.includes('class="uads-site-footer"'));
}
const js=fs.readFileSync('public/uads-page-menu.js','utf8');
ok('on-this-page script exists and lists h1/h2 and labelled blocks',js.includes("h1,h2,[data-menu-label]"));
ok('on-this-page script skips hidden, dialog and footer content',js.includes('[role="dialog"]')&&js.includes('footer'));
ok('on-this-page menu is styled',css.includes('.uads-page-menu'));
for(const p of ['index',...pages]){const h=fs.readFileSync(`public/${p}.html`,'utf8');ok(`${p}: loads the on-this-page menu script`,h.includes('<script src="/uads-page-menu.js" defer></script>'));}
console.log(fails?`${fails} navigation check(s) failed`:`${pages.length} pages: all navigation checks passed`);process.exit(fails?1:0);
