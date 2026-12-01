/* Archive page + archive / restore actions */
/* ════════ ARCHIVE ════════ */

/* Antonitte (Admin) and the System Admin are the only roles that may archive a
   request or open the Archive. Everyone else gets no nav entry and a blocked page. */
const ARCHIVE_ROLES=['admin','superadmin'];
function canArchive(){ return ARCHIVE_ROLES.indexOf(ROLE)>=0; }

const ARCH_MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function archToday(){ const d=new Date(); return ('0'+d.getDate()).slice(-2)+' '+ARCH_MONTHS[d.getMonth()]+' '+d.getFullYear(); }
function archWho(){ return (ROLE_INFO[ROLE]||{}).name||'Admin'; }

/* Archiving flags the request rather than deleting it. Indices into QUEUE stay stable
   (every queue/review action addresses a request by index) and the item detail plus the
   whole activity log survive the move. */
function activeQueue(){ return QUEUE.filter(q=>!q.archived); }
function archivedRows(){ return QUEUE.map((q,i)=>({q,i})).filter(o=>o.q.archived); }

/* ── archive ── */
function archiveBtn(q,i){
  if(!canArchive()||q.archived) return '';
  return '<button class="icon-btn" title="Archive '+esc(q.no)+'" onclick="archiveRequest('+i+',event)">'+ic('archive',15)+'</button>';
}
function archiveRequest(i,e){
  if(e) e.stopPropagation();
  if(!canArchive()){ toast('Only the Admin and System Admin can archive requests',false); return; }
  const q=QUEUE[i]; if(!q||q.archived) return;
  const stillOpen=q.status!=='issued';
  openModal('<div class="modal" style="max-width:480px"><div class="modal-head"><div><div class="mt">Archive '+esc(q.no)+'?</div>'+
      '<div class="ms">It leaves the active request queue and moves to the Archive.</div></div>'+
      '<button class="x-btn" onclick="closeModal()">'+ic('x',18)+'</button></div>'+
    '<div class="modal-body"><div class="revert-info" style="margin-top:0">'+
        '<div class="ri-row"><span class="ri-k">Requestor</span><span class="ri-v">'+esc(q.requestor)+'</span></div>'+
        '<div class="ri-row"><span class="ri-k">ESCO entity</span><span class="ri-v">'+esc(q.entity)+'</span></div>'+
        '<div class="ri-row"><span class="ri-k">Items</span><span class="ri-v">'+q.lines.length+' lines</span></div>'+
        '<div class="ri-row"><span class="ri-k">Status</span><span class="ri-v">'+statusBadge(q.status)+'</span></div>'+
      '</div>'+
      (stillOpen
        ? '<div class="reject-box"><div style="font-weight:700;color:#b45309;display:flex;align-items:center;gap:8px">'+ic('alert',16)+'Not issued yet</div>'+
          '<div style="font-size:12.5px;color:var(--fg-2);margin-top:6px">This request is still <b>'+esc(shortStatus(q.status))+'</b>. Archiving pulls it out of the approval and issuance flow. You can restore it from the Archive if that was a mistake.</div></div>'
        : '<div class="t-sub" style="margin-top:12px">Item detail and the full activity log stay available in the Archive.</div>')+
    '</div>'+
    '<div class="modal-foot"><button class="btn" onclick="closeModal()">Cancel</button>'+
      '<button class="btn btn-primary" onclick="doArchive('+i+')">'+ic('archive',16)+' Archive request</button></div></div>');
}
function doArchive(i){
  const q=QUEUE[i], when=archToday(), who=archWho();
  q.archived=true; q.archivedAt=when; q.archivedBy=who;
  q.activity=[{t:'Archived',m:when+' · '+who,s:'Moved out of the active request queue — details and history kept in the Archive.'}].concat(q.activity||[]);
  closeModal();
  toast(q.no+' moved to the Archive');
  /* From the queue table just repaint it; from a request detail page there is nothing
     left to show, so fall through to the Archive. */
  if(document.getElementById('queueWrap')) renderQueueTable(); else go('archive');
}

/* ── restore ── */
function restoreRequest(i,e){
  if(e) e.stopPropagation();
  if(!canArchive()){ toast('Only the Admin and System Admin can restore requests',false); return; }
  const q=QUEUE[i]; if(!q||!q.archived) return;
  openModal('<div class="modal" style="max-width:440px;text-align:center"><div class="modal-body" style="padding:30px 26px">'+
    '<div class="center-icon" style="background:#fdf2e1;color:#b45309">'+ic('rotate',26)+'</div>'+
    '<div style="font-size:17px;font-weight:700;margin-bottom:6px">Restore '+esc(q.no)+'?</div>'+
    '<div style="font-size:13px;color:var(--fg-2)">It goes back to the active request queue at <b>'+esc(shortStatus(q.status))+'</b> — exactly where it left off.</div></div>'+
    '<div class="modal-foot" style="justify-content:center"><button class="btn" onclick="closeModal()">Cancel</button>'+
      '<button class="btn btn-primary" onclick="doRestore('+i+')">'+ic('rotate',16)+' Restore to queue</button></div></div>');
}
function doRestore(i){
  const q=QUEUE[i], when=archToday(), who=archWho();
  q.archived=false; q.archivedAt=null; q.archivedBy=null;
  q.activity=[{t:'Restored from Archive',m:when+' · '+who,s:'Returned to the active request queue.'}].concat(q.activity||[]);
  closeModal();
  toast(q.no+' restored to the request queue');
  if(document.getElementById('archWrap')) renderArchiveTable(); else go('archive');
}

