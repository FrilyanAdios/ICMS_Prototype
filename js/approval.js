/* Approval hierarchy card, approve/return/revert actions (shared) */
/* Approval hierarchy with optional per-step action menus.
   opts: {qi, canAct, canRevert, forceAll}; omit or leave empty for read-only. */
function reqEditorName(r){ const site=siteById(r.site)||SITES.find(s=>s.name===r.entity); if(!site) return null; const sellable=!!r.sellable; const type=(r.types||[]).find(g=>groupEditor(g))||(r.types||[])[0]; const sr=type?seriesByGroup(type):null; const f=sr?flowFor(sr.id,site.id):null; const nm=f?(sellable?f.editorSellable:f.editorNonSellable):(sellable?site.editorSellable:site.editorNonSellable); return {name:nm,sellable,site}; }
function editorStepHTML(r){
  const type=(r.types||[]).find(g=>groupEditor(g)); if(!type) return '';
  const e=reqEditorName(r); const nm=(e&&e.name&&e.name!=='To be assigned')?e.name:'Site editor';
  const open=r.status==='generated', closed=r.status==='issued';
  const state = closed?'<span class="hier-state done">Edited · closed</span>'
    : (open?'<span class="hier-state ed">Editing open</span>':'<span class="hier-state">After code</span>');
  return '<div class="hier-step"><span class="hier-dot ed">'+ic('pencil',12)+'</span><div class="hier-info"><div class="hier-name">'+esc(nm)+'</div><div class="hier-role">Editor ('+((e&&e.sellable)?'Sellable':'Non-sellable')+'): edits the item line after the code, cannot approve</div></div>'+state+'</div>';
}
function hierRows(r,opts){
  opts=opts||{};
  return r.hierarchy.map((s,idx)=>{
    const cls=s.state==='done'?'done':(s.state==='cur'?'cur':'');
    const icon=s.state==='done'?ic('check',13):(idx+1);
    const st=s.state==='done'?'<span class="badge b-approved">Approved</span>':(s.state==='cur'?'<span class="badge b-wait">Pending</span>':'<span class="badge">Pending</span>');
    const action=(opts.qi!=null && s.state==='done' && opts.canRevert)
      ? '<button type="button" class="icon-btn" title="Actions" aria-label="Actions for step '+(idx+1)+'" aria-haspopup="menu" onclick="toggleHMenu('+opts.qi+','+idx+',event)">'+ic('dots',16)+'</button>'
      : '';
    return '<div class="hier-step hier-row'+(s.state==='cur'?' is-cur':'')+'"><span class="hier-dot '+cls+'">'+icon+'</span><div class="hier-info"><div class="hier-name">'+s.name+' <span class="hier-name-role">('+s.role+')</span></div>'+(s.email?'<div class="hier-role">'+esc(s.email)+'</div>':'')+'</div>'+st+action+'</div>';
  }).join('') + editorStepHTML(r);
}
function hierCard(r,opts){
  opts=opts||{};
  const head=(opts.forceAll)
    ? '<button type="button" class="btn btn-sm btn-danger" onclick="returnCurrent('+opts.qi+')">'+ic('rotate',14)+' Override return</button>' +
      '<button type="button" class="btn btn-sm btn-success" onclick="forceApproveAll('+opts.qi+')">'+ic('shield',14)+' Force approve all</button>'
    : '';
  let foot='';
  if(opts.showApprove && !opts.forceAll){
    foot='<div class="hier-actions">'+
      (opts.isFinal?'<span class="hier-final">You are the final approver</span>':'<span class="hier-final">Your approval is required</span>')+
      '<div class="hier-btns">'+
        '<button type="button" class="btn btn-danger" onclick="returnCurrent('+opts.qi+')">Return for revision</button>'+
        '<button type="button" class="btn btn-success" onclick="approveCurrent('+opts.qi+')">Approve'+(opts.isFinal?' (final)':'')+'</button>'+
      '</div></div>';
  } else if(opts.waitNote){
    foot='<div class="hier-actions"><span class="hier-wait">'+opts.waitNote+'</span></div>';
  }
  const note=(opts.canRevert)?'<p class="hier-note t-sub">System Admin: open the Actions menu on an approved step to revert or send the request back to it.</p>':'';
  const type0=(r.types||[])[0], site0=siteById(r.site)||SITES.find(s=>s.name===r.entity);
  const notif=(type0&&site0)?notifiedFor(type0,site0.id):((seriesByGroup(type0)||{}).reviewer||'');
  const bell=(!r.bulk&&notif)?bellLine(notif,'of this request'):'';
  /* flow guide sits inside the hierarchy block, same as on New Request */
  return block('Approval hierarchy','shield',hierRows(r,opts)+bell+note+reqFlowBlock(r)+foot,{actions:head});
}
function approveCurrent(qi){ const q=QUEUE[qi]; let idx=q.hierarchy.findIndex(s=>s.state==='cur'); if(idx<0) idx=q.hierarchy.length-1; stepApprove(qi,idx); }
function returnCurrent(qi){ stepReturn(qi,0); }
/* Step action menu: same floating .row-menu as the register row menus */
function closeHMenus(){ const m=document.getElementById('hierFloatMenu'); if(m) m.remove(); }
function toggleHMenu(qi,idx,ev){
  if(ev) ev.stopPropagation();
  const key=qi+'_'+idx, prev=document.getElementById('hierFloatMenu');
  if(prev){ const same=prev.dataset.k===key; prev.remove(); if(same) return; }
  const m=document.createElement('div');
  m.id='hierFloatMenu'; m.className='row-menu'; m.setAttribute('role','menu'); m.dataset.k=key;
  m.onclick=e=>e.stopPropagation();
  const rect=ev.currentTarget.getBoundingClientRect();
  m.style.right=(window.innerWidth-rect.right)+'px';
  m.style.top=(rect.bottom+4)+'px';
  m.innerHTML='<button type="button" role="menuitem" class="row-menu-item danger" onclick="stepRevert('+qi+','+idx+')">'+ic('rotate',15)+'Revert or send back to this step…</button>';
  document.body.appendChild(m);
}
document.addEventListener('click',closeHMenus);
document.addEventListener('scroll',e=>{ if(!(e.target.closest&&e.target.closest('#hierFloatMenu'))) closeHMenus(); },true);
const BACK_TO_QUEUE={label:'Back to queue',onclick:'closeModal();go(\'pending\')'};
function commentModal(title,sub,btn,onConfirm){
  openModal('<div class="modal sm">'+modalHeadHTML(title,{icon:'rotate',tone:'warn'})+
    '<div class="modal-body form-stack"><p class="modal-lead">'+sub+'</p>'+
    '<div class="field"><label for="cmtBox">Comment <span class="req">*</span></label><textarea class="input" id="cmtBox" placeholder="Explain what needs to change, or why you are reverting…"></textarea></div></div>'+
    '<div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="button" class="btn btn-primary" id="cmtBtn">'+btn+'</button></div></div>');
  document.getElementById('cmtBtn').onclick=function(){ const v=(document.getElementById('cmtBox').value||'').trim(); if(!v){ toast('Comment is required',false); return; } onConfirm(v); };
}
function stepApprove(qi,idx){
  closeHMenus(); const q=QUEUE[qi], s=q.hierarchy[idx]; const next=q.hierarchy.slice(idx+1).find(x=>x.state==='pending');
  if(next) resultDialog({title:'Approved',body:q.no+' approved by '+s.name+'. It now moves to '+next.name+' ('+next.role+').',action:BACK_TO_QUEUE});
  else resultDialog({title:'Item code generated',body:q.no+' is fully approved. The item code has been generated automatically. The Admin can now issue it in Business Central; Item Code Manager '+qIcm(q)+' is notified.',action:BACK_TO_QUEUE});
}
function stepReturn(qi,idx){ closeHMenus(); const q=QUEUE[qi]; commentModal('Return for revision','Send '+q.no+' back to the requestor for changes.','Return for revision',function(){ resultDialog({tone:'warn',icon:'rotate',title:'Returned for revision',body:q.no+' sent back to '+q.requestor+'. Status is now Revision required.',action:BACK_TO_QUEUE}); }); }
let REVERT_QI=null;
function stepRevert(qi,idx){
  closeHMenus(); REVERT_QI=qi;
  const q=QUEUE[qi];
  const doneIdx=q.hierarchy.map((s,k)=>s.state==='done'?k:-1).filter(k=>k>=0);
  if(!doneIdx.length){ toast('No approved step to revert',false); return; }
  const def=doneIdx.includes(idx)?idx:doneIdx[doneIdx.length-1];
  const opts=doneIdx.map(k=>'<option value="'+k+'"'+(k===def?' selected':'')+'>Step '+(k+1)+': '+esc(q.hierarchy[k].name)+' ('+esc(q.hierarchy[k].role)+')</option>').join('');
  openModal('<div class="modal md">'+modalHeadHTML('Revert an approval',{icon:'history',tone:'warn'})+
    '<div class="modal-body form-stack"><div class="field"><label>Return this request to <span class="req">*</span></label><select class="select" id="revSel" aria-label="Return this request to" onchange="updateRevertInfo()">'+opts+'</select>'+
      '<div id="revertInfo"></div></div>'+
      '<div class="field"><label for="revReason">Reason <span class="req">*</span></label><textarea class="input" id="revReason" placeholder="e.g. Approver 1 approved by mistake, rolling back at their request."></textarea><div class="hint">Shared with the requestor and the affected approver(s).</div></div></div>'+
    '<div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="button" class="btn btn-danger" onclick="confirmRevert()">Revert to selected step</button></div></div>');
  updateRevertInfo();
}
function updateRevertInfo(){
  const q=QUEUE[REVERT_QI];
  const target=+document.getElementById('revSel').value;
  const curIdx=q.hierarchy.findIndex(s=>s.state==='cur');
  const curName = curIdx>=0 ? q.hierarchy[curIdx].name+' ('+q.hierarchy[curIdx].role+')'
    : (q.status==='generated'?'Item code generated, pending BC issuance':q.status==='issued'?'Issued in Business Central':'—');
  const undone=q.hierarchy.map((s,k)=>({s,k})).filter(o=>o.k>=target && o.s.state==='done').map(o=>o.s.name);
  document.getElementById('revertInfo').innerHTML='<div class="revert-info">'+
    '<div class="ri-row"><span class="ri-k">Currently at</span><span class="ri-v">'+esc(curName)+'</span></div>'+
    '<div class="ri-row"><span class="ri-k">Will return to</span><span class="ri-v is-target">'+esc(q.hierarchy[target].name)+' ('+esc(q.hierarchy[target].role)+')</span></div>'+
    '<div class="ri-row"><span class="ri-k">Approvals undone</span><span class="ri-v">'+(undone.length?esc(undone.join(', ')):'none')+'</span></div>'+
    '<div class="ri-note">'+esc(q.hierarchy[target].name)+' becomes the current step again and must approve once more. The request status returns to <b>Pending approval</b>.</div></div>';
}
function confirmRevert(){
  const q=QUEUE[REVERT_QI];
  const target=+document.getElementById('revSel').value;
  const reason=(document.getElementById('revReason').value||'').trim();
  if(!reason){ toast('Reason is required',false); return; }
  const s=q.hierarchy[target];
  resultDialog({tone:'warn',icon:'rotate',title:'Approval reverted',body:q.no+' has been rolled back to '+s.name+' ('+s.role+'). Their earlier approval is undone and they must approve again. The requestor and affected approvers have been notified with your reason.',action:BACK_TO_QUEUE});
}
function forceApproveAll(qi){ closeHMenus(); const q=QUEUE[qi]; confirmDialog({title:'Force approve all steps?',body:'Every step in the approval chain for '+q.no+' will be marked Approved. Use only to correct a stuck request.',tone:'warn',icon:'shield',confirm:'Force approve all',onConfirm:function(){ resultDialog({title:'All steps approved',body:q.no+' fully approved by System Admin override. Ready for item code assignment.',action:BACK_TO_QUEUE}); }}); }
