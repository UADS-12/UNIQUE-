'use strict';
const fs=require('fs'),assert=require('assert');
const {DatabaseSync}=require('node:sqlite');
const source=fs.readFileSync('server.js','utf8');
const match=source.match(/db\.exec\(`([\s\S]*?)`\);/);
assert(match,'Could not find initial SQLite schema in server.js');
const db=new DatabaseSync(':memory:');
try{
 db.exec(match[1]);
 const tables=db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(x=>x.name);
 assert(tables.includes('supplier_directory'));
 assert(tables.includes('supplier_product_mappings'));
 db.prepare("INSERT INTO supplier_directory(id,name,provider_code,networks,created_at,updated_at) VALUES(?,?,?,?,?,?)").run('sup-1','Test supplier','CUSTOM','[\"MTN\"]','now','now');
 db.prepare("INSERT INTO supplier_product_mappings(supplier_id,network,gb,sku,wholesale_cost_ghs,created_at,updated_at) VALUES(?,?,?,?,?,?,?)").run('sup-1','MTN',5,'SKU-5',4.25,'now','now');
 const row=db.prepare('SELECT * FROM supplier_product_mappings WHERE supplier_id=?').get('sup-1');
 assert.equal(row.wholesale_cost_ghs,4.25);assert.equal(row.currency,'GHS');
 let duplicateRejected=false;try{db.prepare("INSERT INTO supplier_product_mappings(supplier_id,network,gb,sku,created_at,updated_at) VALUES(?,?,?,?,?,?)").run('sup-1','MTN',5,'SKU-5','now','now')}catch{duplicateRejected=true}assert(duplicateRejected,'duplicate supplier SKU mapping should be rejected');
 db.prepare('DELETE FROM supplier_directory WHERE id=?').run('sup-1');
 assert.equal(db.prepare('SELECT COUNT(*) n FROM supplier_product_mappings').get().n,0,'supplier archive/delete should cascade dependent mapping cleanup in a test DB');
 console.log('Supplier directory SQLite schema and mapping smoke test: 5/5 passed.');
}finally{db.close()}
