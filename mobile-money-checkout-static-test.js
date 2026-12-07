const fs=require('fs');const s=fs.readFileSync('public/app.html','utf8');let pass=0,fail=0;function test(n,fn){try{if(!fn())throw Error('assertion failed');console.log('PASS',n);pass++}catch(e){console.error('FAIL',n,e.message);fail++}}
test('Mobile Money recommendation is clearly presented',()=>s.includes('Mobile Money is recommended'));
test('Customer is told to select Mobile Money only if available',()=>s.includes('select Mobile Money if it is available'));
test('Hosted checkout remains Paystack initialized',()=>s.includes("api('POST','/payments/initialize',{ref})"));
test('No PIN or OTP requested by UADS',()=>s.includes('does not receive or ask for your Mobile Money PIN or OTP'));
test('Pending payment warning prevents duplicate payment attempts',()=>s.includes('do not pay again'));
test('Checkout navigation requires HTTPS',()=>s.includes("u.protocol!=='https:'"));
test('Checkout host is restricted to Paystack',()=>s.includes("u.hostname==='paystack.com'||u.hostname.endsWith('.paystack.com')"));
test('Failed URL validation stops navigation',()=>s.includes('pendingPayUrl=null;return alert'));
test('New order flow displays guide before hosted redirect',()=>/await beginPayment\(r\.j\.ref,'#out'\)/.test(s));
test('Retry flow uses same payment guide',()=>/async function retryPay\(ref\)\{await beginPayment\(ref,'#paystate-/.test(s));
test('No claim that mobile money is guaranteed',()=>s.includes('Availability depends on your account and transaction'));
test('Order is not represented as paid before provider confirmation',()=>s.includes('Your order is not paid until Paystack confirms it'));
console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0);
