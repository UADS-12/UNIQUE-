'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const server = fs.readFileSync('server.js', 'utf8');
const ui = fs.readFileSync('public/app.html', 'utf8');
const env = fs.readFileSync('.env.example', 'utf8');
const helper = fs.readFileSync('offsite-backup.js', 'utf8');
const docs = fs.readFileSync('ENVIRONMENT-VARIABLES.md', 'utf8');
const checks = [
  ['off-site backup helper is integrated server-side', server.includes("require('./offsite-backup')")],
  ['manual off-site upload requires admin authentication', /app\.post\('\/api\/admin\/backups\/offsite',A,/.test(server)],
  ['scheduled upload requires bearer token and timing-safe comparison', server.includes("req.get('authorization')") && server.includes('crypto.timingSafeEqual')],
  ['scheduled trigger is rate limited', server.includes("'/api/backup/cron',limit('backupcron'")],
  ['overlapping off-site backups are prevented', server.includes('offsiteBackupRunning')],
  ['backup status does not expose credential values', server.includes("'/api/admin/backups/offsite-status',A") && server.includes('offsiteBackup.configStatus()') && helper.includes('return { configured: driveOAuthConfigured && encryptionConfigured')],
  ['admin UI has an off-site backup action', ui.includes('createUadsOffsiteBackup()')],
  ['admin UI warns that restore drill is still required', ui.includes('A separate restore drill is still required')],
  ['private Google OAuth and encryption placeholders are documented', ['UADS_GDRIVE_CLIENT_ID','UADS_GDRIVE_CLIENT_SECRET','UADS_GDRIVE_REFRESH_TOKEN','UADS_BACKUP_ENCRYPTION_KEY'].every(k => env.includes(k))],
  ['cron token is documented as bearer-only', env.includes('UADS_BACKUP_CRON_TOKEN') && docs.includes('Authorization: Bearer')],
  ['AES-256-GCM and key-loss recovery warning documented', docs.includes('AES-256-GCM') && docs.includes('losing this key makes uploaded backups unrecoverable')],
  ['system health keeps recovery incomplete until restore proof', server.includes("key='backup_last_restore_verified'")]
];
for (const [name, ok] of checks) console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`);
assert.ok(checks.every(x => x[1]), `${checks.filter(x => !x[1]).length} off-site backup static check(s) failed`);
console.log(`${checks.length}/${checks.length} off-site backup static checks passed.`);
