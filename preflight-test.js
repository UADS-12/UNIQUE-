#!/usr/bin/env node
// Regression tests for setup preflight. Uses isolated environment and temporary backup folders.
const {spawnSync} = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const script = path.join(__dirname, 'preflight.js');
let passed = 0;
function check(name, condition) {
  if (!condition) { console.error(`FAIL ${name}`); process.exitCode = 1; }
  else { console.log(`PASS ${name}`); passed++; }
}
function run(extra = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uads-preflight-'));
  const env = {PATH: process.env.PATH, HOME: process.env.HOME, UADS_BACKUP_DIR: dir, ...extra};
  const result = spawnSync(process.execPath, [script], {encoding:'utf8', env});
  fs.rmSync(dir, {recursive:true, force:true});
  return {status: result.status, output: result.stdout + result.stderr};
}
const placeholder = run({PAYSTACK_SECRET_KEY:'sk_test_REPLACE_WITH_TEST_KEY', ADMIN_EMAIL:'owner@example.com', ADMIN_PASSWORD:'REPLACE_WITH_A_STRONG_UNIQUE_PASSWORD'});
check('placeholder Paystack key is rejected', placeholder.status !== 0 && placeholder.output.includes('placeholder values are not valid'));
check('placeholder admin password is not counted as configured', placeholder.output.includes('WARN: Administrator seed configuration'));
check('preflight never prints the supplied secret', !placeholder.output.includes('sk_test_REPLACE_WITH_TEST_KEY'));
const valid = run({PAYSTACK_SECRET_KEY:'sk_test_12345678901234567890', ADMIN_EMAIL:'owner@example.com', ADMIN_PASSWORD:'a-unique-test-password-value', PUBLIC_URL:'https://uads-test.example'});
check('test key and non-placeholder owner settings are accepted', valid.output.includes('PASS: Paystack test key') && valid.output.includes('PASS: Administrator seed configuration'));
const liveBlocked=run({PAYSTACK_SECRET_KEY:'sk_live_12345678901234567890',PUBLIC_URL:'https://uads-live.example',NODE_ENV:'production'});
check('live key stays blocked unless explicit live gate is enabled',liveBlocked.output.includes('ERROR: Paystack live configuration gate'));
const liveReady=run({PAYSTACK_SECRET_KEY:'sk_live_12345678901234567890',PUBLIC_URL:'https://uads-live.example',NODE_ENV:'production',PAYSTACK_LIVE_ENABLED:'true'});
check('live configuration gate requires and accepts all explicit settings',liveReady.output.includes('PASS: Paystack live configuration gate'));
const liveWebhook=run({PAYSTACK_SECRET_KEY:'sk_live_12345678901234567890',PUBLIC_URL:'https://uads-live.example',NODE_ENV:'production',PAYSTACK_LIVE_ENABLED:'true',PAYSTACK_WEBHOOK_SECRET:'whsec_live_test'});
check('live webhook signing secret is validated without exposing it',liveWebhook.output.includes('PASS: Paystack webhook signing secret')&&!liveWebhook.output.includes('whsec_live_test'));
const unsafeRefunds=run({PAYSTACK_SECRET_KEY:'sk_test_12345678901234567890',PUBLIC_URL:'https://uads-test.example',PAYSTACK_AUTO_REFUNDS_ENABLED:'true'});
check('automatic refunds cannot be enabled with test-mode configuration',unsafeRefunds.output.includes('ERROR: Automatic refund safety gate'));
const badUrl = run({PUBLIC_URL:'http://uads-test.example'});
check('non-HTTPS public URL is rejected', badUrl.status !== 0 && badUrl.output.includes('PUBLIC_URL must use HTTPS'));
const exposedDb = run({DB_FILE:path.join(__dirname,'public','uads.db')});
check('database inside public directory is rejected', exposedDb.status !== 0 && exposedDb.output.includes('DB_FILE must be outside'));
const exposedBackup = run({UADS_BACKUP_DIR:path.join(__dirname,'public','backups')});
check('backup directory inside public directory is rejected', exposedBackup.status !== 0 && exposedBackup.output.includes('ERROR: Backup directory privacy'));
check('unsafe public backup directory is not created', !fs.existsSync(path.join(__dirname,'public','backups')));
const devMode = run({NODE_ENV:'development'});
check('non-production mode is visibly warned', devMode.output.includes('WARN: Production mode'));
const prodMode = run({NODE_ENV:'production'});
check('production mode is positively identified', prodMode.output.includes('PASS: Production mode'));
const supplierReady=run({DATAPLUG_API_KEY:'dp_test_secret_value',PUBLIC_URL:'https://uads-test.example'});
check('DATAPLUG key presence is reported without exposing the secret',supplierReady.output.includes('PASS: DATAPLUG supplier credentials')&&!supplierReady.output.includes('dp_test_secret_value'));
check('DATAPLUG contract verification remains a warning by default',supplierReady.output.includes('WARN: DATAPLUG API contract verification'));
const supplierAutoBlocked=run({DATAPLUG_API_KEY:'dp_test_secret_value',UADS_SUPPLIER_AUTO_DELIVERY:'true',PUBLIC_URL:'https://uads-test.example'});
check('supplier auto-delivery is blocked without verified API contract',supplierAutoBlocked.status!==0&&supplierAutoBlocked.output.includes('ERROR: Supplier auto-delivery safety gate'));
const supplierVerified=run({DATAPLUG_API_KEY:'dp_test_secret_value',DATAPLUG_API_CONTRACT_VERIFIED:'true',UADS_SUPPLIER_AUTO_DELIVERY:'true',PUBLIC_URL:'https://uads-test.example'});
check('explicit supplier contract verification clears only the configuration gate',supplierVerified.output.includes('PASS: DATAPLUG API contract verification'));
const dbParentMissing = run({DB_FILE:path.join(os.tmpdir(),'uads-missing-parent','db.sqlite')});
check('missing database parent is reported as blocker', dbParentMissing.status !== 0 && dbParentMissing.output.includes('database parent directory'));
console.log(`\n${passed}/19 preflight regression checks passed.`);
