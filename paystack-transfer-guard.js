'use strict';
function digits(v){return String(v??'').replace(/\D/g,'')}
function accountKey(v){let d=digits(v);if(d.length===10&&d[0]==='0')d='233'+d.slice(1);return d}
function nameKey(v){return String(v??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')}
function validateTransfer({transfer,expectedReference,expectedAmount,expectedRecipientName,expectedAccount,currency='GHS'}){
  if(!transfer||typeof transfer!=='object')return{ok:false,reason:'Paystack did not return a transfer record.'};
  if(String(transfer.status||'').toLowerCase()!=='success')return{ok:false,reason:'The provider transfer is not marked successful.'};
  if(!expectedReference||String(transfer.reference||'')!==String(expectedReference))return{ok:false,reason:'The provider reference does not match.'};
  const minor=Number(transfer.amount);if(!Number.isSafeInteger(minor)||minor!==Math.round(Number(expectedAmount)*100))return{ok:false,reason:'The provider amount does not exactly match the withdrawal amount.'};
  if(String(transfer.currency||'').toUpperCase()!==String(currency).toUpperCase())return{ok:false,reason:'The provider currency does not match GHS.'};
  const recipient=transfer.recipient||{},details=recipient.details||{};
  if(!expectedRecipientName||nameKey(recipient.name)!==nameKey(expectedRecipientName))return{ok:false,reason:'The provider recipient name does not match the approved destination.'};
  const actual=accountKey(details.account_number),expected=accountKey(expectedAccount);
  if(!expected||!actual||actual!==expected)return{ok:false,reason:'The provider recipient account or mobile number does not match the approved destination.'};
  return{ok:true,reference:String(transfer.reference),amount:minor/100,currency:'GHS',recipientName:String(recipient.name),recipientAccount:actual,status:'success'};
}
module.exports={validateTransfer,accountKey,nameKey};
