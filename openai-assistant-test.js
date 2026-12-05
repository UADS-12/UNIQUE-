'use strict';
const assert=require('node:assert/strict');const ai=require('./openai-assistant');
(async()=>{
 assert.equal(ai.config({}).configured,false);assert.equal(ai.config({OPENAI_API_KEY:'secret',OPENAI_MODEL:'x'}).model,'x');
 await assert.rejects(()=>ai.ask({message:'hello',env:{},fetchImpl:async()=>{throw Error('must not call')}}),/not configured/);
 let sent;const result=await ai.ask({message:'How do I track an order?',env:{OPENAI_API_KEY:'test',OPENAI_MODEL:'test-model'},fetchImpl:async(url,opts)=>{sent={url,opts};return{ok:true,json:async()=>({choices:[{message:{content:'Check My Orders.'}}]})}}});
 assert.equal(result.answer,'Check My Orders.');assert.equal(sent.url,'https://api.openai.com/v1/chat/completions');assert.match(sent.opts.headers.Authorization,/Bearer test/);const body=JSON.parse(sent.opts.body);assert.equal(body.model,'test-model');assert.equal(body.max_tokens,350);
 const admin=await ai.ask({message:'How are sales?',role:'admin',metrics:{orders:2},env:{OPENAI_API_KEY:'test'},fetchImpl:async(u,o)=>({ok:true,json:async()=>({choices:[{message:{content:'Two orders.'}}]})})});assert.equal(admin.answer,'Two orders.');
 await assert.rejects(()=>ai.ask({message:'x',env:{OPENAI_API_KEY:'x'},fetchImpl:async()=>({ok:false,status:429,json:async()=>({})})}),/busy/);
 console.log('OpenAI assistant tests: 7/7 PASS');
})().catch(e=>{console.error(e);process.exit(1)});
