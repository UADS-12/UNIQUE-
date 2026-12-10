'use strict';
function validateSettlement({payment,order,tx,mode}){
 if(!payment||!order||!tx)return {ok:false,reason:'Payment, order or provider transaction is missing.'};
 if(String(tx.reference||'')!==String(payment.reference||''))return {ok:false,reason:'Payment reference does not match.'};
 if(String(tx.status||'').toLowerCase()!=='success')return {ok:false,reason:'Paystack has not confirmed a successful payment.'};
 if(String(tx.currency||'').toUpperCase()!=='GHS')return {ok:false,reason:'Payment currency does not match GHS.'};
 if(tx.domain&&String(tx.domain)!==String(mode))return {ok:false,reason:'Payment environment does not match UADS configuration.'};
 const expected=Math.round(Number(order.amount)*100),recorded=Math.round(Number(payment.amount)*100),received=Number(tx.amount);
 if(!Number.isSafeInteger(expected)||expected<1||recorded!==expected||!Number.isSafeInteger(received)||received!==expected)return {ok:false,reason:'Payment amount does not match the order and payment record.'};
 const metadata=tx.metadata&&typeof tx.metadata==='object'?tx.metadata:{};
 if(metadata.order_ref&&String(metadata.order_ref)!==String(order.ref))return {ok:false,reason:'Paystack order metadata does not match.'};
 if(metadata.customer_id&&String(metadata.customer_id)!==String(order.customer_id))return {ok:false,reason:'Paystack customer metadata does not match.'};
 if(payment.status==='Paid'&&order.payment_status==='Paid')return {ok:true,already:true};
 if(payment.status!=='Pending'||order.payment_status!=='Unpaid'||order.status!=='Awaiting Payment')return {ok:false,reason:'Order is no longer eligible for first-time payment settlement; administrator review is required.'};
 return {ok:true,already:false};
}
module.exports={validateSettlement};
