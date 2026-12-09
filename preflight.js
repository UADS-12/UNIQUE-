#!/usr/bin/env node
// UADS deployment preflight. Checks configuration without printing secrets or changing data.
const fs = require('node:fs');
const path = require('node:path');
const major = Number(process.versions.node.split('.')[0]);
const minor = Number(process.versions.node.split('.')[1]);
const checks = [];
const add = (name, ok, detail, severity = 'ERROR') => checks.push({name, ok, detail, severity});
add('Node.js version', major > 22 || (major === 22 && minor >= 13), `Detected ${process.versions.node}; requires 22.13 or newer.`);
for (const dependency of ['express', 'bcryptjs']) {
  try { require.resolve(dependency); add(`Dependency: ${dependency}`, true, 'Installed.'); }
  catch { add(`Dependency: ${dependency}`, false, `Missing. Run npm install in the project directory.`); }
}
const adminPath = String(process.env.ADMIN_PORTAL_PATH || '/uads-owner-console');
add('Private administrator path', /^\/[A-Za-z0-9_-]{8,80}$/.test(adminPath), 'Must be a private path of 8–80 letters, numbers, underscores or hyphens.');
if (process.env.ADMIN_EMAIL && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(process.env.ADMIN_EMAIL)) add('Administrator email format', false, 'ADMIN_EMAIL is not a valid email format.');
else {
  const seeded = Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD && !/REPLACE|CHANGE_ME|YOUR_/i.test(process.env.ADMIN_PASSWORD));
  add('Administrator seed configuration', seeded, 'Set a real administrator email and a unique password before the first owner account is created.', 'WARN');
}
const secret = process.env.PAYSTACK_SECRET_KEY || '';
const publicHttps = (()=>{try{return new URL(process.env.PUBLIC_URL||'').protocol==='https:'}catch{return false}})();
const validTestKey = secret.startsWith('sk_test_') && !/REPLACE|YOUR_|EXAMPLE/i.test(secret);
const validLiveKey = secret.startsWith('sk_live_') && !/REPLACE|YOUR_|EXAMPLE/i.test(secret);
if (validTestKey) add('Paystack test key', process.env.NODE_ENV !== 'production' || process.env.PAYSTACK_TEST_IN_PRODUCTION === 'true', 'Sandbox key detected; production test mode requires an explicit override.');
else if (validLiveKey) add('Paystack live configuration gate', process.env.NODE_ENV === 'production' && publicHttps && process.env.PAYSTACK_LIVE_ENABLED === 'true', 'Live mode requires production environment, HTTPS PUBLIC_URL and PAYSTACK_LIVE_ENABLED=true. Provider account eligibility and approval must be satisfied separately.');
else add('Paystack configuration', false, secret ? 'Invalid key prefix or placeholder values are not valid.' : 'Not configured; checkout should remain unavailable.', secret ? 'ERROR' : 'WARN');
if (process.env.PAYSTACK_AUTO_REFUNDS_ENABLED === 'true' && !(validLiveKey && process.env.NODE_ENV === 'production' && publicHttps && process.env.PAYSTACK_LIVE_ENABLED === 'true')) add('Automatic refund safety gate', false, 'Automatic payouts require a ready live Paystack configuration in production.', 'ERROR');
if (validLiveKey) add('Paystack webhook signing secret', String(process.env.PAYSTACK_WEBHOOK_SECRET||'').startsWith('whsec_'), 'Use the current Paystack-Signature webhook signing secret for live events; the legacy X-Paystack-Signature fallback is for migration only.', 'WARN');
const supplierKey=String(process.env.DATAPLUG_API_KEY||'');
const supplierContractVerified=process.env.DATAPLUG_API_CONTRACT_VERIFIED==='true';
add('DATAPLUG supplier credentials',!!supplierKey,'Set DATAPLUG_API_KEY privately in the hosting environment; this check does not contact or validate the supplier account.','WARN');
add('DATAPLUG API contract verification',supplierContractVerified,'Keep false until the provider confirms the API hostname, endpoints, authentication, payloads, statuses and webhook signature rules in written documentation.','WARN');
if(process.env.UADS_SUPPLIER_AUTO_DELIVERY==='true'&&(!supplierKey||!supplierContractVerified))add('Supplier auto-delivery safety gate',false,'Automatic delivery requires both a private DATAPLUG_API_KEY and explicit API contract verification.','ERROR');
if(process.env.DATAPLUG_WEBHOOK_SECRET)add('DATAPLUG webhook signing secret',String(process.env.DATAPLUG_WEBHOOK_SECRET).startsWith('whsec_'),'Store the provider signing secret privately; preflight does not test webhook delivery.','WARN');
if (!process.env.PUBLIC_URL) add('Public HTTPS URL', false, 'Set PUBLIC_URL to the HTTPS site address before testing checkout.', 'WARN');
else { try { const u = new URL(process.env.PUBLIC_URL); add('Public HTTPS URL', u.protocol === 'https:', 'PUBLIC_URL must use HTTPS.'); } catch { add('Public HTTPS URL', false, 'PUBLIC_URL must be a valid URL.'); } }
const publicDir = path.resolve(__dirname, 'public');
const isInside = (target, parent) => {
  const relative = path.relative(parent, target);
  return relative === '' || (!relative.startsWith('..' + path.sep) && relative !== '..' && !path.isAbsolute(relative));
};
const dbFile = path.resolve(process.env.DB_FILE || path.join(__dirname, 'uads.db'));
add('Database file privacy', !isInside(dbFile, publicDir), 'DB_FILE must be outside the publicly served directory.');
try {
  const dbParent = path.dirname(dbFile);
  fs.accessSync(dbParent, fs.constants.W_OK);
  add('Database directory', true, 'Database parent directory exists and is writable.');
} catch {
  add('Database directory', false, 'Create the database parent directory and grant the service write access.');
}
const backupDir = path.resolve(process.env.UADS_BACKUP_DIR || path.join(__dirname, 'backups'));
const backupIsPrivate = !isInside(backupDir, publicDir);
add('Backup directory privacy', backupIsPrivate, 'Backups must be stored outside the publicly served directory.');
if (backupIsPrivate) {
  try {
    fs.mkdirSync(backupDir, {recursive:true});
    fs.accessSync(backupDir, fs.constants.W_OK);
    add('Backup directory', true, 'Directory exists and is writable.');
  } catch {
    add('Backup directory', false, 'Directory cannot be created or written.');
  }
} else {
  add('Backup directory', false, 'Unsafe public backup path was not created.');
}
add('Production mode', process.env.NODE_ENV === 'production', 'Set NODE_ENV=production on the live service so secure session cookies are enabled.', 'WARN');
let failed = 0, warnings = 0;
for (const c of checks) {
  if (!c.ok && c.severity === 'ERROR') failed++;
  if (!c.ok && c.severity === 'WARN') warnings++;
  console.log(`${c.ok ? 'PASS' : c.severity}: ${c.name} — ${c.detail}`);
}
console.log(`\nPreflight summary: ${checks.filter(c=>c.ok).length} passed, ${warnings} warning(s), ${failed} blocking error(s).`);
if (failed) process.exitCode = 1;
