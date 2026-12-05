'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {DatabaseSync}=require('node:sqlite');
const source=fs.readFileSync('server.js','utf8');
const match=source.match(/db\.exec\(`([\s\S]*?)`\);/);
assert.ok(match,'server schema block must exist');
const db=new DatabaseSync(':memory:');db.exec(match[1]);
for(const [table,column,sql] of [
 ['orders','network',"ALTER TABLE orders ADD COLUMN network TEXT NOT NULL DEFAULT 'MTN'"],
 ['orders','bundle_code','ALTER TABLE orders ADD COLUMN bundle_code TEXT'],
 ['products','supplier_code','ALTER TABLE products ADD COLUMN supplier_code TEXT'],
 ['agent_auto_refunds','refund_reference','ALTER TABLE agent_auto_refunds ADD COLUMN refund_reference TEXT'],
 ['refunds','provider_refund_reference','ALTER TABLE refunds ADD COLUMN provider_refund_reference TEXT'],
 ['refunds','provider_reference','ALTER TABLE refunds ADD COLUMN provider_reference TEXT'],
 ['refunds','provider_message',"ALTER TABLE refunds ADD COLUMN provider_message TEXT NOT NULL DEFAULT ''"],
 ['supplier_delivery_jobs','provider_order_id','ALTER TABLE supplier_delivery_jobs ADD COLUMN provider_order_id TEXT'],
 ['supplier_delivery_jobs','supplier_network','ALTER TABLE supplier_delivery_jobs ADD COLUMN supplier_network TEXT'],
 ['supplier_delivery_jobs','package_size_text','ALTER TABLE supplier_delivery_jobs ADD COLUMN package_size_text TEXT']
 ]){const exists=db.prepare(`PRAGMA table_info(${table})`).all().some(c=>c.name===column);if(!exists)db.exec(sql);assert.ok(db.prepare(`PRAGMA table_info(${table})`).all().some(c=>c.name===column),`${table}.${column} migration`)}
for(let gb=1;gb<=30;gb++)db.prepare('INSERT OR IGNORE INTO products(gb) VALUES(?)').run(gb);
const at=new Date().toISOString();db.prepare('INSERT INTO customers(id,name,phone,pass_hash,created_at) VALUES(?,?,?,?,?)').run('c1','Test Customer','0240000000','hash',at);
db.prepare('INSERT INTO network_bundles(network,code,gb,price,active,description,created_at,updated_at) VALUES(?,?,?,?,1,?,?,?)').run('TELECEL','TEL-5GB',5,12,'test bundle',at,at);
const orderId='o1';db.prepare("INSERT INTO orders(id,ref,customer_id,gb,recipient,amount,status,payment_status,network,bundle_code,created_at) VALUES(?,?,?,?,?,?,'Awaiting Payment','Unpaid','TELECEL','TEL-5GB',?)").run(orderId,'UADS-TEST-1','c1',5,'0200000000',12,at);
db.prepare("INSERT INTO supplier_delivery_jobs(order_id,client_reference,network,bundle_code,status,created_at,updated_at) VALUES(?,?,?,?,'Queued',?,?)").run(orderId,'UADS-SUP-TEST-1','TELECEL','TEL-5GB',at,at);
assert.equal(db.prepare('SELECT network FROM orders WHERE id=?').get(orderId).network,'TELECEL');
assert.equal(db.prepare('SELECT COUNT(*) n FROM supplier_delivery_jobs WHERE order_id=?').get(orderId).n,1);
db.prepare('UPDATE supplier_delivery_jobs SET provider_order_id=?,supplier_network=? WHERE order_id=?').run('DATAPLUG-ORDER-1','telecel',orderId);
assert.equal(db.prepare('SELECT provider_order_id FROM supplier_delivery_jobs WHERE order_id=?').get(orderId).provider_order_id,'DATAPLUG-ORDER-1');
assert.ok(db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='supplier_webhook_events'").get(),'supplier webhook event deduplication table exists');
assert.ok(db.prepare('PRAGMA foreign_key_check').all().length===0,'foreign keys must remain valid');
db.close();console.log('Integration schema/migration smoke test: passed.');
