/* Business Central pre-flight check — audits empty required fields before pushing a request to BC.
   Entry point: bcPrecheck(queueIndex). Only complete requests can proceed to BC. */

let BC_QI=null;

/* ── audit ───────────────────────────────────────────────────────────── */
/* Required fields for a request type, in template order, tagged with their section. */
function bcRequiredFields(typeId,kindOverride){
  const kind=kindOverride||typeKind(typeId), hasCats=groupHasCats(typeId), out=[];
  (FORM_FIELDS[kind]||[]).forEach(sec=>sec.fields.forEach(f=>{
    if(f.sub || !f.req) return;
    if(f.t==='cat' && !hasCats) return;      // category only exists for series that use item categories
    out.push({k:f.k,sec:sec.sec});
  }));
  return out;
}
/* Two template fields live on the line itself, the rest in line.vals. */
const BC_FIELD_ALIASES={
  'Sales Unit of Measure':'Sales UOM',
  'Lead Time Calculation (Weeks)':'Lead time (weeks)'
};
function bcFieldValue(l,f){
  if(f.k==='SKU category code') return (l.cat && l.cat!=='—')?l.cat:'';
  if(f.k==='SKU description 1') return (l.title && l.title!=='(pending details)')?l.title:'';
  const vals=l.vals||{};
  if(vals[f.k]!==undefined) return vals[f.k];
  const alias=BC_FIELD_ALIASES[f.k];
  if(alias && vals[alias]!==undefined) return vals[alias];
  const lk=f.k.toLowerCase();
  const match=Object.keys(vals).find(k=>k.toLowerCase()===lk);
  if(match) return vals[match];
  if(f.k==='Buy Free Stock' && typeKind(l.type)==='rm') return 'Yes';
  return '';
}
function bcAudit(q){
  const lines=(q.lines||[]).map((l,idx)=>({
    idx, line:l,
    missing:bcRequiredFields(l.type,l.kind).filter(f=>!String(bcFieldValue(l,f)??'').trim())
  }));
  const incomplete=lines.filter(o=>o.missing.length);
  return {lines, incomplete, ready:lines.filter(o=>!o.missing.length), total:lines.length,
          missingTotal:incomplete.reduce((a,o)=>a+o.missing.length,0)};
}
function bcPlural(n,w){ return n+' '+w+(n===1?'':'s'); }

/* KPI strip for the BC screens (shared .kpi-strip). stats: [[n, label, tone]]; the tone (ok | warn | error)
   only shows when the count is above zero, so empty counts stay neutral. Used by bc-integration and bc-code-panel too. */
function bcKpiHTML(stats, cls){
  return '<div class="kpi-strip bc-kpis'+(cls?' '+cls:'')+'">'+stats.map(([n,l,tone])=>
    '<div class="kpi'+(tone&&+String(n).replace(/,/g,'')?' '+tone:'')+'"><span class="kpi-n">'+n+'</span><span class="kpi-l">'+l+'</span></div>').join('')+'</div>';
}