/* ── page ── */
let archQuery='';
function archReset(){ archQuery=''; FB.aType.length=0; FB.aSite.length=0; renderArchive(); }
function archReset_state(){ archQuery=''; if(typeof FB!=='undefined'){FB.aType.length=0;FB.aSite.length=0;} }
function archFiltered(){
  const s=archQuery.trim().toLowerCase();
  return archivedRows().filter(({q})=>{
    if(FB.aType.length && !(q.types||[]).some(t=>FB.aType.indexOf(t)>=0)) return false;
    if(FB.aSite.length && FB.aSite.indexOf(q.site)<0) return false;
    if(s){ const hay=[q.no,q.requestor,q.entity,q.requested,q.archivedAt,q.archivedBy,(q.types||[]).map(typeShort).join(' '),shortStatus(q.status)].join(' ').toLowerCase(); if(!hay.includes(s)) return false; }
    return true;
  });
}
function renderArchive(){
  if(!canArchive()){ setView(roNote('The Archive is restricted to the Admin and the System Admin.')); return; }
  const rows=archivedRows();
  const types=[...new Set([].concat(...rows.map(o=>o.q.types||[])))];
  const sites=SITES.filter(s=>rows.some(o=>o.q.site===s.id));
  const active = archQuery || FB.aType.length || FB.aSite.length;
  setView('<div class="archive-page"><div class="archive-intro"><div class="archive-intro-icon">'+ic('archive',24)+'</div><div><div class="archive-intro-title">Archived requests</div><div class="archive-intro-copy">Requests moved out of the active queue. Item details and the full activity log remain available.</div></div></div>'+
    '<div class="card card-pad"><div class="section-sub" style="margin-bottom:14px">'+rows.length+' archived request'+(rows.length===1?'':'s')+'</div>'+
    '<div class="filterbar"><div class="fb-search"><span class="fb-ic">'+ic('search',15)+'</span>'+
      '<input type="text" placeholder="Search request no, requestor, entity, archived by…" value="'+esc(archQuery)+'" oninput="archQuery=this.value;renderArchiveTable()">'+
      (archQuery?'<button class="fb-clear-x" title="Clear" onclick="archQuery=\'\';renderArchive()">'+ic('x',14)+'</button>':'')+'</div>'+
      fbControl('aType',types.map(t=>[t,typeShort(t)]))+
      fbControl('aSite',sites.map(s=>[s.id,s.name]))+
      '<span class="fb-count" id="archCount"></span>'+
      (active?'<button class="fb-reset" onclick="archReset()">'+ic('x',13)+' Reset</button>':'')+
    '</div><div id="archWrap"></div></div></div>');
  renderArchiveTable();
}
function renderArchiveTable(){
  const items=archFiltered(), total=archivedRows().length;
  const cnt=document.getElementById('archCount'); if(cnt) cnt.textContent=items.length+' of '+total;
  const wrap=document.getElementById('archWrap'); if(!wrap) return;
  wrap.innerHTML='<table><thead><tr><th>Request no.</th><th>Requestor</th><th>ESCO entity</th><th>Type</th><th>Status</th><th>Archived on</th><th>Archived by</th><th></th></tr></thead><tbody>'+
    (items.length?items.map(({q,i})=>'<tr class="clickable" onclick="viewArchived('+i+')"><td class="mono">'+q.no+'</td><td>'+esc(q.requestor)+'</td><td>'+esc(q.entity)+'</td><td>'+typeCell(q)+'</td><td>'+statusBadge(q.status)+'</td><td>'+esc(q.archivedAt||'—')+'</td><td>'+esc(q.archivedBy||'—')+'</td>'+
      '<td style="text-align:right"><div class="row-actions">'+
        '<button class="btn btn-sm" onclick="event.stopPropagation();viewArchived('+i+')">View</button>'+
        '<button class="icon-btn" title="Restore to the request queue" onclick="restoreRequest('+i+',event)">'+ic('rotate',15)+'</button>'+
      '</div></td></tr>').join('')
      :'<tr><td colspan="8"><div class="empty archive-empty"><span class="archive-empty-icon">'+ic('archive',22)+'</span><span>'+(total?'No archived requests match your filters.':'Nothing archived yet — use the Archive action in the Request Queue.')+'</span></div></td></tr>')+
    '</tbody></table>';
}
function viewArchived(i){
  const q=QUEUE[i]; if(!q) return;
  if(!canArchive()){ go('dashboard'); return; }
  CUR_REQ=q; detailTab=(q.types||[])[0];
  const hasHier=!!(q.hierarchy&&q.hierarchy.length);
  setView('<div class="back-row"><div class="back-link" onclick="go(\'archive\')">'+ic('aleft',16)+' Back to archive</div>'+
      '<button class="btn btn-sm" onclick="restoreRequest('+i+',event)">'+ic('rotate',15)+' Restore to queue</button></div>'+
    '<div class="banner banner-arch">'+ic('archive',16)+'<div>Archived on <b>'+esc(q.archivedAt||'—')+'</b> by <b>'+esc(q.archivedBy||'—')+'</b>. Read-only — approval and issuance actions are no longer available.</div></div>'+
    detailHeaderHTML(q)+
    '<div class="detail-grid" style="grid-template-columns:1fr 320px;margin-bottom:18px">'+
      '<div>'+itemDetailCard()+'</div>'+
      '<div class="card card-pad"><div class="section-title" style="margin-bottom:16px">Activity log</div><div class="timeline">'+activityHTML(q.activity)+'</div></div>'+
    '</div>'+
    (hasHier?hierCard(q,{}):''));
  renderItemDetail();
}
