'use strict';
// Honest gate for the HTTP integration suite. Never prints environment values or secrets.
const fs=require('node:fs');
const path=require('node:path');
const pkg=require('./package.json');
const lock=require('./package-lock.json');
const checks=[];
const add=(name,ok,detail)=>checks.push({name,ok,detail});
add('package and lock versions agree',pkg.version===lock.version&&pkg.version===lock.packages[''].version,`package=${pkg.version}; lock=${lock.version}`);
add('Express is declared',Boolean(pkg.dependencies&&pkg.dependencies.express&&lock.packages['node_modules/express']), 'Express must be declared and locked.');
add('bcryptjs is declared',Boolean(pkg.dependencies&&pkg.dependencies.bcryptjs&&lock.packages['node_modules/bcryptjs']), 'bcryptjs must be declared and locked.');
for(const f of ['server.js','admin-extras.js','finance-exception-queue-db-integration-test.js'])add(`required source: ${f}`,fs.existsSync(f), 'Required integration source file.');
const server=fs.readFileSync('server.js','utf8');
const extras=fs.readFileSync('admin-extras.js','utf8');
add('finance exception routes are mounted',server.includes("require('./admin-extras')")&&extras.includes("app.get('/api/admin/finance/exceptions',A")&&extras.includes("app.post('/api/admin/finance/exceptions/:id/review',A"),'Both review endpoints must be mounted behind the admin guard.');
let missing=[];
for(const name of ['express','bcryptjs'])try{require.resolve(name)}catch{missing.push(name)}
add('runtime dependencies are installed',missing.length===0,missing.length?`Missing: ${missing.join(', ')}. Run npm ci in the project directory before API integration tests.`:'All runtime dependencies resolve.');
let failed=0,blocked=false;
for(const c of checks){console.log(`${c.ok?'PASS':(c.name==='runtime dependencies are installed'?'BLOCKED':'FAIL')} ${c.name} — ${c.detail}`);if(!c.ok){if(c.name==='runtime dependencies are installed')blocked=true;else failed++;}}
console.log(`\nAPI integration readiness: ${checks.filter(c=>c.ok).length}/${checks.length} checks passed; ${blocked?'BLOCKED by missing runtime dependencies':failed?'FAILED':'ready'}.`);
if(failed)process.exitCode=1;else if(blocked)process.exitCode=2;
