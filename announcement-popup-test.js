'use strict';
const fs=require('node:fs');
const html=fs.readFileSync('public/index.html','utf8');
const admin=fs.readFileSync('public/app.html','utf8');
const checks={
 'accessible announcement dialog exists':html.includes('role="dialog" aria-modal="true" aria-labelledby="announcementPopupTitle"'),
 'only pinned active announcements are eligible':html.includes("Number(a.pinned)===1||a.pinned===true"),
 'dismissal is remembered per announcement ID':html.includes("uads-announcement-dismissed-"),
 'read action links to the News section':html.includes("document.getElementById('announcements').scrollIntoView"),
 'close controls and Escape key are supported':html.includes('announcementPopupCloseIcon')&&html.includes("e.key==='Escape'"),
 'announcement cards remain in the News section':html.includes('id="announcementsList"')&&html.includes('showImportantAnnouncement(announcements||[]);'),
 'Daily Word popup remains present':html.includes('id="dailyWordPopup"')&&html.includes('uads-daily-word-dismissed-'),
 'admin explains pin-to-popup behavior':admin.includes('pinned announcements appear in a customer homepage pop-up')
};
for(const [name,ok] of Object.entries(checks))console.log(`${ok?'PASS':'FAIL'} ${name}`);
console.log(`${Object.values(checks).filter(Boolean).length}/${Object.keys(checks).length} announcement popup checks passed.`);
if(Object.values(checks).some(v=>!v))process.exit(1);
