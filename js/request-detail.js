/* Request detail header + item detail panel (shared) */
/* ── shared request-detail building blocks (used by My Requests, Approver & Admin queues) ── */
let CUR_REQ=null, detailTab=null;
function dlItem(label,val){ return '<div class="dl-item"><div class="meta-label">'+label+'</div><div class="meta-val">'+val+'</div></div>'; }
function detailHeaderHTML(r){
  const hdr=r.header||{};
  // header block: request no. + status in the title, meta as SMS kv pairs
  return block('<span class="req-no">'+r.no+'</span> '+statusBadge(r.status),'file',
    '<div class="kvgrid">'+
      kv('Requestor name', r.requestor||ME.name)+
      kv('Email', r.email||ME.email)+
      kv('Requested date', r.requested||'—')+
      kv('Due date', r.due||'—')+
      kv('Reference / PO no.', (hdr.ref||'—'))+
      kv('ESCO entity', (r.entity||reqEntities(r.types)))+
      kv('Request type', '<div style="display:flex;gap:6px;flex-wrap:wrap">'+typeChips(r.types)+'</div>')+
      kv('Items', r.lines.length+' lines')+
      (hdr.remarks?kv('General remarks', esc(hdr.remarks), 'long'):'')+
    '</div>',{cls:'req-block'});
}
function itemDetailCard(){ return block('Item detail','list','<div id="itemDetailBox"></div>'); }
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
