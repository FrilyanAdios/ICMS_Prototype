/* Item Categories tab */
/* ════════ ITEM CATEGORIES + SERIES ════════ */
let catTab='series';
function renderCategories(){
  setView('<div class="tabs"><div class="tab '+(catTab==='series'?'active':'')+'" onclick="catTab=\'series\';renderCategories()">Series &amp; forms</div>'+
    '<div class="tab '+(catTab==='categories'?'active':'')+'" onclick="catTab=\'categories\';renderCategories()">Categories</div></div>'+
    (catTab==='categories'?catsView():seriesView()));
}
function seriesName(id){ const s=SERIES.find(x=>x.id===id); return s?s.name:'—'; }
function catsView(){
  const groups={};
  SERIES.forEach(s=>groups[s.id]=[]);
  CATEGORIES.forEach((c,idx)=>{ if(groups[c.series]) groups[c.series].push({c,idx}); });
  let h='<div class="card card-pad" style="margin-bottom:18px"><div class="section-title" style="margin-bottom:4px">Item code format</div>'+
    '<div class="section-sub" style="margin-bottom:14px">Reference for how codes are structured per family.</div>'+
    '<div class="fmt-grid">'+
      '<div class="fmt-card"><div class="fmt-h"><span class="b-type b-fg">2-series</span> Finished Goods (Main Cabinets)</div>'+
        '<div class="fmt-row"><span class="fmt-k">Format</span><span>11-digit, starts with 2</span></div>'+
        '<div class="fmt-row"><span class="fmt-k">Structure</span><code>2XX (Product Category) + XXXXXXX</code></div>'+
        '<div class="fmt-row"><span class="fmt-k">Example</span><code>20111111111</code></div></div>'+
      '<div class="fmt-card"><div class="fmt-h"><span class="b-type b-rm">1-series</span> Raw Materials, Accessories &amp; Semi-Finished</div>'+
        '<div class="fmt-row"><span class="fmt-k">Format</span><span>starts with 1, fixed version</span></div>'+
        '<div class="fmt-row"><span class="fmt-k">Structure</span><code>1XXXXXXX-A0</code></div>'+
        '<div class="fmt-row"><span class="fmt-k">Example</span><code>10011111-A0</code></div>'+
        '<div class="fmt-row"><span class="fmt-k"></span><span class="t-sub">A0 is the default version — change the digits behind if needed.</span></div></div>'+
      '<div class="fmt-card"><div class="fmt-h"><span class="b-type" style="background:#efe7fb;color:#6b3fa0">8-series</span> Software</div>'+
        '<div class="fmt-row"><span class="fmt-k">Format</span><span>starts with 8, fixed version</span></div>'+
        '<div class="fmt-row"><span class="fmt-k">Structure</span><code>8XXXXXXXXX-A0</code></div>'+
        '<div class="fmt-row"><span class="fmt-k">Example</span><code>80011111-A0</code></div>'+
        '<div class="fmt-row"><span class="fmt-k"></span><span class="t-sub">A0 is the default version — change the digits behind if needed.</span></div></div>'+
    '</div></div>'+
    '<div class="card card-pad"><div class="flexbtw" style="margin-bottom:6px"><div><div class="section-title">Item category codes</div><div class="section-sub">Only series with <b>Item Categories</b> enabled appear here. The 3-digit code is what shows in the item-line dropdown.</div></div>'+
    '<button class="btn btn-primary" onclick="openCatForm(null)">'+ic('plus',16)+' Add category</button></div>';
  const catSeries=SERIES.filter(s=>s.itemCats);
  if(!catSeries.length){
    h+='<div class="empty" style="padding:28px;line-height:1.6">No series has <b>Item Categories</b> enabled yet.<br>Go to <b>Series &amp; forms</b>, create or edit a series, and turn on <b>Item Categories</b> to manage its codes here.</div>';
  } else catSeries.forEach(s=>{
    const list=groups[s.id]||[];
    h+='<div class="cat-section">'+ic(s.group==='Finished goods'?'pkg':'layers',16)+' '+s.name+' <span class="pill">'+s.group+'</span></div>';
    if(!list.length){ h+='<div class="empty" style="padding:18px">No categories in this series yet — click “Add category”.</div>'; return; }
    h+='<div class="cat-grid">'+list.map(o=>{const main=o.c.name||o.c.desc;return '<div class="cat-card"><div><div class="cat-code">'+o.c.code+'</div><div class="cat-label">'+esc(main)+'</div>'+(o.c.name?'<div class="cat-desc">'+esc(o.c.desc)+'</div>':'')+(o.c.entity?'<div class="t-sub" style="margin-top:3px">'+o.c.entity+'</div>':'')+(o.c.note?'<div class="t-sub" style="margin-top:5px;display:flex;gap:5px;align-items:flex-start;color:var(--fg-3)">'+ic('mail',13)+'<span style="font-style:italic">'+esc(o.c.note)+'</span></div>':'')+'</div>'+
      '<div class="cat-acts"><button class="icon-btn" title="Edit" onclick="openCatForm('+o.idx+')">'+ic('pencil',15)+'</button>'+
      '<button class="icon-btn danger" title="Delete" onclick="deleteCat('+o.idx+')">'+ic('trash',15)+'</button></div></div>';}).join('')+'</div>';
  });
  return h+'</div>';
}
const ESCO_ENTITIES=['Esco Bintan Indonesia','Esco Micro','Esco Utama','Esco Malaysia','Esco Thailand','Esco Philippines','Esco Vietnam','Esco Korea','Esco Lifesciences (HQ)'];
const escoOpts=sel=>ESCO_ENTITIES.map(e=>'<option '+(sel===e?'selected':'')+'>'+e+'</option>').join('');
function openCatForm(idx){
  const isEdit=idx!==null, c=isEdit?CATEGORIES[idx]:{};
  openModal('<div class="modal"><div class="modal-head"><div class="mt">'+(isEdit?'Edit':'Add')+' item category</div><button class="x-btn" onclick="closeModal()">'+ic('x',18)+'</button></div>'+
    '<div class="modal-body"><div class="banner">'+ic('info',16)+'<div>Category codes are permanent once used in a request. Alphanumeric only — no special characters or spaces. The <b>series is set automatically from the first digit</b> of the code.</div></div>'+
    '<div class="field" style="margin-bottom:16px"><label>ESCO entity <span class="req">*</span></label><select class="select" id="cf_entity">'+escoOpts(c.entity)+'</select><div class="hint">Which Esco office this category belongs to.</div></div>'+
    '<div class="field" style="margin-bottom:16px"><label>Item category code <span class="req">*</span></label><input class="input" id="cf_code" value="'+(c.code||'')+'" placeholder="e.g. 201" oninput="catPreview()"><div class="hint">3-digit code shown in the item-line dropdown. First digit = series (e.g. 2… → 2-series).</div></div>'+
    '<div class="field" style="margin-bottom:16px"><label>SKU Category description <span class="req">*</span></label><input class="input" id="cf_desc" value="'+esc(c.desc||'')+'" placeholder="e.g. Biological Safety Cabinet" oninput="catPreview()"><div class="hint">Shown in dropdowns and BC classification.</div></div>'+
    '<div class="field" style="margin-bottom:18px"><label>BC display label</label><input class="input" id="cf_label" value="'+esc(c.label||'')+'" placeholder="e.g. 201* BSC"></div>'+
    '<div class="field" style="margin-bottom:18px"><label>Personal note</label><textarea class="input" id="cf_note" placeholder="Private note for admins — e.g. mapping rules, naming caveats, who to ask…">'+esc(c.note||'')+'</textarea><div class="hint">Internal note shown to admins on this category. Not visible to requestors.</div></div>'+
    '<div class="line-sec">Live preview</div><div class="preview-box"><div class="pc" id="cf_pvc">'+(c.code||'Code')+'</div><div class="cat-desc" id="cf_pvd">'+esc(c.name||c.desc||'—')+'</div></div></div>'+
    '<div class="modal-foot"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="saveCat('+(isEdit?idx:'null')+')">'+ic('check',16)+' '+(isEdit?'Save changes':'Add category')+'</button></div></div>');
}
function catPreview(){ document.getElementById('cf_pvc').textContent=(document.getElementById('cf_code').value||'Code').toUpperCase(); document.getElementById('cf_pvd').textContent=document.getElementById('cf_desc').value||'—'; }
function saveCat(idx){
  const code=(document.getElementById('cf_code').value||'').trim().toUpperCase();
  const desc=document.getElementById('cf_desc').value.trim();
  if(!code||!desc){ toast('Code and description are required',false); return; }
  const ser=SERIES.find(s=>s.prefix===code[0]);
  if(!ser){ toast('No series has number "'+code[0]+'". Create that series first.',false); return; }
  if(!ser.itemCats){ toast(ser.name+' has Item Categories turned off — enable it first.',false); return; }
  const obj={code,desc,series:ser.id,entity:document.getElementById('cf_entity').value,label:document.getElementById('cf_label').value.trim()||code,note:document.getElementById('cf_note').value.trim()};
  if(idx===null||idx==='null') CATEGORIES.push(obj); else CATEGORIES[idx]=obj;
  closeModal(); renderCategories(); toast('Category saved — added to '+ser.name);
}
function deleteCat(idx){
  const c=CATEGORIES[idx];
  confirmModal('Delete category?','“'+c.code+' · '+c.desc+'” will be removed. This cannot be undone.','Delete category',()=>{ CATEGORIES.splice(idx,1); renderCategories(); toast('Category deleted'); });
}
