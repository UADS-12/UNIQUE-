const fs=require('node:fs');
const server=fs.readFileSync('server.js','utf8');
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
const checks=[
 ['canonical network table supports custom names',/CREATE TABLE IF NOT EXISTS catalogue_networks\(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT NOT NULL COLLATE NOCASE UNIQUE/.test(server)],
 ['canonical bundle table supports free-form data-size labels',/data_size_label TEXT NOT NULL,data_size_value REAL/.test(server)],
 ['bundle records are linked to a network and preserve descriptive fields',/network_id INTEGER NOT NULL REFERENCES catalogue_networks\(id\).*bundle_name TEXT NOT NULL,data_size_label TEXT NOT NULL/s.test(server)],
 ['base prices may remain unset until admin enters them',/base_price REAL,active INTEGER NOT NULL DEFAULT 0/.test(server)],
 ['default network choices are seeded without preset bundle sizes',/\['MTN','TELECEL','AT'\]/.test(server)&&!/for\(let g=1;g<=30;g\).*catalogue_bundles/.test(server)],
 ['admin network list/create/edit endpoints are protected',server.includes("app.get('/api/admin/catalogue/networks',A")&&server.includes("app.post('/api/admin/catalogue/networks',A")&&server.includes("app.patch('/api/admin/catalogue/networks/:id',A")],
 ['admin bundle list/create/edit endpoints are protected',server.includes("app.get('/api/admin/catalogue/bundles',A")&&server.includes("app.post('/api/admin/catalogue/bundles',A")&&server.includes("app.patch('/api/admin/catalogue/bundles/:id',A")],
 ['network duplicate names are handled safely',server.includes('That network already exists.')],
 ['bundle size and price validation is present',server.includes('Enter the bundle data size or package label.')&&server.includes('Enter a valid base price in GH₵')],
 ['unpriced bundles cannot be activated',server.includes('A bundle without a base price cannot be activated.')&&server.includes('Set a base price before activating a bundle.')],
 ['catalogue changes create administrator audit records',server.includes("'catalogue_network_created'")&&server.includes("'catalogue_bundle_created'")&&server.includes("'catalogue_bundle_updated'")],
 ['automatic delivery is not enabled by this catalogue-management stage',server.includes("fulfilment_mode TEXT NOT NULL DEFAULT 'Manual'")&&server.includes("'Manual',?,?)")],
 ['stage regression test is included in static suite',pkg.scripts['test:static'].includes('flexible-catalogue-stage1-test.js')]
];
let failed=0;for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)failed++}if(failed)process.exit(1);console.log(`PASS ${checks.length}/${checks.length} flexible catalogue stage 1 checks`);
