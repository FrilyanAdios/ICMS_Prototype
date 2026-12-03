/* Request Queue page (approver + admin) */
/* ════════ REQUEST QUEUE (approver + admin) ════════ */
const QBANNER={
  requestor:'Read-only view of the request queue — you can see where each request stands. Only approvers and the admin can take action.',
  approver:'Requests awaiting your approval. <b>Approve</b> to pass it to the next step, or <b>return for revision</b> with a comment.',
  admin:'Requests awaiting final approval and item code issuance. <b>Approve</b> as final approver, then <b>Issue code in BC</b> once the code is generated.',
  superadmin:'System Admin oversight — you can review, approve, <b>revert an approval</b>, and issue codes for any request.',
  editor:'Editor view — once the item code is <b>generated</b>, you can open a request and <b>edit its item-line data</b>. Editors cannot approve or reject requests.'
};
function queueAction(q,i){
  const btn=(lbl)=>'<button type="button" class="btn btn-sm" onclick="event.stopPropagation();review('+i+')">'+lbl+'</button>';
  if(ROLE==='requestor') return '';
  if(ROLE==='editor') return q.status==='generated' ? btn(ic('pencil',14)+' Edit') : '';
  if(q.status==='bc_partial') return (ROLE==='admin'||ROLE==='superadmin') ? btn('Review BC status') : '';
  if(q.status==='generated') return (ROLE==='admin'||ROLE==='superadmin') ? btn('Issue in BC') : '';
  if(q.status==='issued') return '';
  if(q.stage==='approve'){
    const cur=q.hierarchy.find(s=>s.state==='cur'); const isFinal=!!(cur&&/final/i.test(cur.role));
    let mine=false;
    if(ROLE==='superadmin') mine=true; else if(ROLE==='admin') mine=isFinal; else if(ROLE==='approver') mine=!isFinal;
    return mine ? btn('Review') : '';
  }
  return '';
}
function roNote(msg){ return '<div class="card card-pad" style="display:flex;gap:10px;align-items:flex-start">'+ic('info',16)+'<div style="font-size:var(--fs-body);color:var(--fg-2)">'+msg+'</div></div>'; }
let queueFilter='all', queueQuery='', queueTypeF='all', queueSiteF='all', queuePage=1, queuePer=10;
const QUEUE_PAGE_SIZES=[10,20,50];
function queueReset(){ queueQuery=''; FB.qStatus.length=0; FB.qType.length=0; FB.qSite.length=0; queuePage=1; renderPending(); }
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
  setView('<div class="reg">'+
    '<div class="reg-tools" role="toolbar" aria-label="Request queue tools">'+
      '<div class="fb-search"><span class="fb-ic">'+ic('search',15)+'</span>'+
        '<input type="text" aria-label="Search request queue" placeholder="Search request no, requestor, entity…" value="'+esc(queueQuery)+'" oninput="queueQuery=this.value;queuePage=1;renderQueueTable()">'+
        (queueQuery?'<button type="button" class="fb-clear-x" aria-label="Clear search" title="Clear" onclick="queueQuery=\'\';renderPending()">'+ic('x',14)+'</button>':'')+'</div>'+
      fbControl('qStatus',statusF)+
      fbControl('qType',types.map(t=>[t,typeShort(t)]))+
      fbControl('qSite',SITES.map(s=>[s.id,s.name]))+
      (active?'<button type="button" class="fb-reset" onclick="queueReset()">Reset</button>':'')+
      '<div class="sp"></div>'+
      '<span class="fb-count" id="queueCount"></span>'+
    '</div>'+
    '<div class="banner reg-banner">'+ic('info',16)+'<div>'+QBANNER[ROLE]+'</div></div>'+
    '<div class="reg-frame" id="queueWrap"></div>'+
    '<div class="reg-foot" id="queueFoot"></div>'+
  '</div>', true);
  renderQueueTable();
}
function renderQueueTable(){
  const all=queueFiltered(), total=all.length, pages=Math.max(1,Math.ceil(total/queuePer));
  queuePage=Math.min(Math.max(1,queuePage),pages);
  const items=all.slice((queuePage-1)*queuePer, queuePage*queuePer);
  const cnt=document.getElementById('queueCount'); if(cnt) cnt.textContent=total+' of '+activeQueue().length;
  const wrap=document.getElementById('queueWrap'); if(!wrap) return;
  wrap.innerHTML='<table class="reg-table"><thead><tr><th>Request no.</th><th>Requestor</th><th>Requested date</th><th>Due date</th><th>ESCO entity</th><th>Type</th><th>Status</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>'+
    (items.length?items.map(({q,i})=>'<tr class="clickable" tabindex="0" onclick="review('+i+')" onkeydown="if(event.key===\'Enter\')review('+i+')" title="Open '+esc(q.no)+'">'+
      '<td class="mono">'+q.no+'</td><td>'+esc(q.requestor)+'</td><td>'+(q.requested||'—')+'</td><td>'+q.due+'</td><td>'+esc(q.entity)+'</td><td>'+typeCell(q)+'</td><td>'+statusBadge(q.status)+'</td>'+
      '<td class="reg-go"><span class="reg-acts">'+queueAction(q,i)+archiveBtn(q,i)+ic('cright',16)+'</span></td></tr>').join('')
      :'<tr><td colspan="8"><div class="empty">No requests match your filters.'+((queueQuery||FB.qStatus.length||FB.qType.length||FB.qSite.length)?' <button type="button" class="fb-reset" style="height:auto" onclick="queueReset()">Reset filters</button>':'')+'</div></td></tr>')+
    '</tbody></table>';
  const foot=document.getElementById('queueFoot'); if(!foot) return;
  foot.innerHTML=regFootHTML({total,page:queuePage,per:queuePer,sizes:QUEUE_PAGE_SIZES,unit:'request',pageVar:'queuePage',perVar:'queuePer',render:'renderQueueTable()'});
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
    '<div class="detail-grid" style="margin-bottom:18px">'+
      '<div>'+itemDetailCard()+'</div>'+
      block('Activity log','history','<div class="timeline">'+activityHTML(q.activity)+'</div>')+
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
    : '<div class="bc-foot-note" style="color:var(--success)">'+ic('checkc',15)+'<span>No empty fields — all '+a.total+' lines are complete.</span></div>';
  return block('Issue code in Business Central','send',
    rows+
    '<div style="display:flex;align-items:center;gap:14px;margin-top:14px;flex-wrap:wrap">'+note+
      '<button class="btn btn-success" onclick="bcPrecheck('+i+')">'+ic('checkc',16)+' Create in BC</button></div>',
    {sub:'Item codes are <b>auto-generated</b>. Review the pre-flight check, then push. Status becomes <b>Issued in BC</b>; the requestor and Item Code Manager <b>'+qIcm(q)+'</b> are notified automatically.'});
}
function qIcm(q){ const s=SITES.find(x=>x.id===q.site)||SITES.find(x=>x.name===q.entity)||SITES[0]; return s?s.icm:'the site Item Code Manager'; }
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
    NOTIFS[role].unshift({ic:'checkc',bg:'var(--success-bg)',fg:'var(--success)',t:esc(q.no)+' issued in BC',m:q.lines.length+' item records created. This request is complete.',tt:'Just now'});
    notifSeen[role]=false;
  });
  updateBell();
  resultModal('checkc','var(--success-bg)','var(--success)','Code issued in BC',esc(q.no)+' is complete. All '+q.lines.length+' item records have been created and related roles notified.<br><br><span style="color:var(--fg-3);font-size:var(--fs-label)">Prototype simulation — no data is sent to Business Central.</span>');
}
function resultModal(icon,bg,fg,title,sub){
  openModal('<div class="modal" style="max-width:440px;text-align:center"><div class="modal-body" style="padding:32px 28px">'+
    '<div class="center-icon" style="background:'+bg+';color:'+fg+'">'+ic(icon,24)+'</div>'+
    '<div style="font-size:var(--fs-page);font-weight:700;margin-bottom:6px">'+title+'</div>'+
    '<div style="font-size:var(--fs-body);color:var(--fg-2)">'+sub+'</div></div>'+
    '<div class="modal-foot" style="justify-content:center"><button class="btn btn-primary" onclick="closeModal();go(\'pending\')">Back to queue</button></div></div>');
}
