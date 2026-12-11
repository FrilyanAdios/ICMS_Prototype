/* Dashboard page */
/* ════════ DASHBOARD ════════ */

/* Prototype dataset for KPIs + analytics: 153 requests over the year before DASH_REF.
   Seeded PRNG so every reload shows the same numbers. */
const DASH_REF=new Date(2026,6,5); // "today" for the prototype data (latest request date)
const DASH_STATUS=[ // workflow order; label = chart category, k = STATUS key family
  {k:'draft',t:'Draft',s:'Draft',c:'var(--viz-st-draft)'},
  {k:'pending',t:'Pending approval',s:'Pending',c:'var(--viz-st-pending)'},
  {k:'revision',t:'Revision required',s:'Revision',c:'var(--viz-st-revision)'},
  {k:'generated',t:'Code generated',s:'Generated',c:'var(--viz-st-generated)'},
  {k:'issued',t:'Created in BC',s:'Created in BC',c:'var(--viz-st-issued)'}
];
const DASH_ENTITIES=['Esco Bintan Indonesia','Esco Micro','Esco Lifesciences (HQ)','Esco Utama','Esco Malaysia'];
const DASH_REQS=(function(){
  let a=20260705; const rnd=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const pick=w=>{let r=rnd()*w.reduce((s,x)=>s+x,0);for(let i=0;i<w.length;i++){if((r-=w[i])<0)return i;}return w.length-1;};
  const out=[];
  for(let i=0;i<153;i++){
    const age=Math.floor(Math.pow(rnd(),1.6)*365);          // more recent requests than old ones
    const recent=age<14;                                    // fresh requests are still in flight
    const st=recent?pick([2,5,1,3,2]):pick([.5,1,1.2,6,9]);
    out.push({age, status:DASH_STATUS[st].k, entity:DASH_ENTITIES[pick([38,30,14,10,8])]});
  }
  return out;
})();
const DASH_RANGES=[{d:7,t:'7 days'},{d:30,t:'30 days'},{d:90,t:'90 days'},{d:0,t:'All time'}];
let dashKpiRange=0, dashVizRange=30;
function dashScope(days){ return days?DASH_REQS.filter(r=>r.age<days):DASH_REQS; }
function dashRangeLabel(days){ return (DASH_RANGES.find(r=>r.d===days)||DASH_RANGES[3]).t; }

function renderDashboard(){
  const showCharts = typeof hasPerm !== 'function' || hasPerm('viewDashboardCharts');
  setView(
  '<div class="dash-scope">'+
    '<label class="dash-scope-l" for="dashKpiScope">Scope</label>'+
    '<select class="fb-sel" id="dashKpiScope" onchange="dashKpiRange=+this.value;renderDashKpis()">'+
      DASH_RANGES.map(r=>'<option value="'+r.d+'"'+(r.d===dashKpiRange?' selected':'')+'>'+(r.d?'Last '+r.t:r.t)+'</option>').join('')+
    '</select></div>'+
  '<div class="stat-grid" id="dashKpis"></div>'+
  block('Recent activity','history',
    '<table><thead><tr><th>Request no.</th><th>Requestor</th><th>Description</th><th>Type</th></tr></thead><tbody>'+
    RECENT.map(r=>'<tr><td class="mono">'+r.no+'</td><td>'+r.who+'</td><td class="t-desc">'+r.desc+'</td><td><span class="t-sub">'+r.type+'</span></td></tr>').join('')+
    '</tbody></table>',{sub:'Latest item code requests across all teams'})+
  block('Approval routing guide','route',
    '<div id="routeWrap"></div><div class="carousel-dots" id="routeDots"></div>',
    {sub:'Where requests go for review, based on category series',style:'margin-bottom:24px',actions:'<div class="carousel-nav"><button type="button" class="icon-btn" id="routePrev" aria-label="Previous routes" title="Previous routes" onclick="routeNav(-1)">'+ic('aleft',16)+'</button><button type="button" class="icon-btn" id="routeNext" aria-label="Next routes" title="Next routes" onclick="routeNav(1)">'+ic('aright',16)+'</button></div>'})+
  (showCharts ? '<section class="dash-viz" aria-labelledby="dashVizTitle">'+
    '<div class="dash-viz-h"><div><div class="section-title" id="dashVizTitle">Request analytics</div></div>'+
      '<div class="viewsw" role="group" aria-label="Analytics time range" id="dashVizRange"></div></div>'+
    '<div class="dash-viz-grid">'+
      block('Status breakdown','chart','<div id="vizStatus"></div>')+
      block('Entity split','pie','<div id="vizEntity"></div>')+
    '</div></section>' : ''));
  renderDashKpis();
  renderRoute();
  if(showCharts) renderDashViz();
}

