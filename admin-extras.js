// Admin security, reports and customer receipts. Loaded from server.js.
const totp=require('./totp');
module.exports=function({app,A,auth,db,q,one,run,log,clean,bad,bcrypt,limit,strongPw,now,resellerData,readConfig}){
  for(const col of ['totp_secret TEXT','totp_enabled INTEGER DEFAULT 0','totp_last INTEGER DEFAULT 0']){try{db.exec('ALTER TABLE admins ADD COLUMN '+col)}catch(e){if(!/duplicate column/i.test(e.message))throw e}}
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money=n=>'GH₵ '+Number(n||0).toFixed(2);
  const me=req=>one('SELECT * FROM admins WHERE id=?',req.user.id);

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
  app.get('/api/admin/financial-summary',A,(req,res)=>{
    const days=Math.min(365,Math.max(1,Number(req.query.days)||30)),since=new Date(Date.now()-days*864e5).toISOString(),from=since.slice(0,10);
    const sales=one(`SELECT COUNT(*) orders,COALESCE(SUM(amount),0) collected FROM orders WHERE payment_status='Paid' AND created_at>=?`,since);
    const delivered=one(`SELECT COUNT(*) orders,COALESCE(SUM(COALESCE(base_price,amount)),0) uads_revenue,COALESCE(SUM(COALESCE(agent_earning,0)),0) agent_earnings FROM orders WHERE payment_status='Paid' AND status='Delivered' AND delivered_at>=?`,since);
    const exp=one(`SELECT COALESCE(SUM(amount),0) total,COUNT(*) count FROM operating_expenses WHERE status='Recorded' AND expense_date>=?`,from);
    const costs=resellerData().costs||{},bundleRows=q(`SELECT gb,COUNT(*) qty FROM orders WHERE payment_status='Paid' AND status='Delivered' AND delivered_at>=? GROUP BY gb`,since);
    let wholesale=0,missing=[];for(const r of bundleRows){const c=costs[String(r.gb)];if(c==null||!Number.isFinite(Number(c)))missing.push(r.gb);else wholesale+=Number(c)*r.qty}
    const revenue=Number(delivered.uads_revenue),agent=Number(delivered.agent_earnings),expenses=Number(exp.total),profit=revenue-wholesale-agent-expenses;
    res.json({days,from,currency:'GHS',paid_orders:Number(sales.orders),payments_collected:Number(sales.collected.toFixed(2)),delivered_orders:Number(delivered.orders),uads_revenue:Number(revenue.toFixed(2)),wholesale_cost_entered:Number(wholesale.toFixed(2)),agent_earnings_accrued:Number(agent.toFixed(2)),operating_expenses:Number(expenses.toFixed(2)),expense_records:Number(exp.count),estimated_operating_result:Number(profit.toFixed(2)),bundles_missing_wholesale_cost:missing.sort((a,b)=>a-b),warning:'Estimate only. Missing wholesale costs are excluded, agent earnings are accrued rather than proof of payout, and taxes, payment fees, refunds timing and other liabilities may change the result. Record all costs before relying on this figure.'});
  });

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
