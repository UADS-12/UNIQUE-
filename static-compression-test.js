'use strict';
const assert=require('node:assert/strict');
const zlib=require('node:zlib');
const fs=require('node:fs');
const {staticCompression,acceptedEncoding,MIN_BYTES,MAX_BYTES}=require('./static-compression');
let passed=0;
function test(name,fn){fn();passed++;console.log(`PASS ${name}`)}
function response(headers={},statusCode=200){
 const h=new Map(Object.entries(headers).map(([k,v])=>[k.toLowerCase(),v]));
 return {headersSent:false,statusCode,body:null,ended:false,getHeader(k){return h.get(k.toLowerCase())},setHeader(k,v){h.set(k.toLowerCase(),v)},removeHeader(k){h.delete(k.toLowerCase())},write(chunk){this.body=Buffer.concat([this.body||Buffer.alloc(0),Buffer.from(chunk)]);return true},end(chunk){if(chunk!=null&&typeof chunk!=='function')this.body=Buffer.concat([this.body||Buffer.alloc(0),Buffer.from(chunk)]);this.ended=true;this.headersSent=true;return this},header(k){return h.get(k.toLowerCase())}};
}
function run({path='/assets/site.css',method='GET',accept='gzip',headers={'Content-Type':'text/css; charset=utf-8','Cache-Control':'public, max-age=300'},status=200,range}={}){
 const req={path,method,headers:{'accept-encoding':accept,...(range?{range}: {})}};
 const res=response(headers,status);let nextCalled=false;staticCompression(req,res,()=>{nextCalled=true});return {req,res,nextCalled};
}
const body=Buffer.from('body{color:#123456}\n'.repeat(300));
test('Brotli selected when accepted',()=>assert.equal(acceptedEncoding('gzip;q=0.5, br;q=1'),'br'));
test('gzip selected when Brotli refused',()=>assert.equal(acceptedEncoding('br;q=0, gzip;q=0.8'),'gzip'));
test('wildcard encoding is supported',()=>assert.equal(acceptedEncoding('*;q=0.7'),'br'));
test('no encoding selected when all qualities are zero',()=>assert.equal(acceptedEncoding('br;q=0,gzip;q=0'),null));
test('public CSS body compresses with gzip and decodes exactly',()=>{const {res}=run();res.write(body);res.end();assert.equal(res.header('content-encoding'),'gzip');assert.deepEqual(zlib.gunzipSync(res.body),body);assert.equal(res.header('content-length'),String(res.body.length));assert.match(res.header('vary'),/Accept-Encoding/i);assert.equal(res.header('etag'),undefined)});
test('Brotli is used when preferred and decodes exactly',()=>{const {res}=run({accept:'br,gzip'});res.end(body);assert.equal(res.header('content-encoding'),'br');assert.deepEqual(zlib.brotliDecompressSync(res.body),body)});
test('small files are not compressed',()=>{const {res}=run();res.end(Buffer.alloc(MIN_BYTES-1,65));assert.equal(res.header('content-encoding'),undefined)});
test('already encoded responses are not double compressed',()=>{const {res}=run({headers:{'Content-Type':'text/css','Content-Encoding':'deflate'}});res.end(body);assert.equal(res.header('content-encoding'),'deflate')});
test('private and no-store responses are not compressed',()=>{for(const cc of ['private','no-store','no-transform']){const {res}=run({headers:{'Content-Type':'text/css','Cache-Control':cc}});res.end(body);assert.equal(res.header('content-encoding'),undefined)}});
test('non-text responses are not compressed',()=>{const {res}=run({headers:{'Content-Type':'image/png'}});res.end(body);assert.equal(res.header('content-encoding'),undefined)});
test('API routes are bypassed',()=>{const {nextCalled,res}=run({path:'/api/customer/orders'});assert.equal(nextCalled,true);assert.equal(res.header('vary'),undefined)});
test('private app shell is bypassed',()=>{const {nextCalled}=run({path:'/app.html'});assert.equal(nextCalled,true)});
test('range requests are bypassed',()=>{const {nextCalled}=run({range:'bytes=0-100'});assert.equal(nextCalled,true)});
test('HEAD requests are bypassed',()=>{const {nextCalled}=run({method:'HEAD'});assert.equal(nextCalled,true)});
test('oversized assets pass through uncompressed',()=>{const {res}=run();res.write(Buffer.alloc(MAX_BYTES,65));res.end(Buffer.from('x'));assert.equal(res.header('content-encoding'),undefined);assert.equal(res.body.length,MAX_BYTES+1)});
test('existing Vary values are preserved',()=>{const {res}=run({headers:{'Content-Type':'text/css','Vary':'Origin'}});res.end(body);assert.match(res.header('vary'),/Origin/i);assert.match(res.header('vary'),/Accept-Encoding/i)});
const server=fs.readFileSync('server.js','utf8');
test('compression middleware is mounted immediately before public static serving',()=>{assert.match(server,/app\.use\(staticCompression\);\s*app\.use\(express\.static/)});
test('public cache revalidation remains and private app shell stays no-store',()=>{assert.match(server,/public, max-age=300, must-revalidate/);assert.match(server,/Cache-Control':'no-store, private/)});
console.log(`${passed}/${passed} static compression tests passed.`);
