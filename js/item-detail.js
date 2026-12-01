/* Unified item-detail tabs + line forms (shared) */
/* Unified item-detail: tabs per request type + detailed expandable cards. Used in My Requests, Request Queue, Admin. */
function itemTabId(t){ return 'it_'+t.replace(/[^a-z0-9]/gi,''); }
function itemDetailHTML(lines,ro){
  const types=[]; lines.forEach(l=>{ if(!types.includes(l.type)) types.push(l.type); });
  const tabs='<div class="tabs">'+types.map((t,k)=>'<div class="tab '+(k===0?'active':'')+'" data-ittab="'+itemTabId(t)+'" onclick="showItemTab(\''+itemTabId(t)+'\')">'+typeShort(t)+' ('+lines.filter(l=>l.type===t).length+')</div>').join('')+'</div>';
  const panels=types.map((t,k)=>{ let num=0; const rows=lines.filter(l=>l.type===t).map(l=>{num++;return lineCard(l,0,num,ro);}).join(''); return '<div class="itpanel" id="'+itemTabId(t)+'" style="display:'+(k===0?'block':'none')+'">'+rows+'</div>'; }).join('');
  return tabs+panels;
}
function showItemTab(id){
  document.querySelectorAll('.itpanel').forEach(p=>p.style.display=(p.id===id?'block':'none'));
  document.querySelectorAll('[data-ittab]').forEach(t=>t.classList.toggle('active',t.dataset.ittab===id));
}
function fieldHTML(f,v,cats){
  const val=esc(v[f.k]||'');
  const reqMark=f.req?' <span class="req">*</span>':'';
  const mx=f.max?' maxlength="'+f.max+'"':'';
  let inner;
  if(f.t==='cat'){ inner='<select class="select" id="f_cat"><option value="">Select…</option>'+(cats||[]).map(c=>'<option value="'+esc(c.code)+'">'+esc(c.code+' - '+(c.name||c.desc))+'</option>').join('')+'</select>'; }
  else if(f.k==='SKU description 1'){ inner='<input class="input" id="f_title"'+mx+' value="'+esc(v.__title||'')+'" placeholder="'+(f.ph||'')+'">'; }
  else if(f.t==='sel'){ inner='<select class="select" id="f_'+f.k+'"><option value="">Select…</option>'+f.opts.map(o=>'<option>'+esc(o)+'</option>').join('')+'</select>'; }
  else if(f.t==='area'){ inner='<textarea class="input" id="f_'+f.k+'" placeholder="'+(f.ph||'')+'">'+val+'</textarea>'; }
  else { inner='<input class="input" '+(f.t==='number'?'type="number" ':'')+'id="f_'+f.k+'"'+mx+' value="'+val+'" placeholder="'+(f.ph||'')+'">'; }
  return '<div class="field"><label>'+f.k+reqMark+'</label>'+inner+(f.desc?'<div class="fld-desc">'+esc(f.desc)+'</div>':'')+'</div>';
}
function lineFieldHTML(typeId,v){
  v=v||{}; const kind=typeKind(typeId), cats=typeCatObjs(typeId), hasCats=groupHasCats(typeId);
  let h='';
  FORM_FIELDS[kind].forEach(sec=>{
    const fs=sec.fields.filter(f=>!(f.t==='cat'&&!hasCats));
    if(!fs.length) return;
    h+='<div class="line-sec">'+sec.sec+'</div>'+(sec.desc?'<div class="sec-desc">'+esc(sec.desc)+'</div>':'');
    for(let i=0;i<fs.length;i+=2){ h+='<div class="form-row">'+fieldHTML(fs[i],v,cats)+(fs[i+1]?fieldHTML(fs[i+1],v,cats):'<div></div>')+'</div>'; }
  });
  return h;
}
function openLineForm(typeId,idx){
  const isEdit=idx!==null;
  const ex=isEdit?reqLines[idx]:null;
  const v=isEdit?Object.assign({__title:ex.title},ex.vals):{};
  openModal('<div class="modal wide"><div class="modal-head"><div><div class="mt">'+(isEdit?'Edit':'Add')+' item line — '+typeLabel(typeId)+'</div><div class="ms">Fields follow the Item Code Request Excel template ('+(typeKind(typeId)==='rm'?'Raw Mat, Trading & OEM':'Semi FG & FG')+').</div></div><button class="x-btn" onclick="closeModal()">'+ic('x',18)+'</button></div>'+
    '<div class="modal-body">'+lineFieldHTML(typeId,v)+'</div>'+
    '<div class="modal-foot"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="saveLine(\''+typeId+'\','+(isEdit?idx:'null')+')">'+ic('check',16)+' '+(isEdit?'Save changes':'Add line')+'</button></div></div>');
  if(isEdit){ setSel('f_cat',ex.cat); for(const k in ex.vals) setSel('f_'+k,ex.vals[k]); }
}
function setSel(id,val){ const el=document.getElementById(id); if(el&&el.tagName==='SELECT') el.value=val; }
function saveLine(typeId,idx){
  const kind=typeKind(typeId), hasCats=groupHasCats(typeId);
  const missing=[];
  FORM_FIELDS[kind].forEach(sec=>sec.fields.forEach(f=>{
    if(!f.req) return;
    if(f.t==='cat' && !hasCats) return;
    let v;
    if(f.t==='cat') v=(document.getElementById('f_cat')||{}).value;
    else if(f.k==='SKU description 1') v=(document.getElementById('f_title')||{}).value;
    else v=(document.getElementById('f_'+f.k)||{}).value;
    if(!v||!String(v).trim()) missing.push(f.k);
  }));
  if(missing.length){ toast('Lengkapi field wajib ('+missing.length+'): '+missing.slice(0,3).join(', ')+(missing.length>3?'…':''),false); return; }
  const title=document.getElementById('f_title').value.trim();
  const catEl=document.getElementById('f_cat'); const cat=catEl&&catEl.value?catEl.value:'—';
  const vals={};
  document.querySelectorAll('[id^="f_"]').forEach(el=>{ const k=el.id.slice(2); if(k!=='title'&&k!=='cat'&&el.value) vals[k]=el.value; });
  const obj={type:typeId,title:title.toUpperCase(),cat,temp:'—',code:'—',vals};
  if(idx===null||idx==='null') reqLines.push(obj); else reqLines[idx]=obj;
  activeTab=typeId; closeModal(); renderLinesArea();
  toast(idx===null||idx==='null'?'Item line added':'Item line updated');
}
