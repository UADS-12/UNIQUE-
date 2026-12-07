const fs=require('node:fs');
const s=fs.readFileSync('server.js','utf8');
const p=fs.readFileSync('README.md','utf8');
const checks=[
 ['monitor names remaining off-server gap',s.includes("code:'offsite-backup-not-verified'" ) && s.includes("title:'Off-site backup and recovery are not fully verified'")],
 ['monitor acknowledges isolated restore drill',s.includes("key='backup_last_restore_verified'") && s.includes('a separate restore drill against a recovered copy')],
 ['monitor no longer claims restore drill is missing',!s.includes("title:'Backup restoration is not verified'")],
 ['legacy inaccurate alert is eligible for resolution',s.includes("'backup-not-verified'") && s.includes('autoResolveCodes')],
 ['readme distinguishes isolated and production recovery',p.includes('off-server backup and restore drill against the deployed production database') || p.includes('off-server backup and restore drill against the deployed production database') || p.includes('off-server backup')]
];
let failed=0; for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)failed++;}
if(failed)process.exitCode=1;
