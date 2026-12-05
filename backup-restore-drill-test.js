// Isolated SQLite recovery drill. This verifies SQLite backup bytes can be
// restored and queried; it does not replace an off-server production restore.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { DatabaseSync, backup } = require('node:sqlite');

(async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'uads-restore-drill-'));
  const sourcePath = path.join(root, 'source.sqlite');
  const backupPath = path.join(root, 'uads-backup-drill.sqlite');
  const restoredPath = path.join(root, 'restored.sqlite');
  let source, restored;
  try {
    source = new DatabaseSync(sourcePath);
    source.exec(`PRAGMA foreign_keys=ON;
      CREATE TABLE customers(id TEXT PRIMARY KEY, name TEXT NOT NULL);
      CREATE TABLE orders(id TEXT PRIMARY KEY, customer_id TEXT NOT NULL REFERENCES customers(id), ref TEXT UNIQUE NOT NULL, amount REAL NOT NULL);
      CREATE TABLE payments(id TEXT PRIMARY KEY, order_id TEXT NOT NULL REFERENCES orders(id), status TEXT NOT NULL);
      CREATE TABLE refunds(id TEXT PRIMARY KEY, order_id TEXT NOT NULL REFERENCES orders(id), status TEXT NOT NULL);
      CREATE TABLE settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);
      INSERT INTO customers VALUES('customer-1','UADS Restore Test');
      INSERT INTO orders VALUES('order-1','customer-1','UADS-RESTORE-TEST',5.50);
      INSERT INTO payments VALUES('payment-1','order-1','Paid');
      INSERT INTO refunds VALUES('refund-1','order-1','Requested');
      INSERT INTO settings VALUES('business_name','UNIQUE AND AUTHORISED DATA SHOP');`);

    await backup(source, backupPath);
    assert.ok(fs.statSync(backupPath).size > 0, 'backup file is not empty');
    fs.copyFileSync(backupPath, restoredPath);
    restored = new DatabaseSync(restoredPath);
    assert.equal(restored.prepare('PRAGMA integrity_check').get().integrity_check, 'ok');
    assert.equal(restored.prepare('SELECT COUNT(*) AS n FROM customers').get().n, 1);
    assert.equal(restored.prepare('SELECT COUNT(*) AS n FROM orders').get().n, 1);
    assert.equal(restored.prepare('SELECT COUNT(*) AS n FROM payments').get().n, 1);
    assert.equal(restored.prepare('SELECT COUNT(*) AS n FROM refunds').get().n, 1);
    assert.equal(restored.prepare("SELECT value FROM settings WHERE key='business_name'").get().value, 'UNIQUE AND AUTHORISED DATA SHOP');
    assert.equal(restored.prepare('PRAGMA foreign_key_check').all().length, 0);
    console.log('PASS isolated SQLite backup restore drill: integrity, core records, settings and foreign keys verified');
  } finally {
    if (restored) restored.close();
    if (source) source.close();
    fs.rmSync(root, { recursive: true, force: true });
  }
})().catch(error => { console.error(error); process.exit(1); });
