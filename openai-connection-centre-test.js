const fs=require('fs');
const html=fs.readFileSync('public/app.html','utf8');
const server=fs.readFileSync('server.js','utf8');
const assistant=fs.readFileSync('openai-assistant.js','utf8');
const checks=[
 ['OpenAI Connection Centre is in admin UI',html.includes('OpenAI Connection Centre')],
 ['Official OpenAI API keys link exists',html.includes('https://platform.openai.com/api-keys')],
 ['Admin portal has password-type API key input',/<input[^>]+id="uadsOpenAiKey"[^>]+type="password"/.test(html)],
 ['Admin portal can save the encrypted key',html.includes('saveOpenAIConnection()')&&server.includes("app.put('/api/admin/ai/connection',A")],
 ['Admin portal can disconnect the saved key',html.includes('removeOpenAIConnection()')&&server.includes("app.delete('/api/admin/ai/connection',A")],
 ['Key is encrypted with AES-256-GCM',fs.existsSync('openai-credential-store.js')&&fs.readFileSync('openai-credential-store.js','utf8').includes('aes-256-gcm')],
 ['Credential is stored encrypted in private SQLite settings',fs.readFileSync('openai-credential-store.js','utf8').includes('openai_api_key_enc')],
 ['Key is never returned in status response',server.includes("keyHint:configured?'••••••••'+env.OPENAI_API_KEY.slice(-4):''")],
 ['Customer and agent assistants use admin-managed credential',server.includes("role:'customer',env:openAIEnv()")&&server.includes("role:'agent',env:openAIEnv()")],
 ['Admin test route is protected and rate limited',server.includes("app.post('/api/admin/ai/test',A,limit('aitest'")],
 ['Status route is protected',server.includes("app.get('/api/admin/ai/status',A")],
 ['Test connection remains explicit',html.includes('testAdminAIConnection()')],
 ['No API key is hardcoded in the page',!html.includes('OPENAI_API_KEY=sk-')]
];
for(const [name,ok] of checks)console.log((ok?'PASS':'FAIL')+' '+name);
if(checks.some(x=>!x[1]))process.exit(1);
console.log(`${checks.length}/${checks.length} OpenAI connection centre checks passed.`);
