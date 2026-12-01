/* Role switching + sidebar nav */
/* ════════ NAV ════════ */
let ROLE='requestor';
const ROLE_INFO={
  requestor:{name:'Hussein Maulana',role:'Requestor',av:'HM',home:'dashboard'},
  approver:{name:'Dewi Lestari',role:'Approver',av:'DL',home:'pending'},
  admin:{name:'Antonitte',role:'Admin · Final Approver',av:'AN',home:'pending'},
  superadmin:{name:'Maya Iskandar',role:'System Admin',av:'MI',home:'pending'},
  editor:{name:'Chua Wira Dirgantara',role:'Editor',av:'CW',home:'pending'}
};
const NAVS={
  requestor:[
    {g:'Overview'}, {p:'dashboard',i:'dashboard',t:'Dashboard'},
    {g:'Requests'}, {p:'new',i:'pluscircle',t:'New Request'}, {p:'my',i:'file',t:'My Requests'}
  ],
  approver:[
    {g:'Overview'}, {p:'dashboard',i:'dashboard',t:'Dashboard'},
    {g:'Requests'}, {p:'new',i:'pluscircle',t:'New Request'}, {p:'my',i:'file',t:'My Requests'},
    {g:'Approval'}, {p:'pending',i:'clock',t:'Request Queue',b:1}
  ],
  admin:[
    {g:'Overview'}, {p:'dashboard',i:'dashboard',t:'Dashboard'},
    {g:'Approval'}, {p:'pending',i:'clock',t:'Request Queue',b:3}, {p:'archive',i:'archive',t:'Archive'},
    {g:'Admin'}, {p:'categories',i:'tags',t:'Series & Category'}, {p:'email',i:'mail',t:'Email Templates'}
  ],
  superadmin:[
    {g:'Overview'}, {p:'dashboard',i:'dashboard',t:'Dashboard'},
    {g:'Oversight'}, {p:'pending',i:'clock',t:'Request Queue',b:4}, {p:'archive',i:'archive',t:'Archive'},
    {g:'Administration'}, {p:'users',i:'users',t:'User Management'}, {p:'categories',i:'tags',t:'Series & Category'}, {p:'email',i:'mail',t:'Email Templates'}
  ],
  editor:[
    {g:'Overview'}, {p:'dashboard',i:'dashboard',t:'Dashboard'}, {p:'notif',i:'bell',t:'Notifications'},
    {g:'Editing'}, {p:'pending',i:'clock',t:'Request Queue',b:2}
  ]
};
const LOGO='assets/logo.png';
function buildNav(){
  document.getElementById('nav').innerHTML = NAVS[ROLE].map(n=>{
    if(n.g) return '<div class="nav-group">'+n.g+'</div>';
    return '<div class="nav-item" data-page="'+n.p+'">'+ic(n.i,18)+'<span>'+n.t+'</span>'+(n.b?'<span class="nav-badge">'+n.b+'</span>':'')+'</div>';
  }).join('');
  const info=ROLE_INFO[ROLE];
  document.getElementById('pfAv').textContent=info.av;
  document.getElementById('pfName').textContent=info.name;
  document.getElementById('pfRole').textContent=info.role;
  document.getElementById('tbNew').style.display = NAVS[ROLE].some(n=>n.p==='new')?'':'none';
  document.querySelectorAll('#roleSwitch button').forEach(b=>b.classList.toggle('active',b.dataset.role===ROLE));
  document.getElementById('tbplus').innerHTML = ic('plus',18);
  document.getElementById('tbSearch').innerHTML = ic('search',18);
  document.getElementById('tbBell').innerHTML = ic('bell',19);
  document.getElementById('rdEye').innerHTML = ic('eye',15);
  document.getElementById('brandLogo').src = LOGO;
  updateBell();
}
function setRole(r){ ROLE=r; closeNotif(); queueReset_state(); myReset_state(); archReset_state(); buildNav(); go(ROLE_INFO[r].home); }
function queueReset_state(){ queueFilter='all'; queueQuery=''; queueTypeF='all'; queueSiteF='all'; if(typeof FB!=='undefined'){FB.qStatus.length=0;FB.qType.length=0;FB.qSite.length=0;} }
function myReset_state(){ myQuery=''; if(typeof FB!=='undefined'){FB.myStatus.length=0;FB.myType.length=0;} }
function toggleDock(){ document.getElementById('roleDock').classList.toggle('open'); }
