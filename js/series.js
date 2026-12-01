/* Series tab + form field editor */
/* ── SERIES TAB ── */
function seriesView(){
  let h='<div class="card card-pad"><div class="flexbtw" style="margin-bottom:14px"><div><div class="section-title">Series &amp; request forms</div><div class="section-sub">Each series defines the form fields used when requesting its categories.</div></div>'+
    '<button class="btn btn-primary" onclick="openSeriesForm(null)">'+ic('plus',16)+' New series</button></div>';
  h+=SERIES.map(s=>{const ff=s.fields.filter(f=>!f.section);return '<div class="series-card"><div class="series-top"><div><div class="series-name">'+ic(s.group==='Finished goods'?'pkg':'layers',17)+' '+s.name+' <span class="badge b-active">Active</span></div>'+
    '<div class="series-meta">Prefix <b>'+s.prefix+'*</b> · '+s.group+' · '+ff.length+' form fields</div>'+
    '<div style="display:flex;gap:7px;margin-top:8px"><span class="badge '+(s.itemCats?'b-upd':'b-draft')+'">'+ic(s.itemCats?'checkc':'x',12)+' Item Categories '+(s.itemCats?'on':'off')+'</span>'+
      '<span class="badge '+(s.approval?'b-wait':'b-approved')+'">'+ic(s.approval?'shield':'checkc',12)+' Approval '+(s.approval?'on':'auto')+'</span></div></div>'+
    '<div class="cat-acts"><button class="btn btn-sm" onclick="openSeriesForm(\''+s.id+'\')">'+ic('settings',15)+' Edit series</button>'+
    '<button class="icon-btn danger" title="Delete series" onclick="deleteSeries(\''+s.id+'\')">'+ic('trash',15)+'</button></div></div>'+
    '<div class="chips">'+ff.slice(0,10).map(f=>'<span class="chip">'+esc(f.label)+(f.req?'<span class="star">*</span>':'')+'</span>').join('')+(ff.length>10?'<span class="chip" style="opacity:.7">+'+(ff.length-10)+' more</span>':'')+'</div></div>';}).join('');
  return h+'</div>';
}
let efFields=[], efMode='scratch', efOpen=null;
function defaultFields(){ return [{label:'SKU description 1',type:'text',req:true},{label:'SKU category code',type:'category',req:true},{label:'Item status',type:'select',req:false,options:['ACTIVE','SLOW MOVING','NON-MOVING','BASED ON PROJECT','BASED ON REQUEST']}]; }
function openSeriesForm(id){
  const isEdit=!!id, s=isEdit?SERIES.find(x=>x.id===id):null;
  efFields = isEdit?JSON.parse(JSON.stringify(s.fields)):defaultFields();
  efMode='scratch'; efOpen=null;
  const cloneOpts=SERIES.map(x=>'<option value="'+x.id+'">'+x.name+' ('+x.fields.length+' fields)</option>').join('');
  openModal('<div class="modal wide"><div class="modal-head"><div><div class="mt">'+(isEdit?'Edit series — '+s.name:'New series')+'</div><div class="ms">'+(isEdit?'Adjust the request form: add or remove fields.':'Define the series and build its request form.')+'</div></div><button class="x-btn" onclick="closeModal()">'+ic('x',18)+'</button></div>'+
    '<div class="modal-body">'+
    '<div class="form-row"><div class="field"><label>Series name <span class="req">*</span></label><input class="input" id="sf_name" value="'+(isEdit?s.name:'')+'" placeholder="e.g. 3 series"></div>'+
      '<div class="field"><label>Series number <span class="req">*</span></label><input class="input" id="sf_prefix" value="'+(isEdit?s.prefix:'')+'" placeholder="e.g. 3"></div></div>'+
    '<div class="tog-card"><label class="tog-row"><span><b>Item Categories</b><div class="t-sub">Series appears in the Categories tab and its codes show as a SKU category code dropdown in item lines (code format A). Off = no categories, auto running number (format B).</div></span><input type="checkbox" id="sf_itemcats" '+(isEdit&&s.itemCats?'checked':'')+'></label></div>'+
      '<div class="hint" style="margin-top:-4px">Bulk request and Editor are now configured <b>per site</b> under User Management → Request flow setup.</div>'+
    (isEdit?'':'<div class="line-sec">Start the form from</div>'+
      '<div class="choice"><div class="choice-card sel" id="ch_scratch" onclick="pickFormMode(\'scratch\')"><div class="ct">'+ic('sparkles',16)+' Build from scratch</div><div class="cd">Start with a few basic fields and add your own.</div></div>'+
      '<div class="choice-card" id="ch_clone" onclick="pickFormMode(\'clone\')"><div class="ct">'+ic('copy',16)+' Clone an existing series</div><div class="cd">Copy the full form from another series, then tweak.</div></div></div>'+
      '<div class="field" id="cloneWrap" style="display:none;margin-top:6px"><label>Copy form from</label><select class="select" id="sf_clone" onchange="applyClone()">'+cloneOpts+'</select></div>')+
    '<div class="line-sec">Form fields <span class="t-sub" style="text-transform:none;letter-spacing:0;margin-left:4px" id="ffCount"></span></div>'+
    '<div id="fieldList"></div>'+
    '<div style="display:flex;gap:8px;margin-top:4px"><button class="add-line" style="flex:1" onclick="addField()">'+ic('plus',16)+' Add field</button>'+
      '<button class="add-line" style="flex:1" onclick="addSection()">'+ic('layers',16)+' Add section</button></div>'+
    '</div>'+
    '<div class="modal-foot"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="saveSeries('+(isEdit?'\''+id+'\'':'null')+')">'+ic('check',16)+' '+(isEdit?'Save series':'Create series')+'</button></div></div>');
  renderFieldEditor();
}
function pickFormMode(m){
  efMode=m;
  document.getElementById('ch_scratch').classList.toggle('sel',m==='scratch');
  document.getElementById('ch_clone').classList.toggle('sel',m==='clone');
  document.getElementById('cloneWrap').style.display=m==='clone'?'block':'none';
  if(m==='scratch'){ efFields=defaultFields(); renderFieldEditor(); }
  else applyClone();
}
function applyClone(){
  const id=document.getElementById('sf_clone').value;
  const s=SERIES.find(x=>x.id===id);
  if(s){ efFields=JSON.parse(JSON.stringify(s.fields)); renderFieldEditor(); }
}
function renderFieldEditor(){
  const box=document.getElementById('fieldList'); if(!box) return;
  const types=['text','number','select','date','category'];
  box.innerHTML=efFields.map((f,i)=>{
    const grip='<span class="fe-grip" draggable="true" ondragstart="efDragStart('+i+',event)" ondragend="efDragEnd()" title="Drag to reorder">'+gripIcon()+'</span>';
    const dnd='ondragover="efDragOver('+i+',event)" ondrop="efDrop('+i+',event)"';
    if(f.section){
      return '<div class="fe-sec" '+dnd+'>'+grip+
        '<div style="flex:1;display:flex;flex-direction:column;gap:6px;min-width:0">'+
          '<input class="input fe-secname" value="'+esc(f.name||'').replace(/"/g,'&quot;')+'" placeholder="Section title (e.g. Identification)" oninput="efFields['+i+'].name=this.value">'+
          '<input class="input fe-secdesc" value="'+esc(f.desc||'').replace(/"/g,'&quot;')+'" placeholder="Section description (optional)" oninput="efFields['+i+'].desc=this.value">'+
        '</div><span class="fe-sectag">Section</span>'+
        '<button class="icon-btn danger" title="Remove section" onclick="efFields.splice('+i+',1);renderFieldEditor()">'+ic('trash',15)+'</button></div>';
    }
    if(f.type==='select'&&!f.options) f.options=[];
    const typeSel='<select class="select fe-type" onchange="setFieldType('+i+',this.value)">'+types.map(t=>'<option '+(f.type===t?'selected':'')+'>'+t+'</option>').join('')+'</select>';
    const extra = f.type==='select'
      ? '<button class="btn btn-sm fe-opts'+(efOpen===i?' on':'')+'" onclick="toggleOpts('+i+')">'+ic('list',14)+' Options ('+f.options.length+')</button>'
      : (f.type==='category'?'<span class="fe-note">'+ic('tags',13)+' from Item Categories</span>':'');
    const row='<div class="fe-row">'+grip+
      '<input class="input fe-label" value="'+f.label.replace(/"/g,'&quot;')+'" oninput="efFields['+i+'].label=this.value">'+
      typeSel+extra+
      '<label class="fe-req"><input type="checkbox" '+(f.req?'checked':'')+' onchange="efFields['+i+'].req=this.checked"> Required</label>'+
      '<button class="btn btn-sm fe-more" title="More options — description &amp; per-site required" onclick="openFieldMore('+i+')">'+ic('dots',14)+'</button>'+
      '<button class="icon-btn danger" onclick="efFields.splice('+i+',1);if(efOpen==='+i+')efOpen=null;renderFieldEditor()">'+ic('trash',15)+'</button></div>';
    const appliesSites=[],reqSites=[];
    if(f.sites) SITES.forEach(s=>{ const c=siteCfg(f,s.id); if(c.applies) appliesSites.push(s); if(c.req) reqSites.push(s); });
    const meta=[];
    if(f.desc) meta.push('<span class="fe-descprev">'+ic('info',12)+' '+esc(f.desc)+'</span>');
    if(f.sites && appliesSites.length<SITES.length) meta.push('<span class="fe-descprev">'+ic('mappin',12)+' Applies at: '+(appliesSites.length?appliesSites.map(s=>esc(s.name)).join(', '):'no sites')+'</span>');
    if(reqSites.length) meta.push('<span class="fe-descprev">'+ic('alert',12)+' Required at: '+reqSites.map(s=>esc(s.name)).join(', ')+'</span>');
    const metaRow = meta.length?'<div class="fe-meta">'+meta.join('')+'</div>':'';
    const panel = (f.type==='select'&&efOpen===i) ? optionsPanel(i,f) : '';
    return '<div class="fe-item" '+dnd+'>'+row+metaRow+panel+'</div>';
  }).join('');
  const cc=document.getElementById('ffCount'); if(cc) cc.textContent='('+efFields.filter(f=>!f.section).length+')';
}
let efDragIdx=null;
function efDragStart(i,e){ efDragIdx=i; try{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text','');}catch(_){}}
function efDragOver(i,e){ e.preventDefault(); try{e.dataTransfer.dropEffect='move';}catch(_){}}
function efDrop(i,e){ e.preventDefault(); if(efDragIdx===null||efDragIdx===i){efDragIdx=null;return;} const it=efFields.splice(efDragIdx,1)[0]; const t=efDragIdx<i?i-1:i; efFields.splice(t,0,it); efDragIdx=null; if(efOpen!==null)efOpen=null; renderFieldEditor(); }
function efDragEnd(){ efDragIdx=null; }
function siteCfg(f,id){ const v=f&&f.sites&&f.sites[id]; if(v===undefined||v===null) return {applies:true,req:!!(f&&f.req)}; if(typeof v==='boolean') return {applies:true,req:v}; return {applies:v.applies!==false,req:!!v.req}; }
function fmSync(id){ const a=document.getElementById('fm_app_'+id), r=document.getElementById('fm_req_'+id); if(!a||!r) return; r.disabled=!a.checked; if(!a.checked) r.checked=false; }
function openFieldMore(i){
  const f=efFields[i];
  const rows=SITES.map(s=>{ const c=siteCfg(f,s.id); return '<div class="fm-row"><span class="fm-site"><b>'+esc(s.name)+'</b> <span class="t-sub">'+esc(s.tag)+'</span></span>'+
    '<div class="fm-toggles"><label class="fm-toggle"><input type="checkbox" id="fm_app_'+s.id+'" '+(c.applies?'checked':'')+' onchange="fmSync(\''+s.id+'\')"> <span>Applies here</span></label>'+
    '<label class="fm-toggle"><input type="checkbox" id="fm_req_'+s.id+'" '+(c.req?'checked':'')+' '+(c.applies?'':'disabled')+'> <span>Required</span></label></div></div>'; }).join('');
  openModal2('<div class="modal" style="max-width:560px"><div class="modal-head"><div><div class="mt">Field options — '+esc(f.label||'Field')+'</div><div class="ms">Add a hint, and choose per site whether this field <b>appears</b> and whether it\'s <b>required</b>.</div></div><button class="x-btn" onclick="closeModal2()">'+ic('x',18)+'</button></div>'+
    '<div class="modal-body">'+
      '<div class="field" style="margin-bottom:18px"><label>Field description</label><input class="input" id="fm_desc" value="'+esc(f.desc||'').replace(/"/g,'&quot;')+'" placeholder="e.g. Use the exact dimension and grade, no symbols"><div class="hint">Shows as a small hint under the field in the request form.</div></div>'+
      '<div class="line-sec" style="margin-bottom:6px">Per-site configuration</div>'+
      '<div class="t-sub" style="margin-bottom:10px"><b>Applies here</b> = this field/addition shows up at that site. <b>Required</b> = it must be filled there. A field can apply at one site and not another, and be required at some sites only.</div>'+
      '<div class="fm-head"><span>Site</span><span class="fm-toggles" style="color:var(--fg-3);font-size:11px;text-transform:uppercase;letter-spacing:.04em"><span style="width:110px">Applies</span><span style="width:90px">Required</span></span></div>'+
      '<div class="fm-list">'+rows+'</div>'+
    '</div><div class="modal-foot"><button class="btn" onclick="closeModal2()">Cancel</button><button class="btn btn-primary" onclick="saveFieldMore('+i+')">'+ic('check',16)+' Save</button></div></div>');
}
function saveFieldMore(i){
  const f=efFields[i];
  f.desc=document.getElementById('fm_desc').value.trim();
  const sites={}; SITES.forEach(s=>{ const a=document.getElementById('fm_app_'+s.id), r=document.getElementById('fm_req_'+s.id); if(a) sites[s.id]={applies:a.checked,req:!!(r&&r.checked&&a.checked)}; });
  f.sites=sites;
  closeModal2(); renderFieldEditor(); toast('Field options saved');
}
function addSection(){ efFields.push({section:true,name:'',desc:''}); renderFieldEditor(); }
function setFieldType(i,val){ efFields[i].type=val; if(val==='select'){ if(!efFields[i].options) efFields[i].options=[]; efOpen=i; } else if(efOpen===i){ efOpen=null; } renderFieldEditor(); }
function toggleOpts(i){ efOpen = efOpen===i?null:i; renderFieldEditor(); }
function optionsPanel(i,f){
  return '<div class="opts-panel"><div class="opts-head">Dropdown values for “'+esc(f.label)+'” <span class="t-sub">'+f.options.length+' value'+(f.options.length!==1?'s':'')+'</span></div>'+
    '<div class="opts-list">'+(f.options.length?f.options.map((o,k)=>'<div class="opt-row"><span class="opt-n">'+(k+1)+'</span><input class="input" value="'+esc(o)+'" oninput="efFields['+i+'].options['+k+']=this.value" placeholder="Value '+(k+1)+'"><button class="icon-btn danger" title="Remove" onclick="efFields['+i+'].options.splice('+k+',1);renderFieldEditor()">'+ic('trash',14)+'</button></div>').join('')
      :'<div class="empty" style="padding:12px">No values yet — add one, or paste a list below.</div>')+'</div>'+
    '<button class="add-line" style="margin-top:8px" onclick="efFields['+i+'].options.push(\'\');renderFieldEditor()">'+ic('plus',15)+' Add value</button>'+
    '<div class="opts-bulk"><label class="meta-label" style="display:block;margin-bottom:6px">Bulk add — paste one value per line</label>'+
      '<textarea class="input" id="bulkOpts" placeholder="ACTIVE&#10;SLOW MOVING&#10;NON-MOVING"></textarea>'+
      '<div style="display:flex;justify-content:flex-end;margin-top:8px"><button class="btn btn-sm" onclick="bulkAddOpts('+i+')">'+ic('plus',14)+' Add these</button></div></div></div>';
}
function bulkAddOpts(i){
  const t=document.getElementById('bulkOpts').value||'';
  const vals=t.split('\n').map(x=>x.trim()).filter(Boolean);
  if(!vals.length){ toast('Paste at least one value',false); return; }
  efFields[i].options=efFields[i].options.concat(vals);
  renderFieldEditor(); toast(vals.length+' value'+(vals.length!==1?'s':'')+' added');
}
function addField(){ efFields.push({label:'New field',type:'text',req:false}); renderFieldEditor(); }
function saveSeries(id){
  const name=(document.getElementById('sf_name').value||'').trim();
  const prefix=(document.getElementById('sf_prefix').value||'').trim();
  if(!name||!prefix){ toast('Series name and series number are required',false); return; }
  if(!efFields.filter(f=>!f.section).length){ toast('Add at least one form field',false); return; }
  const itemCats=document.getElementById('sf_itemcats').checked;
  const existing=(id===null||id==='null')?null:SERIES.find(x=>x.id===id);
  const bulk=existing?!!existing.bulk:false;
  const editor=existing?!!existing.editor:true;
  const fields=efFields.map(f=>{ const o=Object.assign({},f); delete o._open; return o; });
  if(id===null||id==='null'){ SERIES.push({id:'s'+Date.now(),name,prefix,group:name,reviewer:'Antonitte',entity:ESCO_ENTITIES[1],itemCats,approval:false,bulk,editor,fields}); }
  else { const s=SERIES.find(x=>x.id===id); s.name=name; s.prefix=prefix; s.itemCats=itemCats; s.bulk=bulk; s.editor=editor; s.fields=fields; }
  closeModal(); catTab='series'; renderCategories(); toast('Series saved');
}
function deleteSeries(id){
  const s=SERIES.find(x=>x.id===id);
  const used=CATEGORIES.filter(c=>c.series===id).length;
  if(used){ toast('Cannot delete — '+used+' categories still use this series',false); return; }
  confirmModal('Delete series?','“'+s.name+'” and its form will be removed.','Delete series',()=>{ SERIES=SERIES.filter(x=>x.id!==id); renderCategories(); toast('Series deleted'); });
}
function confirmModal(title,sub,btn,onYes){
  window._confirmYes=onYes;
  openModal('<div class="modal" style="max-width:420px"><div class="modal-body" style="padding:26px 24px;text-align:center">'+
    '<div class="center-icon" style="background:#fdeaea;color:#c2362f">'+ic('alert',26)+'</div>'+
    '<div style="font-size:17px;font-weight:700;margin-bottom:6px">'+title+'</div>'+
    '<div style="font-size:13px;color:var(--fg-2)">'+sub+'</div></div>'+
    '<div class="modal-foot" style="justify-content:center"><button class="btn" onclick="closeModal()">Cancel</button>'+
    '<button class="btn btn-danger" onclick="closeModal();window._confirmYes&&window._confirmYes()">'+ic('trash',16)+' '+btn+'</button></div></div>');
}
