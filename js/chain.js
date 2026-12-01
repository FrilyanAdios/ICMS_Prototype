/* Approval chain view */
/* ════════ APPROVAL CHAIN ════════ */
let chainTab=null;
function renderChain(){
  if(!chainTab||!SERIES.some(s=>s.id===chainTab)) chainTab=SERIES[0].id;
  const s=SERIES.find(x=>x.id===chainTab);
  setView('<div class="banner">'+ic('info',16)+'<div>Approval chains are configured <b>per series</b> (matching Item Categories). Pick a series tab below. Optional steps auto-skip when no approver is found; required steps always block.</div></div>'+
    '<div class="tabs">'+SERIES.map(x=>'<div class="tab '+(x.id===chainTab?'active':'')+'" onclick="chainTab=\''+x.id+'\';renderChain()">'+x.name+'</div>').join('')+'</div>'+
    '<div class="detail-grid" style="grid-template-columns:1fr 280px"><div>'+
      '<div class="chain"><div class="chain-head"><div><div class="chain-title">'+s.name+' request</div><div class="chain-sub">'+typeLabel(s.group)+' · series number '+s.prefix+'* · '+(s.entity||'—')+'</div></div><span class="badge b-active">Active</span></div>'+
        cstep(1,'Supervisor','opt','Skip if no supervisor assigned to requester','Assigned supervisor')+
        '<div class="cdivider">'+ic('adown',16)+'</div>'+
        cstep(2,'Manager','opt','Skip if no manager above supervisor','Assigned manager')+
        '<div class="cdivider">'+ic('adown',16)+'</div>'+
        cstep(3,'Final approver','req','Must approve — request blocked until done',s.reviewer)+'</div>'+
      '<div class="card card-pad"><div class="section-title" style="margin-bottom:4px">Steps for '+s.name+'</div>'+
        '<table style="margin-top:10px"><thead><tr><th>Step</th><th>Assigned to</th><th>Type</th><th>Behavior</th></tr></thead><tbody>'+
        '<tr><td>1</td><td>Requester\'s supervisor</td><td><span class="tag tag-opt">Optional</span></td><td class="t-sub">No supervisor → auto-skip</td></tr>'+
        '<tr><td>2</td><td>Requester\'s manager</td><td><span class="tag tag-opt">Optional</span></td><td class="t-sub">No manager above → auto-skip</td></tr>'+
        '<tr><td>3</td><td>'+s.reviewer+'</td><td><span class="tag tag-req">Required</span></td><td class="t-sub">Always blocks — never skipped</td></tr>'+
        '</tbody></table></div></div>'+
      '<div><div class="help-card"><div class="help-title">How optional steps work</div>'+
        '<div class="help-row"><span style="color:#15803d">'+ic('check',15)+'</span> If approver is assigned → they receive the task</div>'+
        '<div class="help-row"><span style="color:#0a5f9e">'+ic('skip',15)+'</span> If no approver found → auto-skip to next step</div>'+
        '<div class="help-row"><span style="color:#b8362f">'+ic('lock',15)+'</span> Required steps always block — no skip</div></div>'+
      '<div class="help-card"><div class="help-title">Who can configure</div>'+
        '<div class="help-row" style="color:var(--fg-3)">'+ic('shield',15)+' Admin only. The chain is per series, applied to all requests of that series.</div></div></div></div>');
}
function cstep(n,name,type,desc,assign){
  return '<div class="cstep '+(type==='req'?'req':'')+'"><span class="cstep-n">'+n+'</span><div class="cstep-info">'+
    '<div class="cstep-name">'+name+' <span class="tag '+(type==='req'?'tag-req':'tag-opt')+'">'+(type==='req'?'Required':'Optional')+'</span></div>'+
    '<div class="cstep-desc">'+desc+'</div></div>'+
    '<div class="cstep-assign"><select class="select"><option>'+assign+'</option><option>Custom user…</option></select></div></div>';
}