function renderDashKpis(){
  const rs=dashScope(dashKpiRange), n=s=>rs.filter(r=>s.includes(r.status)).length;
  const scope=dashKpiRange?'Last '+dashRangeLabel(dashKpiRange):'All time';
  document.getElementById('dashKpis').innerHTML=
    stat('Total requests',rs.length,scope,true)+
    stat('Pending approval',n(['pending']),'Awaiting approver action',false)+
    stat('Approved & updated',n(['generated','issued']),'Pending / created in BC',false)+
    stat('Revision required',n(['revision']),'Returned to requestors',false);
}

/* ---- analytics: status columns wear their status colour (label below each bar is the primary cue) ---- */
function renderDashViz(){
  document.getElementById('dashVizRange').innerHTML=DASH_RANGES.map(r=>
    '<button type="button" class="'+(r.d===dashVizRange?'on':'')+'" aria-pressed="'+(r.d===dashVizRange)+'" onclick="dashVizRange='+r.d+';renderDashViz()">'+r.t+'</button>').join('');
  const rs=dashScope(dashVizRange), total=rs.length, scope=dashVizRange?'last '+dashRangeLabel(dashVizRange):'all time';
  if(!total){
    const e='<div class="empty">No requests in the '+scope+'. Pick a longer range.</div>';
    document.getElementById('vizStatus').innerHTML=e; document.getElementById('vizEntity').innerHTML=e; return;
  }
  // Status breakdown — columns, largest first (label under each bar names the status)
  const counts=DASH_STATUS.map(s=>({t:s.t,s:s.s,c:s.c,v:rs.filter(r=>r.status===s.k).length})).sort((a,b)=>b.v-a.v);
  const max=niceMax(Math.max(...counts.map(c=>c.v))), ticks=[0,.25,.5,.75,1].map(f=>Math.round(max*f));
  document.getElementById('vizStatus').innerHTML=
    '<div class="vcol" role="img" aria-label="Status breakdown, '+scope+': '+counts.map(c=>c.t+' '+c.v).join(', ')+'">'+
      '<div class="vcol-axis" aria-hidden="true">'+ticks.slice().reverse().map(t=>'<span>'+t+'</span>').join('')+'</div>'+
      '<div class="vcol-plot">'+
        '<div class="vcol-base" aria-hidden="true"></div>'+
        counts.map(c=>'<div class="vcol-c" data-tip="'+c.t+': '+c.v+' ('+pct(c.v,total)+')">'+
          '<div class="vcol-bar-wrap"><div class="vcol-bar" style="height:'+(c.v/max*100)+'%;background:'+c.c+'"></div></div>'+
          '<div class="vcol-l">'+c.s+'</div></div>').join('')+
      '</div></div>';
  // Entity split — donut. Colour follows the entity (fixed slot), never its rank.
  document.getElementById('vizEntity').innerHTML=entityDonut(rs,total,scope);
  bindVizTips();
}

/* Slots 1–3 are the only hues that stay distinguishable in every pairing, so the first three
   entities keep a fixed colour and the rest fold into a neutral "Other" (named in legend + tooltip). */
