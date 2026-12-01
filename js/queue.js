/* Request Queue page (approver + admin) */
/* ════════ REQUEST QUEUE (approver + admin) ════════ */
const STAGE={
  approve:['Pending approval','q-approve','Review'],
  issue:['Item code generated','q-issue','Issue in BC']
};
const QBANNER={
  requestor:'Read-only view of the request queue — you can see where each request stands. Only approvers and the admin can take action.',
  approver:'Requests awaiting your approval. <b>Approve</b> to pass it to the next step, or <b>return for revision</b> with a comment.',
  admin:'Requests awaiting final approval and item code issuance. <b>Approve</b> as final approver, then <b>Issue code in BC</b> once the code is generated.',
  superadmin:'System Admin oversight — you can review, approve, <b>revert an approval</b>, and issue codes for any request.',
  editor:'Editor view — once the item code is <b>generated</b>, you can open a request and <b>edit its item-line data</b>. Editors cannot approve or reject requests.'
};
function queueAction(q,i){
  const view='<button class="btn btn-sm" onclick="event.stopPropagation();review('+i+')">View</button>';
  const reviewBtn='<button class="btn btn-sm btn-primary" onclick="event.stopPropagation();review('+i+')">Review</button>';
  const issueBtn='<button class="btn btn-sm btn-success" onclick="event.stopPropagation();review('+i+')">Issue in BC</button>';
  const bcStatusBtn='<button class="btn btn-sm btn-primary" onclick="event.stopPropagation();review('+i+')">Review BC status</button>';
  if(ROLE==='requestor') return view;
  if(ROLE==='editor') return q.status==='generated'
    ? '<button class="btn btn-sm btn-primary" onclick="event.stopPropagation();review('+i+')">'+ic('pencil',14)+' Edit</button>' : view;
  if(q.status==='bc_partial') return (ROLE==='admin'||ROLE==='superadmin')?bcStatusBtn:view;
  if(q.status==='generated') return (ROLE==='admin'||ROLE==='superadmin')?issueBtn:view;
  if(q.status==='issued') return view;
  if(q.stage==='approve'){
    const cur=q.hierarchy.find(s=>s.state==='cur'); const isFinal=!!(cur&&/final/i.test(cur.role));
    let mine=false;
    if(ROLE==='superadmin') mine=true; else if(ROLE==='admin') mine=isFinal; else if(ROLE==='approver') mine=!isFinal;
    return mine?reviewBtn:view;
  }
  return view;
}
function roNote(msg){ return '<div class="card card-pad" style="display:flex;gap:10px;align-items:flex-start">'+ic('info',16)+'<div style="font-size:13px;color:var(--fg-2)">'+msg+'</div></div>'; }
let queueFilter='all', queueQuery='', queueTypeF='all', queueSiteF='all';
function queueReset(){ queueQuery=''; FB.qStatus.length=0; FB.qType.length=0; FB.qSite.length=0; renderPending(); }
function queueFiltered(){
  const q=queueQuery.trim().toLowerCase();
  const stMatch=(r)=>{ if(!FB.qStatus.length) return true; return FB.qStatus.some(v=>v==='approve'?r.stage==='approve':(v==='generated'?['generated','bc_partial'].includes(r.status):(v==='issued'?r.status==='issued':false))); };
  return QUEUE.map((qq,i)=>({q:qq,i})).filter(({q:r})=>{
    if(r.archived) return false;                                  // archived requests live on the Archive page
    if(ROLE==='editor' && r.status!=='generated') return false;
    if(!stMatch(r)) return false;
    if(FB.qType.length && !(r.types||[]).some(t=>FB.qType.indexOf(t)>=0)) return false;
    if(FB.qSite.length && FB.qSite.indexOf(r.site)<0) return false;
    if(q){ const hay=[r.no,r.requestor,r.entity,r.requested,r.due,(r.types||[]).map(typeShort).join(' '),shortStatus(r.status)].join(' ').toLowerCase(); if(!hay.includes(q)) return false; }
    return true;
  });
}
function renderPending(){
  const types=[...new Set([].concat(...activeQueue().map(q=>q.types)))];
  const statusF=[['approve','Pending approval'],['generated','Ready / action required in BC'],['issued','Issued in BC']];
  const active = queueQuery || FB.qStatus.length || FB.qType.length || FB.qSite.length;
  setView('<div class="banner">'+ic('info',16)+'<div>'+QBANNER[ROLE]+'</div></div>'+
    '<div class="card card-pad"><div style="margin-bottom:14px"><div class="section-title">Request queue</div>'+
      '<div class="section-sub">'+(ROLE==='requestor'?'Where requests stand across the approval flow':'Approval and item code issuance in one place')+'</div></div>'+
    '<div class="filterbar"><div class="fb-search"><span class="fb-ic">'+ic('search',15)+'</span>'+
      '<input type="text" placeholder="Search request no, requestor, entity…" value="'+esc(queueQuery)+'" oninput="queueQuery=this.value;renderQueueTable()">'+
      (queueQuery?'<button class="fb-clear-x" title="Clear" onclick="queueQuery=\'\';renderPending()">'+ic('x',14)+'</button>':'')+'</div>'+
      fbControl('qStatus',statusF)+
      fbControl('qType',types.map(t=>[t,typeShort(t)]))+
      fbControl('qSite',SITES.map(s=>[s.id,s.name]))+
      '<span class="fb-count" id="queueCount"></span>'+
      (active?'<button class="fb-reset" onclick="queueReset()">'+ic('x',13)+' Reset</button>':'')+
    '</div><div id="queueWrap"></div></div>');
  renderQueueTable();
}
function renderQueueTable(){
  const items=queueFiltered();
  const cnt=document.getElementById('queueCount'); if(cnt) cnt.textContent=items.length+' of '+activeQueue().length;
  const wrap=document.getElementById('queueWrap'); if(!wrap) return;
  wrap.innerHTML='<table><thead><tr><th>Request no.</th><th>Requestor</th><th>Requested date</th><th>Due date</th><th>ESCO entity</th><th>Type</th><th>Status</th><th></th></tr></thead><tbody>'+
    (items.length?items.map(({q,i})=>'<tr class="clickable" onclick="review('+i+')"><td class="mono">'+q.no+'</td><td>'+q.requestor+'</td><td>'+(q.requested||'—')+'</td><td>'+q.due+'</td><td>'+q.entity+'</td><td>'+typeCell(q)+'</td><td>'+statusBadge(q.status)+'</td><td style="text-align:right"><div class="row-actions">'+queueAction(q,i)+archiveBtn(q,i)+'</div></td></tr>').join('')
      :'<tr><td colspan="8"><div class="empty">No requests match your filters.</div></td></tr>')+
    '</tbody></table>';
}
let CUR_REVIEW_I=null;
function review(i){
  CUR_REVIEW_I=i;
  const q=QUEUE[i]; CUR_REQ=q; detailTab=(q.types||[])[0];
  const canAct = ROLE==='approver'||ROLE==='admin'||ROLE==='superadmin';
  const cur = q.hierarchy.find(s=>s.state==='cur');
  const isFinal = !!(cur && /final/i.test(cur.role));
  let canApproveNow=false;
  if(q.stage==='approve' && cur){
    if(ROLE==='superadmin') canApproveNow=true;
    else if(ROLE==='admin') canApproveNow=isFinal;        // Admin = final approver (step 2)
    else if(ROLE==='approver') canApproveNow=!isFinal;    // Approver = intermediate (step 1)
  }
  let waitNote='';
  if(q.stage==='approve' && cur && !canApproveNow && ROLE!=='requestor'){
    waitNote='Waiting for '+cur.name+' — '+cur.role+'. This step isn\'t yours to approve.';
  }
  const hopts = ROLE==='requestor' ? {} : {qi:i, canAct:canApproveNow, canRevert:ROLE==='superadmin'&&q.stage==='approve', forceAll:ROLE==='superadmin'&&q.stage==='approve', showApprove:canApproveNow, isFinal:isFinal, waitNote:waitNote};
  let codePanel='';
  if(q.bcIntegration){
    codePanel=bcIntegrationPanelHTML(q,i);
  } else if(ROLE==='requestor'){
    codePanel=roNote('Read-only — you are viewing this as a requestor. Approval and code actions belong to the approvers and the admin.');
  } else if(ROLE==='editor'){
    codePanel = q.status==='generated'
      ? roNote('Item code generated — you can <b>edit any item line above</b> (open a line and tap <b>Edit</b>). Your changes are saved to the request before the admin issues the codes in BC. Editors cannot approve or issue.')
      : (q.status==='issued' ? roNote('Completed — issued in Business Central. The editing window is closed.')
        : roNote('This request is still in the approval flow. You can edit item lines once the item code has been generated.'));
  } else if(ROLE==='approver' && q.stage==='approve'){
    codePanel = roNote('As the approver, you can <b>edit the item-line inputs</b> the requestor submitted — open a line above and tap <b>Edit</b> — before you approve. Your changes are logged in the activity timeline.');
  } else if(q.status==='generated'){
    codePanel = (ROLE==='admin'||ROLE==='superadmin')
      ? issuePanelHTML(q,i)
      : roNote('Item code generated. Awaiting the Admin to issue the codes in Business Central.');
  } else if(q.status==='issued'){
    codePanel = roNote('Completed — item codes have been issued in Business Central. No further actions available.');
  }
  setView('<div class="back-row"><div class="back-link" onclick="go(\'pending\')">'+ic('aleft',16)+' Back to queue</div>'+
      (canArchive()?'<button class="btn btn-sm" onclick="archiveRequest('+i+',event)">'+ic('archive',15)+' Archive</button>':'')+'</div>'+
    detailHeaderHTML(q)+
    '<div class="detail-grid" style="grid-template-columns:1fr 320px;margin-bottom:18px">'+
      '<div>'+itemDetailCard()+'</div>'+
      '<div class="card card-pad"><div class="section-title" style="margin-bottom:16px">Activity log</div><div class="timeline">'+activityHTML(q.activity)+'</div></div>'+
    '</div>'+ 
    (codePanel&&q.bcIntegration?'<div style="margin-bottom:18px">'+codePanel+'</div>':'')+
    hierCard(q,hopts)+
    (codePanel&&!q.bcIntegration?'<div style="margin-top:-2px">'+codePanel+'</div>':''));
  renderItemDetail();
}
/* Admin/System Admin panel on a generated request — line list plus the entry point to the BC pre-flight check. */
function issuePanelHTML(q,i){
  const a=bcAudit(q);
  const rows=a.lines.map(o=>{
    const l=o.line, miss=o.missing.length, hasCat=l.cat&&l.cat!=='—';
    const flag = miss
      ? '<span class="badge b-wait">'+bcPlural(miss,'field')+' empty</span>'
      : '<span class="badge b-approved">All fields filled</span>';
    return '<div class="issue-line"><div class="issue-top"><div style="min-width:0"><div class="t-desc">'+esc(l.title)+'</div>'+
      '<div class="t-sub" style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:3px">'+
        '<span class="b-type '+(typeKind(l.type)==='rm'?'b-rm':'b-fg')+'">'+typeShort(l.type)+'</span>'+
        (hasCat?'<span>cat '+esc(l.cat)+'</span>':'')+flag+'</div></div>'+
      '<div class="issue-codewrap">'+(hasCat?'<span class="temp-tag">'+esc(l.cat)+'</span>'+ic('aright',15):'')+
      '<span class="code-final">'+esc(l.code||'—')+'</span></div></div></div>';
  }).join('');
  const note = a.incomplete.length
    ? '<div class="bc-foot-note">'+ic('alert',15)+'<span>'+bcPlural(a.missingTotal,'required field')+' still empty on '+bcPlural(a.incomplete.length,'line')+' — you\'ll see them before the push.</span></div>'
    : '<div class="bc-foot-note" style="color:#15803d">'+ic('checkc',15)+'<span>No empty fields — all '+a.total+' lines are complete.</span></div>';
  return '<div class="card card-pad"><div class="section-title">Issue code in Business Central</div>'+
    '<div class="section-sub" style="margin-bottom:14px">Item codes are <b>auto-generated</b>. Review the pre-flight check, then push. Status becomes <b>Issued in BC</b>; the requestor and Item Code Manager <b>'+qIcm(q)+'</b> are notified automatically.</div>'+
    rows+
    '<div style="display:flex;align-items:center;gap:14px;margin-top:14px;flex-wrap:wrap">'+note+
      '<button class="btn btn-success" onclick="bcPrecheck('+i+')">'+ic('checkc',16)+' Create in BC</button></div></div>';
}
function approveStep(i){
  const q=QUEUE[i];
  const curIdx=q.hierarchy.findIndex(s=>s.state==='cur');
  const next=q.hierarchy.slice(curIdx+1).find(s=>s.state==='pending');
  if(next){ resultModal('checkc','#e7f6ed','#15803d','Approved',q.no+' approved. It now moves to '+next.name+' — '+next.role+'.'); }
  else { resultModal('checkc','#e7f6ed','#15803d','Item code generated',q.no+' is fully approved — the item code has been generated automatically. You can now Issue it in Business Central.'); }
}
function returnRevision(i){
  const q=QUEUE[i];
  const c=(document.getElementById('qcomment').value||'').trim();
  if(!c){ toast('Add a comment for the requestor',false); document.getElementById('qcomment').focus(); return; }
  resultModal('rotate','#fdf2e1','#b45309','Returned for revision',q.no+' sent back to '+q.requestor+' with your comment. Status is now Revision required.');
}
function qIcm(q){ const s=SITES.find(x=>x.id===q.site)||SITES.find(x=>x.name===q.entity)||SITES[0]; return s?s.icm:'the site Item Code Manager'; }
function updateItemCode(i){
  const q=QUEUE[i]; let missing=0;
  q.lines.forEach((l,j)=>{ if(!document.getElementById('ic_'+j).value.trim()) missing++; });
  if(missing){ toast('Enter an item code for every line ('+missing+' missing)',false); return; }
  resultModal('hash','#e6f0fa','#0a5187','Item code updated',q.no+' updated and the requestor notified. Item Code Manager <b>'+qIcm(q)+'</b> has been notified that codes were generated. Next step: Issue code in Business Central.');
}
function issueInBC(i){
  const q=QUEUE[i];
  if(!q || q.status!=='generated' || !['admin','superadmin'].includes(ROLE)) return;
  const audit=bcAudit(q);
  if(!audit.total || audit.incomplete.length){ bcPrecheck(i); return; }
  // Simulate BC creation and notifications in this in-memory prototype.
  const date=new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});
  q.status='issued'; q.issued=date;
  q.activity=q.activity||[];
  q.activity.unshift({t:'Issued in BC',m:date+' · '+ROLE_INFO[ROLE].name,s:q.lines.length+' item records created in Business Central'},
    {t:'Notifications sent',m:date+' · System',s:'Requestor, Editor, Approver and BC Admin / Item Code Manager notified (prototype).'});
  const own=MY_REQUESTS.find(r=>r.no===q.no);
  if(own) Object.assign(own,{status:q.status,issued:date,lines:q.lines,activity:q.activity});
  Object.keys(NOTIFS).forEach(role=>{
    NOTIFS[role].unshift({ic:'checkc',bg:'#e7f6ed',fg:'#15803d',t:esc(q.no)+' issued in BC',m:q.lines.length+' item records created. This request is complete.',tt:'Just now'});
    notifSeen[role]=false;
  });
  updateBell();
  resultModal('checkc','#e7f6ed','#15803d','Code issued in BC',esc(q.no)+' is complete. All '+q.lines.length+' item records have been created and related roles notified.<br><br><span style="color:var(--fg-3);font-size:12px">Prototype simulation — no data is sent to Business Central.</span>');
}
function revertApproval(i){
  const q=QUEUE[i];
  confirmModal('Revert this approval?','“'+q.no+'” will be moved back to <b>Pending approval</b> and returned to the approval chain. Use this if it was approved in error.','Revert approval',()=>{
    resultModal('rotate','#fdf2e1','#b45309','Approval reverted',q.no+' is back to Pending approval. The approval chain has been notified to review it again.');
  });
}
function forceApprove(i){
  const q=QUEUE[i];
  resultModal('checkc','#e7f6ed','#15803d','Force-approved',q.no+' has been approved by System Admin override. It is now ready for item code assignment.');
}
function resultModal(icon,bg,fg,title,sub){
  openModal('<div class="modal" style="max-width:440px;text-align:center"><div class="modal-body" style="padding:32px 28px">'+
    '<div class="center-icon" style="background:'+bg+';color:'+fg+'">'+ic(icon,28)+'</div>'+
    '<div style="font-size:18px;font-weight:700;margin-bottom:6px">'+title+'</div>'+
    '<div style="font-size:13.5px;color:var(--fg-2)">'+sub+'</div></div>'+
    '<div class="modal-foot" style="justify-content:center"><button class="btn btn-primary" onclick="closeModal();go(\'pending\')">Back to queue</button></div></div>');
}
