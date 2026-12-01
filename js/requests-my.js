/* My Requests page */
let myQuery='', myStatusF='all', myTypeF='all';
function myReset(){ myQuery=''; FB.myStatus.length=0; FB.myType.length=0; renderMy(); }
function renderMy(){
  const statuses=[...new Set(MY_REQUESTS.map(r=>r.status))];
  const types=[...new Set([].concat(...MY_REQUESTS.map(r=>r.types)))];
  const active = myQuery || FB.myStatus.length || FB.myType.length;
  setView('<div class="card card-pad"><div class="section-title">My requests</div>'+
    '<div class="section-sub" style="margin-bottom:14px">Track status from submission to code issued in Business Central</div>'+
    '<div class="filterbar"><div class="fb-search"><span class="fb-ic">'+ic('search',15)+'</span>'+
      '<input type="text" placeholder="Search request no, type, status…" value="'+esc(myQuery)+'" oninput="myQuery=this.value;renderMyTable()">'+
      (myQuery?'<button class="fb-clear-x" title="Clear" onclick="myQuery=\'\';renderMy()">'+ic('x',14)+'</button>':'')+'</div>'+
      fbControl('myStatus',statuses.map(s=>[s,shortStatus(s)]))+
      fbControl('myType',types.map(t=>[t,typeShort(t)]))+
      '<span class="fb-count" id="myCount"></span>'+
      (active?'<button class="fb-reset" onclick="myReset()">'+ic('x',13)+' Reset</button>':'')+
    '</div><div id="myTableWrap"></div></div>');
  renderMyTable();
}
function myFiltered(){
  const q=myQuery.trim().toLowerCase();
  return MY_REQUESTS.map((r,i)=>({r,i})).filter(({r})=>{
    if(FB.myStatus.length && FB.myStatus.indexOf(r.status)<0) return false;
    if(FB.myType.length && !(r.types||[]).some(t=>FB.myType.indexOf(t)>=0)) return false;
    if(q){ const hay=[r.no,r.requested,r.due,(r.types||[]).map(typeShort).join(' '),shortStatus(r.status),r.lines.length+' items'].join(' ').toLowerCase(); if(!hay.includes(q)) return false; }
    return true;
  });
}
function renderMyTable(){
  const list=myFiltered();
  const cnt=document.getElementById('myCount'); if(cnt) cnt.textContent=list.length+' of '+MY_REQUESTS.length;
  const wrap=document.getElementById('myTableWrap'); if(!wrap) return;
  wrap.innerHTML='<table><thead><tr><th>Request no.</th><th>Requested date</th><th>Due date</th><th>Type</th><th>Items</th><th>Status</th><th></th></tr></thead><tbody>'+
    (list.length?list.map(({r,i})=>{const lbl=r.status==='draft'?'Edit':(r.status==='revision'?'Revise':'View');return '<tr class="clickable" onclick="viewMy('+i+')"><td class="mono">'+r.no+'</td><td>'+(r.requested||'—')+'</td><td>'+r.due+'</td><td>'+typeCell(r)+'</td><td>'+r.lines.length+'</td><td>'+statusBadge(r.status)+'</td><td style="text-align:right"><button class="btn btn-sm'+(r.status==='revision'?' btn-primary':'')+'" onclick="event.stopPropagation();viewMy('+i+')">'+lbl+'</button></td></tr>';}).join('')
      :'<tr><td colspan="7"><div class="empty">No requests match your filters.</div></td></tr>')+
    '</tbody></table>';
}
function viewMy(i){
  const r=MY_REQUESTS[i];
  CUR_REQ=r; detailTab=(r.types||[])[0];
  const needApproval=!!(r.hierarchy&&r.hierarchy.length);
  const active=['pending','pendingfinal','revision','generated'].includes(r.status);
  const apprBlock = needApproval ? hierCard(r)
    : '<div class="card card-pad"><div class="section-title" style="display:flex;align-items:center;gap:8px;color:#15803d">'+ic('checkc',16)+' Auto-approved</div>'+
      '<div class="section-sub" style="margin:6px 0 '+((r.types||[]).some(g=>groupEditor(g))?'14px':'14px')+';color:var(--fg-2)">This request type skips the approval workflow — the item code '+(r.status==='draft'?'will be generated on submit':'was generated automatically on submit')+'. Antonitte reviews these codes in the daily check.</div>'+
      ((r.types||[]).some(g=>groupEditor(g))?editorStepHTML(r):'')+reqFlowBlock(r)+'</div>';
  setView('<div class="back-link" onclick="go(\'my\')">'+ic('aleft',16)+' Back to my requests</div>'+
    detailHeaderHTML(r)+
    (r.status==='draft'?'<div class="banner" style="margin-bottom:18px">'+ic('info',16)+'<div>This request is a <b>draft</b> and hasn\'t been submitted yet. <a style="color:var(--primary);font-weight:700;cursor:pointer" onclick="go(\'new\')">Continue editing → Submit</a></div></div>':'')+
    (r.status==='revision'?'<div class="reject-box" style="margin-bottom:18px"><div style="font-weight:700;color:#b45309;display:flex;align-items:center;gap:8px">'+ic('alert',16)+'Revision required</div><div style="font-size:12.5px;color:var(--fg-2);margin-top:6px">'+r.reason+'</div><button class="btn btn-primary btn-sm" style="margin-top:12px" onclick="go(\'new\')">'+ic('pencil',15)+' Revise &amp; resubmit</button></div>':'')+
    '<div class="detail-grid" style="grid-template-columns:1fr 320px;margin-bottom:18px">'+
      '<div>'+itemDetailCard()+'</div>'+
      '<div class="card card-pad"><div class="section-title" style="margin-bottom:16px">Activity log</div><div class="timeline">'+activityHTML(r.activity)+'</div></div>'+
    '</div>'+
    apprBlock+
    (active&&needApproval?'<div class="comment-box"><div style="font-weight:700;font-size:13px;margin-bottom:8px;display:flex;align-items:center;gap:7px">'+ic('mail',15)+' Send comment to approver</div>'+
      '<textarea class="input" id="myComment" placeholder="Notify all approvers of upcoming changes or extra context…"></textarea>'+
      '<div style="display:flex;justify-content:flex-end;margin-top:10px"><button class="btn btn-sm btn-primary" onclick="sendComment()">'+ic('send',15)+' Send</button></div></div>':''));
  renderItemDetail();
}
function sendComment(){
  const v=(document.getElementById('myComment').value||'').trim();
  if(!v){ toast('Type a comment first',false); return; }
  document.getElementById('myComment').value='';
  toast('Comment sent to approvers');
}
