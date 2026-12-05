process.env.DB_FILE=require('path').join(require('os').tmpdir(),'uads-guest-test.sqlite');process.env.ADMIN_EMAIL='boss@uads.test';process.env.ADMIN_PASSWORD='Passw0rdOne';process.env.PUBLIC_URL='https://shop.example.org';
const fs=require('fs');try{fs.unlinkSync(process.env.DB_FILE)}catch{}
const {DatabaseSync}=require('node:sqlite');
const app=require('./server.js');
const srv=app.listen(0,async()=>{const base='http://127.0.0.1:'+srv.address().port;
const mk=()=>{let ck='';return async(m,u,b)=>{const r=await fetch(base+u,{method:m,headers:{'content-type':'application/json','x-requested-with':'uads',cookie:ck},body:b?JSON.stringify(b):undefined});const sc=r.headers.get('set-cookie');if(sc)ck=sc.split(';')[0];const t=await r.text();let j;try{j=JSON.parse(t)}catch{j=t}return{s:r.status,j,t}}};
let fails=0;const ok=(n,c)=>{if(!c)fails++;console.log((c?'PASS ':'FAIL ')+n)};
const ad=mk();await ad('POST','/api/admin/login',{email:'boss@uads.test',password:'Passw0rdOne'});
await ad('PUT','/api/admin/products/2',{price:10,active:true});
let r=await ad('POST','/api/admin/agents',{name:'Agent One',phone:'0201112233',email:'agent@uads.test',password:'Passw0rdOne',slug:'agent-one'});
const d=new DatabaseSync(process.env.DB_FILE);

// --- guest start validation
const g1=mk();
r=await g1('POST','/api/guest/start',{name:'A',phone:'0541234567'});ok('guest start rejects a too-short name',r.s===400);
r=await g1('POST','/api/guest/start',{name:'Ama Mensah',phone:'12345'});ok('guest start rejects a bad phone number',r.s===400);
r=await g1('POST','/api/guest/start',{name:'Ama Mensah',phone:'0541234567',email:'not-an-email'});ok('guest start rejects a bad email',r.s===400);
r=await g1('GET','/api/me');ok('no session before guest start',r.s===401);
r=await g1('POST','/api/guest/start',{name:'Ama Mensah',phone:'0541234567'});ok('guest start works without email or password',r.s===200&&r.j.guest===true);
r=await g1('GET','/api/me');ok('guest /me shows real phone, no placeholder email, is_guest',r.s===200&&r.j.is_guest===true&&r.j.phone==='0541234567'&&r.j.email===null);
const row=d.prepare('SELECT phone,email,is_guest,guest_contact FROM customers WHERE is_guest=1').get();
ok('guest record uses a private placeholder email and a non-login phone key',/^guest-[0-9a-f]{12}@shop\.example\.org$/.test(row.email)&&row.phone.startsWith('0541234567#')&&row.guest_contact==='0541234567');

// --- guest orders: main shop and agent store
r=await g1('POST','/api/orders',{gb:2,recipient:'0549998888',idem_key:'g1'});ok('guest can create a main-shop order',r.s===200&&/^UADS-/.test(r.j.ref));
const mainRef=r.j.ref;
r=await g1('POST','/api/orders',{gb:2,recipient:'0549998866',promo_code:'SAVE',idem_key:'g2'});ok('guest cannot use promo codes',r.s===400&&/free account/i.test(r.j.error));
r=await g1('POST','/api/orders',{gb:2,recipient:'0549998877',agent_slug:'agent-one',idem_key:'g3'});ok('guest can create an agent-store order',r.s===200&&r.j.agent_slug==='agent-one');
const agentRef=r.j.ref;
r=await g1('GET','/api/orders');ok('guest sees only their own two orders',r.s===200&&r.j.length===2);

// --- isolation: same phone again must not reach the first guest's orders
const g2=mk();await g2('POST','/api/guest/start',{name:'Someone Else',phone:'0541234567'});
r=await g2('GET','/api/orders');ok('second guest with the same phone sees no earlier orders',r.s===200&&r.j.length===0);
const lg=mk();r=await lg('POST','/api/login',{id:'0541234567',password:'anything1A'});ok('a guest phone number cannot be used to log in',r.s===401);

// --- existing real accounts
const reg=mk();await reg('POST','/api/register',{name:'Kofi Owner',phone:'0551112222',email:'kofi@test.com',password:'Passw0rdOne',confirm:'Passw0rdOne'});
const g3=mk();r=await g3('POST','/api/guest/start',{name:'Kofi Again',phone:'0551112222',email:'kofi@test.com'});ok('guest start refuses an email that already has an account',r.s===409);
r=await g3('POST','/api/guest/start',{name:'Kofi Again',phone:'0551112222'});ok('a guest may use a phone number that has an account (no history exposed)',r.s===200);
r=await g3('GET','/api/orders');ok('that guest sees no orders from the real account',r.j.length===0);

// --- upgrade to a full account
r=await g1('POST','/api/guest/upgrade',{password:'short',confirm:'short'});ok('upgrade rejects a weak password',r.s===400);
r=await g1('POST','/api/guest/upgrade',{password:'Passw0rdOne',confirm:'Different1A'});ok('upgrade rejects mismatched passwords',r.s===400);
r=await g1('POST','/api/guest/upgrade',{password:'Passw0rdOne',confirm:'Passw0rdOne'});ok('guest can save an account with a password',r.s===200);
r=await g1('GET','/api/me');ok('after upgrade the account is no longer a guest',r.j.is_guest===false&&r.j.phone==='0541234567');
r=await g1('GET','/api/orders');ok('orders are kept after upgrade',r.j.length===2);
const li=mk();r=await li('POST','/api/login',{id:'0541234567',password:'Passw0rdOne'});ok('upgraded customer can log in with phone and password',r.s===200);
r=await li('POST','/api/guest/upgrade',{password:'Passw0rdOne',confirm:'Passw0rdOne'});ok('a full account cannot be upgraded again',r.s===409);
r=await g3('POST','/api/guest/upgrade',{password:'Passw0rdOne',confirm:'Passw0rdOne'});ok('upgrade is refused if the phone already has an account',r.s===409);

// --- admin view hides placeholders
r=await ad('GET','/api/admin/customers');ok('admin customer list shows real guest phone and hides placeholder email',r.j.some(c=>c.is_guest===1&&c.phone==='0541234567')&&!r.j.some(c=>String(c.email||'').startsWith('guest-')));

// --- tracking limits stored in the database
const tr=mk();
r=await tr('POST','/api/track',{ref:mainRef,last4:'0000'});ok('wrong last four digits give a generic not-found',r.s===404);
r=await tr('POST','/api/track',{ref:mainRef,last4:'8888'});ok('correct reference and digits show limited tracking',r.s===200&&r.j.ref===mainRef&&!('recipient' in r.j)&&!('amount' in r.j));
ok('tracking attempts are saved in the database',d.prepare("SELECT COUNT(*) n FROM rate_hits WHERE k LIKE 'trackref:%'").get().n>=2);
const ins=d.prepare('INSERT INTO rate_hits(k,at) VALUES(?,?)');for(let i=0;i<10;i++)ins.run('trackref:'+agentRef,Date.now());
r=await tr('POST','/api/track',{ref:agentRef,last4:'8877'});ok('a single order reference is locked after 10 attempts in an hour',r.s===429);
let last=0;for(let i=0;i<10;i++){r=await tr('POST','/api/track',{ref:'UADS-20260101-AAAAAAAAAAAA',last4:'1111'});last=r.s}ok('tracking is limited per visitor address',last===429);
srv.close();process.exit(fails?1:0)});
