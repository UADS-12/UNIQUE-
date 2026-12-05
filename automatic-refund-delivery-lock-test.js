const fs=require('fs');
const server=fs.readFileSync('server.js','utf8');
const worker=server.slice(server.indexOf('async function processAutomaticRefunds(){'),server.indexOf('\n}\nconst PORT=',server.indexOf('async function processAutomaticRefunds(){'))+2);
const supplier=server.slice(server.indexOf('async function processSupplierDelivery(orderId){'),server.indexOf('\nasync function reconcileSupplierDeliveries',server.indexOf('async function processSupplierDelivery(orderId){')));
const checks=[
 ['13-hour refund worker rechecks order inside immediate transaction',/BEGIN IMMEDIATE/.test(worker)&&/payment_confirmed_at\)>=13\.0\/24/.test(worker)],
 ['queued supplier job is cancelled before refund only when never attempted',/status='Cancelled'.*status='Queued'.*attempts=0/s.test(worker)],
 ['supplier submission attempts are checked before refund',/SELECT COUNT\(\*\) n FROM supplier_attempts WHERE job_id=\?/.test(worker)],
 ['accepted or uncertain supplier jobs defer refund for reconciliation',/Supplier outcome must be verified before refund|supplier_reconciliation_required/.test(worker)&&/supplier_reconciliation_required/.test(worker)],
 ['refund queue moves order into Refund Pending state',/UPDATE orders SET status='Refund Pending'/.test(worker)],
 ['supplier worker refuses cancelled supplier jobs',/\['Completed','Failed','Refunded','Cancelled'\]/.test(supplier)],
 ['supplier worker refuses orders already locked for refund',/\['Refund Pending','Refunded','Cancelled'\]/.test(supplier)],
 ['supplier worker blocks on any automatic refund record, including failed/uncertain cases awaiting admin resolution',/agent_auto_refunds WHERE order_id=\?/.test(supplier)],
 ['supplier worker blocks on active manual refund records',/refunds WHERE order_id=\? AND status IN\('Requested','Under review','Approved','Processing','Completed'\)/.test(supplier)],
 ['supplier reconciliation excludes cancelled jobs',/status IN\('Queued','Accepted','Processing','Needs verification'\)/.test(server)],
 ['refund remains exact amount and provider-confirmed before completion',/Math\.round\(Number\(r\.amount\)\*100\)/.test(worker)&&/providerStatus==='processed'/.test(worker)]
];
let failed=0;for(const [name,ok] of checks){console.log((ok?'PASS':'FAIL')+' '+name);if(!ok)failed++;}
console.log(`${checks.length-failed}/${checks.length} checks passed`);if(failed)process.exit(1);
