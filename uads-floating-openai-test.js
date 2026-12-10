'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const app=fs.readFileSync('public/app.html','utf8'),agent=fs.readFileSync('public/agent-dashboard.html','utf8'),js=fs.readFileSync('public/uads-floating-ai.js','utf8'),css=fs.readFileSync('public/uads-floating-ai.css','utf8'),server=fs.readFileSync('server.js','utf8');
const checks=[
 ['customer/admin portal loads floating OpenAI widget assets',app.includes('/uads-floating-ai.css')&&app.includes('/uads-floating-ai.js')],
 ['agent portal loads floating OpenAI widget assets',agent.includes('/uads-floating-ai.css')&&agent.includes('/uads-floating-ai.js')],
 ['floating launcher is clearly labelled EXCELLENT',js.includes('<span>EXCELLENT</span>')&&js.includes('aria-expanded')],
 ['customer, agent and admin use their own protected assistant routes',js.includes("endpoint:'/api/ai/customer'")&&js.includes("endpoint:'/api/agent/ai'")&&js.includes("endpoint:'/api/admin/ai'")],
 ['role authentication is checked before showing the floating assistant',js.includes("check:'/api/me'")&&js.includes("check:'/api/agent/me'")&&js.includes("check:'/api/admin/stats'")],
 ['messages are posted to server endpoints and API key is not placed in browser code',js.includes('fetch(url')&&!/OPENAI_API_KEY|sk-[A-Za-z0-9]{12}/.test(js)],
 ['panel includes privacy warning and no-transaction limitation',js.includes('Do not enter passwords')&&js.includes('cannot make purchases')],
 ['floating panel supports small screens and keyboard focus',css.includes('@media(max-width:480px)')&&css.includes(':focus-visible')],
 ['server has protected customer, agent and admin assistant endpoints',server.includes("app.post('/api/ai/customer',auth('customer')")&&server.includes("app.post('/api/agent/ai',auth('agent')")&&server.includes("app.post('/api/admin/ai',A,")]
];let fail=0;for(const [n,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${n}`);if(!ok)fail++}console.log(`Floating OpenAI widget: ${checks.length-fail}/${checks.length} PASS`);process.exitCode=fail?1:0;
