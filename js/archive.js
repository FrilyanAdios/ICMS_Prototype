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
        ? '<div class="reject-box"><div style="font-weight:700;color:var(--warning);display:flex;align-items:center;gap:8px">'+ic('alert',16)+'Not issued yet</div>'+
          '<div style="font-size:var(--fs-sub);color:var(--fg-2);margin-top:6px">This request is still <b>'+esc(shortStatus(q.status))+'</b>. Archiving pulls it out of the approval and issuance flow. You can restore it from the Archive if that was a mistake.</div></div>'
        : '<div class="t-sub" style="margin-top:12px">Item detail and the full activity log stay available in the Archive.</div>')+
    '</div>'+
    '<div class="modal-foot"><button class="btn" onclick="closeModal()">Cancel</button>'+
      '<button class="btn btn-primary" onclick="doArchive('+i+')">Archive request</button></div></div>');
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
    '<div class="center-icon" style="background:var(--warning-bg);color:var(--warning)">'+ic('rotate',24)+'</div>'+
    '<div style="font-size:var(--fs-section);font-weight:700;margin-bottom:6px">Restore '+esc(q.no)+'?</div>'+
    '<div style="font-size:var(--fs-body);color:var(--fg-2)">It goes back to the active request queue at <b>'+esc(shortStatus(q.status))+'</b> — exactly where it left off.</div></div>'+
    '<div class="modal-foot" style="justify-content:center"><button class="btn" onclick="closeModal()">Cancel</button>'+
      '<button class="btn btn-primary" onclick="doRestore('+i+')">Restore to queue</button></div></div>');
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
let archQuery='', archPage=1, archPer=10;
const ARCH_PAGE_SIZES=[10,20,50];
function archReset(){ archQuery=''; FB.aType.length=0; FB.aSite.length=0; archPage=1; renderArchive(); }
function archReset_state(){ archQuery=''; archPage=1; if(typeof FB!=='undefined'){FB.aType.length=0;FB.aSite.length=0;} }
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
  setView('<div class="reg">'+
    '<div class="reg-tools" role="toolbar" aria-label="Archive tools">'+
      '<div class="fb-search"><span class="fb-ic">'+ic('search',15)+'</span>'+
        '<input type="text" aria-label="Search archived requests" placeholder="Search request no, requestor, entity, archived by…" value="'+esc(archQuery)+'" oninput="archQuery=this.value;archPage=1;renderArchiveTable()">'+
        (archQuery?'<button type="button" class="fb-clear-x" aria-label="Clear search" title="Clear" onclick="archQuery=\'\';renderArchive()">'+ic('x',14)+'</button>':'')+'</div>'+
      fbControl('aType',types.map(t=>[t,typeShort(t)]))+
      fbControl('aSite',sites.map(s=>[s.id,s.name]))+
      (active?'<button type="button" class="fb-reset" onclick="archReset()">'+ic('x',13)+' Reset</button>':'')+
      '<div class="sp"></div>'+
      '<span class="fb-count" id="archCount"></span>'+
    '</div>'+
    '<div class="banner banner-arch reg-banner">'+ic('archive',16)+'<div><b>Archived requests ('+rows.length+')</b> — Moved out of the active queue. Item details and the full activity log remain available.</div></div>'+
    '<div class="reg-frame" id="archWrap"></div>'+
    '<div class="reg-foot" id="archFoot"></div>'+
  '</div>', true);
  renderArchiveTable();
}
function renderArchiveTable(){
  const all=archFiltered(), total=all.length, pages=Math.max(1,Math.ceil(total/archPer));
  archPage=Math.min(Math.max(1,archPage),pages);
  const items=all.slice((archPage-1)*archPer, archPage*archPer);
  const fullTotal=archivedRows().length;
  const cnt=document.getElementById('archCount'); if(cnt) cnt.textContent=total+' of '+fullTotal;
  const wrap=document.getElementById('archWrap'); if(!wrap) return;
  wrap.innerHTML='<table class="reg-table"><thead><tr><th>Request no.</th><th>Requestor</th><th>ESCO entity</th><th>Type</th><th>Status</th><th>Archived on</th><th>Archived by</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>'+
    (items.length?items.map(({q,i})=>'<tr class="clickable" tabindex="0" onclick="viewArchived('+i+')" onkeydown="if(event.key===\'Enter\')viewArchived('+i+')" title="Open '+esc(q.no)+'">'+
      '<td class="mono">'+q.no+'</td><td>'+esc(q.requestor)+'</td><td>'+esc(q.entity)+'</td><td>'+typeCell(q)+'</td><td>'+statusBadge(q.status)+'</td><td>'+esc(q.archivedAt||'—')+'</td><td>'+esc(q.archivedBy||'—')+'</td>'+
      '<td class="reg-go"><span class="reg-acts">'+
        '<button type="button" class="icon-btn" title="Restore to the request queue" onclick="restoreRequest('+i+',event)">'+ic('rotate',15)+'</button>'+
        ic('cright',16)+
      '</span></td></tr>').join('')
      :'<tr><td colspan="8"><div class="empty archive-empty"><span class="archive-empty-icon">'+ic('archive',22)+'</span><span>'+(fullTotal?'No archived requests match your filters.':'Nothing archived yet — use the Archive action in the Request Queue.')+'</span></div></td></tr>')+
    '</tbody></table>';
  const foot=document.getElementById('archFoot'); if(!foot) return;
  foot.innerHTML=regFootHTML({total,page:archPage,per:archPer,sizes:ARCH_PAGE_SIZES,unit:'request',pageVar:'archPage',perVar:'archPer',render:'renderArchiveTable()'});
}
function viewArchived(i){
  const q=QUEUE[i]; if(!q) return;
  if(!canArchive()){ go('dashboard'); return; }
  CUR_REQ=q; detailTab=(q.types||[])[0];
  const hasHier=!!(q.hierarchy&&q.hierarchy.length);
  setView('<div class="back-row"><div class="back-link" onclick="go(\'archive\')">'+ic('aleft',16)+' Back to archive</div>'+
      '<button class="btn btn-sm" onclick="restoreRequest('+i+',event)">Restore to queue</button></div>'+
    '<div class="banner banner-arch">'+ic('archive',16)+'<div>Archived on <b>'+esc(q.archivedAt||'—')+'</b> by <b>'+esc(q.archivedBy||'—')+'</b>. Read-only — approval and issuance actions are no longer available.</div></div>'+
    detailHeaderHTML(q)+
    '<div class="detail-grid" style="margin-bottom:18px">'+
      '<div>'+itemDetailCard()+'</div>'+
      block('Activity log','history','<div class="timeline">'+activityHTML(q.activity)+'</div>')+
    '</div>'+
    (hasHier?hierCard(q,{}):''));
  renderItemDetail();
}
