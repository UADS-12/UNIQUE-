process.env.DB_FILE=require('path').join(require('os').tmpdir(),'uads-business-withdrawal-test.sqlite');
process.env.ADMIN_EMAIL='owner@uads.test';process.env.ADMIN_PASSWORD='Passw0rdOne';
const fs=require('node:fs');try{fs.unlinkSync(process.env.DB_FILE)}catch{}
const app=require('./server.js');const totp=require('./totp.js');
const srv=app.listen(0,async()=>{const base='http://127.0.0.1:'+srv.address().port;let ck='';
 const call=async(m,u,b)=>{const r=await fetch(base+u,{method:m,headers:{'content-type':'application/json','x-requested-with':'uads',cookie:ck},body:b?JSON.stringify(b):undefined});const sc=r.headers.get('set-cookie');if(sc)ck=sc.split(';')[0];let j={};try{j=await r.json()}catch{}return{s:r.status,j}};
 let fails=0;const ok=(n,c)=>{if(!c)fails++;console.log((c?'PASS ':'FAIL ')+n)};
 try{
  let r=await call('POST','/api/admin/login',{email:'owner@uads.test',password:'Passw0rdOne'});ok('owner login',r.s===200);
  r=await call('POST','/api/admin/business-withdrawals',{amount:25,source:'UADS business wallet',destination_type:'Mobile Money',destination_name:'UADS Test',destination_detail:'0240000000',mobile_network:'MTN'});ok('request recorded without transfer',r.s===201&&r.j.status==='Requested'&&r.j.message.includes('No money'));
  const ref=r.j.request_ref;
  r=await call('GET','/api/admin/business-withdrawals');ok('balance remains unavailable and transfers disabled',r.s===200&&r.j.available_balance===null&&r.j.live_transfers_enabled===false&&r.j.withdrawals.length===1);
  r=await call('POST','/api/admin/business-withdrawals/1/approve',{code:'123456'});ok('requester cannot approve own request',r.s===403);
  r=await call('POST','/api/admin/business-withdrawals/1/provider-evidence',{provider_reference:'FAKE-REF'});ok('provider reference cannot be added before approval',r.s===409);
  r=await call('POST','/api/admin/business-withdrawals/1/reject',{reason:'Test rejection for audit'});ok('rejection is recorded with reason',r.s===200&&r.j.status==='Rejected');
  r=await call('GET','/api/admin/business-withdrawals/1/audit');ok('audit history preserved',r.s===200&&r.j.some(x=>x.action==='Requested')&&r.j.some(x=>x.action==='Rejected'));
  r=await call('POST','/api/admin/business-withdrawals/1/complete',{provider_reference:'FAKE-REF'});ok('no manual completion endpoint exists',r.s===404);
  r=await call('GET','/api/admin/business-withdrawals');ok('request stays rejected, not completed',r.s===200&&r.j.withdrawals[0].status==='Rejected');
 }catch(e){console.error(e);fails++}finally{srv.close(()=>process.exit(fails?1:0))}
});