const DASH_ENTITY_SLOTS=3;
function entitySegments(rs){
  const segs=DASH_ENTITIES.slice(0,DASH_ENTITY_SLOTS).map((e,i)=>({t:e,v:rs.filter(r=>r.entity===e).length,c:'var(--viz-'+(i+1)+')'}));
  const rest=DASH_ENTITIES.slice(DASH_ENTITY_SLOTS).map(e=>({t:e,v:rs.filter(r=>r.entity===e).length})).filter(e=>e.v);
  if(rest.length) segs.push({t:'Other',v:rest.reduce((s,e)=>s+e.v,0),c:'var(--viz-other)',sub:rest.map(e=>e.t+' '+e.v).join(' · ')});
  return segs;
}
function entityDonut(rs,total,scope){
  const segs=entitySegments(rs), shown=segs.filter(s=>s.v);
  const R=78, W=30, C=100, GAP=shown.length>1?1.2:0; // GAP in degrees ≈ 2px surface gap at this radius
  const pt=a=>{const r=(a-90)*Math.PI/180;return (C+R*Math.cos(r)).toFixed(2)+' '+(C+R*Math.sin(r)).toFixed(2);};
  let a=0;
  const arcs=shown.map(s=>{
    const sweep=s.v/total*360, a0=a+GAP/2, a1=a+sweep-GAP/2; a+=sweep;
    const tip=s.t+': '+s.v+' requests ('+pct(s.v,total)+')'+(s.sub?' — '+s.sub:'');
    const d=sweep>=359.99?'M '+pt(0)+' A '+R+' '+R+' 0 1 1 '+pt(180)+' A '+R+' '+R+' 0 1 1 '+pt(359.99)
                         :'M '+pt(a0)+' A '+R+' '+R+' 0 '+(a1-a0>180?1:0)+' 1 '+pt(a1);
    return '<path class="donut-seg" d="'+d+'" stroke="'+s.c+'" stroke-width="'+W+'" fill="none" data-seg="'+s.t+'" data-tip="'+tip+'"/>';
  }).join('');
  return '<div class="donut-wrap">'+
    '<svg class="donut" viewBox="0 0 200 200" role="img" aria-label="Entity split, '+scope+': '+shown.map(s=>s.t+' '+s.v).join(', ')+'">'+
      '<circle cx="'+C+'" cy="'+C+'" r="'+R+'" stroke="var(--border-2)" stroke-width="'+W+'" fill="none"/>'+arcs+
      '</svg>'+
    '<ul class="donut-legend">'+segs.map(s=>
      '<li class="dl-r'+(s.v?'':' is-zero')+'" data-seg="'+s.t+'" data-tip="'+s.t+': '+s.v+' requests ('+pct(s.v,total)+')'+(s.sub?' — '+s.sub:'')+'">'+
        '<i class="dl-sw" style="background:'+s.c+'"></i>'+
        '<span class="dl-n">'+s.t+'</span><span class="dl-v">'+pct(s.v,total)+'</span></li>').join('')+'</ul></div>';
}
// axis top = 4 × a whole "nice" step (1, 2, 5 × 10^n) so all five ticks are exact integers
function niceMax(v){ const raw=Math.max(1,v)/4, m=Math.pow(10,Math.floor(Math.log10(raw))); const step=[1,2,5,10].map(x=>x*m).find(x=>x>=raw&&Number.isInteger(x))||Math.ceil(raw); return step*4; }
function pct(v,t){ return Math.round(v/t*100)+'%'; }

/* hover tooltip for chart marks (hit target = whole column / row, larger than the mark) */
function bindVizTips(){
  let tip=document.getElementById('vizTip');
  if(!tip){ tip=document.createElement('div'); tip.id='vizTip'; tip.className='viz-tip'; tip.setAttribute('role','tooltip'); document.body.appendChild(tip); }
  document.querySelectorAll('.dash-viz [data-tip]').forEach(el=>{
    const seg=el.dataset.seg, box=el.closest('.donut-wrap');
    const mark=on=>{ if(!seg||!box) return; box.classList.toggle('hl',on); box.querySelectorAll('[data-seg]').forEach(x=>x.classList.toggle('on',on&&x.dataset.seg===seg)); };
    el.onmouseenter=()=>{ tip.textContent=el.dataset.tip; tip.classList.add('on'); mark(true); };
    el.onmousemove=e=>{ const w=tip.offsetWidth; tip.style.left=Math.min(e.clientX+14,window.innerWidth-w-8)+'px'; tip.style.top=(e.clientY-36)+'px'; };
    el.onmouseleave=()=>{ tip.classList.remove('on'); mark(false); };
  });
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
