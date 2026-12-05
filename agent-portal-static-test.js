'use strict';
const fs=require('fs'),assert=require('assert');
const server=fs.readFileSync('server.js','utf8');
const dash=fs.readFileSync('public/agent-dashboard.html','utf8');
const store=fs.readFileSync('public/agent-store.html','utf8');
const shops=fs.readFileSync('public/agents.html','utf8');
for(const [name,fn] of [
 ['public agent application endpoint exists',()=>assert(server.includes("app.post('/api/agent/apply'"))],
 ['agent application is rate limited',()=>assert(server.includes("app.post('/api/agent/apply',limit('agentapply'"))],
 ['agent login endpoint exists',()=>assert(server.includes("app.post('/api/agent/login'"))],
 ['agent login only accepts active approved accounts',()=>assert(server.includes("AND status='Active'"))],
 ['agent dashboard provides application action',()=>assert(dash.includes('Apply to become an agent'))],
 ['agent dashboard submits application to API',()=>assert(dash.includes("'/agent/apply'"))],
 ['agent dashboard provides application status check',()=>assert(dash.includes("'/agent/applications/status?phone='"))],
 ['agent dashboard submits credentials to agent login API',()=>assert(dash.includes("'/agent/login'"))],
 ['agent storefront links to agent login',()=>assert(store.includes('href="/agent-dashboard"'))],
 ['agent storefront lets customers buy without an account and still supports login',()=>assert(store.includes('guestBuy')&&store.includes('/guest/start')&&store.includes('customerLogin'))],
 ['agent directory links to storefronts',()=>assert(shops.includes('href="/agent/${encodeURIComponent'))],
 ['agent pages use green/orange palette without legacy pink',()=>{for(const x of [dash,store,shops]){assert(!x.toLowerCase().includes('#e83e8c'));assert(x.includes('#16834A')||x.includes('var(--green)'));}}],
]){try{fn();console.log('PASS '+name)}catch(e){console.error('FAIL '+name+': '+e.message);process.exitCode=1}}
