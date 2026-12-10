'use strict';
const assert=require('node:assert/strict');
const {DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync(':memory:');
db.exec(`CREATE TABLE uads_finance_exceptions(
 id TEXT PRIMARY KEY, settlement_id TEXT NOT NULL, reference TEXT NOT NULL,
 match_status TEXT NOT NULL, amount_minor INTEGER, currency TEXT NOT NULL,
 review_status TEXT NOT NULL DEFAULT 'Open' CHECK(review_status IN('Open','Under review','Closed')),
 review_note TEXT NOT NULL DEFAULT '', first_seen_at TEXT NOT NULL, last_seen_at TEXT NOT NULL,
 reviewed_by TEXT, reviewed_at TEXT, UNIQUE(settlement_id,reference,match_status)
);`);
db.prepare('INSERT INTO uads_finance_exceptions(id,settlement_id,reference,match_status,currency,first_seen_at,last_seen_at) VALUES(?,?,?,?,?,?,?)').run('a','1','ref-1','AMOUNT_MISMATCH','GHS','t1','t1');
assert.equal(db.prepare('SELECT review_status FROM uads_finance_exceptions WHERE id=?').get('a').review_status,'Open');
assert.throws(()=>db.prepare('INSERT INTO uads_finance_exceptions(id,settlement_id,reference,match_status,currency,first_seen_at,last_seen_at,review_status) VALUES(?,?,?,?,?,?,?,?)').run('b','1','ref-1','AMOUNT_MISMATCH','GHS','t2','t2','Invalid'));
assert.throws(()=>db.prepare('INSERT INTO uads_finance_exceptions(id,settlement_id,reference,match_status,currency,first_seen_at,last_seen_at) VALUES(?,?,?,?,?,?,?)').run('b','1','ref-1','AMOUNT_MISMATCH','GHS','t2','t2'));
console.log('PASS finance exception queue SQLite schema, default state, constrained states and duplicate guard');
db.close();
