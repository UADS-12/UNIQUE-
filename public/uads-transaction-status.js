/* UADS transaction status presentation. Completion is evidence-gated; display only. */
(function(){
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function state(kind,status,verifiedAt){
    const s=String(status||'').trim().toLowerCase();
    if(kind==='payment'){
      if(s==='paid'&&verifiedAt)return ['success','check-circle','Verified successfully'];
      if(s==='failed'||s==='rejected')return ['danger','x-circle','Failed or rejected'];
      if(s==='pending'||s==='processing')return ['info','loader-circle','Still being processed'];
      if(s==='paid')return ['warning','alert-circle','Confirmation is missing'];
      return ['warning','clock','Not yet completed'];
    }
    if(kind==='delivery'){
      if(s==='delivered'&&verifiedAt)return ['success','check-circle','Verified successfully'];
      if(s==='delivered')return ['warning','alert-circle','Confirmation is missing'];
      if(s==='failed'||s==='rejected'||s==='cancelled')return ['danger','x-circle','Failed or rejected'];
      if(s==='processing'||s==='submitting'||s==='accepted')return ['info','loader-circle','Still being processed'];
      return ['warning','clock','Not yet completed'];
    }
    if(['completed','paid','processed','delivered','verified'].includes(s)&&verifiedAt)return ['success','check-circle','Verified successfully'];
    if(['completed','paid','processed','delivered','verified'].includes(s))return ['warning','alert-circle','Confirmation is missing'];
    if(['failed','rejected','cancelled'].includes(s))return ['danger','x-circle','Failed or rejected'];
    if(['processing','under review','submitting','queued'].includes(s))return ['info','loader-circle','Still being processed'];
    if(['needs verification','awaiting confirmation','confirmation missing'].includes(s))return ['warning','alert-circle','Confirmation is missing'];
    return ['warning','clock','Not yet completed'];
  }
  function badge(kind,status,verifiedAt){const [tone,icon,label]=state(kind,status,verifiedAt);return `<span class="uads-state uads-state-${tone}" role="status"><span aria-hidden="true" class="uads-state-icon">${({success:'✓',danger:'×',info:'◷',warning:'!'})[tone]}</span>${label}</span>`}
  function progress(o){const paid=String(o.payment_status).toLowerCase()==='paid'&&!!o.payment_confirmed_at;const delivered=String(o.delivery_status).toLowerCase()==='delivered'&&!!o.delivered_at;const started=!!o.delivery_started_at;const failed=['failed','cancelled'].includes(String(o.delivery_status||'').toLowerCase());const steps=[['Payment received',paid?'success':state('payment',o.payment_status,o.payment_confirmed_at)[0],paid?o.payment_confirmed_at:null],['Order created',o.created_at?'success':'pending',o.created_at],['Data delivery',delivered?'success':failed?'danger':started?'info':'pending',started?o.delivery_started_at:null],['Delivery confirmed',delivered?'success':failed?'danger':'pending',delivered?o.delivered_at:null]];
    return `<div class="uads-progress" aria-label="Order progress">${steps.map(([name,tone,at])=>`<div class="uads-progress-step"><span class="uads-progress-mark ${tone}" aria-hidden="true">${tone==='success'?'✓':tone==='danger'?'×':tone==='info'?'◷':'○'}</span><div><b>${name}</b><small>${tone==='success'&&at?`Verified · ${esc(new Date(at).toLocaleString())}`:tone==='danger'?'Failed or requires investigation':tone==='info'?'Still being processed':name==='Payment received'?'Not yet verified':'Not completed'}</small></div></div>`).join('')}</div>`;
  }
  window.UADSStatus={badge,progress,state};
})();
