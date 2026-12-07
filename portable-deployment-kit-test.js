const fs=require('node:fs');
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
const kit=fs.readFileSync('PORTABLE-DEPLOYMENT-KIT.md','utf8');
const env=fs.readFileSync('ENVIRONMENT-VARIABLES.md','utf8');
const ignore=fs.readFileSync('.gitignore','utf8');
const example=fs.readFileSync('.env.example','utf8');
const master=fs.readFileSync('UADS-MASTER-IDEA-AND-REQUIREMENTS-REGISTER.md','utf8');
const checks=[
 ['portable deployment guide is included',kit.includes('UADS Portable Deployment Kit')],
 ['master idea and requirements register is included',master.includes('Mandatory carry-forward rule')&&master.includes('OpenAI integration requirements')],
 ['master register carries forward every new and previous idea',master.includes('Every new idea')&&master.includes('previously agreed feature')],
 ['official repository import is documented',kit.includes('Create a separate official Git repository')],
 ['persistent SQLite storage is a launch gate',kit.includes('Persistent storage is a launch gate')],
 ['dependency installation and tests are documented',kit.includes('npm ci')&&kit.includes('npm test')],
 ['environment variable register is included',env.includes('UADS Environment Variable Register')],
 ['secrets are excluded from Git',ignore.includes('.env')&&ignore.includes('*.sqlite')&&ignore.includes('backups/')],
 ['example environment warns it is not auto-loaded',example.includes('application does not read .env automatically')],
 ['supplier automatic delivery defaults off',example.includes('UADS_SUPPLIER_AUTO_DELIVERY=false')],
 ['Paystack live mode defaults off',example.includes('PAYSTACK_LIVE_ENABLED=false')],
 ['Paystack automatic refunds default off',example.includes('PAYSTACK_AUTO_REFUNDS_ENABLED=false')],
 ['DataPlug contract gate defaults off',example.includes('DATAPLUG_API_CONTRACT_VERIFIED=false')],
 ['no Render Blueprint was added',!fs.existsSync('render.yaml')],
 ['portable deployment check is wired into static suite',pkg.scripts['test:static'].includes('portable-deployment-kit-test.js')]
];
for(const [name,ok] of checks)console.log(`${ok?'PASS':'FAIL'} ${name}`);
if(checks.some(x=>!x[1]))process.exit(1);
console.log(`${checks.length}/${checks.length} portable deployment kit checks passed.`);
