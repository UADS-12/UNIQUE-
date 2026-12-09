const fs=require('fs');const assert=require('assert');
const html=fs.readFileSync('public/index.html','utf8');const css=fs.readFileSync('public/uads-feature-visuals.css','utf8');
for(const id of ['dailyWordPopup','dailyWordTitle','dailyWordText','dailyWordReference','dailyWordEncouragement','dailyWordClose'])assert(html.includes(`id="${id}"`),`missing ${id}`);
for(const ref of ['Philippians 4:13','Psalm 23:1','Proverbs 3:5','Joshua 1:9','Nehemiah 8:10','1 Corinthians 16:14','1 Peter 5:7'])assert(html.includes(ref),`missing verse ${ref}`);
assert(html.includes('uads-daily-word-dismissed-'),'per-day dismissal key missing');assert(html.includes('Math.floor(Date.now()/86400000)'),'daily rotation missing');assert(css.includes('.daily-word-popup[hidden]'),'dismissal styling missing');assert(css.includes('@media(max-width:640px)'),'mobile styling missing');
console.log('Daily Word of God static checks: 16/16 passed');
