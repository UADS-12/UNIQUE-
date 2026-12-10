'use strict';
const assert=require('node:assert/strict');
const {validateTransfer}=require('./paystack-transfer-guard');
const base={status:'success',reference:'TRF-123',amount:1250,currency:'GHS',recipient:{name:'UADS Test Account',details:{account_number:'0241234567'}}};
const args={transfer:base,expectedReference:'TRF-123',expectedAmount:12.5,expectedRecipientName:'UADS Test Account',expectedAccount:'0241234567'};
const checks=[
 ['valid provider transfer is accepted',validateTransfer(args).ok],
 ['wrong reference is rejected',!validateTransfer({...args,expectedReference:'OTHER'}).ok],
 ['pending transfer is rejected',!validateTransfer({...args,transfer:{...base,status:'pending'}}).ok],
 ['failed transfer is rejected',!validateTransfer({...args,transfer:{...base,status:'failed'}}).ok],
 ['amount mismatch is rejected',!validateTransfer({...args,transfer:{...base,amount:1249}}).ok],
 ['fractional or unsafe provider amount is rejected',!validateTransfer({...args,transfer:{...base,amount:12.5}}).ok],
 ['wrong currency is rejected',!validateTransfer({...args,transfer:{...base,currency:'USD'}}).ok],
 ['wrong recipient name is rejected',!validateTransfer({...args,transfer:{...base,recipient:{...base.recipient,name:'Other Person'}}}).ok],
 ['wrong recipient account is rejected',!validateTransfer({...args,transfer:{...base,recipient:{...base.recipient,details:{account_number:'0240000000'}}}}).ok],
 ['Ghana local and international phone forms normalize',validateTransfer({...args,expectedAccount:'233241234567'}).ok],
 ['missing recipient details fail closed',!validateTransfer({...args,transfer:{...base,recipient:{name:'UADS Test Account'}}}).ok],
 ['missing transfer fails closed',!validateTransfer({...args,transfer:null}).ok]
];
for(const [name,ok] of checks){console.log(`${ok?'PASS':'FAIL'} ${name}`);assert.ok(ok,name)}
console.log(`PASS ${checks.length}/${checks.length} Paystack transfer guard checks`);
