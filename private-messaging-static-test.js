'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const server=fs.readFileSync('server.js','utf8'),agent=fs.readFileSync('public/agent-dashboard.html','utf8'),customer=fs.readFileSync('public/app.html','utf8');
const checks=[
 ['conversation schema stores explicit customer and agent participants',/CREATE TABLE IF NOT EXISTS uads_conversations\([\s\S]*?customer_id TEXT REFERENCES customers\(id\)[\s\S]*?agent_id TEXT REFERENCES agents\(id\)/.test(server)],
 ['messages have sender and recipient role identities',/CREATE TABLE IF NOT EXISTS uads_messages\([\s\S]*?sender_kind TEXT NOT NULL CHECK\(sender_kind IN\('customer','agent','admin'\)\)[\s\S]*?recipient_kind TEXT NOT NULL CHECK\(recipient_kind IN\('customer','agent','admin'\)\)/.test(server)],
 ['agent inbox requires agent authentication',/app\.get\('\/api\/agent\/conversations',auth\('agent'\)/.test(server)],
 ['agent conversation access is scoped to the authenticated agent',/SELECT \* FROM uads_conversations WHERE id=\? AND agent_id=\?/.test(server)],
 ['agents can message only customers with an attributed order',/SELECT 1 FROM orders WHERE agent_id=\? AND customer_id=\? LIMIT 1/.test(server)],
 ['customer inbox requires customer authentication',/app\.get\('\/api\/customer\/conversations',auth\('customer'\)/.test(server)],
 ['customer conversation access is scoped to the authenticated customer',/SELECT \* FROM uads_conversations WHERE id=\? AND customer_id=\?/.test(server)],
 ['customer order reference must belong to the signed-in customer',/SELECT agent_id FROM orders WHERE ref=\? AND customer_id=\?/.test(server)],
 ['administrator inbox requires administrator authentication',/app\.get\('\/api\/admin\/conversations',A/.test(server)],
 ['message bodies are cleaned and limited to 4000 characters',/const message=clean\(body,4000\)/.test(server)],
 ['closed conversations reject further replies',/if\(c\.status!=='Open'\)return \{error:'This conversation is closed\.'/ .test(server)],
 ['conversation and first message are saved atomically',/const createConversationWithMessage=x=>\{db\.exec\('BEGIN IMMEDIATE'\)[\s\S]*?db\.exec\('COMMIT'\)/.test(server)],
 ['message creation and reply routes are rate limited',/limit\('agentmsgcreate'/ .test(server)&&/limit\('agentmsgsend'/ .test(server)&&/limit\('customermsgcreate'/ .test(server)&&/limit\('customermsgsend'/ .test(server)],
 ['agent dashboard includes private messaging interface',agent.includes('Private customer messages')&&agent.includes('/agent/conversations')],
 ['customer account includes private messaging interface',customer.includes('Message UADS Support')&&customer.includes('/customer/conversations')],
 ['admin dashboard includes private conversation review',customer.includes('Private customer and agent conversations')&&customer.includes('/admin/conversations')],
 ['message responses do not expose participant database IDs',/SELECT id,sender_kind,body,created_at,read_at FROM uads_messages/.test(server)&&/CASE WHEN c\.customer_id IS NULL THEN 'Agent conversation' ELSE 'Customer conversation' END target_type/.test(server)],
 ['no public unauthenticated conversation routes are added',! /app\.(?:get|post|patch)\('\/api\/conversations/.test(server)],
];
let failed=0;for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)failed++}console.log(`Private messaging static checks: ${checks.length-failed}/${checks.length} PASS`);process.exitCode=failed?1:0;
