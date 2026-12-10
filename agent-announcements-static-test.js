'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const server=fs.readFileSync('server.js','utf8'),agent=fs.readFileSync('public/agent-dashboard.html','utf8'),customer=fs.readFileSync('public/app.html','utf8');
const checks=[
 ['agent announcements have a separate persistent table with moderation state',/CREATE TABLE IF NOT EXISTS agent_announcements\([\s\S]*?agent_id TEXT NOT NULL REFERENCES agents\(id\)[\s\S]*?moderation_status TEXT NOT NULL DEFAULT 'Active'/.test(server)],
 ['agent announcement listing requires agent authentication',/app\.get\('\/api\/agent\/announcements',auth\('agent'\)/.test(server)],
 ['agent publishing requires agent authentication and rate limiting',/app\.post\('\/api\/agent\/announcements',auth\('agent'\),limit\('agentannouncecreate'/.test(server)],
 ['agent content is limited to 100-character titles and 1200-character bodies',/const title=clean\(req\.body\.title,100\),body=clean\(req\.body\.body,1200\)/.test(server)],
 ['agent announcements target only customers with orders attributed to that agent',/SELECT DISTINCT customer_id FROM orders WHERE agent_id=\?/.test(server)],
 ['agents cannot edit announcements restricted or removed by admin',/a\.moderation_status!=='Active'\)return bad\(res,'This announcement is restricted by UADS administration/.test(server)],
 ['agents can hide, pin, schedule and expire their own announcements',/start_at=\?,expires_at=\?,updated_at=\?/.test(server)&&/pinned=\?/.test(server)&&/expires_at/.test(server)],
 ['agent removal is soft removal and preserves history',/UPDATE agent_announcements SET active=0,pinned=0,updated_at=\? WHERE id=\? AND agent_id=\?/.test(server)],
 ['customer feed requires customer authentication',/app\.get\('\/api\/customer\/agent-announcements',auth\('customer'\)/.test(server)],
 ['customer feed is scoped to their attributed agent orders and active agents',/JOIN agents g ON g\.id=a\.agent_id AND g\.status='Active' JOIN orders o ON o\.agent_id=a\.agent_id AND o\.customer_id=\?/.test(server)],
 ['customer feed excludes inactive, restricted, not-yet-started and expired announcements',/a\.active=1 AND a\.moderation_status='Active' AND \(a\.start_at IS NULL OR a\.start_at<=\?\) AND \(a\.expires_at IS NULL OR a\.expires_at>\?\)/.test(server)],
 ['agent announcements never enter the UADS-wide public announcements endpoint',/app\.get\('\/api\/announcements',\(req,res\)=>res\.json\(q\(`SELECT id,title,body,type,pinned,created_at FROM announcements/.test(server)],
 ['admin moderation endpoint requires admin authentication',/app\.get\('\/api\/admin\/agent-announcements',A/.test(server)&&/app\.patch\('\/api\/admin\/agent-announcements\/:id',A/.test(server)],
 ['admin can restrict, restore or remove agent announcements',/\['restrict','restore','remove'\]\.includes\(action\)/.test(server)],
 ['admin moderation records actor, reason and timestamp',/moderation_reason=\?,moderated_by=\?,moderated_at=\?/.test(server)&&/agent_announcement_/.test(server)],
 ['agent dashboard provides direct publish and self-management controls',agent.includes('Announcements to my customers')&&agent.includes("/agent/announcements")&&agent.includes('data-ann-pin')],
 ['customer account displays only the signed-in customer agent announcement feed',customer.includes('Announcements from your agent')&&customer.includes('/customer/agent-announcements')],
 ['admin dashboard provides moderation and account suspension controls',customer.includes('Agent announcements · moderation')&&customer.includes('Suspend agent')],
];
let failed=0;for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)failed++}console.log(`Agent announcement static checks: ${checks.length-failed}/${checks.length} PASS`);process.exitCode=failed?1:0;
