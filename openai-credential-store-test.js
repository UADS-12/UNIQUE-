'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {DatabaseSync}=require('node:sqlite');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'uads-openai-store-'));
process.env.DB_FILE=path.join(dir,'uads.sqlite');process.env.UADS_OPENAI_KEYRING_FILE=path.join(dir,'.keyring');
const store=require('./openai-credential-store'),db=new DatabaseSync(process.env.DB_FILE);db.exec('CREATE TABLE settings(key TEXT PRIMARY KEY,value TEXT NOT NULL)');
const secret='sk-proj-abcdefghijklmnopqrstuvwxyz0123456789';
try{
 const encrypted=store.encrypt(secret);assert.notEqual(encrypted,secret);assert.match(encrypted,/^v1:/);assert.equal(store.decrypt(encrypted),secret);
 store.save(db,secret);const row=db.prepare("SELECT value FROM settings WHERE key='openai_api_key_enc'").get();assert.ok(row);assert.notEqual(row.value,secret);assert.equal(store.get(db),secret);
 assert.equal((fs.statSync(process.env.UADS_OPENAI_KEYRING_FILE).mode&0o777),0o600);
 store.remove(db);assert.equal(store.get(db),'');
 assert.throws(()=>store.save(db,'not-a-real-key'),/valid OpenAI secret key/);
 console.log('7/7 OpenAI encrypted credential-store checks passed.');
}finally{db.close();fs.rmSync(dir,{recursive:true,force:true})}
