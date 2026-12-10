'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const server=fs.readFileSync('server.js','utf8'),home=fs.readFileSync('public/index.html','utf8'),faq=fs.readFileSync('public/faq.html','utf8'),store=fs.readFileSync('public/agent-store.html','utf8');
const email='amlalojonas18@gmail.com';
const checks=[
 ['server default support email is the official UADS address',server.includes(`supportEmail:'${email}'`)],
 ['existing blank saved support email falls back to the official address',server.includes("if(!String(config.supportEmail||'').trim())config.supportEmail=DEFAULT_CONFIG.supportEmail")],
 ['public settings exposes the configured support email',server.includes('supportEmail:c.supportEmail')],
 ['homepage displays a clickable mailto support address',home.includes("encodeURIComponent(settings.supportEmail)")&&home.includes("href=\"mailto:")],
 ['Help Centre provides the official support email link',faq.includes(`mailto:${email}`)&&faq.includes(email)],
 ['agent storefront provides the official support email link',store.includes(`mailto:${email}`)&&store.includes(email)],
 ['admin can still edit the support email',fs.readFileSync('public/app.html','utf8').includes('id="cfgEmail"')]
];let failed=0;for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);if(!ok)failed++}console.log(`Support email regression: ${checks.length-failed}/${checks.length} PASS`);process.exitCode=failed?1:0;
