/* Activity log timeline + change diffs (shared) */
function hierHTML(h){
  return h.map((s,i)=>{
    const cls=s.state==='done'?'done':(s.state==='cur'?'cur':'');
    const icon=s.state==='done'?ic('check',13):(i+1);
    const st=s.state==='done'?'<span class="hier-state" style="color:#15803d">Approved</span>':(s.state==='cur'?'<span class="hier-state" style="color:var(--primary)">Current</span>':'<span class="hier-state" style="color:var(--fg-3)">Waiting</span>');
    return '<div class="hier-step"><span class="hier-dot '+cls+'">'+icon+'</span><div class="hier-info"><div class="hier-name">'+s.name+'</div><div class="hier-role">'+s.role+'</div></div>'+st+'</div>';
  }).join('');
}
let actGid=0;
function changesHTML(x){ if(!x.changes||!x.changes.length) return ''; return '<div class="tl-changes">'+x.changes.map(c=>'<div class="tl-chg"><span class="tl-chg-f">'+esc(c.f)+'</span><span class="tl-chg-v"><span class="tl-old">'+esc(c.from)+'</span> '+ic('aright',11)+' <span class="tl-new">'+esc(c.to)+'</span></span></div>').join('')+'</div>'; }
function activityHTML(a){
  let out='', i=0;
  while(i<a.length){
    const t=a[i]; let j=i; while(j<a.length && a[j].t===t.t) j++;
    const run=a.slice(i,j);
    if(run.length>=2){
      const gid='ag'+(actGid++);
      out+='<div class="tl-item tl-group"><span class="tl-dot"></span>'+
        '<div class="tl-ghead" onclick="actToggle(\''+gid+'\')">'+
          '<div class="tl-title">'+t.t+' <span class="tl-count">'+run.length+'</span></div>'+
          '<div class="tl-meta">Latest · '+run[0].m+'</div>'+
          '<span class="tl-chev" id="chev_'+gid+'">'+ic('chevdown',15)+'</span></div>'+
        '<div class="tl-children" id="'+gid+'" style="display:none">'+
          run.map(x=>'<div class="tl-sub"><span class="tl-subdot"></span><div style="flex:1;min-width:0"><div class="tl-subt">'+(x.s||x.t)+'</div><div class="tl-meta">'+x.m+'</div>'+changesHTML(x)+'</div></div>').join('')+
        '</div></div>';
    } else {
      out+='<div class="tl-item'+(t.tone?' '+esc(t.tone):'')+'"><span class="tl-dot"></span><div class="tl-title">'+t.t+'</div><div class="tl-meta">'+t.m+'</div>'+(t.s?'<div class="tl-meta">'+t.s+'</div>':'')+changesHTML(t)+'</div>';
    }
    i=j;
  }
  return out;
}
function actToggle(id){ const el=document.getElementById(id); if(!el) return; const open=el.style.display==='none'; el.style.display=open?'block':'none'; const c=document.getElementById('chev_'+id); if(c) c.style.transform=open?'rotate(180deg)':''; }
