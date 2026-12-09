/* Role switching + sidebar nav */
/* ════════ NAV ════════ */
let ROLE = 'requestor';
const ROLE_INFO = {
  requestor: { name: 'Hussein Maulana', role: 'Requestor', av: 'HM', home: 'dashboard' },
  approver: { name: 'Dewi Lestari', role: 'Approver', av: 'DL', home: 'pending' },
  admin: { name: 'Antonitte', role: 'Admin · Final Approver', av: 'AN', home: 'pending' },
  superadmin: { name: 'Maya Iskandar', role: 'System Admin', av: 'MI', home: 'pending' },
  editor: { name: 'Chua Wira Dirgantara', role: 'Editor', av: 'CW', home: 'pending' }
};
try { const savedRole = localStorage.getItem('icms.role'); if (savedRole && ROLE_INFO[savedRole]) ROLE = savedRole; } catch (e) { }
const NAVS = {
  requestor: [
    { g: 'Overview' }, { p: 'dashboard', i: 'dashboard', t: 'Dashboard' },
    { g: 'Requests' }, { p: 'new', i: 'pluscircle', t: 'New Request' }, { p: 'my', i: 'file', t: 'My Requests' }
  ],
  approver: [
    { g: 'Overview' }, { p: 'dashboard', i: 'dashboard', t: 'Dashboard' },
    { g: 'Requests' }, { p: 'new', i: 'pluscircle', t: 'New Request' }, { p: 'my', i: 'file', t: 'My Requests' },
    { g: 'Approval' }, { p: 'pending', i: 'clock', t: 'Request Queue', b: 1 }
  ],
  admin: [
    { g: 'Overview' }, { p: 'dashboard', i: 'dashboard', t: 'Dashboard' },
    { g: 'Approval' }, { p: 'pending', i: 'clock', t: 'Request Queue', b: 3 }, { p: 'archive', i: 'archive', t: 'Archive' },
    { g: 'Admin' }, { p: 'categories', i: 'tags', t: 'Series & Category' }, { p: 'email', i: 'mail', t: 'Email Templates' }
  ],
  // s:1 = page not built yet → rendered as a "Soon" item (SMS pattern), never routed
  superadmin: [
    { g: 'Overview' }, { p: 'dashboard', i: 'dashboard', t: 'Dashboard' }, { p: 'notif', i: 'bell', t: 'Notifications' },
    { p: 'summary', i: 'barcode', t: 'Item Code Summary', s: 1 }, { p: 'guide', i: 'book', t: 'Guide', s: 1 },
    { g: 'Requests' }, { p: 'new', i: 'pluscircle', t: 'New Request' }, { p: 'my', i: 'file', t: 'My Requests' },
    { g: 'Approval' }, { p: 'pending', i: 'clock', t: 'Request Queue', b: 4 }, { p: 'archive', i: 'archive', t: 'Archive' },
    { g: 'Administration' }, { p: 'users', i: 'users', t: 'User Management' }, { p: 'categories', i: 'tags', t: 'Series & Category' }, { p: 'email', i: 'mail', t: 'Email Templates' },
    { p: 'alerts', i: 'alert', t: 'Alerts', s: 1 }, { p: 'adminpanel', i: 'wrench', t: 'Admin Panel', s: 1 },
    { g: 'Account' }, { p: 'signout', i: 'logout', t: 'Sign out', s: 1 }
  ],
  editor: [
    { g: 'Overview' }, { p: 'dashboard', i: 'dashboard', t: 'Dashboard' }, { p: 'notif', i: 'bell', t: 'Notifications' },
    { g: 'Editing' }, { p: 'pending', i: 'clock', t: 'Request Queue', b: 2 }
  ]
};
const LOGO = 'assets/logo-blue.png'; // navbar is white (SMS shell), so the blue mark is used
function buildNav() {
  document.getElementById('nav').innerHTML = NAVS[ROLE].map(n => {
    if (n.g) return '<div class="nav-group">' + n.g + '</div>';
    if (n.s) return '<div class="nav-item is-soon" role="link" aria-disabled="true" tabindex="0" data-soon="' + n.t + '" title="' + n.t + ' — coming soon">' + ic(n.i, 18) + '<span>' + n.t + '</span><em class="nav-soon">Soon</em></div>';
    return '<div class="nav-item" role="link" tabindex="0" data-page="' + n.p + '" title="' + n.t + '">' + ic(n.i, 18) + '<span>' + n.t + '</span>' + (n.b ? '<span class="nav-badge" aria-label="' + n.b + ' waiting">' + n.b + '</span>' : '') + '</div>';
  }).join('');
  const info = ROLE_INFO[ROLE];
  document.getElementById('pfAv').textContent = info.av;
  document.getElementById('pfName').textContent = info.name;
  document.getElementById('pfRole').textContent = info.role;
  document.getElementById('tbNew').style.display = NAVS[ROLE].some(n => n.p === 'new') ? '' : 'none';
  document.querySelectorAll('#roleSwitch button').forEach(b => b.classList.toggle('active', b.dataset.role === ROLE));
  document.getElementById('tbplus').innerHTML = ic('plus', 16);
  document.getElementById('tbSearch').innerHTML = ic('search', 15);
  // bell icon + unread dot together (writing only the icon used to wipe #bellDot)
  document.getElementById('tbBell').innerHTML = ic('bell', 18) + '<span class="bell-dot" id="bellDot" aria-hidden="true"></span>';
  document.getElementById('tbReportIco').innerHTML = ic('alert', 14);
  document.getElementById('tbSuggestIco').innerHTML = ic('bulb', 14);
  document.getElementById('nbMenuBtn').innerHTML = ic('menu', 20);
  document.getElementById('nbSearchBtn').innerHTML = ic('search', 18);
  applySidebarCollapsed(sidebarCollapsed);
  document.getElementById('rdEye').innerHTML = ic('eye', 15);
  const rdHide = document.getElementById('rdHide'); if (rdHide) rdHide.innerHTML = ic('x', 15);
  document.getElementById('brandLogo').src = LOGO;
  updateBell();
}
function setRole(r) { ROLE = r; try { localStorage.setItem('icms.role', r); } catch (e) { } closeNotif(); queueReset_state(); myReset_state(); archReset_state(); buildNav(); go(ROLE_INFO[r].home); }
function queueReset_state() { queueFilter = 'all'; queueQuery = ''; queueTypeF = 'all'; queueSiteF = 'all'; queuePage = 1; if (typeof FB !== 'undefined') { FB.qStatus.length = 0; FB.qType.length = 0; FB.qSite.length = 0; } }
function myReset_state() { myQuery = ''; myPage = 1; if (typeof FB !== 'undefined') { FB.myStatus.length = 0; FB.myType.length = 0; } }
function toggleDock() { document.getElementById('roleDock').classList.toggle('open'); }

