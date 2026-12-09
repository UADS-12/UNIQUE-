const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const manifest='UADS-SOURCE-MANIFEST-v1.4.42-2026-12-08.sha256';
const checksums='CHECKSUMS.sha256';
function verify(file){const lines=fs.readFileSync(file,'utf8').trim().split(/\r?\n/);let pass=0;for(const line of lines){const m=line.match(/^([a-f0-9]{64})  \.\/(.+)$/);if(!m)throw new Error(`${file}: malformed line ${line}`);const target=m[2];if(!fs.existsSync(target))throw new Error(`${file}: missing ${target}`);const actual=crypto.createHash('sha256').update(fs.readFileSync(target)).digest('hex');if(actual!==m[1])throw new Error(`${file}: checksum mismatch ${target}`);pass++}return pass}
const a=verify(manifest),b=verify(checksums);
if(!fs.readFileSync(checksums,'utf8').includes(`./${manifest}`))throw new Error('CHECKSUMS.sha256 does not cover the current source manifest');
console.log(`PASS v1.4.42 source manifest: ${a} entries verified`);
console.log(`PASS package checksums: ${b} entries verified`);
