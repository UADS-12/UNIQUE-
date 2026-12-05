'use strict';
const assert=require('node:assert/strict');const {inspect}=require('./paystack-config');
assert.equal(inspect({PAYSTACK_SECRET_KEY:'sk_test_demo',PUBLIC_URL:'https://uads.example'}).ready,true);
assert.equal(inspect({PAYSTACK_SECRET_KEY:'sk_live_demo',PUBLIC_URL:'https://uads.example',NODE_ENV:'production'}).ready,false);
assert.equal(inspect({PAYSTACK_SECRET_KEY:'sk_live_demo',PUBLIC_URL:'https://uads.example',NODE_ENV:'production',PAYSTACK_LIVE_ENABLED:'true'}).ready,true);
assert.equal(inspect({PAYSTACK_SECRET_KEY:'sk_live_demo',PUBLIC_URL:'http://uads.example',NODE_ENV:'production',PAYSTACK_LIVE_ENABLED:'true'}).ready,false);
assert.equal(inspect({PAYSTACK_SECRET_KEY:'sk_test_demo',PUBLIC_URL:'https://uads.example',NODE_ENV:'production'}).ready,false);
console.log('Paystack configuration tests: 5/5 passed.');
