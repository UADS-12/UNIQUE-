const fs=require('fs'),assert=require('assert');
const customer=fs.readFileSync('public/app.html','utf8'),agent=fs.readFileSync('public/agent-dashboard.html','utf8'),server=fs.readFileSync('server.js','utf8');
assert(customer.includes("['ai','AI assistant']"),'Customer AI navigation is present for guest and registered users');
assert(customer.includes("/ai/customer"),'Customer AI uses its customer-only API');
assert(agent.includes('OpenAI agent assistant')&&agent.includes('id="agent-ai"'),'Agent dashboard has an OpenAI assistant navigation item and section');
assert(agent.includes("'/agent/ai'"),'Agent assistant calls its private API');
assert(server.includes("app.post('/api/agent/ai',auth('agent')"),'Agent AI endpoint enforces agent authentication');
console.log('OpenAI customer/agent dashboard checks: 5 PASS');
