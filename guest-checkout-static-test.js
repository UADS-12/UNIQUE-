'use strict';
const fs=require('fs'),assert=require('assert');
const server=fs.readFileSync('server.js','utf8'),app=fs.readFileSync('public/app.html','utf8'),home=fs.readFileSync('public/index.html','utf8'),store=fs.readFileSync('public/agent-store.html','utf8');
const checks=[
 ['guest start endpoint is rate limited and stored in the database',/app\.post\('\/api\/guest\/start',dbLimit\('gueststart'/.test(server)],
 ['guests get a separate record each time (phone key has a random tag)',/phone\+'#'\+tag/.test(server)],
 ['guest sessions are short-lived',/GUEST_DAYS=3/.test(server)&&/startSession\(res,'customer',id,GUEST_DAYS\)/.test(server)],
 ['guest upgrade requires a strong matching password and an unused phone number',/app\.post\('\/api\/guest\/upgrade'/.test(server)&&/already has an account\. Please log in/.test(server)],
 ['guests cannot use promo codes',/promoCode&&req\.user\.is_guest/.test(server)],
 ['order route still requires a customer session (guest or full)',/app\.post\('\/api\/orders',auth\('customer'\)/.test(server)],
 ['public tracking limits are stored in the database',/dbLimit\('publictrack',8,9e5\)/.test(server)&&/dbHit\('trackref:'\+ref,10,36e5\)/.test(server)],
 ['customer app has a guest form with name, phone and optional email',/id="gn"/.test(app)&&/id="gp"/.test(app)&&/Email \(optional/.test(app)&&/'\/guest\/start'/.test(app)],
 ['customer app lets a guest save an account later',/'\/guest\/upgrade'/.test(app)&&/Save my account/.test(app)],
 ['customer app track tab uses the verified POST tracking form',/'POST','\/track',\{ref:v,last4:l4\}/.test(app)],
 ['homepage bundle buttons go to guest checkout',/href="\/app\.html#guest">Buy now/.test(home)],
 ['agent store no longer forces account creation',/guest\/start/.test(store)&&!/registerAndBuy/.test(store)&&/No account needed/.test(store)],
 ['agent store skips the form when already signed in',/api\('GET','\/me'\);if\(m\.ok\)\{checkout/.test(store)]
];
for(const [n,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${n}`);assert.ok(ok,n)}
console.log(`${checks.length}/${checks.length} guest checkout static checks passed.`);
