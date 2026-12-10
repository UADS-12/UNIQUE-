const fs=require('node:fs');
const pkg=require('./package.json');
const audit=fs.readFileSync('LAUNCH-COMPLETION-AUDIT-v1.4.24-2026-12-08.md','utf8');
const master=fs.readFileSync('UADS-MASTER-IDEA-AND-REQUIREMENTS-REGISTER.md','utf8');
const completion=fs.readFileSync('UADS-COMPLETION-REGISTER.md','utf8');
const checks=[
 ['package version is 1.4.69',pkg.version==='1.4.69'],
 ['audit records the 803-pass static result',audit.includes('803 PASS output lines')],
 ['audit records the missing Express runtime blocker',audit.includes('Cannot find module \'express\'')],
 ['role-scoped messaging remains explicitly outstanding',audit.includes('Role-scoped messaging')&&audit.includes('not implemented as a complete messaging product')],
 ['Paystack and supplier work remain externally gated',audit.includes('Paystack account approval/configuration')&&audit.includes('verified supplier contract')],
 ['13-hour refund rule remains a launch acceptance gate',audit.includes('latest 13-hour policy')],
 ['release is not falsely marked launch-ready',audit.includes('Status: Not launch-cleared')],
 ['master register retains the audit entry',master.includes('v1.4.24 — consolidated launch completion audit')],
 ['completion register points to the current launch audit',completion.includes('v1.4.24 consolidated completion gate')]
];
let failed=0;for(const [name,ok] of checks){console.log((ok?'PASS ':'FAIL ')+name);if(!ok)failed++}console.log(`${checks.length-failed}/${checks.length} launch audit checks passed.`);if(failed)process.exit(1);
