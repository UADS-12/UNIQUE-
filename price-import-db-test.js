'use strict';
const assert=require('node:assert/strict');const {DatabaseSync}=require('node:sqlite');const {validateCsv,applyToDatabase}=require('./price-import');
const db=new DatabaseSync(':memory:');
try{
 db.exec(`CREATE TABLE products(gb INTEGER PRIMARY KEY,price REAL,active INTEGER,description TEXT,supplier_code TEXT);CREATE TABLE network_bundles(id INTEGER PRIMARY KEY AUTOINCREMENT,network TEXT,code TEXT,gb INTEGER,price REAL,active INTEGER,description TEXT,created_at TEXT,updated_at TEXT,UNIQUE(network,code));INSERT INTO products(gb,price,active,description,supplier_code) VALUES(1,4,1,'Old','MTN-OLD'),(2,5,1,'Old','');`);
 const csv='network,gb,price,active,code,description\nMTN,1,6.50,true,,Updated\nTELECEL,5,19.00,true,TEL-5,Telecel';const parsed=validateCsv(csv);assert.equal(parsed.errors.length,0);const result=applyToDatabase(db,parsed.items,'2026-12-07T00:00:00.000Z');assert.deepEqual(result,{imported:2,mtn:1,additionalNetworks:1});assert.equal(db.prepare('SELECT price FROM products WHERE gb=1').get().price,6.5);assert.equal(db.prepare('SELECT code FROM network_bundles WHERE network=?').get('TELECEL').code,'TEL-5');
 const before=db.prepare('SELECT price FROM products WHERE gb=2').get().price;assert.throws(()=>applyToDatabase(db,[{network:'MTN',gb:2,price:7,active:true,description:'change',code:''},{network:'MTN',gb:30,price:8,active:true,description:'missing',code:''}]),/missing/);assert.equal(db.prepare('SELECT price FROM products WHERE gb=2').get().price,before,'rollback must undo earlier row');
 const update=validateCsv('network,gb,price,active,code,description\nTELECEL,5,21.00,false,TEL-5,Updated');applyToDatabase(db,update.items);const row=db.prepare('SELECT price,active FROM network_bundles WHERE network=? AND code=?').get('TELECEL','TEL-5');assert.equal(row.price,21);assert.equal(row.active,0);
 console.log('Price CSV SQLite transaction tests: 4/4 passed');
}finally{db.close()}
