/* Page router + view/toast helpers */
const TITLES={dashboard:'Dashboard',new:'New Request',my:'My Requests',pending:'Request Queue',archive:'Archive',categories:'Series & Category',chain:'Approval Chain Config',email:'Email Templates',users:'User Management',notif:'Notifications'};
/* ════════ ROUTER ════════ */
function go(page){
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.toggle('active',n.dataset.page===page));
  document.getElementById('pageTitle').textContent=TITLES[page]||'';
  ({dashboard:renderDashboard,new:renderNew,my:renderMy,pending:renderPending,archive:renderArchive,categories:renderCategories,chain:renderChain,email:renderEmail,users:renderUsers,notif:renderNotifPage}[page])();
  document.querySelector('.content').scrollTop=0;
}
function renderNotifPage(){
  const list=NOTIFS[ROLE]||[];
  notifSeen[ROLE]=true; updateBell();
  setView('<div class="card card-pad"><div class="section-title">Notifications</div>'+
    '<div class="section-sub" style="margin-bottom:14px">Updates relevant to your role</div>'+
    (list.length? '<div class="np-list">'+list.map(n=>'<div class="np-row"><div class="notif-ic" style="background:'+n.bg+';color:'+n.fg+'">'+ic(n.ic,17)+'</div>'+
      '<div style="flex:1;min-width:0"><div class="nti">'+n.t+'</div><div class="ntm">'+n.m+'</div></div><div class="ntt">'+n.tt+'</div></div>').join('')+'</div>'
      : '<div class="empty">You\'re all caught up.</div>')+'</div>');
}
document.getElementById('nav').addEventListener('click',e=>{const it=e.target.closest('.nav-item');if(it)go(it.dataset.page);});
function setView(html){document.getElementById('view').innerHTML=html;}
function toast(msg,ok){document.getElementById('toastMsg').textContent=msg;document.getElementById('toastIco').innerHTML=ic(ok===false?'alert':'check',16);const t=document.getElementById('toast');t.classList.add('show');clearTimeout(window._tt);window._tt=setTimeout(()=>t.classList.remove('show'),2600);}
