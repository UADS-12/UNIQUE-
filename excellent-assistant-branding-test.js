'use strict';
const fs=require('node:fs');
const app=fs.readFileSync('public/app.html','utf8');
const agent=fs.readFileSync('public/agent-dashboard.html','utf8');
const widget=fs.readFileSync('public/uads-floating-ai.js','utf8');
const checks=[
 ['floating assistant launcher is named EXCELLENT',widget.includes('<span>EXCELLENT</span>')&&!widget.includes('<span>Ask OpenAI</span>')],
 ['customer floating assistant title uses EXCELLENT',widget.includes("title:'EXCELLENT — UADS Customer Assistant'")],
 ['agent floating assistant title uses EXCELLENT',widget.includes("title:'EXCELLENT — UADS Agent Assistant'")],
 ['admin floating assistant title uses EXCELLENT',widget.includes("title:'EXCELLENT — UADS Admin Assistant'")],
 ['customer assistant navigation and panel use EXCELLENT',app.includes("['ai','EXCELLENT']")&&app.includes('EXCELLENT — UADS Customer Assistant')],
 ['agent navigation labels assistant EXCELLENT',agent.includes('EXCELLENT assistant')&&!agent.includes('OpenAI agent assistant')],
 ['admin assistant panel uses EXCELLENT',app.includes('EXCELLENT — UADS Admin Assistant')&&app.includes('Ask EXCELLENT')],
 ['OpenAI remains identified as underlying provider',widget.includes('Powered by OpenAI when connected')&&app.includes('OpenAI secret API key')],
 ['role-specific protected endpoints remain unchanged',widget.includes("endpoint:'/api/ai/customer'")&&widget.includes("endpoint:'/api/agent/ai'")&&widget.includes("endpoint:'/api/admin/ai'")]
];
let failed=0;for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)failed++}console.log(`EXCELLENT branding: ${checks.length-failed}/${checks.length} PASS`);process.exitCode=failed?1:0;
