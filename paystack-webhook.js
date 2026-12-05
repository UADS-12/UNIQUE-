'use strict';
const crypto=require('node:crypto');
function safeEqualHex(a,b){if(!/^[0-9a-f]{128}$/i.test(String(a||''))||!/^[0-9a-f]{128}$/i.test(String(b||'')))return false;const x=Buffer.from(a,'hex'),y=Buffer.from(b,'hex');return x.length===y.length&&crypto.timingSafeEqual(x,y)}
function verify({rawBody,headers={},webhookSecret='',secretKey='',nowSeconds=Math.floor(Date.now()/1000)}){
 if(!rawBody)return {ok:false,method:'none',reason:'Missing raw request body.'};
 const h={};for(const [k,v] of Object.entries(headers))h[String(k).toLowerCase()]=String(v||'');
 const modern=h['paystack-signature'];
 if(modern&&webhookSecret){
  if(!webhookSecret.startsWith('whsec_'))return {ok:false,method:'modern',reason:'Webhook signing secret has an invalid prefix.'};
  const parts=modern.split(',').map(x=>x.trim()),tPart=parts.find(x=>x.startsWith('t=')),time=Number(tPart?.slice(2));
  if(!Number.isInteger(time)||Math.abs(nowSeconds-time)>300)return {ok:false,method:'modern',reason:'Webhook timestamp is missing or outside the five-minute window.'};
  const signatures=parts.filter(x=>x.startsWith('v1=')).map(x=>x.slice(3).split(':').slice(-1)[0]).filter(Boolean);
  const expected=crypto.createHmac('sha512',webhookSecret).update(String(time)+'.').update(rawBody).digest('hex');
  return {ok:signatures.some(sig=>safeEqualHex(sig,expected)),method:'modern',reason:signatures.length?'Signature comparison completed.':'No v1 signature was supplied.'};
 }
 const legacy=h['x-paystack-signature'];
 if(legacy&&secretKey){const expected=crypto.createHmac('sha512',secretKey).update(rawBody).digest('hex');return {ok:safeEqualHex(legacy,expected),method:'legacy',reason:'Legacy X-Paystack-Signature verification used; migrate to Paystack-Signature.'}}
 return {ok:false,method:'none',reason:'No supported signed webhook header and secret pair was available.'};
}
module.exports={verify};
