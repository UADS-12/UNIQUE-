'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const backup = require('./offsite-backup');
(async () => {
  const key = crypto.randomBytes(32).toString('base64');
  const original = Buffer.from('UADS encrypted backup round-trip test');
  const encrypted = backup.encryptBackup(original, key);
  assert.deepEqual(backup.decryptBackup(encrypted, key), original);
  assert.throws(() => backup.decryptBackup(encrypted, crypto.randomBytes(32).toString('base64')));
  assert.throws(() => backup.encryptBackup(original, Buffer.from('short').toString('base64')));
  const tampered = Buffer.from(encrypted); tampered[tampered.length - 1] ^= 1; assert.throws(() => backup.decryptBackup(tampered, key));
  assert.equal(backup.configStatus({ UADS_GDRIVE_CLIENT_ID:'x', UADS_GDRIVE_CLIENT_SECRET:'x', UADS_GDRIVE_REFRESH_TOKEN:'x', UADS_BACKUP_ENCRYPTION_KEY:Buffer.from('short').toString('base64') }).configured, false);
  assert.equal(backup.configStatus({ UADS_GDRIVE_CLIENT_ID: 'x', UADS_GDRIVE_CLIENT_SECRET: 'x', UADS_GDRIVE_REFRESH_TOKEN: 'x', UADS_BACKUP_ENCRYPTION_KEY: key }).configured, true);
  assert.equal(backup.configStatus({}).configured, false);

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uads-offsite-test-'));
  const file = path.join(dir, 'backup.sqlite'); fs.writeFileSync(file, original);
  const calls = []; let uploadedEncrypted;
  const mockFetch = async (url, init = {}) => {
    calls.push({ url, init });
    if (url.includes('oauth2.googleapis.com')) return { ok: true, json: async () => ({ access_token: 'mock-access-token' }) };
    if (url.includes('upload/drive/v3/files')) { uploadedEncrypted = Buffer.from(await init.body.get('file').arrayBuffer()); return { ok: true, json: async () => ({ id: 'mock-drive-id', name: 'mock-backup.uadsenc' }) }; }
    if (url.includes('drive/v3/files/mock-drive-id')) {
      return { ok: true, arrayBuffer: async () => uploadedEncrypted };
    }
    throw new Error('Unexpected URL');
  };
  try {
    const result = await backup.uploadEncryptedBackup(file, { env: { UADS_GDRIVE_CLIENT_ID: 'id', UADS_GDRIVE_CLIENT_SECRET: 'secret', UADS_GDRIVE_REFRESH_TOKEN: 'refresh', UADS_BACKUP_ENCRYPTION_KEY: key }, fetch: mockFetch });
    assert.equal(result.verified, true);
    assert.equal(result.provider, 'Google Drive');
    assert.equal(result.fileId, 'mock-drive-id');
    assert.equal(calls.length, 3, 'token, upload and download verification are performed');
    console.log('PASS offsite backup encryption, tamper protection, OAuth/upload flow and download checksum verification (mocked Google Drive)');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
})().catch(error => { console.error(error); process.exit(1); });
