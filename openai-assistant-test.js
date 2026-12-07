'use strict';
const assert=require('node:assert/strict');const ai=require('./openai-assistant');
(async()=>{
 assert.equal(ai.config({}).configured,false);assert.equal(ai.config({OPENAI_API_KEY:'test',OPENAI_MODEL:'x'}).model,'x');assert.equal(ai.config({}).api,'responses');
 await assert.rejects(()=>ai.ask({message:'hello',env:{},fetchImpl:async()=>{throw Error('must not call')}}),/not configured/);
 let sent;const result=await ai.ask({message:'How do I track an order?',env:{OPENAI_API_KEY:'test',OPENAI_MODEL:'test-model'},fetchImpl:async(url,opts)=>{sent={url,opts};return{ok:true,json:async()=>({output:[{type:'message',content:[{type:'output_text',text:'Check My Orders.'}]}],usage:{input_tokens:12,output_tokens:7,total_tokens:19}})}}});
 assert.equal(result.answer,'Check My Orders.');assert.equal(sent.url,'https://api.openai.com/v1/responses');assert.match(sent.opts.headers.Authorization,/Bearer test/);const body=JSON.parse(sent.opts.body);assert.equal(body.model,'test-model');assert.equal(body.max_output_tokens,350);assert.equal(body.store,false);assert.equal(body.messages,undefined);assert.deepEqual(result.usage,{prompt_tokens:12,completion_tokens:7,total_tokens:19});
 const admin=await ai.ask({message:'How are sales?',role:'admin',metrics:{orders:2},env:{OPENAI_API_KEY:'test'},fetchImpl:async(u,o)=>({ok:true,json:async()=>({output_text:'Two orders.'})})});assert.equal(admin.answer,'Two orders.');
 await assert.rejects(()=>ai.ask({message:'x',env:{OPENAI_API_KEY:'x'},fetchImpl:async()=>({ok:false,status:429,json:async()=>({error:{code:'rate_limit_exceeded'}})})}),/rate limit/);
 await assert.rejects(()=>ai.ask({message:'x',env:{OPENAI_API_KEY:'x'},fetchImpl:async()=>({ok:false,status:429,json:async()=>({error:{code:'insufficient_quota'}})})}),/usage or credit limit/);
 await assert.rejects(()=>ai.ask({message:'x',env:{OPENAI_API_KEY:'x'},fetchImpl:async()=>({ok:false,status:401,json:async()=>({})})}),/credential was rejected/);
 await assert.rejects(()=>ai.ask({message:'x',env:{OPENAI_API_KEY:'x'},fetchImpl:async()=>({ok:true,json:async()=>({output:[]})})}),/returned no text/);
 assert.deepEqual(ai.usageOf({input_tokens:1,output_tokens:2,total_tokens:3}),{prompt_tokens:1,completion_tokens:2,total_tokens:3});
 console.log('OpenAI Responses API tests: 10/10 PASS');
})().catch(e=>{console.error(e);process.exit(1)});