/* ════════ SHELL: sidebar collapse, mobile drawer, mobile search (mirrors SMS_Prototype) ════════ */
let sidebarCollapsed = false, mobileSidebarOpen = false, mobileSearchOpen = false;
try { sidebarCollapsed = localStorage.getItem('icms.sidebarCollapsed') === '1'; } catch (e) { }
function applySidebarCollapsed(v) {
  sidebarCollapsed = v;
  document.getElementById('sidebar').classList.toggle('collapsed', v);
  const b = document.getElementById('sidebarCollapseBtn');
  b.innerHTML = ic(v ? 'cright' : 'cleft', 16);
  b.setAttribute('aria-label', v ? 'Expand sidebar' : 'Collapse sidebar');
  b.title = v ? 'Expand sidebar' : 'Collapse sidebar';
}
function toggleSidebarCollapse() {
  applySidebarCollapsed(!sidebarCollapsed);
  try { localStorage.setItem('icms.sidebarCollapsed', sidebarCollapsed ? '1' : '0'); } catch (e) { }
}
function toggleMobileSidebar() {
  mobileSidebarOpen = !mobileSidebarOpen;
  document.getElementById('sidebar').classList.toggle('mobile-open', mobileSidebarOpen);
  document.getElementById('sidebarOverlay').classList.toggle('show', mobileSidebarOpen);
  document.getElementById('nbMenuBtn').setAttribute('aria-expanded', mobileSidebarOpen ? 'true' : 'false');
}
function closeMobileSidebar() { if (mobileSidebarOpen) toggleMobileSidebar(); }
function toggleMobileSearch() {
  mobileSearchOpen = !mobileSearchOpen;
  document.querySelector('.navbar').classList.toggle('search-open', mobileSearchOpen);
  if (mobileSearchOpen) { const i = document.querySelector('.nb-search input'); if (i) setTimeout(() => i.focus(), 0); }
}
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  closeMobileSidebar();
  if (mobileSearchOpen) toggleMobileSearch();
});
