'use strict';
const crypto = require('node:crypto');
const fs = require('node:fs');

const sha256 = value => crypto.createHash('sha256').update(value).digest('hex');
const decodeKey = value => {
  if (typeof value !== 'string' || !value.trim()) throw new Error('Backup encryption key is not configured.');
  let key;
  try { key = Buffer.from(value.trim(), 'base64'); } catch { throw new Error('Backup encryption key must be base64 encoded.'); }
  if (key.length !== 32) throw new Error('Backup encryption key must decode to exactly 32 bytes.');
  return key;
};
const configStatus = (env = process.env) => {
  let encryptionConfigured = false;
  try { decodeKey(env.UADS_BACKUP_ENCRYPTION_KEY); encryptionConfigured = true; } catch {}
  const driveOAuthConfigured = Boolean(env.UADS_GDRIVE_CLIENT_ID && env.UADS_GDRIVE_CLIENT_SECRET && env.UADS_GDRIVE_REFRESH_TOKEN);
  return { configured: driveOAuthConfigured && encryptionConfigured, encryptionConfigured, driveOAuthConfigured, folderConfigured: Boolean(env.UADS_GDRIVE_FOLDER_ID) };
};
function encryptBackup(plain, keyValue) {
  const key = decodeKey(keyValue);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(plain), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([Buffer.from('UADSENC1'), iv, tag, ciphertext]);
}
function decryptBackup(encrypted, keyValue) {
  if (!Buffer.isBuffer(encrypted) || encrypted.length < 36 || encrypted.subarray(0, 8).toString() !== 'UADSENC1') throw new Error('Encrypted backup format is invalid.');
  const key = decodeKey(keyValue), iv = encrypted.subarray(8, 20), tag = encrypted.subarray(20, 36), ciphertext = encrypted.subarray(36);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}
async function refreshAccessToken(env, fetchImpl) {
  const body = new URLSearchParams({ client_id: env.UADS_GDRIVE_CLIENT_ID, client_secret: env.UADS_GDRIVE_CLIENT_SECRET, refresh_token: env.UADS_GDRIVE_REFRESH_TOKEN, grant_type: 'refresh_token' });
  const response = await fetchImpl('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body, signal: AbortSignal.timeout(20000) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || typeof data.access_token !== 'string') throw new Error('Google Drive authorization failed; check the private OAuth configuration.');
  return data.access_token;
}
async function uploadEncryptedBackup(filePath, options = {}) {
  const env = options.env || process.env, fetchImpl = options.fetch || globalThis.fetch;
  if (!configStatus(env).configured) throw new Error('Off-server backup is not configured. Set the required Google Drive OAuth and encryption settings privately.');
  if (typeof fetchImpl !== 'function') throw new Error('This Node.js runtime does not provide fetch.');
  const plain = fs.readFileSync(filePath);
  if (!plain.length) throw new Error('Backup file is empty.');
  const encrypted = encryptBackup(plain, env.UADS_BACKUP_ENCRYPTION_KEY);
  const token = await refreshAccessToken(env, fetchImpl);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const metadata = { name: `uads-encrypted-backup-${stamp}.uadsenc`, mimeType: 'application/octet-stream', description: `Encrypted UADS SQLite backup; SHA-256 ${sha256(plain)}` };
  if (env.UADS_GDRIVE_FOLDER_ID) metadata.parents = [env.UADS_GDRIVE_FOLDER_ID];
  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', new Blob([encrypted], { type: 'application/octet-stream' }), metadata.name);
  const created = await fetchImpl('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,size', { method: 'POST', headers: { authorization: `Bearer ${token}` }, body: form, signal: AbortSignal.timeout(60000) });
  const uploaded = await created.json().catch(() => ({}));
  if (!created.ok || typeof uploaded.id !== 'string') throw new Error('Google Drive upload failed; the local verified backup was retained.');
  const downloaded = await fetchImpl(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(uploaded.id)}?alt=media`, { headers: { authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(60000) });
  if (!downloaded.ok) throw new Error('Google Drive upload completed but download verification failed; do not treat it as a verified off-site backup.');
  const returnedEncrypted = Buffer.from(await downloaded.arrayBuffer());
  let restored;
  try { restored = decryptBackup(returnedEncrypted, env.UADS_BACKUP_ENCRYPTION_KEY); } catch { throw new Error('Google Drive backup could not be decrypted during verification.'); }
  const sourceHash = sha256(plain), returnedHash = sha256(restored);
  if (sourceHash !== returnedHash) throw new Error('Google Drive backup verification failed: restored checksum does not match.');
  return { verified: true, provider: 'Google Drive', fileId: uploaded.id, name: uploaded.name || metadata.name, bytes: plain.length, sha256: sourceHash };
}
module.exports = { configStatus, encryptBackup, decryptBackup, uploadEncryptedBackup };
