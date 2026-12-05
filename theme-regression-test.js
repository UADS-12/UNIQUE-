const fs=require('fs'),path=require('path'),assert=require('assert');
const html=fs.readFileSync(path.join(__dirname,'public','app.html'),'utf8');
const checks=[
 ['customer and admin app uses UADS green brand token',html.includes('--green:#16834A')],
 ['customer and admin app uses orange accent',html.includes('--orange:#F28C28')],
 ['light theme uses green-tinted surfaces',html.includes('--soft:#F0F8F2')&&html.includes('--line:#D5E8D9')],
 ['dark theme remains readable with green-tinted surfaces',html.includes('--soft:#19271D')&&html.includes('--text:#EFF8F0')],
 ['primary controls use green brand token',html.includes('background:var(--green)')],
 ['secondary links use darker green token',html.includes('color:var(--green2)')],
 ['orange remains available for accent and focus',html.includes('outline:3px solid var(--orange)')],
 ['legacy pink brand tokens removed',!html.includes('--pink')&&!html.includes('var(--pink)')],
];
let failed=0;for(const [name,ok] of checks){console.log((ok?'PASS ':'FAIL ')+name);if(!ok)failed++;}
console.log(`${checks.length-failed}/${checks.length} theme checks passed.`);if(failed)process.exit(1);
