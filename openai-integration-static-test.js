'use strict';const fs=require('node:fs'),assert=require('node:assert/strict');const s=fs.readFileSync('server.js','utf8'),h=fs.readFileSync('public/app.html','utf8'),e=fs.readFileSync('.env.example','utf8'),c=fs.readFileSync('INTEGRATION-CONTRACT.md','utf8');
const checks=[
['customer AI endpoint requires customer session',/app\.post\('\/api\/ai\/customer',auth\('customer'\),limit\('aicustomer'/.test(s)],
['admin AI endpoint requires administrator session',/app\.post\('\/api\/admin\/ai',A,limit\('aiadmin'/.test(s)],
['admin AI uses aggregate-only metrics',/supplierConfigured:!!supplierStatus\(\)\.configured/.test(s)&&!/customer_phone|customer_email/.test(s.slice(s.indexOf("app.post('/api/admin/ai'"),s.indexOf("app.use('/api'")))],
['customer AI tab is present',/\['ai','AI assistant'\]/.test(h)],
['admin AI panel is present',/id="admin-ai"/.test(h)],
['admin AI call is wired',/function askAdminAI\(/.test(h)],
['OpenAI key is environment-only example',/OPENAI_API_KEY=/.test(e)&&!h.includes('OPENAI_API_KEY=sk-')],
['integration contract documents non-operational guardrail',/cannot approve refunds, alter prices, verify payments/.test(c)]
];for(const [n,ok] of checks){console.log((ok?'PASS ':'FAIL ')+n);assert.ok(ok,n)}console.log(`${checks.length}/${checks.length} OpenAI integration static checks passed.`);
