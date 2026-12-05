'use strict';
function inspect(env=process.env){
 const key=String(env.PAYSTACK_SECRET_KEY||'').trim(),nodeEnv=String(env.NODE_ENV||'development'),liveEnabled=env.PAYSTACK_LIVE_ENABLED==='true';
 let publicHttps=false;try{publicHttps=new URL(env.PUBLIC_URL||'').protocol==='https:'}catch{}
 const test=key.startsWith('sk_test_'),live=key.startsWith('sk_live_');
 const ready=!!key&&publicHttps&&(test?nodeEnv!=='production'||env.PAYSTACK_TEST_IN_PRODUCTION==='true':live&&nodeEnv==='production'&&liveEnabled);
 return {configured:!!key,ready,mode:test?'test':live?'live':'unknown',publicHttps,liveEnabled,reason:!key?'Missing PAYSTACK_SECRET_KEY':!publicHttps?'PUBLIC_URL must be HTTPS':test?(nodeEnv==='production'&&env.PAYSTACK_TEST_IN_PRODUCTION!=='true'?'Test key blocked in production':'Test mode enabled'):live?(nodeEnv!=='production'?'Live keys require NODE_ENV=production':!liveEnabled?'Set PAYSTACK_LIVE_ENABLED=true after live account setup':'Live mode enabled'):'Unrecognised Paystack key prefix'};
}
module.exports={inspect};
