/* Approval hierarchy card, approve/return/revert actions (shared) */
/* Approval hierarchy with optional per-step action menus.
   opts: {qi, canAct, canRevert, forceAll}  — omit/empty for read-only. */
function reqEditorName(r){ const site=siteById(r.site)||SITES.find(s=>s.name===r.entity); if(!site) return null; const sellable=!!r.sellable; const type=(r.types||[]).find(g=>groupEditor(g))||(r.types||[])[0]; const sr=type?seriesByGroup(type):null; const f=sr?flowFor(sr.id,site.id):null; const nm=f?(sellable?f.editorSellable:f.editorNonSellable):(sellable?site.editorSellable:site.editorNonSellable); return {name:nm,sellable,site}; }
function editorStepHTML(r){
  const type=(r.types||[]).find(g=>groupEditor(g)); if(!type) return '';
  const e=reqEditorName(r); const nm=(e&&e.name&&e.name!=='To be assigned')?e.name:'Site editor';
  const open=r.status==='generated', closed=r.status==='issued';
  const state = closed?'<span class="hier-state done">Edited · closed</span>'
    : (open?'<span class="hier-state ed">Editing open</span>':'<span class="hier-state">After code</span>');
  return '<div class="hier-step"><span class="hier-dot ed">'+ic('pencil',12)+'</span><div class="hier-info"><div class="hier-name">'+esc(nm)+'</div><div class="hier-role">Editor ('+((e&&e.sellable)?'Sellable':'Non-sellable')+') — edits item line after code, cannot approve</div></div>'+state+'</div>';
}
function hierRows(r,opts){
  opts=opts||{};
  return r.hierarchy.map((s,idx)=>{
    const cls=s.state==='done'?'done':(s.state==='cur'?'cur':'');
    const icon=s.state==='done'?ic('check',13):(idx+1);
    const st=s.state==='done'?'<span class="hier-state done">Approved</span>':(s.state==='cur'?'<span class="hier-state cur" style="text-transform:uppercase;letter-spacing:.03em;font-weight:600;color:var(--fg-2)">PENDING</span>':'<span class="hier-state" style="text-transform:uppercase;letter-spacing:.03em;font-weight:600">PENDING</span>');
    let action='';
    if(opts.qi!=null && s.state==='done' && opts.canRevert){
      const mid='hm_'+opts.qi+'_'+idx;
      action='<div class="hmenu-wrap"><button class="hmenu-btn" title="Actions" onclick="toggleHMenu(\''+mid+'\',event)">'+ic('dots',18)+'</button>'+
        '<div class="hmenu" id="'+mid+'"><button class="danger" onclick="stepRevert('+opts.qi+','+idx+')">'+ic('rotate',15)+' Revert / send back to this step…</button></div></div>';
    }
    const rowBg = s.state==='cur' ? ' style="background:color-mix(in srgb,var(--warning-bg) 60%,var(--bg));border-radius:var(--radius-field);padding:10px 12px"' : ' style="padding:10px 12px"';
    return '<div class="hier-step"'+rowBg+'><span class="hier-dot '+cls+'">'+icon+'</span><div class="hier-info"><div class="hier-name">'+s.name+' <span style="font-weight:400;color:var(--fg-2)">('+s.role+')</span></div>'+(s.email?'<div class="hier-role">'+esc(s.email)+'</div>':'')+'</div>'+st+action+'</div>';
  }).join('') + editorStepHTML(r);
}
function hierCard(r,opts){
  opts=opts||{};
  const head=(opts.forceAll)
    ? '<div style="display:inline-flex;align-items:center;gap:8px">' +
        '<button type="button" class="btn btn-sm" style="border-color:var(--error-line);color:var(--error);background:var(--bg)" onclick="returnCurrent('+opts.qi+')">'+ic('rotate',14)+' Override return</button>' +
        '<button type="button" class="btn btn-sm btn-success" onclick="forceApproveAll('+opts.qi+')">'+ic('shield',14)+' Force approve all</button>' +
      '</div>'
    : '';
  let foot='';
  if(opts.showApprove && !opts.forceAll){
    foot='<div class="hier-actions">'+
      (opts.isFinal?'<span class="hier-final">You are the final approver</span>':'<span class="hier-final">Your approval is required</span>')+
      '<div style="display:flex;gap:10px;margin-left:auto">'+
        '<button class="btn btn-danger" onclick="returnCurrent('+opts.qi+')">Return for revision</button>'+
        '<button class="btn btn-success" onclick="approveCurrent('+opts.qi+')">Approve'+(opts.isFinal?' (final)':'')+'</button>'+
      '</div></div>';
  } else if(opts.waitNote){
    foot='<div class="hier-actions"><span class="hier-wait">'+opts.waitNote+'</span></div>';
  }
  const note=(opts.canRevert)?'<div class="t-sub" style="margin-top:12px">System Admin: use the ⋯ menu on an approved step to revert or send the request back to it.</div>':'';
  const type0=(r.types||[])[0], site0=siteById(r.site)||SITES.find(s=>s.name===r.entity);
  const notif=(type0&&site0)?notifiedFor(type0,site0.id):((seriesByGroup(type0)||{}).reviewer||'');
  const bell=(!r.bulk&&notif)?bellLine(notif,'of this request'):'';
  const flowCard = '<section class="block" style="margin-bottom:18px"><div class="block-b">' + reqFlowBlock(r) + '</div></section>';
  return flowCard + block('Approval hierarchy','shield',hierRows(r,opts)+bell+note+foot,{actions:head});
}
function approveCurrent(qi){ const q=QUEUE[qi]; let idx=q.hierarchy.findIndex(s=>s.state==='cur'); if(idx<0) idx=q.hierarchy.length-1; stepApprove(qi,idx); }
function returnCurrent(qi){ stepReturn(qi,0); }
function toggleHMenu(id,e){ if(e) e.stopPropagation(); const m=document.getElementById(id); const open=m.classList.contains('open'); closeHMenus(); if(!open) m.classList.add('open'); }
function closeHMenus(){ document.querySelectorAll('.hmenu.open').forEach(m=>m.classList.remove('open')); }
function commentModal(title,sub,btn,onConfirm){
  openModal('<div class="modal" style="max-width:480px"><div class="modal-head"><div class="mt">'+title+'</div><button class="x-btn" onclick="closeModal()">'+ic('x',18)+'</button></div>'+
    '<div class="modal-body"><div class="section-sub" style="margin-bottom:12px">'+sub+'</div>'+
    '<div class="field"><label>Comment <span class="req">*</span></label><textarea class="input" id="cmtBox" placeholder="Explain what needs to change / why you are reverting…"></textarea></div></div>'+
    '<div class="modal-foot"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn btn-primary" id="cmtBtn">'+btn+'</button></div></div>');
  document.getElementById('cmtBtn').onclick=function(){ const v=(document.getElementById('cmtBox').value||'').trim(); if(!v){ toast('Comment is required',false); return; } onConfirm(v); };
}
function stepApprove(qi,idx){ closeHMenus(); const q=QUEUE[qi], s=q.hierarchy[idx]; const next=q.hierarchy.slice(idx+1).find(x=>x.state==='pending'); if(next) resultModal('checkc','var(--success-bg)','var(--success)','Approved',q.no+' approved by '+s.name+'. It now moves to '+next.name+' — '+next.role+'.'); else resultModal('checkc','var(--success-bg)','var(--success)','Item code generated',q.no+' is fully approved — the item code has been generated automatically. The Admin can now issue it in Business Central; Item Code Manager '+qIcm(q)+' is notified.'); }
function stepReturn(qi,idx){ closeHMenus(); const q=QUEUE[qi]; commentModal('Return for revision','Send '+q.no+' back to the requestor for changes.','Return for revision',function(){ resultModal('rotate','var(--warning-bg)','var(--warning)','Returned for revision',q.no+' sent back to '+q.requestor+'. Status is now Revision required.'); }); }
let REVERT_QI=null;
function stepRevert(qi,idx){
  closeHMenus(); REVERT_QI=qi;
  const q=QUEUE[qi];
  const doneIdx=q.hierarchy.map((s,k)=>s.state==='done'?k:-1).filter(k=>k>=0);
  if(!doneIdx.length){ toast('No approved step to revert',false); return; }
  const def=doneIdx.includes(idx)?idx:doneIdx[doneIdx.length-1];
  const opts=doneIdx.map(k=>'<option value="'+k+'"'+(k===def?' selected':'')+'>Step '+(k+1)+' — '+esc(q.hierarchy[k].name)+' ('+esc(q.hierarchy[k].role)+')</option>').join('');
  openModal('<div class="modal" style="max-width:520px"><div class="modal-head"><div><div class="mt">Revert an approval</div><div class="ms">Roll this request back to an earlier step — e.g. if an approver approved by mistake.</div></div><button class="x-btn" onclick="closeModal()">'+ic('x',18)+'</button></div>'+
    '<div class="modal-body"><div class="field"><label>Return this request to <span class="req">*</span></label><select class="select" id="revSel" onchange="updateRevertInfo()">'+opts+'</select></div>'+
      '<div id="revertInfo"></div>'+
      '<div class="field" style="margin-top:14px"><label>Reason <span class="req">*</span></label><textarea class="input" id="revReason" placeholder="e.g. Approver 1 approved by mistake — rolling back at their request."></textarea><div class="hint">Shared with the requestor and the affected approver(s).</div></div></div>'+
    '<div class="modal-foot"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn btn-danger" onclick="confirmRevert()">Revert to selected step</button></div></div>');
  updateRevertInfo();
}
function updateRevertInfo(){
  const q=QUEUE[REVERT_QI];
  const target=+document.getElementById('revSel').value;
  const curIdx=q.hierarchy.findIndex(s=>s.state==='cur');
  const curName = curIdx>=0 ? q.hierarchy[curIdx].name+' — '+q.hierarchy[curIdx].role
    : (q.status==='generated'?'Item code generated — pending BC issuance':q.status==='issued'?'Issued in Business Central':'—');
  const undone=q.hierarchy.map((s,k)=>({s,k})).filter(o=>o.k>=target && o.s.state==='done').map(o=>o.s.name);
  document.getElementById('revertInfo').innerHTML='<div class="revert-info">'+
    '<div class="ri-row"><span class="ri-k">Currently at</span><span class="ri-v">'+esc(curName)+'</span></div>'+
    '<div class="ri-row"><span class="ri-k">Will return to</span><span class="ri-v" style="color:var(--primary)">'+esc(q.hierarchy[target].name)+' — '+esc(q.hierarchy[target].role)+'</span></div>'+
    '<div class="ri-row"><span class="ri-k">Approvals undone</span><span class="ri-v">'+(undone.length?esc(undone.join(', ')):'none')+'</span></div>'+
    '<div class="ri-note">'+esc(q.hierarchy[target].name)+' becomes the current step again and must approve once more. The request status returns to <b>Pending approval</b>.</div></div>';
}
function confirmRevert(){
  const q=QUEUE[REVERT_QI];
  const target=+document.getElementById('revSel').value;
  const reason=(document.getElementById('revReason').value||'').trim();
  if(!reason){ toast('Reason is required',false); return; }
  const s=q.hierarchy[target];
  resultModal('rotate','var(--warning-bg)','var(--warning)','Approval reverted',q.no+' has been rolled back to '+s.name+' — '+s.role+'. Their earlier approval is undone and they must approve again. The requestor and affected approvers have been notified with your reason.');
}
function forceApproveAll(qi){ closeHMenus(); const q=QUEUE[qi]; confirmModal('Force approve all steps?','Every step in the approval chain for '+q.no+' will be marked Approved. Use only to correct a stuck request.','Force approve all',function(){ resultModal('checkc','var(--success-bg)','var(--success)','All steps approved',q.no+' fully approved by System Admin override. Ready for item code assignment.'); }); }
