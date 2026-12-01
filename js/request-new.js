/* New Request page: type/site pickers, flow, item lines, submit */
/* ════════ NEW REQUEST ════════ */
let reqLines=[]; let reqTypes=[]; let reqSite=''; let activeTab=null; let reqSellable=false; let reqBulk=false; let reqShot=false; let reqApprover=''; let reqBulkPIC='';
const SITES=[
  {id:'bintan',name:'Bintan',tag:'EM',pm:'Indra Setiawan',icm:'Antonitte',editorSellable:'Indra Setiawan',editorNonSellable:'Wisnu Aditya Samiadji',bcInput:'Antonitte'},
  {id:'tc',name:'Taichang',tag:'TC',pm:'Chen Wei',icm:'Next (TBD)',editorSellable:'Next Zuo',editorNonSellable:'Chua Wira Dirgantara',bcInput:'Antonitte'},
  {id:'emt',name:'EMT',tag:'EMT',pm:'Gintautas Jonaitis',icm:'Gintas',editorSellable:'Chua Wira Dirgantara',editorNonSellable:'Gintautas Jonaitis',bcInput:'Gintas'},
  {id:'elg',name:'ELG-India',tag:'ELG',pm:'To be assigned',icm:'To be assigned',editorSellable:'Chua Wira Dirgantara',editorNonSellable:'To be assigned',bcInput:'To be assigned'},
  {id:'allwin',name:'Allwin Medical',tag:'ALLWIN',pm:'To be assigned',icm:'To be assigned',editorSellable:'Chua Wira Dirgantara',editorNonSellable:'To be assigned',bcInput:'To be assigned'}
];
function siteById(id){ return SITES.find(s=>s.id===id); }
let FLOW={};
function flowFor(seriesId,siteId){
  FLOW[seriesId]=FLOW[seriesId]||{};
  if(!FLOW[seriesId][siteId]){
    const st=siteById(siteId)||{}, clean=v=>(v&&v!=='To be assigned')?v:'';
    FLOW[seriesId][siteId]={siteApprovalOn:false,siteApproval:clean(st.pm),adminApprovalOn:false,adminApproval:'Antonitte',bulkOn:false,bulkApprovalOn:false,bulkApproval:'',editorOn:false,editorSellable:clean(st.editorSellable),editorNonSellable:clean(st.editorNonSellable),bcInput:clean(st.bcInput)};
  }
  return FLOW[seriesId][siteId];
}
function seriesByGroup(g){ return SERIES.find(s=>s.group===g); }
function flowForGroup(group,siteId){ const s=seriesByGroup(group); return s?flowFor(s.id,siteId):null; }
function bulkAvailable(group,siteId){ const f=flowForGroup(group,siteId); return !!(f&&f.bulkOn); }
function editorOnFor(group,siteId){ const s=seriesByGroup(group); return !!(s&&s.editor); }
function requestSteps(group,siteId,isBulk,approver){
  const f=flowForGroup(group,siteId), s=seriesByGroup(group); if(!f||!s) return [];
  if(isBulk) return (f.bulkApprovalOn&&f.bulkApproval)?[{name:f.bulkApproval,role:'Bulk Request PIC · re-validates offline approval'}]:[];
  if(!s.approval) return [];
  const steps=[];
  if(f.siteApprovalOn){ const nm=approver||f.siteApproval; if(nm) steps.push({name:nm,role:'Site manager · chosen by requestor'}); }
  if(f.adminApproval) steps.push({name:f.adminApproval,role:'Final approval'});
  return steps;
}
function notifiedFor(group,siteId){ const f=flowForGroup(group,siteId); if(!f) return ''; return f.adminApproval||f.siteApproval||''; }
function bellLine(name,ctx){ if(!name) return ''; return '<div class="notify-line">'+ic('bell',13)+' <span><b>'+esc(name)+'</b> will be notified'+(ctx?' '+ctx:'')+'</span></div>'; }
function seedFlow(){
  SERIES.forEach(s=>SITES.forEach(st=>{
    const f=flowFor(s.id,st.id);
    f.editorOn=!!s.editor;
    if(s.approval){ f.siteApprovalOn=true; f.adminApprovalOn=true; f.siteApproval=f.siteApproval||st.pm; f.adminApproval='Antonitte'; }
    if(s.bulk){ f.bulkOn=true; }
  }));
  const s1=SERIES.find(x=>x.id==='s1');
  if(s1){
    const set=(id,cfg)=>{ if(siteById(id)) Object.assign(flowFor(s1.id,id),cfg); };
    set('bintan',{siteApprovalOn:true,siteApproval:'Indra Setiawan',adminApprovalOn:true,adminApproval:'Antonitte',bulkOn:true,bulkApprovalOn:true,bulkApproval:'Antonitte'});
    set('tc',{siteApprovalOn:false,adminApprovalOn:true,adminApproval:'Antonitte',bulkOn:true,bulkApprovalOn:true,bulkApproval:'Antonitte'});
    set('emt',{siteApprovalOn:false,adminApprovalOn:false,bulkOn:true,bulkApprovalOn:false});
    set('elg',{bulkOn:true,bulkApprovalOn:false});
    set('allwin',{bulkOn:true,bulkApprovalOn:false});
  }
}
function renderNew(){ reqLines=[]; reqTypes=[]; reqSite=''; activeTab=null; reqSellable=false; reqBulk=false; reqShot=false; reqApprover=''; reqBulkPIC=''; paintNew(); }
function setBulk(b){ reqBulk=b; reqLines=[]; activeTab=reqTypes[0]||null; reqShot=false; reqBulkPIC=defaultEditorPIC(); paintNew(); }
function defaultApprover(){ if(!reqTypes[0]||!reqSite) return ''; const f=flowForGroup(reqTypes[0],reqSite); return (f&&f.siteApproval)?f.siteApproval:''; }
function defaultEditorPIC(){ if(!reqTypes[0]||!reqSite) return ''; const f=flowForGroup(reqTypes[0],reqSite); return (f&&f.editorNonSellable)?f.editorNonSellable:''; }
function setApprover(v){ reqApprover=v; paintNew(); }
function setBulkPIC(v){ reqBulkPIC=v; paintNew(); }
function setShot(){ reqShot=true; paintNew(); }
function clearShot(){ reqShot=false; paintNew(); }
function setType(v){
  reqTypes = v ? [v] : [];
  reqLines = [];
  activeTab = reqTypes[0]||null;
  if(!(reqTypes[0]&&reqSite&&bulkAvailable(reqTypes[0],reqSite))) reqBulk=false;
  reqApprover=defaultApprover(); reqBulkPIC=defaultEditorPIC();
  paintNew();
}
function setSite(id){ reqSite=id; reqLines=[]; if(!(reqTypes[0]&&bulkAvailable(reqTypes[0],id))) reqBulk=false; reqApprover=defaultApprover(); reqBulkPIC=defaultEditorPIC(); paintNew(); }
function setSellable(b){ reqSellable=b; paintNew(); }
function setTab(id){ activeTab=id; renderLinesArea(); }
function editorFor(site){ const f=flowForGroup(reqTypes[0],site.id); if(f) return reqSellable?f.editorSellable:f.editorNonSellable; return reqSellable?site.editorSellable:site.editorNonSellable; }
function flowSteps(type,opts){
  opts=opts||{}; const s=seriesByGroup(type)||{}, site=opts.site, isBulk=!!opts.bulk, editor=site?editorOnFor(type,site.id):groupEditor(type);
  const steps=['Submit request'];
  if(site){
    const appr=requestSteps(type,site.id,isBulk);
    if(isBulk){ steps.push(appr.length?('Bulk PIC · '+esc(appr[0].name)):'Auto-reserved'); }
    else if(appr.length){ appr.forEach(a=>steps.push((a.role.indexOf('Admin')>=0?'Admin · ':'Site appr · ')+esc(a.name))); }
    else steps.push('Auto-approved');
    if(editor){ const f=flowFor(s.id,site.id); steps.push('Editor · '+esc(opts.editorName||f.editorNonSellable||'Site editor')); }
    const f=flowFor(s.id,site.id); steps.push('Input in BC · '+esc(f.bcInput||'BC PIC'));
  } else {
    steps.push(isBulk?'Bulk approval / auto':'Approval / auto');
    if(editor) steps.push('Editor · site editor');
    steps.push('Input in BC · BC PIC');
  }
  return steps;
}
function flowChainInner(type,opts){
  if(!type) return '';
  const steps=flowSteps(type,opts);
  const chain=steps.map((s,k)=>'<span class="flow-pill'+(k===0?' start':(k===steps.length-1?' end':''))+'">'+s+'</span>').join('<span class="flow-arrow">'+ic('aright',14)+'</span>');
  const head=(opts&&opts.site)?(typeShort(type)+' — '+esc(opts.site.name)):(typeShort(type)+' — any site');
  return '<div class="flow-head">'+head+'</div><div class="flow-chain">'+chain+'</div>';
}
function flowChainBlock(type,opts){ const inner=flowChainInner(type,opts); if(!inner) return ''; return '<div class="flow-wrap"><div class="flow-label">'+ic('info',12)+' Flow guide</div>'+inner+'</div>'; }
function reqFlowBlock(r){
  const type=(r.types||[])[0]; if(!type) return '';
  const site=siteById(r.site)||SITES.find(s=>s.name===r.entity); if(!site) return '';
  const e=reqEditorName(r);
  return flowChainBlock(type,{site,editorName:e?e.name:null,bulk:!!r.bulk});
}
function paintNew(){
  const site=siteById(reqSite);
  const sel=reqTypes[0]||'';
  const bulkOK=(reqSite&&sel)?bulkAvailable(sel,reqSite):false;
  const needEditor=(reqSite&&sel)?editorOnFor(sel,reqSite):false;
  const fcfg=(reqSite&&sel)?flowForGroup(sel,reqSite):null;
  const needApproval=sel?!!(seriesByGroup(sel)||{}).approval:false;
  const siteCard='<div class="card card-pad" style="margin-bottom:0"><div class="section-title" style="margin-bottom:6px">Site</div>'+
    '<div class="section-sub" style="margin-bottom:12px">Select the requesting site first — this drives the request flow for that site.</div>'+
    '<div class="field" style="margin:0"><select class="select" onchange="setSite(this.value)"><option value="">Select a site…</option>'+SITES.map(s=>'<option value="'+s.id+'"'+(reqSite===s.id?' selected':'')+'>'+s.name+' ('+s.tag+')</option>').join('')+'</select></div></div>';
  const typeCard='<div class="card card-pad" style="margin-bottom:0"><div class="section-title" style="margin-bottom:6px">Request type</div>'+
    '<div class="section-sub" style="margin-bottom:12px">Pick what you\'re requesting. The site\'s configured flow decides approval, editor and bulk options.</div>'+
    '<div class="field" style="margin:0"><select class="select" '+(reqSite?'':'disabled')+' onchange="setType(this.value)"><option value="">Select a request type…</option>'+
      reqTypeOptions().map(g=>'<option value="'+g+'"'+(sel===g?' selected':'')+'>'+typeLabel(g)+' ('+typeSeriesText(g)+((reqSite&&requestSteps(g,reqSite,false).length)?' · needs approval':' · auto-approved')+(reqSite&&editorOnFor(g,reqSite)?' · editor':'')+(reqSite&&bulkAvailable(g,reqSite)?' · bulk':'')+')</option>').join('')+'</select>'+
      (reqSite?'':'<div class="hint">Choose a site first.</div>')+'</div></div>';
  const topRow='<div class="np-grid" style="margin-bottom:18px">'+siteCard+typeCard+'</div>';
  const headerCard=(dueOptional)=>'<div class="card card-pad" style="margin-bottom:18px"><div class="section-title" style="margin-bottom:16px">Request header</div>'+
    '<div class="form-row"><div class="field"><label>Requestor name <span class="req">*</span></label><input class="input" value="'+ME.name+'" disabled></div>'+
      '<div class="field"><label>Email <span class="req">*</span></label><input class="input" value="'+ME.email+'" disabled></div></div>'+
    '<div class="form-row"><div class="field"><label>Date requested</label><input class="input" type="date" value="'+new Date().toISOString().slice(0,10)+'" disabled><div class="hint">Auto-set on creation</div></div>'+
      (dueOptional?'<div class="field"><label>Reference / PO no.</label><input class="input" placeholder="e.g. EMS-69188B"></div>':'<div class="field"><label>Due date <span class="req">*</span></label><input class="input" type="date" value="2026-07-06"></div>')+'</div>'+
    '<div class="field"><label>General remarks</label><textarea class="input" placeholder="Optional notes that apply to the whole request…"></textarea></div></div>';
  let rest='';
  if(!reqTypes.length){
    rest='<div class="card card-pad"><div class="empty" style="padding:22px">'+(reqSite?'Choose a request type above to start building your request.':'Select a site, then choose a request type to start.')+'</div></div>';
  } else {
    const bulkCard = bulkOK ? '<div class="card card-pad" style="margin-bottom:18px"><label class="sellable-row"><span class="sellable-q">Bulk request '+infoTip('Reserve a range of up to 50 running codes. Offline approval (screenshot) is re-validated by the Bulk Request PIC. Editors fill in each code afterwards.')+'</span><input type="checkbox" '+(reqBulk?'checked':'')+' onchange="setBulk(this.checked)"></label>'+
      '<div class="section-sub" style="margin-top:8px">Available for <b>'+esc(typeLabel(sel))+'</b> at this site. Reserve up to <b>50 running codes</b> without filling each form now — offline approval, re-validated by the Bulk Request PIC, and Editors fill the details afterwards.</div></div>' : '';
    if(reqBulk && bulkOK){
      const shotCard='<div class="card card-pad" style="margin-bottom:18px"><div class="section-title" style="margin-bottom:6px">Offline approval screenshot <span class="req">*</span></div>'+
        '<div class="section-sub" style="margin-bottom:12px">Required — attach at least one screenshot showing offline approval before this bulk request can be submitted.</div>'+
        (reqShot ? '<div class="shot-chip">'+ic('check',15)+'<span>offline-approval.png</span><button class="icon-btn" onclick="clearShot()" title="Remove">'+ic('x',14)+'</button></div>'
          : '<button class="btn" onclick="setShot()">'+ic('upload',16)+' Attach screenshot</button>')+'</div>';
      const n=reqLines.length;
      const linesCard='<div class="card card-pad"><div class="lines-head"><div class="section-title">Item lines</div><span class="t-sub">'+n+' item'+(n!==1?'s':'')+'</span></div>'+
        '<div id="bulkLines" class="'+(n>10?'lines-scroll':'')+'"></div>'+
        '<button class="add-line" onclick="openReserveRange()">'+ic('plus',16)+' Reserve a range</button>'+
        '<div class="form-actions"><button class="btn" onclick="go(\'dashboard\')">Cancel</button>'+
          '<button class="btn" onclick="toast(\'Saved to drafts\')" '+(n?'':'disabled')+'>'+ic('save',16)+' Save as draft</button>'+
          '<button class="btn btn-primary" onclick="submitRequest()">'+ic('send',16)+' Submit request</button></div></div>';
      const bs=requestSteps(sel,reqSite,true);
      const stepsHtml = bs.length
        ? '<div class="hier-step"><span class="hier-dot cur">1</span><div class="hier-info"><div class="hier-name">'+esc(bs[0].name)+'</div><div class="hier-role">Bulk Request PIC · re-validates offline approval — '+esc(site.name)+'</div></div><span class="hier-state" style="color:var(--fg-3)">Auto-assigned</span></div>'
        : '<div class="auto-note">'+ic('checkc',15)+' Auto-reserved — codes are booked on submit.</div>';
      const bulkHier='<div class="card card-pad" style="margin-bottom:18px"><div class="section-title" style="margin-bottom:4px">Approval hierarchy</div>'+
        '<div class="section-sub" style="margin-bottom:14px">Bulk requests are approved <b>offline</b> (screenshot) and <b>re-validated in the system</b> by the Bulk Request PIC before codes are reserved.</div>'+stepsHtml+
        flowChainBlock(sel,{site,bulk:true})+'</div>';
      const edPool=USERS.filter(u=>u.roles.some(r=>['editor','admin'].includes(r)));
      const picCard = editorOnFor(sel,reqSite) ? '<div class="card card-pad" style="margin-bottom:18px"><div class="section-title" style="margin-bottom:6px">PIC '+infoTip('PIC is the person who acts as the Editor to fill in the details of each code in this bulk request after the codes are reserved.')+'</div>'+
        '<div class="field" style="margin:0;max-width:320px"><select class="select" onchange="setBulkPIC(this.value)"><option value="">Select a PIC…</option>'+edPool.map(u=>'<option'+(reqBulkPIC===u.name?' selected':'')+'>'+esc(u.name)+'</option>').join('')+'</select></div></div>' : '';
      rest=bulkCard+bulkHier+picCard+headerCard(true)+shotCard+linesCard;
    } else {
      const sellableCard = needEditor ? '<div class="card card-pad" style="margin-bottom:18px"><div class="section-title" style="margin-bottom:6px">Sellable? '+infoTip('Sellable: Options &amp; Accessories, Spareparts (Product Manager coordinates with Service). Non-sellable: Raw materials. This picks which site Editor handles the item line after the code is generated.')+'</div>'+
        '<div class="field" style="margin:0;max-width:300px"><select class="select" onchange="setSellable(this.value===\'sellable\')"><option value="nonsellable"'+(reqSellable?'':' selected')+'>Non-sellable</option><option value="sellable"'+(reqSellable?' selected':'')+'>Sellable</option></select>'+
        bellLine((seriesByGroup(sel)||{}).reviewer,'to review this code')+'</div></div>' : '';
      let hierBlock='';
      if(needApproval || needEditor){
        let steps='';
        if(needApproval){
          const apprPool=USERS.filter(u=>u.roles.some(r=>['approver','admin','superadmin'].includes(r)));
          let n=1;
          if(fcfg.siteApprovalOn){
            steps+='<div class="hier-step" style="align-items:flex-start"><span class="hier-dot cur">'+n+'</span><div class="hier-info" style="flex:1"><div class="hier-name">Site manager <span class="req">*</span> '+infoTip('Choose who approves this request. Any user with the Approver role can be selected.')+'</div>'+
              '<select class="select" style="margin-top:6px;max-width:300px" onchange="setApprover(this.value)"><option value="">Select an approver…</option>'+apprPool.map(u=>'<option'+(reqApprover===u.name?' selected':'')+'>'+esc(u.name)+'</option>').join('')+'</select>'+
              bellLine(notifiedFor(sel,reqSite),'once this request is approved')+'</div></div>';
            n++;
          }
          if(fcfg.adminApproval){
            steps+='<div class="hier-step"><span class="hier-dot">'+n+'</span><div class="hier-info"><div class="hier-name">'+esc(fcfg.adminApproval||'Antonitte')+'</div><div class="hier-role">Step '+n+' · Final approval — '+esc(site.name)+'</div></div><span class="hier-state" style="color:var(--fg-3)">Auto-assigned</span></div>';
            n++;
          }
        } else {
          steps+='<div class="auto-note">'+ic('checkc',15)+' Auto-approved — the item code is generated on submit.</div>';
        }
        if(needEditor){
          steps+='<div class="hier-step"><span class="hier-dot ed">'+ic('pencil',12)+'</span><div class="hier-info"><div class="hier-name">'+esc(editorFor(site))+'</div><div class="hier-role">Editor ('+(reqSellable?'Sellable':'Non-sellable')+') — '+esc(site.name)+'</div></div><span class="hier-state" style="color:#6b3fa0">Edits only</span></div>';
        }
        hierBlock='<div class="card card-pad" style="margin-bottom:18px"><div class="section-title" style="margin-bottom:4px">Approval hierarchy</div>'+
          '<div class="section-sub" style="margin-bottom:14px">'+(needApproval?'Approval routes through the site\'s configured chain.':'This site is auto-approved for this series.')+(needEditor?' After the code is generated, the <b>Editor</b> can edit the item-line data — <b>Editors cannot approve</b>.':'')+'</div>'+steps+
          flowChainBlock(sel,{site,editorName:editorFor(site)})+'</div>';
      } else {
        hierBlock='<div class="card card-pad" style="margin-bottom:18px;border-color:#bfe3c9;background:#f3fbf5"><div class="section-title" style="display:flex;align-items:center;gap:8px;color:#15803d">'+ic('checkc',16)+' Auto-approved</div>'+
          '<div class="section-sub" style="margin-top:6px;color:var(--fg-2)">This site is auto-approved for this series — the item code is <b>generated right away</b> on submit.</div>'+
          flowChainBlock(sel,{site,editorName:editorFor(site)})+'</div>';
      }
      const linesCard='<div class="card card-pad"><div class="lines-head"><div class="section-title">Item lines</div><span class="t-sub" id="lineCount">0 items</span></div>'+
        '<div id="lineTabs"></div><div id="lines"></div><div id="addLineWrap"></div>'+
        '<div class="form-actions"><button class="btn" onclick="toast(\'Saved to drafts — appears in My Requests as Draft\')">'+ic('save',16)+' Save as draft</button>'+
          '<button class="btn btn-primary" onclick="submitRequest()">'+ic('send',16)+' Submit request</button></div></div>';
      rest=bulkCard+sellableCard+hierBlock+headerCard(!needApproval)+linesCard;
    }
  }
  setView('<div class="banner">'+ic('info',16)+'<div>Pick the <b>site</b> first, then the <b>request type</b>. If the site allows <b>bulk</b> for that series, a Bulk request option appears — reserve up to 50 codes with offline approval.</div></div>'+topRow+rest);
  if(reqBulk && bulkOK) renderBulkLines(); else if(reqTypes.length) renderLinesArea();
}
function renderBulkLines(){
  const box=document.getElementById('bulkLines'); if(!box) return;
  if(!reqLines.length){ box.innerHTML='<div class="empty" style="padding:22px">No reserved codes yet. Click “Reserve a range” below.</div>'; return; }
  box.innerHTML=reqLines.map((l,i)=>'<div class="line"><div class="line-bar" style="cursor:default"><span class="line-num">'+(i+1)+'</span>'+
    '<div class="line-info"><div class="line-title code-final" style="font-family:var(--mono,monospace)">'+esc(l.code)+'</div>'+
    '<div class="line-meta"><span class="b-type '+(typeKind(l.type)==='rm'?'b-rm':'b-fg')+'">'+typeShort(l.type)+'</span>'+(l.cat&&l.cat!=='—'?'<span class="badge">'+esc(l.cat)+'</span>':'')+'<span class="badge b-wait">Pending details</span></div></div>'+
    '<button class="icon-btn danger" title="Remove" onclick="reqLines.splice('+i+',1);renderBulkLines();paintNew()">'+ic('trash',15)+'</button></div></div>').join('');
}
function openReserveRange(){
  const sel=reqTypes[0], s=seriesByGroup(sel);
  if(!s){ toast('Pick a request type first',false); return; }
  openModal('<div class="modal"><div class="modal-head"><div><div class="mt">Reserve a range</div><div class="ms">Book a contiguous block of running codes. Details are filled in later by the Editor.</div></div><button class="x-btn" onclick="closeModal()">'+ic('x',18)+'</button></div>'+
    '<div class="modal-body">'+
      '<div class="field" style="margin-bottom:16px"><label>Series</label><input class="input" value="'+typeShort(s.group)+' — '+esc(GROUP_LABEL[s.group]||s.group)+'" disabled></div>'+
      '<div id="rr_catwrap"></div>'+
      '<div class="field"><label>How many codes <span class="req">*</span></label><input class="input" id="rr_count" type="number" min="1" max="50" value="10"><div class="hint">Maximum 50 per bulk request'+(reqLines.length?' · '+reqLines.length+' already reserved':'')+'.</div></div>'+
    '</div><div class="modal-foot"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="reserveRange()">'+ic('check',16)+' Reserve</button></div></div>');
  rrCats();
}
function rrCats(){
  const s=seriesByGroup(reqTypes[0]);
  const wrap=document.getElementById('rr_catwrap'); if(!wrap) return;
  if(s&&s.itemCats){ const cats=typeCatObjs(s.group);
    wrap.innerHTML='<div class="field" style="margin-bottom:16px"><label>Category <span class="req">*</span></label><select class="select" id="rr_cat">'+cats.map(c=>'<option value="'+c.code+'">'+c.code+' — '+esc(c.name)+'</option>').join('')+'</select></div>';
  } else wrap.innerHTML='';
}
function reserveRange(){
  const s=seriesByGroup(reqTypes[0]);
  let n=parseInt(document.getElementById('rr_count').value,10);
  if(!n||n<1){ toast('Enter how many codes (1–50)',false); return; }
  if(n>50) n=50;
  if(reqLines.length+n>50){ toast('A bulk request can hold at most 50 codes',false); return; }
  const catEl=document.getElementById('rr_cat'); const cat=catEl?catEl.value:'—';
  for(let k=0;k<n;k++) reqLines.push({type:s.group,title:'(pending details)',cat,code:genItemCode(s.group,cat),booked:true,filled:false,vals:{}});
  closeModal(); paintNew(); toast(n+' code'+(n>1?'s':'')+' reserved');
}
function renderLinesArea(){
  const tabsBox=document.getElementById('lineTabs'), linesBox=document.getElementById('lines'), addBox=document.getElementById('addLineWrap');
  if(!tabsBox) return;
  if(!reqTypes.length){
    tabsBox.innerHTML=''; addBox.innerHTML='';
    linesBox.innerHTML='<div class="empty">Tick at least one request type above to start adding item lines.</div>';
    document.getElementById('lineCount').textContent='0 items'; return;
  }
  if(!activeTab||!reqTypes.includes(activeTab)) activeTab=reqTypes[0];
  tabsBox.innerHTML = reqTypes.length<2 ? '' : '<div class="tabs">'+reqTypes.map(id=>{const n=reqLines.filter(l=>l.type===id).length;return '<div class="tab '+(id===activeTab?'active':'')+'" onclick="setTab(\''+id+'\')">'+typeShort(id)+(n?' ('+n+')':'')+'</div>';}).join('')+'</div>';
  let num=0, rows='';
  reqLines.forEach((l,i)=>{ if(l.type===activeTab){ num++; rows+=lineCard(l,i,num,false); } });
  linesBox.innerHTML = rows || '<div class="empty">No '+typeShort(activeTab)+' lines yet. Click “Add item line” below.</div>';
  addBox.innerHTML='<button class="add-line" onclick="openLineForm(\''+activeTab+'\',null)">'+ic('plus',16)+' Add '+typeShort(activeTab)+' line</button>';
  const tot=reqLines.length; document.getElementById('lineCount').textContent=tot+' item'+(tot!==1?'s':'');
}
function lineDetailBody(l){
  const kind=typeKind(l.type), v=l.vals||{}, hasCat=l.cat&&l.cat!=='—';
  const codeVal = (l.code&&l.code!=='—') ? l.code : '<span class="t-sub">Auto-generated</span>';
  let h='<div class="dsec">Codes</div><div class="kv">'+(hasCat?'<div><div class="k">SKU category code</div><div class="v">'+esc(catLabel(l.cat))+'</div></div>':'')+'<div><div class="k">Item code</div><div class="v">'+codeVal+'</div></div></div>';
  FORM_FIELDS[kind].forEach(sec=>{
    const fs=sec.fields.filter(f=>f.t!=='cat');
    if(!fs.length) return;
    const rows=fs.map(f=>{
      let val;
      if(f.k==='SKU description 1') val=l.title||'—';
      else val=v[f.k]||'—';
      return '<div><div class="k">'+f.k+'</div><div class="v">'+esc(String(val))+'</div></div>';
    }).join('');
    h+='<div class="dsec">'+sec.sec+'</div><div class="kv">'+rows+'</div>';
  });
  return h;
}
function lineCard(l,i,num,ro){
  const short=typeShort(l.type), kind=typeKind(l.type), hasCat=l.cat&&l.cat!=='—';
  const pending = l.booked && !l.filled;
  const acts = ro?'' : '<div class="line-acts"><button class="btn btn-sm" onclick="event.stopPropagation();openLineForm(\''+l.type+'\','+i+')">'+ic('pencil',15)+' Edit</button>'+
    '<button class="btn btn-sm btn-ghost" style="color:#c2362f" onclick="event.stopPropagation();reqLines.splice('+i+',1);renderLinesArea()">'+ic('trash',15)+' Remove</button></div>';
  const canEdit = ro && CUR_REQ && ((ROLE==='editor' && CUR_REQ.status==='generated') || (ROLE==='approver' && CUR_REQ.stage==='approve'));
  const editorBtn = canEdit ? '<button class="btn btn-sm btn-primary" style="margin-right:8px" onclick="event.stopPropagation();openEditLine('+i+')">'+ic('pencil',14)+' '+(pending?'Fill in details':'Edit')+'</button>' : '';
  const title = pending ? '<span class="code-final" style="font-family:var(--mono,monospace)">'+esc(l.code)+'</span>' : esc(l.title);
  const meta = '<span class="b-type '+(kind==='rm'?'b-rm':'b-fg')+'">'+short+'</span>'+(hasCat?'<span class="b-cat badge">'+l.cat+'</span>':'')+(pending?'<span class="badge b-wait">Pending details</span>':(l.booked?'<span class="badge b-approved">Details filled</span>':''));
  return '<div class="line"><div class="line-bar" onclick="this.parentElement.classList.toggle(\'open\')">'+
    '<span class="line-num">'+num+'</span><div class="line-info"><div class="line-title">'+title+'</div>'+
    '<div class="line-meta">'+meta+'</div></div>'+
    editorBtn+ic('chev',18)+'</div><div class="line-body">'+lineDetailBody(l)+acts+'</div></div>';
}
function openEditLine(lineIdx){
  const r=CUR_REQ; if(!r) return; const ex=r.lines[lineIdx]; const typeId=ex.type;
  const pending = ex.booked && !ex.filled;
  const v=pending?{}:Object.assign({__title:ex.title},ex.vals);
  openModal('<div class="modal wide"><div class="modal-head"><div><div class="mt">'+(pending?'Fill in details':'Edit item line')+' — '+typeLabel(typeId)+'</div><div class="ms">'+r.no+' · as '+esc((ROLE_INFO[ROLE]||{}).role||'Editor')+' · item code <b>'+(ex.code||'—')+'</b></div></div><button class="x-btn" onclick="closeModal()">'+ic('x',18)+'</button></div>'+
    '<div class="modal-body"><div class="banner" style="margin-bottom:16px">'+ic('info',16)+'<div>'+(pending?'This code was reserved by a bulk request. Fill in its item-line details — the reserved code itself stays the same.':'You\'re editing the item-line data after the code was generated. The item code itself stays the same.')+'</div></div>'+lineFieldHTML(typeId,v)+'</div>'+
    '<div class="modal-foot"><button class="btn" onclick="closeModal()">Discard changes</button><button class="btn btn-primary" onclick="saveEditLine('+lineIdx+')">'+ic('check',16)+' '+(pending?'Save details':'Save changes')+'</button></div></div>');
  if(!pending){ setSel('f_cat',ex.cat); for(const k in ex.vals) setSel('f_'+k,ex.vals[k]); }
  else if(ex.cat&&ex.cat!=='—') setSel('f_cat',ex.cat);
}
function saveEditLine(lineIdx){
  const r=CUR_REQ; const ex=r.lines[lineIdx]; const typeId=ex.type, kind=typeKind(typeId), hasCats=groupHasCats(typeId);
  const missing=[];
  FORM_FIELDS[kind].forEach(sec=>sec.fields.forEach(f=>{ if(!f.req) return; if(f.t==='cat'&&!hasCats) return; let val; if(f.t==='cat') val=(document.getElementById('f_cat')||{}).value; else if(f.k==='SKU description 1') val=(document.getElementById('f_title')||{}).value; else val=(document.getElementById('f_'+f.k)||{}).value; if(!val||!String(val).trim()) missing.push(f.k); }));
  if(missing.length){ toast('Lengkapi field wajib ('+missing.length+'): '+missing.slice(0,3).join(', ')+(missing.length>3?'…':''),false); return; }
  const title=document.getElementById('f_title').value.trim();
  const catEl=document.getElementById('f_cat'); const cat=catEl&&catEl.value?catEl.value:ex.cat;
  const vals={}; document.querySelectorAll('[id^="f_"]').forEach(el=>{ const k=el.id.slice(2); if(k!=='title'&&k!=='cat'&&el.value) vals[k]=el.value; });
  const old={title:ex.title,cat:ex.cat,vals:Object.assign({},ex.vals||{})};
  const newTitle=title.toUpperCase();
  const changes=[];
  if((old.title||'')!==newTitle) changes.push({f:'SKU description 1',from:old.title||'—',to:newTitle||'—'});
  if((old.cat||'')!==(cat||'')) changes.push({f:'SKU category code',from:(old.cat?catLabel(old.cat):'—'),to:(cat?catLabel(cat):'—')});
  const keys=new Set([].concat(Object.keys(old.vals),Object.keys(vals)));
  keys.forEach(k=>{ if((old.vals[k]||'')!==(vals[k]||'')) changes.push({f:k,from:old.vals[k]||'—',to:vals[k]||'—'}); });
  const wasPending = ex.booked && !ex.filled;
  ex.title=newTitle; ex.cat=cat; ex.vals=vals;
  if(wasPending){
    ex.filled=true;
    if(!r.activity) r.activity=[];
    r.activity.unshift({t:'Item details filled',m:new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})+' · '+ROLE_INFO[ROLE].name,s:'Filled details for reserved code '+ex.code+' — “'+ex.title+'”'});
    closeModal(); toast('Details saved for '+ex.code);
    if(CUR_REVIEW_I!=null) review(CUR_REVIEW_I); else renderItemDetail();
    return;
  }
  if(!changes.length){ closeModal(); toast('No changes to save'); return; }
  if(!r.activity) r.activity=[];
  r.activity.unshift({t:'Item line edited',m:new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})+' · '+ROLE_INFO[ROLE].name,s:'Edited “'+ex.title+'” · '+changes.length+' field'+(changes.length>1?'s':'')+' changed',changes});
  closeModal(); toast('Item line updated — '+changes.length+' field'+(changes.length>1?'s':'')+' changed');
  if(CUR_REVIEW_I!=null) review(CUR_REVIEW_I); else renderItemDetail();
}
let _runseq=45;
function genItemCode(group,cat){
  const ser=SERIES.find(s=>s.group===group)||SERIES[0];
  _runseq++; const run=String(_runseq).padStart(7,'0');
  if(ser.itemCats && cat && cat!=='—') return cat+run;   // Format A: category(3) + running
  return ser.prefix+run+'-A0';                           // Format B: series + running + -A0
}
function submitRequest(){
  if(!reqSite){ toast('Select a site first',false); return; }
  const site=siteById(reqSite);
  if(reqBulk){
    if(!reqShot){ toast('Attach the offline approval screenshot first',false); return; }
    if(!reqLines.length){ toast('Reserve at least one code',false); return; }
    const n=reqLines.length;
    const grp=reqLines[0].type;
    const bs=requestSteps(grp,reqSite,true);
    const pic=bs.length?bs[0].name:'';
    const msg = pic
      ? 'The offline approval is on file (screenshot attached). It now goes to <b>'+esc(pic)+'</b> (Bulk Request PIC) to <b>re-validate</b> in the system. Once approved, the <b>'+n+' running codes are reserved</b> and the Editor fills in each item\'s details before <b>'+esc(flowFor(seriesByGroup(grp).id,reqSite).bcInput||'Business Central PIC')+'</b> issues them in BC.'
      : 'Offline approval is on file and this site is <b>auto-reserved</b> — the <b>'+n+' running codes are reserved right away</b>. The Editor now fills in each item\'s details before BC issuance.';
    openModal('<div class="modal" style="max-width:460px;text-align:center"><div class="modal-body" style="padding:32px 28px">'+
      '<div class="center-icon" style="background:#e7f6ed;color:#15803d">'+ic('check',28)+'</div>'+
      '<div style="font-size:18px;font-weight:700;margin-bottom:6px">'+(pic?'Bulk request submitted':'Bulk codes reserved')+'</div>'+
      '<div style="font-size:13.5px;color:var(--fg-2);margin-bottom:8px">REQ-2026-052 · '+n+' code'+(n!==1?'s':'')+' · '+site.name+' ('+site.tag+')</div>'+
      '<div style="font-size:13px;color:var(--fg-3);line-height:1.6">'+msg+'</div></div>'+
      '<div class="modal-foot" style="justify-content:center"><button class="btn" onclick="closeModal();go(\'new\')">New request</button>'+
      '<button class="btn btn-primary" onclick="closeModal();go(\'my\')">View my requests</button></div></div>');
    return;
  }
  if(!reqTypes.length){ toast('Select a request type',false); return; }
  const sel=reqTypes[0];
  const fcfg=flowForGroup(sel,reqSite)||{};
  if(fcfg.siteApprovalOn && !reqApprover){ toast('Select an approver first',false); return; }
  const steps=requestSteps(sel,reqSite,false,reqApprover);
  const needApproval=steps.length>0;
  const needEditor=reqTypes.some(g=>groupEditor(g));
  if(!reqLines.length){ toast('Add at least one item line',false); return; }
  const c=reqLines.length;
  const editorNote = needEditor ? ' Editor <b>'+esc(editorFor(site))+'</b> ('+(reqSellable?'Sellable':'Non-sellable')+') can then edit the item line before BC issuance — editors cannot approve.' : '';
  const chain = steps.map(s=>esc(s.name)).join(' → ');
  const notif = notifiedFor(sel,reqSite);
  const notifNote = notif?(' <b>'+esc(notif)+'</b> will be notified.'):'';
  const flow = needApproval
    ? 'Status is now <b>Pending Approval</b>. It routes through: <b>'+chain+'</b>. The item code is auto-generated once fully approved.'+notifNote+editorNote
    : 'This site is <b>auto-approved</b> for this series — the item code is <b>generated right away</b>. Antonitte reviews it in the daily check.'+editorNote;
  const icm = flowFor(seriesByGroup(sel).id,reqSite).bcInput||site.icm;
  let codesBlock='';
  if(!needApproval){
    const rows=reqLines.map(l=>'<div style="display:flex;justify-content:space-between;gap:10px;font-size:12px;padding:4px 0"><span style="color:var(--fg-3);text-align:left;min-width:0">'+esc(l.title)+'</span><span class="code-final">'+genItemCode(l.type,l.cat)+'</span></div>').join('');
    codesBlock='<div style="margin-top:14px;border-top:1px solid var(--border);padding-top:12px;text-align:left"><div class="t-sub" style="margin-bottom:4px">Generated item codes</div>'+rows+'</div>';
  }
  openModal('<div class="modal" style="max-width:460px;text-align:center"><div class="modal-body" style="padding:32px 28px">'+
    '<div class="center-icon" style="background:#e7f6ed;color:#15803d">'+ic('check',28)+'</div>'+
    '<div style="font-size:18px;font-weight:700;margin-bottom:6px">'+(needApproval?'Request submitted':'Item code generated')+'</div>'+
    '<div style="font-size:13.5px;color:var(--fg-2);margin-bottom:8px">REQ-2026-051 · '+c+' item line'+(c!==1?'s':'')+' · '+site.name+' ('+site.tag+')</div>'+
    '<div style="font-size:13px;color:var(--fg-3);line-height:1.6">'+flow+'<br><br>Item Code Manager <b>'+icm+'</b> will be notified when the code is generated.</div>'+codesBlock+'</div>'+
    '<div class="modal-foot" style="justify-content:center"><button class="btn" onclick="closeModal();go(\'new\')">New request</button>'+
    '<button class="btn btn-primary" onclick="closeModal();go(\'my\')">View my requests</button></div></div>');
}
