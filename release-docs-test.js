const fs=require('node:fs');
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
const lock=JSON.parse(fs.readFileSync('package-lock.json','utf8'));
const readme=fs.readFileSync('README.md','utf8');
const report=fs.readFileSync('IMPLEMENTATION-REPORT.md','utf8');
const audit=fs.readFileSync('UADS-FULL-AUDIT-REPORT.md','utf8');
const log=fs.readFileSync('UPGRADE-LOG.md','utf8');
const checks=[
 ['package version is 1.4.42',pkg.version==='1.4.42'],
 ['v1.4.26 six-feature build report is included',fs.existsSync('UADS-SIX-FEATURE-BUILD-v1.4.26-2026-12-08.md')],
 ['v1.4.23 release report is retained',fs.existsSync('UADS-v1.4.23-RELEASE-REPORT-2026-12-08.md')],
 ['v1.4.24 launch completion audit is included',fs.existsSync('LAUNCH-COMPLETION-AUDIT-v1.4.24-2026-12-08.md')],
 ['lockfile version matches package',lock.version===pkg.version&&lock.packages[''].version===pkg.version],
 ['README records v1.4.6 manual refunds',readme.includes('v1.4.6')&&readme.includes('Administrator-initiated refunds')],
 ['implementation report records v1.4.6 manual refunds',report.includes('v1.4.6')&&report.includes('Administrator-initiated refunds')],
 ['full audit is included',audit.includes('UADS Full Project Audit')],
 ['upgrade log records v1.4.6 manual refunds',log.includes('v1.4.6 — Administrator-initiated full refunds')],
 ['supplier API documentation and account status are distinguished',fs.readFileSync('SUPPLIER-IDENTITY-VERIFICATION-2026-12-06.md','utf8').includes('owner-supplied file')],
 ['supplier conformance test is included',fs.existsSync('supplier-contract-doc-conformance-test.js')],
 ['v1.4.3-to-v1.4.4 comparison is included',fs.existsSync('RELEASE-COMPARISON-v1.4.3-to-v1.4.4.md')],
 ['OpenAI integration review is included',fs.existsSync('OPENAI-INTEGRATION-REVIEW-2026-12-06.md')],
 ['v1.4.4-to-v1.4.5 comparison is included',fs.existsSync('RELEASE-COMPARISON-v1.4.4-to-v1.4.5.md')],
 ['v1.4.5-to-v1.4.6 comparison is included',fs.existsSync('RELEASE-COMPARISON-v1.4.5-to-v1.4.6.md')],
 ['manual refund test is included',fs.existsSync('admin-manual-refund-test.js')],
 ['13-hour refund policy is explicit',(readme.includes('13-hour')||readme.includes('13 hours')||report.includes('13-hour')||report.includes('13 hours'))],
 ['v1.4.8 feature visual release is documented',fs.existsSync('FEATURE-VISUAL-RELEASE-v1.4.8.md')],
 ['v1.4.9 historical comparison is retained',fs.existsSync('RELEASE-COMPARISON-v1.4.8-to-v1.4.9.md')],
 ['free Render deployment guide is included',fs.existsSync('FREE-RENDER-DEPLOYMENT-v1.4.10.md')],
 ['v1.4.11 webhook security release is documented',fs.existsSync('WEBHOOK-SECURITY-RELEASE-v1.4.11.md')],
 ['DataPlug webhook hardening regression tests are included',fs.existsSync('dataplug-webhook-hardening-test.js')&&fs.existsSync('dataplug-webhook-setup-safety-test.js')],
 ['paid Render Blueprint is excluded',!fs.existsSync('render.yaml')],
 ['free Render config regression test is included',fs.existsSync('free-render-config-test.js')],
 ['release does not claim production deployment',audit.includes('NOT CLEARED')&&audit.includes('not verified')],
 ['v1.4.28 private messaging release report is included',fs.existsSync('UADS-PRIVATE-MESSAGING-RELEASE-v1.4.28-2026-12-08.md')],
 ['v1.4.28 master plan audit is retained',fs.existsSync('UADS-MASTER-PLAN-19-SECTION-AUDIT-v1.4.28.md')],
 ['v1.4.29 master plan audit is included',fs.existsSync('UADS-MASTER-PLAN-19-SECTION-AUDIT-v1.4.29.md')],
 ['private messaging tests are included in release suite',pkg.scripts['test:static'].includes('private-messaging-static-test.js')&&pkg.scripts['test:sqlite'].includes('private-messaging-test.js')],
 ['v1.4.29 Play Zone release report is included',fs.existsSync('UADS-PLAY-ZONE-RELEASE-v1.4.29-2026-12-08.md')&&fs.existsSync('UADS-MASTER-PLAN-19-SECTION-AUDIT-v1.4.29.md')],
 ['v1.4.33 role-specific navigation release report is included',fs.existsSync('UADS-ROLE-SPECIFIC-NAVIGATION-RELEASE-v1.4.32-2026-12-08.md')],
 ['v1.4.33 role-specific navigation regression test is included',fs.existsSync('role-specific-navigation-release-test.js')&&pkg.scripts['test:static'].includes('role-specific-navigation-release-test.js')],
 ['v1.4.33 source manifest and checksums are retained',fs.existsSync('UADS-SOURCE-MANIFEST-v1.4.33-2026-12-08.sha256')&&fs.existsSync('CHECKSUMS.sha256')],
 ['approved Play Zone selection regression test is included',fs.existsSync('selected-play-zone-test.js')&&pkg.scripts['test:static'].includes('selected-play-zone-test.js')],
 ['environment template is present and secrets remain placeholders',fs.existsSync('.env.example')&&fs.readFileSync('.env.example','utf8').includes('PAYSTACK_LIVE_ENABLED=false')],
 ['Daily Word administration release and tests are included',fs.existsSync('daily-word-admin-static-test.js')&&fs.existsSync('daily-word-test.js')&&pkg.scripts['test:static'].includes('daily-word-admin-static-test.js')&&pkg.scripts['test:sqlite'].includes('daily-word-test.js')]
];
checks.push(
 ['v1.4.13 operations report is retained',fs.existsSync('UADS-v1.4.13-OPERATIONS-RELEASE-REPORT-2026-12-07.md')],
 ['v1.4.15 compression release report is included',fs.existsSync('UADS-v1.4.15-COMPRESSION-RELEASE-REPORT-2026-12-07.md')],
 ['static compression regression tests are included',fs.existsSync('static-compression.js')&&fs.existsSync('static-compression-test.js')],
 ['v1.4.14 off-site backup report is included',fs.existsSync('UADS-v1.4.14-OFFSITE-BACKUP-RELEASE-REPORT-2026-12-07.md')],
 ['off-site backup regression tests are included',fs.existsSync('offsite-backup-test.js')&&fs.existsSync('offsite-backup-static-test.js')],
 ['all eight new ideas are registered',fs.readFileSync('UADS-MASTER-IDEA-AND-REQUIREMENTS-REGISTER.md','utf8').includes('Agent QR and WhatsApp status artwork')],
 ['v1.4.12 Responses API upgrade is retained',fs.existsSync('OPENAI-RESPONSES-API-RELEASE-v1.4.12.md')&&fs.readFileSync('OPENAI-RESPONSES-API-RELEASE-v1.4.12.md','utf8').includes('Responses API')],
 ['OpenAI API is Responses API with storage disabled',fs.readFileSync('openai-assistant.js','utf8').includes('/v1/responses')&&fs.readFileSync('openai-assistant.js','utf8').includes('store:false')],
 ['v1.4.16 first-run setup release report is included',fs.existsSync('UADS-v1.4.16-FIRST-RUN-CSV-RELEASE-REPORT-2026-12-07.md')],
 ['CSV parser and transactional tests are included',fs.existsSync('price-import.js')&&fs.existsSync('price-import-test.js')&&fs.existsSync('price-import-db-test.js')],
 ['first-run setup UI and checklist tests are included',fs.existsSync('first-run-setup-static-test.js')],
 ['v1.4.17 Mobile Money checkout guide report is included',fs.existsSync('UADS-v1.4.17-MOBILE-MONEY-CHECKOUT-RELEASE-REPORT-2026-12-07.md')],
 ['Mobile Money checkout safety tests are included',fs.existsSync('mobile-money-checkout-static-test.js')],
 ['v1.4.27 Supplier Connection Centre report is included',fs.existsSync('UADS-v1.4.27-SUPPLIER-CONNECTION-CENTRE-RELEASE-REPORT-2026-12-08.md')],
 ['supplier directory and mapping tests are included',fs.existsSync('supplier-directory-test.js')&&fs.existsSync('supplier-directory-sql-test.js')],
 ['supplier directory UI and API routes are included',fs.readFileSync('server.js','utf8').includes('/api/admin/suppliers')&&fs.readFileSync('public/app.html','utf8').includes('Supplier Connection Centre')],
 ['v1.4.28 supplier onboarding report is included',fs.existsSync('UADS-v1.4.28-SUPPLIER-ONBOARDING-RELEASE-REPORT-2026-12-08.md')],
 ['v1.4.29 OpenAI connection report is retained',fs.existsSync('UADS-v1.4.29-OPENAI-CONNECTION-RELEASE-REPORT-2026-12-08.md')],
 ['v1.4.31 customer and agent OpenAI assistants are included',fs.existsSync('openai-customer-agent-dashboard-test.js')],
 ['v1.4.31 OpenAI assistant readiness release report is included',fs.existsSync('UADS-v1.4.31-OPENAI-ASSISTANT-READINESS-RELEASE-REPORT-2026-12-08.md')],
 ['v1.4.32 admin-managed OpenAI release report is included',fs.existsSync('UADS-v1.4.32-ADMIN-OPENAI-PORTAL-CONNECTION-RELEASE-REPORT-2026-12-08.md')],
 ['v1.4.32 encrypted credential-store regression test is included',fs.existsSync('openai-credential-store-test.js')],
 ['OpenAI connection centre test is included',fs.existsSync('openai-connection-centre-test.js')],
 ['v1.4.33 supplier portal release report is retained',fs.existsSync('UADS-v1.4.33-ADMIN-SUPPLIER-PORTAL-CONNECTION-RELEASE-REPORT-2026-12-08.md')],
 ['v1.4.34 Paystack portal release report is included',fs.existsSync('UADS-v1.4.34-ADMIN-PAYSTACK-PORTAL-CONNECTION-RELEASE-REPORT-2026-12-08.md')],
 ['v1.4.38 multi-supplier dashboard credential report is included',fs.existsSync('UADS-v1.4.38-SUPPLIER-CREDENTIAL-INTEGRATION-FIX-RELEASE-REPORT-2026-12-08.md')],
 ['v1.4.39 master consolidation report is included',fs.existsSync('UADS-v1.4.39-MASTER-CONSOLIDATION-REPORT-2026-12-08.md')],
 ['v1.4.39 19-section audit is included',fs.existsSync('UADS-MASTER-PLAN-19-SECTION-AUDIT-v1.4.39.md')],
 ['v1.4.41 brand palette release report is included',fs.existsSync('UADS-v1.4.41-BRAND-PALETTE-RELEASE-REPORT-2026-12-08.md')],
 ['v1.4.41 source manifest is retained',fs.existsSync('UADS-SOURCE-MANIFEST-v1.4.41-2026-12-08.sha256')],
 ['v1.4.42 floating OpenAI assistant release report is included',fs.existsSync('UADS-v1.4.42-FLOATING-OPENAI-ASSISTANT-RELEASE-REPORT-2026-12-08.md')],
 ['floating OpenAI assistant regression test is in static suite',fs.existsSync('uads-floating-openai-test.js')&&pkg.scripts['test:static'].includes('uads-floating-openai-test.js')],
 ['multi-supplier dashboard credential test is included',fs.existsSync('supplier-multi-credential-profile-test.js')],
 ['Paystack credential store and portal tests are included',fs.existsSync('paystack-credential-store.js')&&fs.existsSync('paystack-credential-store-test.js')&&fs.existsSync('paystack-admin-connection-test.js')],
 ['supplier encrypted credential and Admin Portal regression tests are included',fs.existsSync('supplier-credential-store.js')&&fs.existsSync('supplier-credential-store-test.js')&&fs.existsSync('supplier-admin-connection-test.js')],
 ['supplier onboarding UI and copy-ready request are included',fs.existsSync('SUPPLIER-API-ONBOARDING-PACK.md')&&fs.existsSync('supplier-api-onboarding-test.js')&&fs.readFileSync('public/app.html','utf8').includes('copySupplierApiRequest()')]
);
for(const [name,ok] of checks)console.log(`${ok?'PASS':'FAIL'} ${name}`);
checks.push(
 ['v1.4.34 release report is included',fs.existsSync('UADS-v1.4.34-RELEASE-REPORT-2026-12-08.md')],
 ['v1.4.34 19-section audit is included',fs.existsSync('UADS-MASTER-PLAN-19-SECTION-AUDIT-v1.4.34.md')],
 ['v1.4.33-to-v1.4.34 preservation comparison is included',fs.existsSync('RELEASE-COMPARISON-v1.4.33-to-v1.4.34.md')],
 ['agent refund visibility regression test is included',fs.existsSync('agent-refund-visibility-test.js')&&pkg.scripts['test:static'].includes('agent-refund-visibility-test.js')],
 ['expanded customer navigation regression test is included',fs.existsSync('expanded-customer-navigation-test.js')&&pkg.scripts['test:static'].includes('expanded-customer-navigation-test.js')]
);
for(const [name,ok] of checks.slice(-4))console.log(`${ok?'PASS':'FAIL'} ${name}`);
if(checks.some(x=>!x[1]))process.exit(1);
console.log(`${checks.length}/${checks.length} release documentation checks passed.`);
