/* Dashboard page */
/* ════════ DASHBOARD ════════ */
function renderDashboard(){
  setView(
  '<div class="stat-grid">'+
    stat('Total requests','47','This month',true)+
    stat('Pending approval','3','Awaiting approver action',false)+
    stat('Approved & updated','38','Pending / issued in BC',false)+
    stat('Revision required','6','Returned to requestors',false)+
  '</div>'+
  '<div class="card card-pad" style="margin-bottom:18px"><div class="section-title">Recent activity</div>'+
    '<div class="section-sub" style="margin-bottom:14px">Latest item code requests across all teams</div>'+
    '<table><thead><tr><th>Request no.</th><th>Requestor</th><th>Description</th><th>Type</th></tr></thead><tbody>'+
    RECENT.map(r=>'<tr><td class="mono">'+r.no+'</td><td>'+r.who+'</td><td class="t-desc">'+r.desc+'</td><td><span class="t-sub">'+r.type+'</span></td></tr>').join('')+
    '</tbody></table></div>'+
  '<div class="card card-pad"><div class="flexbtw" style="align-items:flex-start"><div><div class="section-title">Approval routing guide</div>'+
    '<div class="section-sub">Where requests go for review, based on category series</div></div>'+
    '<div class="carousel-nav"><button class="icon-btn" id="routePrev" onclick="routeNav(-1)">'+ic('aleft',16)+'</button><button class="icon-btn" id="routeNext" onclick="routeNav(1)">'+ic('aright',16)+'</button></div></div>'+
    '<div id="routeWrap" style="margin-top:14px"></div>'+
    '<div class="carousel-dots" id="routeDots"></div></div>');
  renderRoute();
}
function buildRoutes(){
  return SERIES.map(s=>{
    const steps=flowSteps(s.group,{});
    return {h:typeShort(s.group)+' — '+(GROUP_LABEL[s.group]||s.group), b:steps.join('  →  ')};
  });
}
let routePage=0;
function renderRoute(){
  const ROUTES=buildRoutes();
  const wrap=document.getElementById('routeWrap'); if(!wrap) return;
  const win=2, pages=Math.ceil(ROUTES.length/win);
  routePage=Math.max(0,Math.min(routePage,pages-1));
  const vis=ROUTES.slice(routePage*win,routePage*win+win);
  wrap.innerHTML='<div class="route-grid">'+vis.map(r=>'<div class="route"><div class="route-head">'+ic('arightc',15)+' '+r.h+'</div><div class="route-body">'+r.b+'</div></div>').join('')+'</div>';
  const dots=document.getElementById('routeDots'); if(dots) dots.innerHTML=Array.from({length:pages}).map((_,k)=>'<span class="cdot'+(k===routePage?' on':'')+'" onclick="routePage='+k+';renderRoute()"></span>').join('');
  const p=document.getElementById('routePrev'), n=document.getElementById('routeNext');
  if(p) p.disabled=routePage<=0; if(n) n.disabled=routePage>=pages-1;
}
function routeNav(d){ routePage+=d; renderRoute(); }
function stat(label,num,foot,accent){
  return '<div class="stat"><div class="stat-label">'+label+'</div><div class="stat-num'+(accent?' accent':'')+'">'+num+'</div><div class="stat-foot">'+foot+'</div></div>';
}
