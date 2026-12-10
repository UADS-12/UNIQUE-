'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {DatabaseSync}=require('node:sqlite');
const src=fs.readFileSync('admin-extras.js','utf8');
const schema=src.match(/db\.exec\(`(CREATE TABLE IF NOT EXISTS uads_finance_exceptions[\s\S]*?CREATE INDEX IF NOT EXISTS uads_finance_exceptions_status[^`]*?)`\);/);
assert.ok(schema,'Could not locate production finance exception schema');
const insert=src.match(/run\(`(INSERT INTO uads_finance_exceptions[\s\S]*?ON CONFLICT\(settlement_id,reference,match_status\) DO UPDATE[\s\S]*?)`,\s*exceptionId/);
assert.ok(insert,'Could not locate production exception upsert SQL');
const db=new DatabaseSync(':memory:');
db.exec(schema[1]);
const upsert=db.prepare(insert[1]);
const add=(id,settlement,ref,status,at,amount=1250)=>upsert.run(id,settlement,ref,status,amount,'GHS',at,at);
const get=(settlement,ref,status)=>db.prepare('SELECT * FROM uads_finance_exceptions WHERE settlement_id=? AND reference=? AND match_status=?').get(settlement,ref,status);
add('ex-1','set-1','pay-1','AMOUNT_MISMATCH','2026-12-10T07:00:00Z');
let row=get('set-1','pay-1','AMOUNT_MISMATCH');
assert.equal(row.review_status,'Open'); assert.equal(row.first_seen_at,'2026-12-10T07:00:00Z');
// Simulate administrator review; review state is independent of payment/ledger records.
db.prepare("UPDATE uads_finance_exceptions SET review_status='Under review',review_note='Checking provider evidence',reviewed_by='admin@example.test',reviewed_at=? WHERE id=?").run('2026-12-10T07:02:00Z','ex-1');
add('ex-2','set-1','pay-1','AMOUNT_MISMATCH','2026-12-10T07:03:00Z',1300);
row=get('set-1','pay-1','AMOUNT_MISMATCH'); assert.equal(row.id,'ex-1'); assert.equal(row.review_status,'Under review'); assert.equal(row.amount_minor,1300); assert.equal(row.first_seen_at,'2026-12-10T07:00:00Z'); assert.equal(row.last_seen_at,'2026-12-10T07:03:00Z');
// Closed exceptions reopen when the same mismatch is observed again.
db.prepare("UPDATE uads_finance_exceptions SET review_status='Closed',review_note='Compared against source record' WHERE id='ex-1'").run();
add('ex-3','set-1','pay-1','AMOUNT_MISMATCH','2026-12-10T07:04:00Z',1300);
row=get('set-1','pay-1','AMOUNT_MISMATCH'); assert.equal(row.review_status,'Open');
// Distinct mismatch reasons remain distinct; duplicate key does not create duplicate rows.
add('ex-4','set-1','pay-1','CURRENCY_MISMATCH','2026-12-10T07:05:00Z');
assert.equal(db.prepare('SELECT COUNT(*) n FROM uads_finance_exceptions').get().n,2);
assert.throws(()=>db.prepare("UPDATE uads_finance_exceptions SET review_status='Bogus' WHERE id='ex-1'").run());
// The queue schema is not allowed to create or modify financial records.
const tables=db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all().map(x=>x.name);
assert.deepEqual(tables,['uads_finance_exceptions']);
const filtered=db.prepare('SELECT COUNT(*) n FROM uads_finance_exceptions WHERE review_status=?').get('Open'); assert.equal(filtered.n,2);
console.log('PASS production finance exception SQL: persistence, upsert idempotency, review-state preservation, closed-item reopening, status constraints, filters and financial-table isolation (10 assertions)');
db.close();
