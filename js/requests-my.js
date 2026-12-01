/* My Requests page — register layout ported from SMS Service Report (toolbar · framed table · pager) */
let myQuery='', myStatusF='all', myTypeF='all', myPage=1, myPer=10;
const MY_PAGE_SIZES=[10,20,50];
function myReset(){ myQuery=''; FB.myStatus.length=0; FB.myType.length=0; myPage=1; renderMy(); }
function renderMy(){
  const statuses=[...new Set(MY_REQUESTS.map(r=>r.status))];
  const types=[...new Set([].concat(...MY_REQUESTS.map(r=>r.types)))];
  const active = myQuery || FB.myStatus.length || FB.myType.length;
  setView('<div class="reg">'+
    '<div class="reg-tools" role="toolbar" aria-label="My requests tools">'+
      '<div class="fb-search"><span class="fb-ic">'+ic('search',15)+'</span>'+
        '<input type="text" aria-label="Search my requests" placeholder="Search request no, type, status…" value="'+esc(myQuery)+'" oninput="myQuery=this.value;myPage=1;renderMyTable()">'+
        (myQuery?'<button class="fb-clear-x" aria-label="Clear search" title="Clear search" onclick="myQuery=\'\';renderMy()">'+ic('x',14)+'</button>':'')+'</div>'+
      fbControl('myStatus',statuses.map(s=>[s,shortStatus(s)]))+
      fbControl('myType',types.map(t=>[t,typeShort(t)]))+
      (active?'<button class="fb-reset" onclick="myReset()">'+ic('x',13)+' Reset</button>':'')+
      '<div class="sp"></div>'+
      '<button type="button" class="btn btn-md" onclick="myExport()">'+ic('download',14)+' Export all</button>'+
    '</div>'+
    '<div class="reg-frame" id="myTableWrap"></div>'+
    '<div class="reg-foot" id="myFoot"></div>'+
  '</div>', true);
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
  const all=myFiltered(), total=all.length, pages=Math.max(1,Math.ceil(total/myPer));
  myPage=Math.min(Math.max(1,myPage),pages);
  const list=all.slice((myPage-1)*myPer, myPage*myPer);
  const wrap=document.getElementById('myTableWrap'); if(!wrap) return;
  // the row is the route to the request; Revise / Edit stay visible because they name a different job
  wrap.innerHTML='<table class="reg-table"><thead><tr><th>Request no.</th><th>Requested date</th><th>Due date</th><th>Type</th><th>Items</th><th>Status</th><th><span class="sr-only">Open</span></th></tr></thead><tbody>'+
    (list.length?list.map(({r,i})=>{
      const act=r.status==='draft'?'Edit':(r.status==='revision'?'Revise':'');
      return '<tr class="clickable" tabindex="0" onclick="viewMy('+i+')" onkeydown="if(event.key===\'Enter\')viewMy('+i+')" title="Open '+r.no+'">'+
        '<td class="mono">'+r.no+'</td><td>'+(r.requested||'—')+'</td><td>'+r.due+'</td><td>'+typeCell(r)+'</td><td>'+r.lines.length+'</td><td>'+statusBadge(r.status)+'</td>'+
        '<td class="reg-go"><span class="reg-acts">'+(act?'<button class="btn btn-sm" onclick="event.stopPropagation();viewMy('+i+')">'+act+'</button>':'')+ic('cright',16)+'</span></td></tr>';
    }).join('')
      :'<tr><td colspan="7"><div class="empty">No requests match your filters.'+((myQuery||FB.myStatus.length||FB.myType.length)?' <button class="fb-reset" style="height:auto" onclick="myReset()">Reset filters</button>':'')+'</div></td></tr>')+
    '</tbody></table>';
  const foot=document.getElementById('myFoot'); if(!foot) return;
  const first=total?(myPage-1)*myPer+1:0, last=Math.min(myPage*myPer,total);
  const from=Math.max(1,Math.min(myPage-3,pages-6)), to=Math.min(pages,from+6), nums=[];
  for(let n=from;n<=to;n++) nums.push(n);
  foot.innerHTML='<span class="lbl">Rows per page</span>'+
    '<select class="select" aria-label="Rows per page" onchange="myPer=+this.value;myPage=1;renderMyTable()">'+MY_PAGE_SIZES.map(n=>'<option'+(n===myPer?' selected':'')+'>'+n+'</option>').join('')+'</select>'+
    '<div class="reg-pg"><button onclick="myPage--;renderMyTable()" '+(myPage===1?'disabled':'')+' aria-label="Previous page">'+ic('cleft',15)+'</button>'+
      nums.map(n=>'<button class="'+(n===myPage?'on':'')+'"'+(n===myPage?' aria-current="page"':'')+' onclick="myPage='+n+';renderMyTable()">'+n+'</button>').join('')+
      '<button onclick="myPage++;renderMyTable()" '+(myPage===pages?'disabled':'')+' aria-label="Next page">'+ic('cright',15)+'</button></div>'+
    '<label class="reg-goto"><span class="lbl">Go to</span><input class="input" inputmode="numeric" value="'+myPage+'" aria-label="Go to page" onchange="myPage=parseInt(this.value,10)||1;renderMyTable()"></label>'+
    '<div class="sp"></div>'+
    '<span class="reg-total">Showing <b>'+first+'–'+last+'</b> of <b>'+total+'</b> request'+(total===1?'':'s')+'</span>';
}
/* CSV of what the register currently shows (all pages, current filters) */
function myExport(){
  const rows=myFiltered().map(({r})=>[r.no,r.requested||'',r.due,(r.types||[]).map(typeShort).join(' / '),r.lines.length,shortStatus(r.status)]);
  const csv=[['Request no.','Requested date','Due date','Type','Items','Status']].concat(rows).map(a=>a.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n');
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'})); a.download='my-requests.csv'; a.click(); URL.revokeObjectURL(a.href);
  toast('Exported '+rows.length+' request'+(rows.length===1?'':'s'));
}
function viewMy(i){
  const r=MY_REQUESTS[i];
  CUR_REQ=r; detailTab=(r.types||[])[0];
  const needApproval=!!(r.hierarchy&&r.hierarchy.length);
  const active=['pending','pendingfinal','revision','generated'].includes(r.status);
  const apprBlock = needApproval ? hierCard(r)
    : block('Auto-approved','checkc',
      ((r.types||[]).some(g=>groupEditor(g))?editorStepHTML(r):'')+reqFlowBlock(r),
      {cls:'tone-ok',sub:'This request type skips the approval workflow — the item code '+(r.status==='draft'?'will be generated on submit':'was generated automatically on submit')+'. Antonitte reviews these codes in the daily check.'});
  setView('<div class="back-link" onclick="go(\'my\')">'+ic('aleft',16)+' Back to my requests</div>'+
    detailHeaderHTML(r)+
    (r.status==='draft'?'<div class="banner" style="margin-bottom:18px">'+ic('info',16)+'<div>This request is a <b>draft</b> and hasn\'t been submitted yet. <a style="color:var(--primary);font-weight:700;cursor:pointer" onclick="go(\'new\')">Continue editing → Submit</a></div></div>':'')+
    (r.status==='revision'?'<div class="reject-box" style="margin-bottom:18px"><div style="font-weight:700;color:#b45309;display:flex;align-items:center;gap:8px">'+ic('alert',16)+'Revision required</div><div style="font-size:12.5px;color:var(--fg-2);margin-top:6px">'+r.reason+'</div><button class="btn btn-primary btn-sm" style="margin-top:12px" onclick="go(\'new\')">'+ic('pencil',15)+' Revise &amp; resubmit</button></div>':'')+
    '<div class="detail-grid" style="grid-template-columns:1fr 320px;margin-bottom:18px">'+
      '<div>'+itemDetailCard()+'</div>'+
      block('Activity log','history','<div class="timeline">'+activityHTML(r.activity)+'</div>')+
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
