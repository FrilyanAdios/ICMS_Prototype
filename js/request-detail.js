/* Request detail header + item detail panel (shared) */
/* ── shared request-detail building blocks (used by My Requests, Approver & Admin queues) ── */
let CUR_REQ=null, detailTab=null;
function dlItem(label,val){ return '<div class="dl-item"><div class="meta-label">'+label+'</div><div class="meta-val">'+val+'</div></div>'; }
function detailHeaderHTML(r){
  const hdr=r.header||{};
  return '<div class="card card-pad" style="margin-bottom:18px"><div class="req-head"><h2>'+r.no+'</h2> '+statusBadge(r.status)+'</div>'+
    '<div class="dl3">'+
      dlItem('Requestor name', r.requestor||ME.name)+
      dlItem('Email', r.email||ME.email)+
      dlItem('Requested date', r.requested||'—')+
      dlItem('Due date', r.due||'—')+
      dlItem('Reference / PO no.', (hdr.ref||'—'))+
      dlItem('ESCO entity', (r.entity||reqEntities(r.types)))+
      dlItem('Request type', '<div style="display:flex;gap:6px;flex-wrap:wrap">'+typeChips(r.types)+'</div>')+
      dlItem('Items', r.lines.length+' lines')+
    '</div>'+
    (hdr.remarks?'<div class="dl-remarks"><div class="meta-label">General remarks</div><div class="meta-val" style="font-weight:400;margin-top:4px">'+esc(hdr.remarks)+'</div></div>':'')+
  '</div>';
}
function itemDetailCard(){ return '<div class="card card-pad"><div class="section-title" style="margin-bottom:14px">Item detail</div><div id="itemDetailBox"></div></div>'; }
function renderItemDetail(){
  const r=CUR_REQ, box=document.getElementById('itemDetailBox'); if(!r||!box) return;
  const types=r.types||[];
  if(!detailTab||!types.includes(detailTab)) detailTab=types[0];
  let html='';
  if(types.length) html+='<div class="tabs">'+types.map(t=>{const n=r.lines.filter(l=>l.type===t).length;return '<div class="tab '+(t===detailTab?'active':'')+'" onclick="setDetailTab(\''+t+'\')">'+typeShort(t)+(n?' ('+n+')':'')+'</div>';}).join('')+'</div>';
  let num=0, rows='';
  r.lines.forEach((l,j)=>{ if(l.type===detailTab){ num++; rows+=lineCard(l,j,num,true); } });
  const body = rows||'<div class="empty">No item lines for this type.</div>';
  html+= num>8 ? '<div class="lines-scroll">'+body+'</div>' : body;
  box.innerHTML=html;
}
function setDetailTab(t){ detailTab=t; renderItemDetail(); }
