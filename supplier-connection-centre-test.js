'use strict';
const fs=require('fs'),assert=require('node:assert/strict');
const server=fs.readFileSync('server.js','utf8'),html=fs.readFileSync('public/app.html','utf8');
const checks=[
 ['relationship and connection screens share supplier_directory',server.includes('one canonical supplier record')&&server.includes('SELECT * FROM supplier_directory')],
 ['no duplicate supplier_partners table is created',!server.includes('CREATE TABLE IF NOT EXISTS supplier_partners')],
 ['legacy supplier partner records are migrated into the canonical directory',server.includes("type='table' AND name='supplier_partners'")&&server.includes('DROP TABLE supplier_partners')],
 ['supplier contact history references canonical supplier IDs',/CREATE TABLE IF NOT EXISTS supplier_directory_contact_log\(id INTEGER PRIMARY KEY AUTOINCREMENT,supplier_id TEXT NOT NULL REFERENCES supplier_directory\(id\)/.test(server)],
 ['supplier relationship list is admin protected',/app\.get\('\/api\/admin\/supplier-partners',A,/.test(server)],
 ['supplier creation reuses existing names instead of duplicating them',/lower\(name\)=lower\(\?\)/.test(server)&&server.includes('no duplicate record was created')],
 ['supplier relationship updates use canonical directory records',/UPDATE supplier_directory SET name=\?,networks=\?,relationship_type=/.test(server)],
 ['contact history writes to canonical contact log',server.includes('INSERT INTO supplier_directory_contact_log')],
 ['technical supplier credentials remain in encrypted profile store',server.includes('supplierCredentialStore.saveProfile')&&server.includes('Secrets are never returned to the browser.')],
 ['DATAPLUG credential linking and disconnect remain fail-closed',server.includes('supplierCredentialStore.save(db,{apiKey:profile.apiKey,webhookSecret:profile.webhookSecret})')&&server.includes('supplierCredentialStore.remove(db)')],
 ['supplier pipeline UI is integrated into existing Admin Suppliers section',html.includes('id="supplierCentre"')&&html.includes('createSupplierPartner')&&html.includes('loadSupplierPartners')],
 ['supplier directory and API connection UI remain available',html.includes('createSupplierDirectoryRecord')&&html.includes('saveSupplierProfileCredentials')],
 ['no supplier partner record stores API secrets',!server.includes('supplier_partners(api_key')&&!server.includes('supplier_partners(api_secret')],
 ['supplier stage does not imply automatic order routing',server.includes('Connected (manual)')&&server.includes('automaticRoutingEnabled:false')]
];
for(const [name,ok] of checks)console.log(`${ok?'PASS':'FAIL'} ${name}`);
console.log(`${checks.filter(x=>x[1]).length}/${checks.length} supplier unification checks passed.`);
if(checks.some(x=>!x[1]))process.exit(1);
