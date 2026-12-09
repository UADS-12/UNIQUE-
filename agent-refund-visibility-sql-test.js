const assert=require('node:assert/strict');
const {DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync(':memory:');
try{
 db.exec(`CREATE TABLE orders(id TEXT PRIMARY KEY,ref TEXT,agent_id TEXT,amount REAL);
 CREATE TABLE refunds(id INTEGER PRIMARY KEY,refund_ref TEXT,order_id TEXT,reason TEXT,status TEXT,created_at TEXT,updated_at TEXT);
 CREATE TABLE agent_auto_refunds(id INTEGER PRIMARY KEY,refund_reference TEXT,order_id TEXT,amount REAL,status TEXT,created_at TEXT,updated_at TEXT);
 INSERT INTO orders VALUES('o1','UADS-A1','agent-A',12),('o2','UADS-B1','agent-B',18);
 INSERT INTO refunds(refund_ref,order_id,reason,status,created_at,updated_at) VALUES('RFD-A','o1','Paid not delivered','Requested','2026-12-08','2026-12-08'),('RFD-B','o2','Other','Completed','2026-12-08','2026-12-08');
 INSERT INTO agent_auto_refunds(refund_reference,order_id,amount,status,created_at,updated_at) VALUES('AUTO-A','o1',12,'Awaiting admin','2026-12-08','2026-12-08'),('AUTO-B','o2',18,'Completed','2026-12-08','2026-12-08');`);
 const aid='agent-A';
 const manual=db.prepare("SELECT r.refund_ref,o.ref order_ref,o.amount,r.reason,r.status,r.created_at,r.updated_at,'Customer request' refund_type FROM refunds r JOIN orders o ON o.id=r.order_id WHERE o.agent_id=? ORDER BY r.created_at DESC LIMIT 100").all(aid);
 const automatic=db.prepare("SELECT r.refund_reference refund_ref,o.ref order_ref,r.amount,'13-hour undelivered-order refund' reason,r.status,r.created_at,r.updated_at,'Automatic policy' refund_type FROM agent_auto_refunds r JOIN orders o ON o.id=r.order_id WHERE o.agent_id=? ORDER BY r.created_at DESC LIMIT 100").all(aid);
 const rows=[...manual,...automatic];
 assert.equal(rows.length,2);
 assert.deepEqual(new Set(rows.map(x=>x.order_ref)),new Set(['UADS-A1']));
 assert.equal(rows.some(x=>x.order_ref==='UADS-B1'),false);
 assert.equal(rows.some(x=>x.refund_ref==='RFD-A'),true);
 assert.equal(rows.some(x=>x.refund_ref==='AUTO-A'),true);
 assert.equal(rows.some(x=>'customer_phone' in x||'admin_note' in x),false);
 console.log('PASS agent refund visibility SQL returns manual and automatic refunds for the selected agent only; no other agent order or private customer/admin fields are exposed.');
}finally{db.close()}
