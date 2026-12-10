'use strict';
// Append-only double-entry journal for verified UADS money events.
// It records accounting facts; it does not move funds or establish bank availability.
function ensure(db){
  db.exec(`CREATE TABLE IF NOT EXISTS financial_ledger(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_type TEXT NOT NULL CHECK(event_type IN('Payment received','Order delivered','Refund confirmed')),
    order_id TEXT NOT NULL,
    order_ref TEXT NOT NULL,
    account TEXT NOT NULL,
    side TEXT NOT NULL CHECK(side IN('debit','credit')),
    amount REAL NOT NULL CHECK(amount>0 AND amount<=100000000),
    currency TEXT NOT NULL DEFAULT 'GHS' CHECK(currency='GHS'),
    source_reference TEXT NOT NULL,
    evidence_reference TEXT NOT NULL DEFAULT '',
    recorded_at TEXT NOT NULL,
    UNIQUE(source_reference,account,side)
  );
  CREATE INDEX IF NOT EXISTS financial_ledger_order ON financial_ledger(order_id,id);
  CREATE INDEX IF NOT EXISTS financial_ledger_account ON financial_ledger(account,id);`);
}
function add(db,{event_type,order,account,side,amount,source_reference,evidence_reference='',at}){
  const value=Math.round(Number(amount)*100)/100;
  if(!Number.isFinite(value)||value<=0)return;
  db.prepare(`INSERT OR IGNORE INTO financial_ledger(event_type,order_id,order_ref,account,side,amount,source_reference,evidence_reference,recorded_at)
    VALUES(?,?,?,?,?,?,?,?,?)`).run(event_type,order.id,order.ref,account,side,value,source_reference,evidence_reference||'',at);
}
function recordPayment(db,{order,payment,at}){
  const amount=Math.round(Number(payment.amount)*100)/100;
  if(!Number.isFinite(amount)||amount<=0)throw new Error('Verified payment amount is invalid for ledger posting.');
  const ref='PAYMENT:'+payment.reference;
  add(db,{event_type:'Payment received',order,account:'Paystack clearing',side:'debit',amount,source_reference:ref,evidence_reference:payment.reference,at});
  add(db,{event_type:'Payment received',order,account:'Customer funds pending fulfilment',side:'credit',amount,source_reference:ref,evidence_reference:payment.reference,at});
}
function recordDelivery(db,{order,at}){
  const total=Math.round(Number(order.amount)*100)/100;
  const agent=Math.round(Math.max(0,Number(order.agent_earning)||0)*100)/100;
  if(!Number.isFinite(total)||total<=0||agent>total)throw new Error('Order amounts are not valid for delivery ledger posting.');
  const revenue=Math.round((total-agent)*100)/100;
  const ref='DELIVERY:'+order.ref;
  add(db,{event_type:'Order delivered',order,account:'Customer funds pending fulfilment',side:'debit',amount:total,source_reference:ref,evidence_reference:order.delivery_reference||order.ref,at});
  add(db,{event_type:'Order delivered',order,account:'UADS sales revenue',side:'credit',amount:revenue,source_reference:ref,evidence_reference:order.delivery_reference||order.ref,at});
  if(agent>0)add(db,{event_type:'Order delivered',order,account:'Agent earnings payable',side:'credit',amount:agent,source_reference:ref,evidence_reference:order.delivery_reference||order.ref,at});
}
function recordRefund(db,{order,refund,payment,at}){
  // Use the confirmed refund amount, never assume it equals the original order total.
  const amount=Math.round(Number(refund.amount)*100)/100;
  if(!Number.isFinite(amount)||amount<=0)throw new Error('Confirmed refund amount is missing or invalid for ledger posting.');
  const ref='REFUND:'+refund.refund_ref;
  const evidence=[refund.provider_reference||refund.provider_refund_reference||refund.refund_ref,payment?.reference||refund.payment_reference||''].filter(Boolean).join(' | ');
  add(db,{event_type:'Refund confirmed',order,account:'Customer refunds',side:'debit',amount,source_reference:ref,evidence_reference:evidence,at});
  add(db,{event_type:'Refund confirmed',order,account:'Paystack clearing',side:'credit',amount,source_reference:ref,evidence_reference:evidence,at});
}
function balance(db){
  const rows=db.prepare(`SELECT account,side,ROUND(SUM(amount),2) amount FROM financial_ledger GROUP BY account,side ORDER BY account,side`).all();
  const events=db.prepare(`SELECT source_reference,ROUND(SUM(CASE WHEN side='debit' THEN amount ELSE -amount END),2) difference FROM financial_ledger GROUP BY source_reference HAVING ABS(difference)>0.009`).all();
  return {currency:'GHS',accounts:rows,unbalancedEvents:events,balanced:events.length===0,entries:Number(db.prepare('SELECT COUNT(*) n FROM financial_ledger').get().n||0),note:'Append-only journal of verified payment, delivery and refund events. Paystack clearing is a reconciliation account, not a confirmed bank balance. Agent earnings payable are liabilities, not UADS income.'};
}
module.exports={ensure,recordPayment,recordDelivery,recordRefund,balance};
