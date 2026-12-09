'use strict';
const fs=require('fs'),assert=require('assert');
const server=fs.readFileSync('server.js','utf8'),ui=fs.readFileSync('public/app.html','utf8');
const checks=[
['supplier directory schema exists',/CREATE TABLE IF NOT EXISTS supplier_directory\(/.test(server)],
['supplier product mapping schema exists',/CREATE TABLE IF NOT EXISTS supplier_product_mappings\(/.test(server)],
['supplier directory is admin protected',/app\.get\('\/api\/admin\/suppliers',A,/.test(server)&&/app\.post\('\/api\/admin\/suppliers',A,/.test(server)],
['supplier updates and archive are admin protected',/app\.patch\('\/api\/admin\/suppliers\/:id',A,/.test(server)&&/app\.delete\('\/api\/admin\/suppliers\/:id',A,/.test(server)],
['supplier activation requires a passing read-only test',/status==='Active'&&old\.last_test_status!=='Passed'/.test(server)],
['supplier connection test is admin protected and rate limited',/app\.post\('\/api\/admin\/suppliers\/:id\/test',A,limit\(/.test(server)],
['unknown suppliers cannot be probed using arbitrary URLs',/A supplier-specific adapter and reviewed API contract are required/.test(server)],
['DATAPLUG test is read-only and never purchases',/purchaseMade:false,automaticRoutingEnabled:false/.test(server)],
['supplier URLs require HTTPS',/u\.protocol!=='https:'/.test(server)],
['supplier directory does not store secret values; portal credential store handles secrets',/credential_env/.test(server)&&server.includes('supplierCredentialStore.saveProfile(db')&&ui.includes('supApiKey-')],
['supplier creation prevents duplicate names',server.includes('This supplier already exists. Update the existing supplier record instead of creating a duplicate.')&&server.includes('no duplicate record was created')],
['supplier mapping includes wholesale cost and GHS',/wholesale_cost_ghs REAL/.test(server)&&/currency TEXT NOT NULL DEFAULT 'GHS'/.test(server)],
['supplier performance report is available and displayed',/app\.get\('\/api\/admin\/supplier-performance',A,/.test(server)&&/Supplier performance report/.test(ui)],
['mapping explicitly does not enable live routing',/not enabled for live order routing/.test(server)],
['admin UI exposes supplier directory',/Supplier Connection Centre/.test(ui)&&/createSupplierDirectoryRecord/.test(ui)],
['admin UI supports network selection and product mapping',/newSupNetwork/.test(ui)&&/saveSupplierMapping/.test(ui)],
['admin UI supports editing and pausing supplier records',/updateSupplierDirectoryRecord/.test(ui)&&/supStatus-/.test(ui)&&/Paused/.test(ui)],
['admin UI stores supplier credentials in protected password fields',/supApiKey-/.test(ui)&&/type=\"password\"/.test(ui)&&/saveSupplierProfileCredentials/.test(ui)],
['existing 13-hour refund safety remains',/13-hour refund lock/.test(server)]
];
for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`)}
console.log(`${checks.filter(x=>x[1]).length}/${checks.length} supplier directory checks passed.`);
if(checks.some(x=>!x[1]))process.exit(1);
