'use strict';const fs=require('node:fs'),assert=require('node:assert/strict');const s=fs.readFileSync('server.js','utf8'),h=fs.readFileSync('public/app.html','utf8'),e=fs.readFileSync('.env.example','utf8'),c=fs.readFileSync('INTEGRATION-CONTRACT.md','utf8');
const checks=[
['customer AI endpoint requires customer session',/app\.post\('\/api\/ai\/customer',auth\('customer'\),limit\('aicustomer'/.test(s)],
['admin AI endpoint requires administrator session',/app\.post\('\/api\/admin\/ai',A,limit\('aiadmin'/.test(s)],
['live AI connection test requires administrator session',/app\.post\('\/api\/admin\/ai\/test',A,limit\('aitest'/.test(s)],
['admin AI uses aggregate-only metrics',/supplierConfigured:!!supplierStatus\(\)\.configured/.test(s)&&!/customer_phone|customer_email/.test(s.slice(s.indexOf("app.post('/api/admin/ai'"),s.indexOf("app.use('/api'")))],
['customer AI tab is present',/\['ai','AI assistant'\]/.test(h)],
['customer AI explains OpenAI message processing and privacy warning',/message is sent to OpenAI/.test(h)&&/Do not include phone numbers/.test(h)],
['admin AI warns against entering customer personal details',/Do not include customer personal details/.test(h)],
['admin AI panel is present',/id="admin-ai"/.test(h)],
['admin AI call is wired',/function askAdminAI\(/.test(h)],
['explicit live AI test button is wired',/function testAdminAIConnection\(/.test(h)&&/Test live API connection/.test(h)],
['AI status does not claim key presence is a live connection',/live connection not yet tested/.test(h)&&/liveConnectionTested:false/.test(s)],
['OpenAI key is environment-only example',/OPENAI_API_KEY=/.test(e)&&!h.includes('OPENAI_API_KEY=sk-')],
['integration contract documents non-operational guardrail',/cannot approve refunds, alter prices, verify payments/.test(c)]
];for(const [n,ok] of checks){console.log((ok?'PASS ':'FAIL ')+n);assert.ok(ok,n)}console.log(`${checks.length}/${checks.length} OpenAI integration static checks passed.`);
