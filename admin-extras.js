// Admin security, reports and customer receipts. Loaded from server.js.
const totp=require('./totp');
const crypto=require('node:crypto');
const financialLedger=require('./financial-ledger');
const paystackTransferGuard=require('./paystack-transfer-guard');
const settlementReconciliation=require('./paystack-settlement-reconciliation');
module.exports=function({app,A,auth,db,q,one,run,log,clean,bad,bcrypt,limit,strongPw,now,resellerData,readConfig,paystackRequest,paystackStatus}){
  for(const col of ['totp_secret TEXT','totp_enabled INTEGER DEFAULT 0','totp_last INTEGER DEFAULT 0']){try{db.exec('ALTER TABLE admins ADD COLUMN '+col)}catch(e){if(!/duplicate column/i.test(e.message))throw e}}
  for(const col of ['approved_by TEXT','approved_at TEXT','processed_by TEXT','provider_status TEXT NOT NULL DEFAULT \"Not verified\"','provider_confirmed_at TEXT','verified_by TEXT']){try{db.exec('ALTER TABLE agent_withdrawals ADD COLUMN '+col)}catch(e){if(!/duplicate column/i.test(e.message))throw e}}
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money=n=>'GH₵ '+Number(n||0).toFixed(2);
  financialLedger.ensure(db);
  app.get('/api/admin/financial-ledger',A,(req,res)=>{
    const limitRows=Math.min(500,Math.max(1,Number(req.query.limit)||200));
    const entries=q('SELECT event_type,order_ref,account,side,amount,currency,source_reference,evidence_reference,recorded_at FROM financial_ledger ORDER BY id DESC LIMIT ?',limitRows);
    res.set('Cache-Control','no-store');res.json({entries,...financialLedger.balance(db)});
  });
  app.get('/api/admin/financial-reconciliation',A,(req,res)=>{
    const missingPayments=q("SELECT p.reference,o.ref order_ref,p.amount,p.payer_customer_id FROM payments p JOIN orders o ON o.id=p.order_id WHERE p.status='Paid' AND NOT EXISTS(SELECT 1 FROM financial_ledger l WHERE l.source_reference='PAYMENT:'||p.reference) ORDER BY p.created_at DESC LIMIT 200");
    const missingDeliveries=q("SELECT o.ref order_ref,o.amount FROM orders o WHERE o.payment_status='Paid' AND o.delivery_status='Delivered' AND NOT EXISTS(SELECT 1 FROM financial_ledger l WHERE l.source_reference='DELIVERY:'||o.ref) ORDER BY o.delivered_at DESC LIMIT 200");
    const missingAutoRefunds=q("SELECT r.refund_reference refund_ref,o.ref order_ref,r.amount,r.payment_reference FROM agent_auto_refunds r JOIN orders o ON o.id=r.order_id WHERE r.status='Completed' AND r.refund_reference IS NOT NULL AND NOT EXISTS(SELECT 1 FROM financial_ledger l WHERE l.source_reference='REFUND:'||r.refund_reference) ORDER BY r.updated_at DESC LIMIT 200");
    const missingManualRefunds=q("SELECT r.refund_ref,o.ref order_ref,p.amount,p.reference payment_reference FROM refunds r JOIN orders o ON o.id=r.order_id LEFT JOIN payments p ON p.order_id=o.id AND p.status='Paid' WHERE r.status='Completed' AND NOT EXISTS(SELECT 1 FROM financial_ledger l WHERE l.source_reference='REFUND:'||r.refund_ref) ORDER BY r.updated_at DESC LIMIT 200");
    const payerGaps=q("SELECT p.reference,o.ref order_ref FROM payments p JOIN orders o ON o.id=p.order_id WHERE p.status='Paid' AND (p.payer_customer_id IS NULL OR p.payer_customer_id<>o.customer_id) LIMIT 200");
    const amountMismatches=q("SELECT p.reference,o.ref order_ref,p.amount payment_amount,o.amount order_amount FROM payments p JOIN orders o ON o.id=p.order_id WHERE p.status='Paid' AND ABS(ROUND(p.amount,2)-ROUND(o.amount,2))>0.009 LIMIT 200");
    const journal=financialLedger.balance(db);
    const exceptions={missingPayments,missingDeliveries,missingAutoRefunds,missingManualRefunds,payerGaps,amountMismatches,unbalancedEvents:journal.unbalancedEvents};
    const exceptionCount=Object.values(exceptions).reduce((n,v)=>n+v.length,0);
    res.set('Cache-Control','no-store');res.json({currency:'GHS',status:exceptionCount?'Review required':'No exceptions found',exceptionCount,exceptions,journalBalanced:journal.balanced,note:'Internal reconciliation only; not proof of bank balance. Payer identity is the signed-in customer account that initiated checkout. Third-party payer checkout is not currently supported. Refunds are tied to the original verified Paystack transaction reference.'});
  });
  // Persistent review queue for Paystack settlement mismatches. This records review workflow only; it never changes payment or ledger facts.
  db.exec(`CREATE TABLE IF NOT EXISTS uads_finance_exceptions(
    id TEXT PRIMARY KEY, settlement_id TEXT NOT NULL, reference TEXT NOT NULL,
    match_status TEXT NOT NULL, amount_minor INTEGER, currency TEXT NOT NULL,
    review_status TEXT NOT NULL DEFAULT 'Open' CHECK(review_status IN('Open','Under review','Closed')),
    review_note TEXT NOT NULL DEFAULT '', first_seen_at TEXT NOT NULL, last_seen_at TEXT NOT NULL,
    reviewed_by TEXT, reviewed_at TEXT, UNIQUE(settlement_id,reference,match_status)
  );
  CREATE INDEX IF NOT EXISTS uads_finance_exceptions_status ON uads_finance_exceptions(review_status,last_seen_at);`);
  app.get('/api/admin/finance/exceptions',A,(req,res)=>{
    const status=String(req.query.status||'');if(status&&!['Open','Under review','Closed'].includes(status))return bad(res,'Choose a valid exception status.');
    const rows=status?q('SELECT * FROM uads_finance_exceptions WHERE review_status=? ORDER BY last_seen_at DESC LIMIT 300',status):q("SELECT * FROM uads_finance_exceptions ORDER BY CASE review_status WHEN 'Open' THEN 0 WHEN 'Under review' THEN 1 ELSE 2 END,last_seen_at DESC LIMIT 300");
    res.set('Cache-Control','no-store');res.json({exceptions:rows,note:'Closing an item records an administrator review only. It does not change payment status, refund status, settlement status, cash balance or the financial ledger.'});
  });
  app.post('/api/admin/finance/exceptions/:id/review',A,limit('financeexceptionreview',30,3600000),(req,res)=>{
    const id=String(req.params.id||'');const row=one('SELECT * FROM uads_finance_exceptions WHERE id=?',id);if(!row)return bad(res,'Finance exception not found.',404);
    const status=String(req.body.status||'');if(!['Under review','Closed','Open'].includes(status))return bad(res,'Choose Open, Under review or Closed.');
    const note=clean(req.body.note,500);if(status!=='Open'&&note.length<8)return bad(res,'Add a review note of at least 8 characters.');
    const at=now();run('UPDATE uads_finance_exceptions SET review_status=?,review_note=?,reviewed_by=?,reviewed_at=? WHERE id=?',status,note,req.user.email,at,id);
    log('admin:'+req.user.email,'finance_exception_reviewed',`id=${id} status=${status}`);
    res.set('Cache-Control','no-store');res.json({ok:true,id,status,reviewed_by:req.user.email,reviewed_at:at,financial_records_changed:false});
  });
  // ---- read-only Paystack settlement reconciliation. Provider settlement status is not bank-statement proof.
  db.exec(`CREATE TABLE IF NOT EXISTS uads_paystack_settlements(
    settlement_id TEXT PRIMARY KEY,
    provider_status TEXT NOT NULL,
    currency TEXT NOT NULL,
    domain TEXT NOT NULL,
    domain_matches INTEGER NOT NULL DEFAULT 0,
    total_amount_minor INTEGER,
    effective_amount_minor INTEGER,
    total_fees_minor INTEGER,
    total_processed_minor INTEGER,
    settlement_date TEXT,
    fetched_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS uads_paystack_settlement_items(
    settlement_id TEXT NOT NULL REFERENCES uads_paystack_settlements(settlement_id),
    provider_transaction_id TEXT NOT NULL DEFAULT '',
    reference TEXT NOT NULL,
    amount_minor INTEGER,
    fees_minor INTEGER,
    currency TEXT NOT NULL,
    provider_status TEXT NOT NULL,
    domain TEXT NOT NULL,
    match_status TEXT NOT NULL,
    fetched_at TEXT NOT NULL,
    PRIMARY KEY(settlement_id,reference)
  );
  CREATE INDEX IF NOT EXISTS uads_paystack_settlement_items_reference ON uads_paystack_settlement_items(reference);`);
  app.get('/api/admin/paystack/settlements',A,limit('paystacksettlementlist',12,3600000),async(req,res)=>{
    try{
      if(!paystackStatus().ready)return bad(res,'Paystack is not ready for read-only settlement reconciliation.',503);
      const page=Math.min(100,Math.max(1,Number.parseInt(req.query.page||'1',10)||1));
      const perPage=Math.min(100,Math.max(1,Number.parseInt(req.query.perPage||'50',10)||50));
      const status=String(req.query.status||'').toLowerCase();
      if(status&&!['pending','success','failed'].includes(status))return bad(res,'Choose pending, success or failed settlement status.');
      const date=(v)=>{if(!v)return '';const d=new Date(String(v));if(!Number.isFinite(d.getTime()))return null;return d.toISOString()};
      const from=date(req.query.from),to=date(req.query.to);if(from===null||to===null)return bad(res,'Use valid date values for the settlement period.');if(from&&to&&from>to)return bad(res,'The start date must be before the end date.');
      const params=new URLSearchParams({page:String(page),perPage:String(perPage)});if(status)params.set('status',status);if(from)params.set('from',from);if(to)params.set('to',to);params.set('subaccount','none');
      const records=await paystackRequest('/settlement?'+params.toString(),{method:'GET',timeout:15000});
      if(!Array.isArray(records))return bad(res,'Paystack returned an unexpected settlement response.',502);
      const mode=String(paystackStatus().mode||'').toLowerCase(),fetched=now(),out=[];
      for(const item of records){
        const check=settlementReconciliation.validateSettlement(item,mode);if(!check.ok)continue;
        const vals=['total_amount','effective_amount','total_fees','total_processed'].map(k=>item[k]==null?null:Number(item[k]));
        run(`INSERT INTO uads_paystack_settlements(settlement_id,provider_status,currency,domain,domain_matches,total_amount_minor,effective_amount_minor,total_fees_minor,total_processed_minor,settlement_date,fetched_at)
          VALUES(?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(settlement_id) DO UPDATE SET provider_status=excluded.provider_status,currency=excluded.currency,domain=excluded.domain,domain_matches=excluded.domain_matches,total_amount_minor=excluded.total_amount_minor,effective_amount_minor=excluded.effective_amount_minor,total_fees_minor=excluded.total_fees_minor,total_processed_minor=excluded.total_processed_minor,settlement_date=excluded.settlement_date,fetched_at=excluded.fetched_at`,
          check.id,check.status,check.currency,check.domain,check.domainMatches?1:0,vals[0],vals[1],vals[2],vals[3],String(item.settlement_date||''),fetched);
        out.push({id:check.id,status:check.status,currency:check.currency,domain:check.domain,domain_matches:check.domainMatches,total_amount: settlementReconciliation.minorToMajor(vals[0]),effective_amount:settlementReconciliation.minorToMajor(vals[1]),total_fees:settlementReconciliation.minorToMajor(vals[2]),total_processed:settlementReconciliation.minorToMajor(vals[3]),settlement_date:item.settlement_date||null,eligible:check.eligible,fetched_at:fetched});
      }
      log('admin:'+req.user.email,'paystack_settlements_listed',`page=${page} perPage=${perPage} received=${records.length}`);
      res.set('Cache-Control','no-store');res.json({settlements:out,page,perPage,mode,bank_deposit_confirmed:false,note:'Paystack settlement status is provider evidence that a payout was processed; it is not a bank statement or independent proof that the funds are visible in UADS bank account. No financial ledger cash balance is created by this read-only query.'});
    }catch(e){log('admin:'+req.user.email,'paystack_settlement_list_error',clean(e.message,160));return bad(res,'Could not retrieve Paystack settlements. Check the connection and try again.',502)}
  });
  app.get('/api/admin/paystack/settlements/:id/reconcile',A,limit('paystacksettlementreconcile',8,3600000),async(req,res)=>{
    const id=String(req.params.id||'');if(!/^\d{1,24}$/.test(id))return bad(res,'Settlement ID is invalid.');
    const settlement=one('SELECT * FROM uads_paystack_settlements WHERE settlement_id=?',id);if(!settlement)return bad(res,'Refresh the Paystack settlement list before reconciling this settlement.',404);
    try{
      if(!paystackStatus().ready)return bad(res,'Paystack is not ready for read-only settlement reconciliation.',503);
      const mode=String(paystackStatus().mode||'').toLowerCase(),fetched=now(),items=[];let page=1,truncated=false;
      for(;page<=10;page++){
        const batch=await paystackRequest(`/settlement/${encodeURIComponent(id)}/transactions?perPage=100&page=${page}`,{method:'GET',timeout:15000});
        if(!Array.isArray(batch))throw new Error('Paystack returned an unexpected settlement transaction response.');
        for(const tx of batch){
          const reference=String(tx.reference||'').trim();if(!reference)continue;
          const payment=one('SELECT id,reference,amount,status FROM payments WHERE reference=?',reference);
          const matched=settlementReconciliation.matchSettlementTransaction(tx,payment,mode);
          const amount=Number.isSafeInteger(Number(tx.amount))?Number(tx.amount):null,fees=Number.isSafeInteger(Number(tx.fees))?Number(tx.fees):null;
          run(`INSERT INTO uads_paystack_settlement_items(settlement_id,provider_transaction_id,reference,amount_minor,fees_minor,currency,provider_status,domain,match_status,fetched_at)
            VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(settlement_id,reference) DO UPDATE SET provider_transaction_id=excluded.provider_transaction_id,amount_minor=excluded.amount_minor,fees_minor=excluded.fees_minor,currency=excluded.currency,provider_status=excluded.provider_status,domain=excluded.domain,match_status=excluded.match_status,fetched_at=excluded.fetched_at`,
            id,String(tx.id||''),reference,amount,fees,String(tx.currency||'').toUpperCase(),String(tx.status||''),String(tx.domain||''),matched.status,fetched);
          items.push({reference,amount: settlementReconciliation.minorToMajor(amount),fees:settlementReconciliation.minorToMajor(fees),currency:String(tx.currency||'').toUpperCase(),provider_status:String(tx.status||''),match_status:matched.status});
        }
        if(batch.length<100){page++;break;}
      }
      if(page>10)truncated=true;
      const matched=items.filter(x=>x.match_status==='MATCHED'),exceptions=items.filter(x=>x.match_status!=='MATCHED');
      for(const x of exceptions){
        const exceptionId=crypto.createHash('sha256').update(id+'|'+x.reference+'|'+x.match_status).digest('hex').slice(0,32);
        run(`INSERT INTO uads_finance_exceptions(id,settlement_id,reference,match_status,amount_minor,currency,review_status,first_seen_at,last_seen_at)
          VALUES(?,?,?,?,?,?,'Open',?,?) ON CONFLICT(settlement_id,reference,match_status) DO UPDATE SET amount_minor=excluded.amount_minor,currency=excluded.currency,last_seen_at=excluded.last_seen_at,review_status=CASE WHEN uads_finance_exceptions.review_status='Closed' THEN 'Open' ELSE uads_finance_exceptions.review_status END`,
          exceptionId,id,x.reference,x.match_status,Number.isFinite(Number(x.amount))?Math.round(Number(x.amount)*100):null,x.currency,fetched,fetched);
      }
      const sum=(arr,key)=>Number(arr.reduce((n,x)=>n+(Number(x[key])||0),0).toFixed(2));
      log('admin:'+req.user.email,'paystack_settlement_reconciled',`settlement=${id} transactions=${items.length} matched=${matched.length} exceptions=${exceptions.length}`);
      res.set('Cache-Control','no-store');res.json({settlement:{id,status:settlement.provider_status,currency:settlement.currency,domain:settlement.domain,domain_matches:!!settlement.domain_matches,provider_total_amount:settlementReconciliation.minorToMajor(settlement.total_amount_minor),provider_effective_amount:settlementReconciliation.minorToMajor(settlement.effective_amount_minor),provider_total_fees:settlementReconciliation.minorToMajor(settlement.total_fees_minor),provider_total_processed:settlementReconciliation.minorToMajor(settlement.total_processed_minor),settlement_date:settlement.settlement_date},transactions_count:items.length,matched_count:matched.length,exception_count:exceptions.length,matched_transaction_amount:sum(matched,'amount'),matched_provider_fees:sum(matched,'fees'),exceptions,truncated,bank_deposit_confirmed:false,ledger_updated:false,note:'This matches Paystack settlement transaction references against UADS payment records. Provider-reported settlement is not independent bank-statement confirmation. No bank cash balance, financial-ledger entry or withdrawal availability is created.'});
    }catch(e){log('admin:'+req.user.email,'paystack_settlement_reconcile_error',`settlement=${id} ${clean(e.message,160)}`);return bad(res,'Could not reconcile this Paystack settlement. The saved settlement record remains unchanged; retry later.',502)}
  });

  const me=req=>one('SELECT * FROM admins WHERE id=?',req.user.id);

  // ---- owner-only administrator invitations. Invitees receive full owner access;
  // use only for a trusted adult business administrator. Tokens are one-use and expire.
  db.exec(`CREATE TABLE IF NOT EXISTS admin_invitations(
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    invited_by TEXT NOT NULL,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    accepted_at TEXT,
    revoked_at TEXT
  );
  CREATE INDEX IF NOT EXISTS admin_invitations_email_status ON admin_invitations(email,accepted_at,revoked_at,expires_at);`);
  app.get('/api/admin/admin-invitations',A,(req,res)=>{
    const a=me(req);if(a.role!=='owner')return bad(res,'Only the authorised owner can manage administrator invitations.',403);
    res.set('Cache-Control','no-store');res.json(q('SELECT id,email,invited_by,created_at,expires_at,accepted_at,revoked_at FROM admin_invitations ORDER BY created_at DESC LIMIT 100'));
  });
  app.post('/api/admin/admin-invitations',A,limit('admininvitecreate',5,36e5),(req,res)=>{
    const a=me(req);if(a.role!=='owner')return bad(res,'Only the authorised owner can invite another administrator.',403);
    if(!a.totp_enabled||!a.totp_secret)return bad(res,'Enable authenticator two-step verification before inviting an administrator.',403);
    const step=totp.verify(a.totp_secret,req.body.code);if(!step||step<=Number(a.totp_last||0))return bad(res,'Enter a fresh, unused authenticator code.',401);
    const email=clean(req.body.email,160).toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return bad(res,'Enter a valid administrator email address.');
    if(one('SELECT id FROM admins WHERE email=?',email))return bad(res,'An administrator account already exists for this email.',409);
    const active=one("SELECT id FROM admin_invitations WHERE email=? AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at>?",email,now());if(active)return bad(res,'There is already an active invitation for this email.',409);
    const token=crypto.randomBytes(32).toString('base64url'),id=crypto.randomUUID(),at=now(),expires=new Date(Date.now()+24*60*60*1000).toISOString(),actor='admin:'+a.email;
    try{db.exec('BEGIN IMMEDIATE');const used=run('UPDATE admins SET totp_last=? WHERE id=? AND totp_last<?',step,a.id,step);if(!used.changes){db.exec('ROLLBACK');return bad(res,'Authenticator code was already used. Request a new code.',401)}run('INSERT INTO admin_invitations(id,email,token_hash,invited_by,created_at,expires_at) VALUES(?,?,?,?,?,?)',id,email,crypto.createHash('sha256').update(token).digest('hex'),actor,at,expires);log(actor,'admin_invitation_created',email+' expires '+expires);db.exec('COMMIT');res.status(201).json({ok:true,id,email,expires_at:expires,invitation_token:token,role:'owner',warning:'This invite grants full owner-level administrator access. Share it only with a trusted adult business administrator through a secure private channel. The token is shown once; it is not emailed automatically.'})}catch(e){try{db.exec('ROLLBACK')}catch{};return bad(res,'Could not create the invitation.',500)}
  });
  app.post('/api/admin/admin-invitations/:id/revoke',A,limit('admininviterevoke',10,36e5),(req,res)=>{
    const a=me(req);if(a.role!=='owner')return bad(res,'Only the authorised owner can revoke invitations.',403);
    const row=one('SELECT * FROM admin_invitations WHERE id=?',req.params.id);if(!row)return bad(res,'Invitation not found.',404);if(row.accepted_at||row.revoked_at)return bad(res,'This invitation is already used or revoked.',409);
    const actor='admin:'+a.email,at=now();run('UPDATE admin_invitations SET revoked_at=? WHERE id=? AND accepted_at IS NULL AND revoked_at IS NULL',at,row.id);log(actor,'admin_invitation_revoked',row.email);res.json({ok:true,revoked:true});
  });
  app.post('/api/admin/invitations/accept',limit('admininviteaccept',5,36e5),(req,res)=>{
    const email=clean(req.body.email,160).toLowerCase(),token=String(req.body.invitation_token||''),password=String(req.body.password||'');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||token.length<30||token.length>100)return bad(res,'Enter the invited email and valid invitation token.');
    if(!strongPw(password))return bad(res,'Choose a password of at least 8 characters with letters and numbers.');
    const hash=crypto.createHash('sha256').update(token).digest('hex');
    try{db.exec('BEGIN IMMEDIATE');const invite=one('SELECT * FROM admin_invitations WHERE email=? AND token_hash=? AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at>?',email,hash,now());if(!invite){db.exec('ROLLBACK');return bad(res,'Invitation is invalid, expired, already used or revoked.',410)}if(one('SELECT id FROM admins WHERE email=?',email)){db.exec('ROLLBACK');return bad(res,'An administrator account already exists for this email.',409)}const id=crypto.randomUUID(),at=now();run("INSERT INTO admins(id,email,pass_hash,role,created_at) VALUES(?,?,?,'owner',?)",id,email,bcrypt.hashSync(password,10),at);const changed=run('UPDATE admin_invitations SET accepted_at=? WHERE id=? AND accepted_at IS NULL AND revoked_at IS NULL',at,invite.id);if(!changed.changes){db.exec('ROLLBACK');return bad(res,'Invitation was already used. Request a new invitation.',409)}log('admin:'+email,'admin_invitation_accepted','Invited by '+invite.invited_by+'; full owner access granted.');db.exec('COMMIT');res.status(201).json({ok:true,message:'Administrator account created. Sign in and enable authenticator two-step verification before handling financial approvals.',role:'owner',two_step_required_for_withdrawal_approval:true})}catch(e){try{db.exec('ROLLBACK')}catch{};return bad(res,'Could not accept the invitation.',500)}
  });

  // ---- owner-managed operating expense ledger (GHS)
  db.exec(`CREATE TABLE IF NOT EXISTS operating_expenses(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    expense_date TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    amount REAL NOT NULL CHECK(amount>0 AND amount<=100000000),
    payment_method TEXT NOT NULL DEFAULT 'Other',
    reference TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'Recorded' CHECK(status IN('Recorded','Voided')),
    created_by TEXT NOT NULL,
    created_at TEXT NOT NULL,
    voided_by TEXT,
    voided_at TEXT,
    void_reason TEXT NOT NULL DEFAULT ''
  );
  CREATE INDEX IF NOT EXISTS idx_operating_expenses_date ON operating_expenses(expense_date,status);`);
  const expenseCategories=['Marketing','Internet and communications','Transport','Software and hosting','Bank and payment fees','Office and supplies','Staff and contractor costs','Professional services','Other'];
  app.get('/api/admin/expenses',A,(req,res)=>{
    const from=String(req.query.from||'').slice(0,10),to=String(req.query.to||'').slice(0,10);
    if((from&&!/^\d{4}-\d{2}-\d{2}$/.test(from))||(to&&!/^\d{4}-\d{2}-\d{2}$/.test(to)))return bad(res,'Use YYYY-MM-DD for expense date filters.');
    const rows=q(`SELECT id,expense_date,category,description,amount,payment_method,reference,status,created_by,created_at,void_reason FROM operating_expenses WHERE (?='' OR expense_date>=?) AND (?='' OR expense_date<=?) ORDER BY expense_date DESC,id DESC LIMIT 500`,from,from,to,to);
    const total=one(`SELECT COUNT(*) count,COALESCE(SUM(amount),0) amount FROM operating_expenses WHERE status='Recorded' AND (?='' OR expense_date>=?) AND (?='' OR expense_date<=?)`,from,from,to,to);
    res.json({expenses:rows,summary:{count:total.count,total:Number(total.amount.toFixed(2)),currency:'GHS'},categories:expenseCategories});
  });
  app.post('/api/admin/expenses',A,limit('expensecreate',60,36e5),(req,res)=>{
    const date=String(req.body.expense_date||now().slice(0,10)),category=clean(req.body.category,60),description=clean(req.body.description,240),amount=Number(req.body.amount),method=clean(req.body.payment_method||'Other',40),reference=clean(req.body.reference,100);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(Date.parse(date+'T00:00:00Z'))||new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date)return bad(res,'Enter a valid expense date as YYYY-MM-DD.');
    if(!expenseCategories.includes(category))return bad(res,'Choose a valid expense category.');
    if(!description)return bad(res,'Enter what the expense was for.');
    if(!Number.isFinite(amount)||amount<=0||amount>100000000||Math.round(amount*100)!==amount*100)return bad(res,'Enter a valid amount in Ghana cedis (maximum two decimal places).');
    if(!['Cash','Mobile Money','Bank transfer','Card','Other'].includes(method))return bad(res,'Choose a valid payment method.');
    const result=run(`INSERT INTO operating_expenses(expense_date,category,description,amount,payment_method,reference,created_by,created_at) VALUES(?,?,?,?,?,?,?,?)`,date,category,description,amount,method,reference,'admin:'+req.user.email,now());
    log('admin:'+req.user.email,'operating_expense_recorded',`${date} ${category} GHS ${amount.toFixed(2)}`);
    res.status(201).json({ok:true,id:Number(result.lastInsertRowid)});
  });
  app.post('/api/admin/expenses/:id/void',A,limit('expensevoid',30,36e5),(req,res)=>{
    const id=Number(req.params.id),reason=clean(req.body.reason,240);
    if(!Number.isSafeInteger(id)||id<1)return bad(res,'Invalid expense record.');
    if(reason.length<5)return bad(res,'Give a reason of at least five characters before voiding an expense.');
    const row=one('SELECT * FROM operating_expenses WHERE id=?',id);if(!row)return bad(res,'Expense record not found.',404);
    if(row.status==='Voided')return bad(res,'This expense is already voided.',409);
    run("UPDATE operating_expenses SET status='Voided',voided_by=?,voided_at=?,void_reason=? WHERE id=?",'admin:'+req.user.email,now(),reason,id);
    log('admin:'+req.user.email,'operating_expense_voided',`${id}: ${reason}`);res.json({ok:true,status:'Voided'});
  });
  // ---- Evidence-backed supplier cost register and agent earnings reconciliation.
  // Costs are manually recorded only against paid, delivered orders. This does not contact suppliers.
  db.exec(`CREATE TABLE IF NOT EXISTS supplier_cost_records(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT NOT NULL REFERENCES orders(id),
    order_ref TEXT NOT NULL,
    supplier_name TEXT NOT NULL,
    amount REAL NOT NULL CHECK(amount>0 AND amount<=10000000),
    currency TEXT NOT NULL DEFAULT 'GHS' CHECK(currency='GHS'),
    supplier_reference TEXT NOT NULL UNIQUE,
    evidence_reference TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Recorded' CHECK(status IN('Recorded','Voided')),
    created_by TEXT NOT NULL,
    created_at TEXT NOT NULL,
    voided_by TEXT,
    voided_at TEXT,
    void_reason TEXT NOT NULL DEFAULT ''
  );
  CREATE INDEX IF NOT EXISTS idx_supplier_cost_order ON supplier_cost_records(order_id,status);
  CREATE INDEX IF NOT EXISTS idx_supplier_cost_created ON supplier_cost_records(created_at,status);`);
  app.get('/api/admin/supplier-costs',A,(req,res)=>{
    const rows=q(`SELECT id,order_ref,supplier_name,amount,currency,supplier_reference,evidence_reference,status,created_by,created_at,void_reason FROM supplier_cost_records ORDER BY created_at DESC,id DESC LIMIT 300`);
    const total=one("SELECT COALESCE(SUM(amount),0) amount,COUNT(*) count FROM supplier_cost_records WHERE status='Recorded'");
    res.set('Cache-Control','no-store');res.json({currency:'GHS',records:rows,recorded_total:Number(Number(total.amount).toFixed(2)),recorded_count:Number(total.count),note:'Manual evidence-backed cost register. A recorded item is not independently verified with a supplier or bank. Voided items remain in the audit history.'});
  });
  app.post('/api/admin/supplier-costs',A,limit('suppliercostcreate',60,3600000),(req,res)=>{
    const ref=clean(req.body.order_ref,40),supplier=clean(req.body.supplier_name,100),amount=Number(req.body.amount),supplierRef=clean(req.body.supplier_reference,120),evidence=clean(req.body.evidence_reference,240);
    if(!ref||supplier.length<2||!Number.isFinite(amount)||amount<=0||amount>10000000||supplierRef.length<3||evidence.length<3)return bad(res,'Enter an order reference, supplier, positive GHS cost, supplier transaction reference and evidence reference.');
    const order=one("SELECT id,ref FROM orders WHERE ref=? AND payment_status='Paid' AND status='Delivered' AND delivery_status='Delivered' AND delivered_at IS NOT NULL",ref);
    if(!order)return bad(res,'Supplier costs can only be recorded against a paid order with confirmed delivery.',409);
    try{const result=run("INSERT INTO supplier_cost_records(order_id,order_ref,supplier_name,amount,supplier_reference,evidence_reference,created_by,created_at) VALUES(?,?,?,?,?,?,?,?)",order.id,order.ref,supplier,Number(amount.toFixed(2)),supplierRef,evidence,'admin:'+req.user.email,now());log('admin:'+req.user.email,'supplier_cost_recorded',`${order.ref} · ${supplier} · GHS ${amount.toFixed(2)} · ${supplierRef}`);res.status(201).json({ok:true,id:Number(result.lastInsertRowid),status:'Recorded',note:'Recorded from the evidence reference supplied. Not independently verified with the supplier.'});}catch(e){if(/UNIQUE/.test(e.message))return bad(res,'That supplier transaction reference has already been recorded.',409);throw e;}
  });
  app.post('/api/admin/supplier-costs/:id/void',A,limit('suppliercostvoid',30,3600000),(req,res)=>{
    const id=Number(req.params.id),reason=clean(req.body.reason,240);if(!Number.isSafeInteger(id)||id<1)return bad(res,'Invalid supplier cost record.');if(reason.length<5)return bad(res,'Give a reason of at least five characters.');const row=one('SELECT * FROM supplier_cost_records WHERE id=?',id);if(!row)return bad(res,'Supplier cost record not found.',404);if(row.status==='Voided')return bad(res,'This supplier cost record is already voided.',409);run("UPDATE supplier_cost_records SET status='Voided',voided_by=?,voided_at=?,void_reason=? WHERE id=?",'admin:'+req.user.email,now(),reason,id);log('admin:'+req.user.email,'supplier_cost_voided',`${row.order_ref} · ${row.supplier_reference} · ${reason}`);res.json({ok:true,status:'Voided'});
  });
  app.get('/api/admin/agent-earnings-reconciliation',A,(req,res)=>{
    const agents=q(`SELECT a.id,a.name,a.slug,
      ROUND(COALESCE((SELECT SUM(o.agent_earning) FROM orders o WHERE o.agent_id=a.id AND o.payment_status='Paid' AND o.status='Delivered' AND o.delivery_status='Delivered' AND o.delivered_at IS NOT NULL),0),2) earned,
      ROUND(COALESCE((SELECT SUM(w.amount) FROM agent_withdrawals w WHERE w.agent_id=a.id AND w.status='Paid' AND w.provider_status='success — independently verified'),0),2) provider_confirmed_paid,
      ROUND(COALESCE((SELECT SUM(w.amount) FROM agent_withdrawals w WHERE w.agent_id=a.id AND w.status='Paid' AND COALESCE(w.provider_status,'')<>'success — independently verified'),0),2) legacy_paid_unverified,
      ROUND(COALESCE((SELECT SUM(w.amount) FROM agent_withdrawals w WHERE w.agent_id=a.id AND (w.status IN('Requested','Approved','Processing') OR (w.status='Paid' AND COALESCE(w.provider_status,'')<>'success — independently verified'))),0),2) pending_or_reserved
      FROM agents a ORDER BY a.name`);
    const totals=agents.reduce((t,a)=>({earned:t.earned+Number(a.earned),paid:t.paid+Number(a.provider_confirmed_paid),pending:t.pending+Number(a.pending_or_reserved)}),{earned:0,paid:0,pending:0});
    res.set('Cache-Control','no-store');res.json({currency:'GHS',agents,totals:{earned:Number(totals.earned.toFixed(2)),provider_confirmed_paid:Number(totals.paid.toFixed(2)),legacy_paid_unverified:Number(agents.reduce((n,a)=>n+Number(a.legacy_paid_unverified),0).toFixed(2)),pending_or_reserved:Number(totals.pending.toFixed(2)),unreserved_balance:Number(Math.max(0,totals.earned-totals.paid-totals.pending).toFixed(2))},warning:'Only withdrawals with independent Paystack transfer confirmation count as provider_confirmed_paid. Older records marked Paid without that evidence are reported as legacy_paid_unverified and remain reserved; they are not silently treated as verified.'});
  });

  app.get('/api/admin/financial-summary',A,(req,res)=>{
    const days=Math.min(365,Math.max(1,Number(req.query.days)||30)),since=new Date(Date.now()-days*864e5).toISOString(),from=since.slice(0,10);
    const sales=one(`SELECT COUNT(*) orders,COALESCE(SUM(amount),0) collected FROM orders WHERE payment_status='Paid' AND created_at>=?`,since);
    const delivered=one(`SELECT COUNT(*) orders,COALESCE(SUM(COALESCE(base_price,amount)),0) uads_revenue,COALESCE(SUM(COALESCE(agent_earning,0)),0) agent_earnings FROM orders WHERE payment_status='Paid' AND status='Delivered' AND delivered_at>=?`,since);
    const exp=one(`SELECT COALESCE(SUM(amount),0) total,COUNT(*) count FROM operating_expenses WHERE status='Recorded' AND expense_date>=?`,from);
    const costs=resellerData().costs||{},bundleRows=q(`SELECT gb,COUNT(*) qty FROM orders WHERE payment_status='Paid' AND status='Delivered' AND delivered_at>=? GROUP BY gb`,since);
    let wholesale=0,missing=[];for(const r of bundleRows){const c=costs[String(r.gb)];if(c==null||!Number.isFinite(Number(c)))missing.push(r.gb);else wholesale+=Number(c)*r.qty}
    const recordedSupplier=one("SELECT COALESCE(SUM(amount),0) amount,COUNT(*) count FROM supplier_cost_records WHERE status='Recorded' AND created_at>=?",since),revenue=Number(delivered.uads_revenue),agent=Number(delivered.agent_earnings),expenses=Number(exp.total),recordedSupplierCost=Number(recordedSupplier.amount||0),profit=revenue-recordedSupplierCost-agent-expenses;
    res.json({days,from,currency:'GHS',paid_orders:Number(sales.orders),payments_collected:Number(sales.collected.toFixed(2)),delivered_orders:Number(delivered.orders),uads_revenue:Number(revenue.toFixed(2)),legacy_wholesale_estimate:Number(wholesale.toFixed(2)),supplier_costs_recorded:Number(recordedSupplierCost.toFixed(2)),supplier_cost_records:Number(recordedSupplier.count||0),agent_earnings_accrued:Number(agent.toFixed(2)),operating_expenses:Number(expenses.toFixed(2)),expense_records:Number(exp.count),estimated_operating_result:Number(profit.toFixed(2)),financial_journal:financialLedger.balance(db),bundles_missing_wholesale_cost:missing.sort((a,b)=>a-b),warning:'Estimate only. Supplier costs are included only when manually recorded with references; this is not independent supplier verification. Agent earnings are accrued liabilities, not proof of payout. Payment fees, taxes, refunds timing and other liabilities may change this result. Legacy per-GB wholesale estimates are shown separately and are not added to the recorded-cost total.'});
  });

  // ---- Consolidated, evidence-aware financial report and audit trail.
  // Reports confirmed journal events and manually recorded costs separately; never infer cash availability.
  app.get('/api/admin/financial-report',A,(req,res)=>{
    const validDate=v=>/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v+'T00:00:00Z'))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
    const today=new Date().toISOString().slice(0,10);
    const defaultFrom=new Date(Date.now()-29*864e5).toISOString().slice(0,10);
    const from=String(req.query.from||defaultFrom).slice(0,10),to=String(req.query.to||today).slice(0,10);
    if(!validDate(from)||!validDate(to)||from>to)return bad(res,'Use valid YYYY-MM-DD dates and ensure the start date is not after the end date.');
    const accounts=q(`SELECT account,side,ROUND(SUM(amount),2) amount FROM financial_ledger WHERE substr(recorded_at,1,10) BETWEEN ? AND ? GROUP BY account,side ORDER BY account,side`,from,to);
    const value=(account,side)=>Number(accounts.find(x=>x.account===account&&x.side===side)?.amount||0);
    const payments=value('Paystack clearing','debit');
    const revenue=value('UADS sales revenue','credit');
    const agentPayable=value('Agent earnings payable','credit');
    const refunds=value('Customer refunds','debit');
    const supplier=one("SELECT COALESCE(SUM(amount),0) amount,COUNT(*) count FROM supplier_cost_records WHERE status='Recorded' AND substr(created_at,1,10) BETWEEN ? AND ?",from,to);
    const expenses=one("SELECT COALESCE(SUM(amount),0) amount,COUNT(*) count FROM operating_expenses WHERE status='Recorded' AND expense_date BETWEEN ? AND ?",from,to);
    const expenseCategories=q("SELECT category,ROUND(SUM(amount),2) amount,COUNT(*) count FROM operating_expenses WHERE status='Recorded' AND expense_date BETWEEN ? AND ? GROUP BY category ORDER BY category",from,to);
    const payout=one("SELECT COALESCE(SUM(amount),0) amount,COUNT(*) count FROM agent_withdrawals WHERE status='Paid' AND substr(paid_at,1,10) BETWEEN ? AND ?",from,to);
    const verifiedPayout=one("SELECT COALESCE(SUM(amount),0) amount,COUNT(*) count FROM agent_withdrawals WHERE status='Paid' AND provider_status='success — independently verified' AND substr(paid_at,1,10) BETWEEN ? AND ?",from,to);
    const unverifiedPaidPayout=one("SELECT COALESCE(SUM(amount),0) amount,COUNT(*) count FROM agent_withdrawals WHERE status='Paid' AND COALESCE(provider_status,'')<>'success — independently verified' AND substr(paid_at,1,10) BETWEEN ? AND ?",from,to);
    const reserved=one("SELECT COALESCE(SUM(amount),0) amount,COUNT(*) count FROM agent_withdrawals WHERE (status IN('Requested','Approved','Processing') OR (status='Paid' AND COALESCE(provider_status,'')<>'success — independently verified')) AND substr(requested_at,1,10) BETWEEN ? AND ?",from,to);
    const daily=q(`SELECT substr(recorded_at,1,10) day,event_type,account,side,ROUND(SUM(amount),2) amount,COUNT(*) entries FROM financial_ledger WHERE substr(recorded_at,1,10) BETWEEN ? AND ? GROUP BY day,event_type,account,side ORDER BY day,event_type,account,side`,from,to);
    const unbalanced=q(`SELECT source_reference,ROUND(SUM(CASE WHEN side='debit' THEN amount ELSE -amount END),2) difference FROM financial_ledger WHERE substr(recorded_at,1,10) BETWEEN ? AND ? GROUP BY source_reference HAVING ABS(difference)>0.009 ORDER BY source_reference LIMIT 200`,from,to);
    const missingPayments=q("SELECT COUNT(*) count FROM payments p JOIN orders o ON o.id=p.order_id WHERE p.status='Paid' AND substr(p.created_at,1,10) BETWEEN ? AND ? AND NOT EXISTS(SELECT 1 FROM financial_ledger l WHERE l.source_reference='PAYMENT:'||p.reference)",from,to);
    const missingDeliveries=q("SELECT COUNT(*) count FROM orders o WHERE o.payment_status='Paid' AND o.delivery_status='Delivered' AND substr(o.delivered_at,1,10) BETWEEN ? AND ? AND NOT EXISTS(SELECT 1 FROM financial_ledger l WHERE l.source_reference='DELIVERY:'||o.ref)",from,to);
    const audit=q("SELECT actor,action,detail,at FROM activity_log WHERE substr(at,1,10) BETWEEN ? AND ? AND (lower(action) LIKE '%payment%' OR lower(action) LIKE '%refund%' OR lower(action) LIKE '%withdraw%' OR lower(action) LIKE '%supplier%' OR lower(action) LIKE '%earning%' OR lower(action) LIKE '%finance%') ORDER BY id DESC LIMIT 200",from,to);
    const fees=Number(expenseCategories.find(x=>x.category==='Bank and payment fees')?.amount||0);
    res.set('Cache-Control','no-store');res.json({currency:'GHS',period:{from,to},status:unbalanced.length||Number(missingPayments.count)||Number(missingDeliveries.count)?'Review required':'Report generated',confirmed_payment_ledger_total:Number(payments.toFixed(2)),delivered_uads_sales_revenue:Number(revenue.toFixed(2)),agent_earnings_accrued:Number(agentPayable.toFixed(2)),refunds_recorded:Number(refunds.toFixed(2)),supplier_costs_recorded:Number(Number(supplier.amount||0).toFixed(2)),supplier_cost_record_count:Number(supplier.count||0),operating_expenses_recorded:Number(Number(expenses.amount||0).toFixed(2)),operating_expense_count:Number(expenses.count||0),manually_recorded_bank_and_payment_fees:fees,agent_withdrawals_marked_paid_in_uads:Number(Number(payout.amount||0).toFixed(2)),agent_withdrawal_paid_record_count:Number(payout.count||0),agent_withdrawals_provider_confirmed_paid:Number(Number(verifiedPayout.amount||0).toFixed(2)),agent_withdrawals_legacy_paid_unverified:Number(Number(unverifiedPaidPayout.amount||0).toFixed(2)),agent_withdrawals_pending_or_reserved:Number(Number(reserved.amount||0).toFixed(2)),expense_categories:expenseCategories,account_activity:accounts,daily_journal_activity:daily,exceptions:{unbalanced_journal_events:unbalanced,paid_payments_missing_journal:Number(missingPayments.count||0),delivered_orders_missing_journal:Number(missingDeliveries.count||0)},audit_trail:audit,bank_cash_available:null,provider_fees_verified:null,net_profit:null,warning:'This is an evidence-aware management report, not a bank statement, tax report or audited profit calculation. Paystack clearing is not a bank balance. Supplier costs and expenses are manually recorded and not independently verified. Agent withdrawals marked Paid are separated into provider-confirmed payouts and legacy unverified records; legacy unverified amounts remain reserved. Bank/payment fees shown here are manually recorded only. Taxes, unsettled funds, chargebacks, timing differences and other liabilities may be missing. Bank cash available, verified provider fees and net profit are intentionally not inferred.'});
  });

  // ---- UADS business withdrawal register (non-live, dual-control scaffold)
  // No payout API is connected here. The ledger starts unverified and must never
  // be inferred from sales, estimated profit, customer money or agent earnings.
  db.exec(`CREATE TABLE IF NOT EXISTS uads_business_wallet_ledger(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entry_type TEXT NOT NULL CHECK(entry_type IN('Verified credit','Verified debit','Reserved','Reservation released')),
    amount REAL NOT NULL CHECK(amount>0 AND amount<=100000000),
    currency TEXT NOT NULL DEFAULT 'GHS' CHECK(currency='GHS'),
    source_reference TEXT NOT NULL UNIQUE,
    evidence_note TEXT NOT NULL DEFAULT '',
    verified_by TEXT NOT NULL,
    verified_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS uads_business_withdrawals(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    request_ref TEXT NOT NULL UNIQUE,
    amount REAL NOT NULL CHECK(amount>0 AND amount<=100000000),
    source TEXT NOT NULL CHECK(source IN('Paystack direct settlement','UADS business wallet')),
    destination_type TEXT NOT NULL CHECK(destination_type IN('Bank','Mobile Money')),
    destination_name TEXT NOT NULL,
    destination_detail TEXT NOT NULL,
    mobile_network TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'Requested' CHECK(status IN('Requested','Approved','Processing','Completed','Rejected','Failed')),
    requested_by TEXT NOT NULL,
    requested_at TEXT NOT NULL,
    approved_by TEXT,
    approved_at TEXT,
    processed_by TEXT,
    processed_at TEXT,
    provider_reference TEXT NOT NULL DEFAULT '',
    provider_status TEXT NOT NULL DEFAULT 'Not connected',
    provider_confirmed_at TEXT,
    rejected_by TEXT,
    rejected_at TEXT,
    rejection_reason TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT ''
  );
  CREATE INDEX IF NOT EXISTS uads_business_withdrawals_status ON uads_business_withdrawals(status,requested_at DESC);
  CREATE TABLE IF NOT EXISTS uads_business_withdrawal_audit(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    withdrawal_id INTEGER NOT NULL REFERENCES uads_business_withdrawals(id),
    actor TEXT NOT NULL,
    action TEXT NOT NULL,
    detail TEXT NOT NULL DEFAULT '',
    at TEXT NOT NULL
  );`);
  db.exec(`CREATE TABLE IF NOT EXISTS agent_withdrawal_audit(id INTEGER PRIMARY KEY AUTOINCREMENT,withdrawal_id TEXT NOT NULL,actor TEXT NOT NULL,action TEXT NOT NULL,detail TEXT NOT NULL DEFAULT '',at TEXT NOT NULL);
  CREATE INDEX IF NOT EXISTS agent_withdrawal_audit_ref ON agent_withdrawal_audit(withdrawal_id,id);
  CREATE TABLE IF NOT EXISTS uads_provider_transfer_confirmations(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    provider_reference TEXT NOT NULL UNIQUE,
    withdrawal_type TEXT NOT NULL CHECK(withdrawal_type IN('Business','Agent')),
    withdrawal_id TEXT NOT NULL,
    amount REAL NOT NULL CHECK(amount>0),
    currency TEXT NOT NULL CHECK(currency='GHS'),
    recipient_name TEXT NOT NULL,
    recipient_account TEXT NOT NULL,
    provider_status TEXT NOT NULL CHECK(provider_status='success'),
    verified_by TEXT NOT NULL,
    verified_at TEXT NOT NULL,
    UNIQUE(withdrawal_type,withdrawal_id)
  );`);
  const withdrawalActor=req=>'admin:'+req.user.email;
  const withdrawalRef=()=>`UADSW-${now().replace(/[^0-9]/g,'').slice(0,14)}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const withdrawalAudit=(id,actor,action,detail='')=>run('INSERT INTO uads_business_withdrawal_audit(withdrawal_id,actor,action,detail,at) VALUES(?,?,?,?,?)',id,actor,action,detail,now());
  const verifyTransfer=async(reference,amount,name,account)=>{
    if(typeof paystackRequest!=='function'||typeof paystackStatus!=='function'||!paystackStatus().ready)throw new Error('Paystack is not ready for a read-only transfer verification.');
    const transfer=await paystackRequest('/transfer/verify/'+encodeURIComponent(reference),{method:'GET',timeout:12000});
    return paystackTransferGuard.validateTransfer({transfer,expectedReference:reference,expectedAmount:amount,expectedRecipientName:name,expectedAccount:account,currency:'GHS'});
  };
  const consumeFreshTotp=(admin,code)=>{
    if(!admin.totp_enabled||!admin.totp_secret)return false;
    const step=totp.verify(admin.totp_secret,code);
    if(!step||step<=Number(admin.totp_last||0))return false;
    return run('UPDATE admins SET totp_last=? WHERE id=? AND totp_last<?',step,admin.id,step).changes===1;
  };
  app.get('/api/admin/business-withdrawals',A,(req,res)=>{
    const a=me(req);if(a.role!=='owner')return bad(res,'Only the authorised business owner can view this register.',403);
    const rows=q(`SELECT id,request_ref,amount,source,destination_type,destination_name,destination_detail,mobile_network,status,requested_by,requested_at,approved_by,approved_at,processed_by,processed_at,provider_reference,provider_status,provider_confirmed_at,rejected_by,rejected_at,rejection_reason,notes FROM uads_business_withdrawals ORDER BY id DESC LIMIT 100`);
    const ledger=q(`SELECT entry_type,amount,source_reference,evidence_note,verified_by,verified_at FROM uads_business_wallet_ledger ORDER BY id DESC LIMIT 50`);
    res.json({withdrawals:rows,ledger,available_balance:null,balance_status:'Unavailable — no independently verified business-wallet balance is connected.',live_transfers_enabled:false,completion_rule:'Completed requires a read-only Paystack transfer verification matching reference, GHS amount and exact recipient. Manual references cannot complete a withdrawal. Direct settlement requests require separate settlement reconciliation.',warning:'This is a request and audit register only. It does not move money. Estimated profit and customer or agent funds are not withdrawable business-wallet funds.'});
  });
  app.post('/api/admin/business-withdrawals',A,limit('businesswithdrawalrequest',10,36e5),(req,res)=>{
    const a=me(req);if(a.role!=='owner')return bad(res,'Only the authorised business owner can request a business withdrawal.',403);
    const amount=Number(req.body.amount),source=String(req.body.source||''),type=String(req.body.destination_type||''),name=clean(req.body.destination_name,100),detail=clean(req.body.destination_detail,100),network=String(req.body.mobile_network||'');
    if(!Number.isFinite(amount)||amount<=0||amount>100000000||Math.round(amount*100)!==amount*100)return bad(res,'Enter a valid amount in Ghana cedis (maximum two decimal places).');
    if(!['Paystack direct settlement','UADS business wallet'].includes(source))return bad(res,'Choose a valid withdrawal source.');
    if(!['Bank','Mobile Money'].includes(type)||!name||!detail)return bad(res,'Enter the destination type, account or wallet name, and destination details.');
    if(type==='Mobile Money'&&!['MTN','Telecel','AT'].includes(network))return bad(res,'Choose a supported Mobile Money network.');
    if(type==='Bank'&&network)return bad(res,'Do not enter a Mobile Money network for a bank destination.');
    const ref=withdrawalRef(),at=now(),actor=withdrawalActor(req);
    try{db.exec('BEGIN IMMEDIATE');const r=run(`INSERT INTO uads_business_withdrawals(request_ref,amount,source,destination_type,destination_name,destination_detail,mobile_network,requested_by,requested_at) VALUES(?,?,?,?,?,?,?,?,?)`,ref,amount,source,type,name,detail,type==='Mobile Money'?network:'',actor,at);withdrawalAudit(Number(r.lastInsertRowid),actor,'Requested',`${ref} · GHS ${amount.toFixed(2)} · ${source} · ${type}`);log(actor,'business_withdrawal_requested',`${ref} · GHS ${amount.toFixed(2)}`);db.exec('COMMIT');res.status(201).json({ok:true,request_ref:ref,status:'Requested',message:'Request recorded. No money has been moved.'})}catch(e){try{db.exec('ROLLBACK')}catch{};return bad(res,'Could not record the withdrawal request.',500)}
  });
  app.post('/api/admin/business-withdrawals/:id/approve',A,limit('businesswithdrawalapprove',5,36e5),(req,res)=>{
    const a=me(req);if(a.role!=='owner')return bad(res,'Only an authorised owner can approve this request.',403);
    const id=Number(req.params.id),row=one('SELECT * FROM uads_business_withdrawals WHERE id=?',id);if(!row)return bad(res,'Withdrawal request not found.',404);
    if(row.status!=='Requested')return bad(res,'Only a Requested withdrawal can be approved.',409);
    if(row.requested_by===withdrawalActor(req))return bad(res,'A different authorised administrator must approve this request.',403);
    if(!a.totp_enabled||!a.totp_secret)return bad(res,'Enable authenticator two-step verification before approving withdrawals.',403);
    const step=totp.verify(a.totp_secret,req.body.code);if(!step||step<=Number(a.totp_last||0))return bad(res,'Enter a fresh, unused authenticator code.',401);
    const at=now(),actor=withdrawalActor(req);
    try{db.exec('BEGIN IMMEDIATE');const current=one('SELECT status,requested_by FROM uads_business_withdrawals WHERE id=?',id);if(!current||current.status!=='Requested'||current.requested_by===actor){db.exec('ROLLBACK');return bad(res,'This request changed or cannot be approved by its requester.',409)}const used=run('UPDATE admins SET totp_last=? WHERE id=? AND totp_last<?',step,a.id,step);if(!used.changes){db.exec('ROLLBACK');return bad(res,'Authenticator code was already used. Request a new code.',401)}const changed=run(`UPDATE uads_business_withdrawals SET status='Approved',approved_by=?,approved_at=? WHERE id=? AND status='Requested'`,actor,at,id);if(!changed.changes){db.exec('ROLLBACK');return bad(res,'Approval was not saved. Refresh and check the request.',409)}withdrawalAudit(id,actor,'Approved','Dual-control approval with fresh authenticator code. No transfer initiated.');log(actor,'business_withdrawal_approved',row.request_ref);db.exec('COMMIT');res.json({ok:true,status:'Approved',message:'Approval recorded only. No money has been moved.'})}catch(e){try{db.exec('ROLLBACK')}catch{};return bad(res,'Could not approve this request.',500)}
  });
  app.post('/api/admin/business-withdrawals/:id/reject',A,limit('businesswithdrawalreject',10,36e5),(req,res)=>{
    const a=me(req);if(a.role!=='owner')return bad(res,'Only an authorised owner can reject this request.',403);
    const id=Number(req.params.id),reason=clean(req.body.reason,300),row=one('SELECT * FROM uads_business_withdrawals WHERE id=?',id);if(!row)return bad(res,'Withdrawal request not found.',404);
    if(!['Requested','Approved'].includes(row.status))return bad(res,'This request can no longer be rejected.',409);
    if(reason.length<5)return bad(res,'Enter a clear rejection reason of at least five characters.');
    const actor=withdrawalActor(req),at=now();run(`UPDATE uads_business_withdrawals SET status='Rejected',rejected_by=?,rejected_at=?,rejection_reason=? WHERE id=? AND status IN('Requested','Approved')`,actor,at,reason,id);withdrawalAudit(id,actor,'Rejected',reason);log(actor,'business_withdrawal_rejected',row.request_ref+' · '+reason);res.json({ok:true,status:'Rejected'});
  });
  app.post('/api/admin/business-withdrawals/:id/processing',A,limit('businesswithdrawalprocessing',5,36e5),(req,res)=>{
    const a=me(req);if(a.role!=='owner')return bad(res,'Only an authorised owner can move an approved request to processing.',403);
    const id=Number(req.params.id),row=one('SELECT * FROM uads_business_withdrawals WHERE id=?',id);if(!row)return bad(res,'Withdrawal request not found.',404);
    if(row.status!=='Approved')return bad(res,'Only an approved request can move to processing.',409);
    const actor=withdrawalActor(req);if(row.approved_by===actor)return bad(res,'The approver cannot also process this withdrawal. A different administrator is required.',403);
    if(!a.totp_enabled||!a.totp_secret)return bad(res,'Enable authenticator two-step verification before processing withdrawals.',403);
    const step=totp.verify(a.totp_secret,req.body.code);if(!step||step<=Number(a.totp_last||0))return bad(res,'Enter a fresh, unused authenticator code.',401);
    const at=now();try{db.exec('BEGIN IMMEDIATE');const current=one('SELECT status,approved_by FROM uads_business_withdrawals WHERE id=?',id);if(!current||current.status!=='Approved'||current.approved_by===actor){db.exec('ROLLBACK');return bad(res,'This request changed or cannot be processed by this administrator.',409)}const used=run('UPDATE admins SET totp_last=? WHERE id=? AND totp_last<?',step,a.id,step);if(!used.changes){db.exec('ROLLBACK');return bad(res,'Authenticator code was already used. Request a new code.',401)}const changed=run("UPDATE uads_business_withdrawals SET status='Processing',processed_by=?,processed_at=? WHERE id=? AND status='Approved'",actor,at,id);if(!changed.changes){db.exec('ROLLBACK');return bad(res,'Processing was not saved. Refresh the request.',409)}withdrawalAudit(id,actor,'Processing started','A different administrator started processing after approval. This is not provider confirmation and no transfer is initiated by UADS.');log(actor,'business_withdrawal_processing_started',row.request_ref);db.exec('COMMIT');res.json({ok:true,status:'Processing',message:'Processing recorded. This does not mean payment was sent or completed.'})}catch(e){try{db.exec('ROLLBACK')}catch{};return bad(res,'Could not update the withdrawal.',500)}
  });
  app.post('/api/admin/business-withdrawals/:id/provider-evidence',A,limit('businesswithdrawalevidence',10,36e5),(req,res)=>{
    const a=me(req);if(a.role!=='owner')return bad(res,'Only an authorised owner can record provider evidence.',403);
    const id=Number(req.params.id),reference=clean(req.body.provider_reference,120),note=clean(req.body.note,300),row=one('SELECT * FROM uads_business_withdrawals WHERE id=?',id);if(!row)return bad(res,'Withdrawal request not found.',404);
    if(row.status!=='Processing')return bad(res,'Provider evidence can only be attached after processing has started.',409);
    if(row.processed_by!==withdrawalActor(req))return bad(res,'Only the administrator who started processing can attach its provider evidence.',403);
    if(!reference)return bad(res,'Enter the provider reference supplied by the payment provider.');
    if(one("SELECT id FROM uads_business_withdrawals WHERE provider_reference=? AND id<>? AND provider_reference<>''",reference,id))return bad(res,'That provider reference is already attached to another withdrawal.',409);
    // Evidence is deliberately marked unverified; there is no manual completion route.
    run(`UPDATE uads_business_withdrawals SET provider_reference=?,provider_status='Evidence recorded — not verified',notes=? WHERE id=?`,reference,note,id);withdrawalAudit(id,withdrawalActor(req),'Provider evidence recorded','Reference captured for later independent verification; not proof of payment.');log(withdrawalActor(req),'business_withdrawal_provider_evidence',row.request_ref);res.json({ok:true,provider_status:'Evidence recorded — not verified',status:row.status,message:'Evidence saved. This does not mark the withdrawal completed.'});
  });
  app.post('/api/admin/business-withdrawals/:id/verify-provider',A,limit('businesswithdrawalverify',5,36e5),async(req,res)=>{
    const a=me(req);if(a.role!=='owner')return bad(res,'Only an authorised owner can verify a business withdrawal.',403);
    const id=Number(req.params.id),row=one('SELECT * FROM uads_business_withdrawals WHERE id=?',id);if(!row)return bad(res,'Withdrawal request not found.',404);
    const actor=withdrawalActor(req);if(row.status!=='Processing'||!row.provider_reference)return bad(res,'Only a Processing request with recorded provider evidence can be verified.',409);
    if(row.source!=='UADS business wallet')return bad(res,'Paystack direct settlements must be reconciled against settlement records, not the transfer-verification endpoint. This request remains Processing.',409);
    if([row.requested_by,row.approved_by,row.processed_by].includes(actor))return bad(res,'A different administrator from the requester, approver and processor must independently verify the payout.',403);
    if(!a.totp_enabled||!a.totp_secret)return bad(res,'Enable authenticator two-step verification before verifying withdrawals.',403);
    let checked;try{checked=await verifyTransfer(row.provider_reference,row.amount,row.destination_name,row.destination_detail)}catch(e){log(actor,'business_withdrawal_provider_verification_error',row.request_ref+' '+clean(e.message,160));return bad(res,'Paystack could not verify this transfer. The withdrawal remains Processing; retry only after checking the provider.',502)}
    if(!checked.ok){run("UPDATE uads_business_withdrawals SET provider_status=? WHERE id=? AND status='Processing'",'Verification mismatch: '+checked.reason,id);withdrawalAudit(id,actor,'Provider verification mismatch',checked.reason);log(actor,'business_withdrawal_provider_verification_mismatch',row.request_ref+' '+checked.reason);return bad(res,'Provider verification did not match: '+checked.reason,409)}
    try{db.exec('BEGIN IMMEDIATE');const current=one('SELECT * FROM uads_business_withdrawals WHERE id=?',id);if(!current||current.status!=='Processing'||current.provider_reference!==checked.reference){db.exec('ROLLBACK');return bad(res,'Withdrawal changed during verification. Refresh and review it.',409)}if(one('SELECT id FROM uads_provider_transfer_confirmations WHERE provider_reference=? OR (withdrawal_type=? AND withdrawal_id=?)',checked.reference,'Business',String(id))){db.exec('ROLLBACK');return bad(res,'This provider transfer reference has already been used.',409)}if(!consumeFreshTotp(a,req.body.code)){db.exec('ROLLBACK');return bad(res,'Enter a fresh, unused authenticator code.',401)}const at=now();run("INSERT INTO uads_provider_transfer_confirmations(provider_reference,withdrawal_type,withdrawal_id,amount,currency,recipient_name,recipient_account,provider_status,verified_by,verified_at) VALUES(?,'Business',?,?,?,?,?,'success',?,?)",checked.reference,String(id),checked.amount,checked.currency,checked.recipientName,checked.recipientAccount,actor,at);const changed=run("UPDATE uads_business_withdrawals SET status='Completed',provider_status='success — independently verified',provider_confirmed_at=? WHERE id=? AND status='Processing'",at,id);if(!changed.changes){db.exec('ROLLBACK');return bad(res,'Could not complete the verified withdrawal. Refresh and investigate.',409)}withdrawalAudit(id,actor,'Provider confirmed — Completed',`Paystack read-only verification matched reference, amount, currency and recipient. Verified ${at}.`);log(actor,'business_withdrawal_provider_confirmed',row.request_ref+' '+checked.reference);db.exec('COMMIT');res.json({ok:true,status:'Completed',provider_status:'success — independently verified',verified_at:at,message:'Paystack independently confirmed the transfer and all destination checks matched.'})}catch(e){try{db.exec('ROLLBACK')}catch{};return bad(res,'Could not save provider confirmation.',500)}
  });
  app.get('/api/admin/business-withdrawals/:id/audit',A,(req,res)=>{const a=me(req);if(a.role!=='owner')return bad(res,'Only the authorised business owner can view this audit.',403);const id=Number(req.params.id);if(!one('SELECT id FROM uads_business_withdrawals WHERE id=?',id))return bad(res,'Withdrawal request not found.',404);res.json(q('SELECT actor,action,detail,at FROM uads_business_withdrawal_audit WHERE withdrawal_id=? ORDER BY id',id))});

  app.get('/api/admin/agent-withdrawals/:id/audit',A,(req,res)=>{const a=me(req);if(a.role!=='owner')return bad(res,'Only an authorised owner can view agent withdrawal audit history.',403);const id=String(req.params.id);if(!one('SELECT id FROM agent_withdrawals WHERE id=?',id))return bad(res,'Agent withdrawal not found.',404);res.set('Cache-Control','no-store');res.json(q('SELECT actor,action,detail,at FROM agent_withdrawal_audit WHERE withdrawal_id=? ORDER BY id',id))});

  // ---- two-step login (authenticator app)
  app.get('/api/admin/security',A,(req,res)=>{const a=me(req);res.json({email:a.email,twofa:!!a.totp_enabled})});
  app.post('/api/admin/2fa/setup',A,limit('tfsetup',10,36e5),(req,res)=>{const a=me(req);if(a.totp_enabled)return bad(res,'Two-step login is already on.',409);const secret=totp.newSecret();run('UPDATE admins SET totp_secret=?,totp_enabled=0 WHERE id=?',secret,a.id);res.json({secret,uri:totp.uri(secret,a.email)})});
  app.post('/api/admin/2fa/enable',A,limit('tfenable',10,9e5),(req,res)=>{const a=me(req);if(a.totp_enabled)return bad(res,'Two-step login is already on.',409);const step=totp.verify(a.totp_secret,req.body.code);if(!step)return bad(res,'That code is wrong. Check the time on your phone and try again.',401);run('UPDATE admins SET totp_enabled=1,totp_last=? WHERE id=?',step,a.id);log('admin:'+a.email,'two_step_enabled');res.json({ok:true})});
  app.post('/api/admin/2fa/disable',A,limit('tfdisable',5,9e5),(req,res)=>{const a=me(req);if(!a.totp_enabled)return bad(res,'Two-step login is already off.',409);if(!bcrypt.compareSync(String(req.body.password||''),a.pass_hash))return bad(res,'Password is incorrect.',401);const step=totp.verify(a.totp_secret,req.body.code);if(!step||step<=a.totp_last)return bad(res,'That code is wrong or already used.',401);run('UPDATE admins SET totp_enabled=0,totp_secret=NULL,totp_last=0 WHERE id=?',a.id);log('admin:'+a.email,'two_step_disabled');res.json({ok:true})});

  // ---- admin password change
  app.post('/api/admin/change-password',A,limit('apw',5,36e5),(req,res)=>{const a=me(req);if(!bcrypt.compareSync(String(req.body.current_password||''),a.pass_hash))return bad(res,'Current password is incorrect.',401);const np=String(req.body.new_password||'');if(!strongPw(np))return bad(res,'New password must be at least 8 characters and include a letter and a number.');if(np===String(req.body.current_password))return bad(res,'Choose a different password from the current one.');run('UPDATE admins SET pass_hash=? WHERE id=?',bcrypt.hashSync(np,10),a.id);run("DELETE FROM sessions WHERE user_id=? AND kind='admin' AND token_hash<>?",a.id,req.tok);log('admin:'+a.email,'admin_password_changed');res.json({ok:true})});

  // ---- CSV export (orders)
  const cell=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
  app.get('/api/admin/export/orders.csv',A,limit('csvexp',20,36e5),(req,res)=>{
    const rows=q('SELECT o.ref,o.created_at,c.name customer,c.phone customer_phone,o.recipient,o.gb,o.amount,o.base_price,o.agent_earning,a.name agent,o.status,o.payment_status,o.delivery_status,o.payment_confirmed_at,o.delivered_at FROM orders o JOIN customers c ON c.id=o.customer_id LEFT JOIN agents a ON a.id=o.agent_id ORDER BY o.created_at DESC');
    const head=['Reference','Created','Customer','Customer phone','Recipient','GB','Amount (GHS)','UADS base price','Agent earning','Agent','Status','Payment','Delivery','Paid at','Delivered at'];
    const body=rows.map(r=>[r.ref,r.created_at,r.customer,r.customer_phone,r.recipient,r.gb,r.amount,r.base_price,r.agent_earning,r.agent,r.status,r.payment_status,r.delivery_status,r.payment_confirmed_at,r.delivered_at].map(cell).join(','));
    log('admin:'+req.user.email,'orders_csv_exported',String(rows.length));
    res.setHeader('Content-Type','text/csv; charset=utf-8');res.setHeader('Content-Disposition','attachment; filename="uads-orders-'+now().slice(0,10)+'.csv"');res.send('\ufeff'+[head.map(cell).join(','),...body].join('\r\n'));
  });

  // ---- net profit report (delivered, paid orders only; refunds excluded)
  app.get('/api/admin/profit-report',A,(req,res)=>{
    const days=Math.min(365,Math.max(1,Number(req.query.days)||30)),since=new Date(Date.now()-days*864e5).toISOString(),costs=resellerData().costs||{};
    const rows=q("SELECT gb,amount,base_price,agent_earning FROM orders WHERE payment_status='Paid' AND status='Delivered' AND delivered_at>=?",since);
    let revenue=0,cost=0,agentPay=0,missing=new Set(),n=0;
    for(const r of rows){n++;const rev=Number(r.base_price??r.amount);revenue+=rev;agentPay+=Number(r.agent_earning||0);const c=costs[String(r.gb)];if(c==null||c===''||!Number.isFinite(Number(c)))missing.add(r.gb);else cost+=Number(c)}
    const refunded=one("SELECT COALESCE(SUM(amount),0) t,COUNT(*) n FROM orders WHERE status='Refunded' AND created_at>=?",since);
    res.json({days,delivered_orders:n,sales_collected:Number(rows.reduce((s,r)=>s+Number(r.amount),0).toFixed(2)),uads_revenue:Number(revenue.toFixed(2)),agent_earnings_paid_out:Number(agentPay.toFixed(2)),wholesale_cost:Number(cost.toFixed(2)),net_profit:Number((revenue-cost).toFixed(2)),bundles_missing_cost:[...missing].sort((a,b)=>a-b),refunded_orders:refunded.n,refunded_amount:Number(refunded.t.toFixed(2)),note:'Net profit = UADS revenue minus the wholesale costs you entered under Reselling. Bundles with no cost entered are counted as zero cost, so fill them in for an accurate figure. Other business costs are not included.'});
  });

  // ---- customer receipt (printable page, paid orders only)
  app.get('/api/receipts/:ref',auth('customer'),(req,res)=>{
    const o=one('SELECT o.*,(SELECT reference FROM payments p WHERE p.order_id=o.id AND p.status=\'Paid\' ORDER BY p.created_at DESC LIMIT 1) pay_ref FROM orders o WHERE o.ref=? AND o.customer_id=?',String(req.params.ref).slice(0,40),req.user.id);
    if(!o)return res.status(404).type('text').send('Receipt not found.');
    if(o.payment_status!=='Paid')return res.status(409).type('text').send('A receipt is only available after payment is confirmed.');
    const cfg=readConfig(),delivered=o.delivery_status==='Delivered'&&o.delivered_at;
    res.setHeader('Cache-Control','no-store');
    res.type('html').send(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Receipt ${esc(o.ref)}</title><style>body{font-family:Arial,sans-serif;background:#f5f8f6;margin:0;padding:16px;color:#17251e}.r{max-width:460px;margin:auto;background:#fff;border:1px solid #e4ece6;border-radius:14px;overflow:hidden}.h{background:#087443;color:#fff;padding:18px}.h h1{margin:0;font-size:18px}.h p{margin:4px 0 0;font-size:13px}.b{padding:18px}.row{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid #e4ece6;font-size:14px}.row span:first-child{color:#68776f}.t{font-size:18px;font-weight:700;color:#087443}.s{display:inline-block;padding:4px 10px;border-radius:99px;background:#f28c28;color:#fff;font-size:12px;font-weight:700}.n{font-size:12px;color:#68776f;margin-top:14px}button{margin-top:14px;width:100%;padding:12px;border:0;border-radius:10px;background:#f28c28;color:#fff;font-weight:700;font-size:15px}@media print{button{display:none}body{background:#fff}}</style></head><body><div class="r"><div class="h"><h1>${esc(cfg.businessName||'UNIQUE AND AUTHORISED DATA SHOP')}</h1><p>Payment receipt</p></div><div class="b"><div class="row"><span>Order reference</span><b>${esc(o.ref)}</b></div><div class="row"><span>Bundle</span><b>${esc(o.gb)}GB MTN</b></div><div class="row"><span>Receiving number</span><b>${esc(o.recipient)}</b></div><div class="row"><span>Payment reference</span><b>${esc(o.pay_ref||'—')}</b></div><div class="row"><span>Paid on</span><b>${esc((o.payment_confirmed_at||'').replace('T',' ').slice(0,16))} UTC</b></div><div class="row"><span>Delivery</span><span class="s">${delivered?'Delivered':esc(o.delivery_status||'Pending')}</span></div>${delivered?`<div class="row"><span>Delivered on</span><b>${esc(o.delivered_at.replace('T',' ').slice(0,16))} UTC</b></div>`:''}<div class="row"><span>Amount paid</span><span class="t">${money(o.amount)}</span></div><p class="n">This receipt proves payment only. ${delivered?'Delivery was recorded by UADS.':'Your data has not been marked delivered yet; track your order for updates.'} Support: ${esc(cfg.supportPhone||'')}</p><button onclick="window.print()">Print or save as PDF</button></div></div></body></html>`);
  });
};
