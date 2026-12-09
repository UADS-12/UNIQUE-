const fs = require('fs');
const p = 'UADS-MASTER-PLAN-19-SECTION-AUDIT-v1.4.29.md';
const s = fs.readFileSync(p, 'utf8');
const checks = [
  ['19 sections are recorded', (s.match(/^\|\s*\d+\s*\|/gm) || []).length === 19],
  ['30 checklist entries are recorded', (s.match(/^\d+\.\s+\[[ x]\]/gm) || []).length === 30],
  ['13-hour refund policy retained', s.includes('13-hour refund')],
  ['supplier integration remains externally gated', s.includes('supplier purchase') && s.includes('supplier connection Blocked')],
  ['Paystack sandbox remains a launch gate', s.includes('Paystack sandbox')],
  ['runtime dependency blocker is explicit', s.includes('Cannot resolve `express`') || s.includes('could not resolve `express`') || s.includes('missing Express dependency')],
  ['no production deployment is claimed', s.includes('NOT DEPLOYED')],
  ['owner approval remains required', s.includes('owner approval')],
  ['approved 12-game collection and exclusions are recorded', s.includes('12-game') && s.includes('18, 58 and 75')],
];
let failed = 0;
for (const [name, ok] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); if (!ok) failed++; }
console.log(`Master-plan audit checks: ${checks.length - failed}/${checks.length} PASS`);
process.exitCode = failed ? 1 : 0;
