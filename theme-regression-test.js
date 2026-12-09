const fs=require('fs'),path=require('path'),assert=require('assert');
const publicDir=path.join(__dirname,'public');
const palette=fs.readFileSync(path.join(publicDir,'uads-brand-palette.css'),'utf8');
const required=['--uads-red:#B4232D','--uads-pink:#C2185B','--uads-orange:#F28C28','--uads-green:#167347','--uads-white:#FFFFFF','--uads-yellow:#F2C94C','--uads-blue:#174A8B','--uads-gold:#B8860B'];
let failed=0;function check(name,ok){console.log((ok?'PASS ':'FAIL ')+name);if(!ok)failed++;}
for(const token of required)check(`official palette token ${token}`,palette.includes(token));
const pages=fs.readdirSync(publicDir).filter(f=>f.endsWith('.html'));
for(const page of pages){const html=fs.readFileSync(path.join(publicDir,page),'utf8');check(`${page} loads official palette stylesheet`,html.includes('/uads-brand-palette.css'));}
check('buttons use blue primary with accessible white text',palette.includes('background-color:var(--uads-blue);color:var(--uads-white)'));
check('danger and success states have distinct semantic colours',palette.includes('background:var(--uads-red)')&&palette.includes('background:var(--uads-green)'));
check('bundle network accents use approved yellow red and blue',palette.includes('border-top-color:var(--uads-yellow)')&&palette.includes('border-top-color:var(--uads-red)')&&palette.includes('border-top-color:var(--uads-blue)'));
check('visible keyboard focus uses gold',palette.includes('outline:3px solid var(--uads-gold)'));
check('dark mode contrast overrides are included',palette.includes('@media(prefers-color-scheme:dark)'));
console.log(`${required.length+pages.length+5-failed}/${required.length+pages.length+5} brand theme checks passed.`);if(failed)process.exit(1);
