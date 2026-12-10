'use strict';
// A refund is financially complete only when the provider response matches the
// expected refund reference, GHS amount and original Paystack transaction.
function validateRefund({refund,expectedReference,expectedPaymentReference,expectedAmount}){
  if(!refund||String(refund.status||'').toLowerCase()!=='processed')return {ok:false,reason:'Provider has not reported a processed refund.'};
  const reference=String(refund.refund_reference||refund.reference||'');
  if(!expectedReference||reference!==String(expectedReference))return {ok:false,reason:'Refund reference does not match the UADS request.'};
  if(String(refund.currency||'').toUpperCase()!=='GHS')return {ok:false,reason:'Refund currency is missing or is not GHS.'};
  const amount=Number(refund.amount),expectedMinor=Math.round(Number(expectedAmount)*100);
  if(!Number.isSafeInteger(amount)||amount<=0||!Number.isSafeInteger(expectedMinor)||expectedMinor<=0||amount!==expectedMinor)return {ok:false,reason:'Provider refund amount does not match the expected amount.'};
  const tx=refund.transaction;
  const transactionReference=String((tx&&typeof tx==='object'?tx.reference:'')||refund.transaction_reference||'');
  if(transactionReference&&transactionReference!==String(expectedPaymentReference||''))return {ok:false,reason:'Refund is linked to a different original payment.'};
  return {ok:true,amount:Number((amount/100).toFixed(2)),reference,transactionReference:transactionReference||String(expectedPaymentReference||'')};
}
module.exports={validateRefund};
