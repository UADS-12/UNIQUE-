'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const server=fs.readFileSync('server.js','utf8'),admin=fs.readFileSync('public/app.html','utf8'),home=fs.readFileSync('public/index.html','utf8');
const checks=[
 ['Daily Word records are persisted in SQLite with one entry per date',/CREATE TABLE IF NOT EXISTS daily_words\([\s\S]*?date_key TEXT NOT NULL UNIQUE[\s\S]*?version TEXT NOT NULL DEFAULT 'NIV'/.test(server)],
 ['public endpoint serves only the active Ghana-date entry',/app\.get\('\/api\/daily-word\/today',\(req,res\)=>\{const date=accraDateKey\(\),word=one\('SELECT reference,version,verse_text,encouragement,date_key FROM daily_words WHERE date_key=\? AND active=1',date\)/.test(server)],
 ['Ghana date calculation explicitly uses Africa/Accra',server.includes("timeZone:'Africa/Accra'")],
 ['admin list endpoint requires admin authentication',/app\.get\('\/api\/admin\/daily-words',A/.test(server)],
 ['admin create, edit and visibility endpoints require admin authentication',/app\.post\('\/api\/admin\/daily-words',A/.test(server)&&/app\.put\('\/api\/admin\/daily-words\/:id',A/.test(server)&&/app\.patch\('\/api\/admin\/daily-words\/:id',A/.test(server)],
 ['verse excerpt is limited to 20 words',/verse_text\.split\(\/\\s\+\/\)\.filter\(Boolean\)\.length>20/.test(server)],
 ['admin interface supports scheduling, editing and hiding entries',admin.includes('Schedule a Daily Word')&&admin.includes('editDailyWord')&&admin.includes('toggleDailyWord')],
 ['admin navigation links to Daily Word management',admin.includes('href="#admin-daily-word"')],
 ['homepage loads the scheduled Daily Word and keeps a fallback',home.includes("fetch('/api/daily-word/today'")&&home.includes('NIV paraphrase')],
 ['homepage uses Ghana calendar date and per-day dismissal',home.includes("timeZone:'Africa/Accra'")&&home.includes('uads-daily-word-dismissed-')],
];let failed=0;for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)failed++}console.log(`Daily Word admin static checks: ${checks.length-failed}/${checks.length} PASS`);process.exitCode=failed?1:0;
