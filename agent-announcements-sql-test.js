'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {DatabaseSync}=require('node:sqlite');
const source=fs.readFileSync('server.js','utf8'),match=source.match(/db\.exec\(`([\s\S]*?)`\);/);
assert(match,'Initial SQLite schema not found');const db=new DatabaseSync(':memory:');
try{
 db.exec(match[1]);
 db.exec('ALTER TABLE orders ADD COLUMN agent_id TEXT REFERENCES agents(id)');
 const tables=db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(x=>x.name);assert(tables.includes('agent_announcements'));
 db.prepare("INSERT INTO agents(id,name,slug,phone,password_hash,status,created_at) VALUES('a1','Agent One','agent-one','0550000001','x','Active','now'),('a2','Agent Two','agent-two','0550000002','x','Active','now')").run();
 db.prepare("INSERT INTO customers(id,name,phone,pass_hash,created_at) VALUES('c1','Customer One','0550000003','x','now'),('c2','Customer Two','0550000004','x','now')").run();
 db.prepare("INSERT INTO products(gb,price,active) VALUES(1,5,1)").run();
 db.prepare("INSERT INTO orders(id,ref,customer_id,gb,recipient,amount,status,payment_status,agent_id,created_at) VALUES('o1','R1','c1',1,'0550000003',5,'Delivered','Paid','a1','now'),('o2','R2','c2',1,'0550000004',5,'Delivered','Paid','a2','now')").run();
 db.prepare("INSERT INTO agent_announcements(agent_id,title,body,created_at,updated_at) VALUES('a1','Agent 1 notice','Only for c1','now','now'),('a2','Agent 2 notice','Only for c2','now','now')").run();
 const feed=db.prepare("SELECT a.title FROM agent_announcements a JOIN agents g ON g.id=a.agent_id AND g.status='Active' JOIN orders o ON o.agent_id=a.agent_id AND o.customer_id=? WHERE a.active=1 AND a.moderation_status='Active' AND (a.start_at IS NULL OR a.start_at<=?) AND (a.expires_at IS NULL OR a.expires_at>?) ORDER BY a.pinned DESC,a.id DESC");
 assert.deepEqual(feed.all('c1','now','now').map(x=>x.title),['Agent 1 notice']);
 assert.deepEqual(feed.all('c2','now','now').map(x=>x.title),['Agent 2 notice']);
 db.prepare("UPDATE agent_announcements SET moderation_status='Restricted',active=0 WHERE agent_id='a1'").run();assert.equal(feed.all('c1','now','now').length,0);
 db.prepare("UPDATE agents SET status='Suspended' WHERE id='a2'").run();assert.equal(feed.all('c2','now','now').length,0);
 console.log('Agent announcement SQLite scope/moderation smoke test: 5/5 PASS');
}finally{db.close()}