/* ── modal ───────────────────────────────────────────────────────────── */
function bcPrecheck(i){
  BC_QI=i;
  const q=QUEUE[i]; if(!q) return;
  CUR_REQ=q;
  const a=bcAudit(q), bad=a.incomplete.length, clean=a.total>0 && !bad;

  const state = clean
    ? bannerHTML('ok','All required information is complete for '+bcPlural(a.total,'item line')+'.',{title:'Ready to create in Business Central',cls:'flush'})
    : bannerHTML('warn',a.total?bcPlural(a.missingTotal,'required field')+(a.missingTotal===1?' is':' are')+' empty. Close this window and ask the Requestor or Editor to complete the items below.':'Add at least one complete item before creating it in Business Central.',
        {title:a.total?bcPlural(bad,'item')+(bad===1?' needs':' need')+' to be completed':'No items to create',cls:'flush'});

  const stats=bcKpiHTML([[a.total,'Total items'],[a.ready.length,'Ready to create','ok'],[bad,'Need completion','warn']]);

  let list='';
  if(bad) list+='<div class="line-sec">Items to complete '+countHTML(bad)+'</div>'+a.incomplete.map(o=>bcRowHTML(o,false)).join('');
  if(a.ready.length) list+='<div class="line-sec">Ready to create '+countHTML(a.ready.length)+'</div>'+a.ready.map(o=>bcRowHTML(o,false)).join('');
  if(!a.total) list=emptyHTML('This request has no item lines.',{sm:true});

  const foot='<div class="modal-foot">'+
    '<span class="mf-note bc-note'+(clean?' ok':'')+'" id="bcProceedNote">'+ic(clean?'checkc':'alert',15)+'<span>'+
      (clean?'All items are complete. You can create them in Business Central.':(a.total?'Creation is unavailable until '+bcPlural(a.missingTotal,'required field')+(a.missingTotal===1?' is':' are')+' completed.':'Add at least one complete item before continuing.'))+'</span></span>'+
    '<button type="button" class="btn" onclick="closeModal()">Close</button>'+
    '<button type="button" class="btn btn-success" onclick="bcProceed()" aria-describedby="bcProceedNote"'+(clean?'':' disabled')+'>Proceed in BC</button>'+
    '</div>';

  openModal('<div class="modal wide bc-modal" role="dialog" aria-modal="true" aria-labelledby="bcTitle" aria-describedby="bcSub" tabindex="-1">'+
    modalHeadHTML('Create items in Business Central',{icon:'database',titleId:'bcTitle',sub:'<span id="bcSub">'+esc(q.no)+(q.entity?' · '+esc(q.entity):'')+'</span>'})+
    '<div class="modal-body">'+state+stats+
      '<div role="status" class="sr-only">'+(clean?'No required fields empty. Ready to push.':(!a.total?'No item lines. Cannot proceed.':bcPlural(a.missingTotal,'required field')+' empty across '+bcPlural(bad,'item line')+'.'))+'</div>'+
      list+'</div>'+foot+'</div>');
  const box=document.querySelector('.bc-modal'); if(box) box.focus();
}
function bcRowHTML(o,open){
  const l=o.line, miss=o.missing.length, pid='bcp_'+o.idx;
  const named=l.title && l.title!=='(pending details)';
  const name='<div class="bc-name'+(named?'':' untitled')+'">'+(named?esc(l.title):'Item details not filled yet')+'</div>';
  const sub='<div class="bc-sub"><span class="b-type '+(typeKind(l.type)==='rm'?'b-rm':'b-fg')+'">'+typeShort(l.type)+'</span>'+
    '<span class="bc-code">'+esc(l.code||'—')+'</span>'+
    (l.cat&&l.cat!=='—'?'<span class="badge b-cat">'+esc(l.cat)+'</span>':'')+'</div>';

  if(!miss){
    return '<div class="bc-item"><div class="bc-bar">'+
      '<span class="ic-tile md ok" aria-hidden="true">'+ic('check',16)+'</span>'+
      '<span class="bc-txt">'+name+sub+'</span>'+
      '<span class="badge b-approved">'+ic('check',12)+' Complete</span></div></div>';
  }
  /* group the empty fields by template section so the list reads like the form */
  const secs=[]; o.missing.forEach(f=>{ let g=secs.find(x=>x.sec===f.sec); if(!g){g={sec:f.sec,ks:[]};secs.push(g);} g.ks.push(f.k); });
  const detail=secs.map(g=>'<div class="bc-field-group"><div class="bc-sec">'+esc(g.sec)+' '+countHTML(g.ks.length)+'</div>'+
    '<ul class="bc-fields">'+g.ks.map(k=>'<li>'+esc(k)+'</li>').join('')+'</ul></div>').join('');

  return '<div class="bc-item miss'+(open?' open':'')+'">'+
    '<button type="button" class="bc-bar" aria-expanded="'+(open?'true':'false')+'" aria-controls="'+pid+'" onclick="bcToggle(this)">'+
      '<span class="ic-tile md warn" aria-hidden="true">'+ic('alert',16)+'</span>'+
      '<span class="bc-txt">'+name+sub+'</span>'+
      '<span class="badge b-wait no-dot">'+bcPlural(miss,'field')+' to complete</span>'+
      '<span class="btn-link bc-disclosure"><span class="bc-disclosure-text">'+(open?'Hide fields':'Show fields')+'</span><span class="bc-chev" aria-hidden="true">'+ic('chev',16)+'</span></span></button>'+
    '<div class="bc-panel" id="'+pid+'" role="region" aria-label="Empty fields for '+esc(l.code||'this item line')+'">'+
      '<div class="bc-panel-h">Complete these required fields</div><div class="bc-field-grid">'+detail+'</div>'+
    '</div></div>';
}
function bcToggle(btn){
  const item=btn.closest('.bc-item');
  const open=item.classList.toggle('open');
  btn.setAttribute('aria-expanded',open?'true':'false');
  const label=btn.querySelector('.bc-disclosure-text');
  if(label) label.textContent=open?'Hide fields':'Show fields';
}

/* ── actions ─────────────────────────────────────────────────────────── */
function bcProceed(){
  const q=QUEUE[BC_QI]; if(!q) return;
  const a=bcAudit(q);
  if(!a.total || a.incomplete.length){ bcPrecheck(BC_QI); return; }
  issueInBC(BC_QI);
}
