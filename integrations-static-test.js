'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const server=fs.readFileSync('server.js','utf8'),settlement=fs.readFileSync('paystack-settlement-guard.js','utf8'),app=fs.readFileSync('public/app.html','utf8'),home=fs.readFileSync('public/index.html','utf8');
const checks=[
 ['modern timestamped Paystack webhook signature is supported',/paystackWebhook\.verify/.test(server)&&/PAYSTACK_WEBHOOK_SECRET/.test(server)],
 ['live health monitoring warns when webhook signing secret is not migrated',/paystack-webhook-secret-missing/.test(server)],
 ['Paystack live mode is explicitly gated',/PAYSTACK_LIVE_ENABLED/.test(fs.readFileSync('paystack-config.js','utf8'))],
 ['Paystack production requires live key and production environment',/live&&nodeEnv==='production'&&liveEnabled/.test(fs.readFileSync('paystack-config.js','utf8'))],
 ['payment amount and GHS currency are verified',/tx\.currency/.test(settlement)&&/received!==expected/.test(settlement)&&/recorded!==expected/.test(settlement)],
 ['payment environment domain is matched',/tx\.domain/.test(settlement)&&/mode/.test(settlement)&&/environment does not match/.test(settlement)],
 ['admin can reconcile pending payments',/api\/admin\/payments\/reconcile/.test(server)],
 ['automatic refund payouts require explicit live-production enablement',/PAYSTACK_AUTO_REFUNDS_ENABLED/.test(server)&&/paystackStatus\(\)\.mode!=='live'/.test(server)],
 ['refund requests use a stable provider reference',/reference:refundRef/.test(server)],
 ['refund status is reconciled',/reconcilePaystackRefunds/.test(server)],
 ['DATAPLUG API key is server-side and provider base URL is fixed HTTPS',/DATAPLUG_API_KEY/.test(fs.readFileSync('supplier-bridge.js','utf8'))&&/https:\/\/api\.dataplug\.store\/functions\/v1/.test(fs.readFileSync('supplier-bridge.js','utf8'))],
 ['unsupported SIM eligibility verification is not claimed',!/v1\/number\/verify/.test(fs.readFileSync('supplier-bridge.js','utf8'))&&/does not provide a SIM activity/.test(server)],
 ['supplier delivery only starts after verified payment',/if\(supplier\.autoDelivery&&supplier\.configured/.test(server)&&/applyVerifiedPayment/.test(server)],
 ['supplier delivery stores provider order ID and avoids blind repurchase',/provider_order_id/.test(server)&&/never resubmitted automatically/.test(server)],
 ['supplier purchase is atomically claimed once',/SET status='Submitting'.*status='Queued' AND provider_order_id IS NULL/.test(server)&&/job\.status!=='Queued'/.test(server)],
 ['supplier status polling fallback runs every 45 seconds',/reconcileSupplierDeliveries\(\).*45\*1000/.test(server)],
 ['DATAPLUG signed webhook verifies timestamp and HMAC',/verifyWebhook/.test(fs.readFileSync('supplier-bridge.js','utf8'))&&/webhooks\/dataplug/.test(server)],
 ['supplier catalogue refresh preserves UADS retail prices',/retailPricesChanged:false/.test(server)&&/SET supplier_code=\? WHERE gb/.test(server)],
 ['Telecel and AT catalogue storage exists',/network_bundles/.test(server)&&/TELECEL','AT/.test(server)],
 ['customer catalogue shows network variants',/p\.network\|\|'MTN'/.test(app)],
 ['homepage can display all configured networks',/const active=\(products\|\|\[\]\)\.filter\(p=>p\.available/.test(home)],
 ['admin UI does not claim SIM verification',/Not provided by this API/.test(app)&&!/Verify with supplier/.test(app)],
 ['admin UI exposes read-only supplier check and catalogue refresh',/Check wallet and catalogue/.test(app)&&/refreshSupplierCatalogue/.test(app)]
];
let passed=0;for(const [name,ok] of checks){assert.ok(ok,name);passed++;console.log('PASS',name)}console.log(`Integration static checks: ${passed}/${checks.length} passed.`);
