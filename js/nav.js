/* Role switching + permissions + sidebar nav */
/* ════════ PERMISSIONS (single source of truth matching User Management – Role Permissions) ════════ */
const PERMS_CATALOG = [
  { group: 'ADMINISTRATION', sub: 'User Management', items: [
    ['manageUsers', 'Manage Users & Roles'],
    ['updateUserRoles', 'Update User Roles'],
    ['managePermissions', 'Manage Permissions'],
    ['approvalSetup', 'Approval Setup']
  ]},
  { group: 'ADMINISTRATION', sub: 'Series and Categories', items: [
    ['manageSeries', 'Manage Series Configuration'],
    ['manageCategories', 'Manage Categories']
  ]},
  { group: 'ADMINISTRATION', sub: 'Email Templates', items: [
    ['editEmailTemplates', 'Edit Email Templates']
  ]},
  { group: 'ADMINISTRATION', sub: 'Admin Panel', items: [
    ['accessAdminPanel', 'Access Admin Panel'],
    ['manageBcFieldLinks', 'Manage BC Field Links'],
    ['manageBcEntities', 'Manage BC Entities Connections'],
    ['viewSurveyResults', 'View Survey Results']
  ]},
  { group: 'ITEM CODES & REGISTRATIONS', sub: '', items: [
    ['registerItemCodes', 'Register Item Codes to BC'],
    ['viewFieldsSent', 'View Fields Sent to BC'],
    ['resendSkippedFields', 'Resend Skipped Fields'],
    ['viewAllRegistrations', 'View All Entity Registrations'],
    ['viewBcItemDetails', 'View BC Item Code Details'],
    ['icmsBcCheck', 'ICMS ↔ BC Check']
  ]},
  { group: 'REQUEST ACTIONS', sub: '', items: [
    ['createInBC', 'Create in BC'],
    ['overrideApproval', 'Override Approval (Force-approve / Return / Revert)'],
    ['editItem', 'Edit Line After Code Generation'],
    ['assignCoEditor', 'Assign / Reassign Co-Editor'],
    ['deleteRequest', 'Delete Request'],
    ['archiveRequests', 'Archive / Restore Requests'],
    ['viewItemCodeDetails', 'View Item Code Details']
  ]},
  { group: 'DASHBOARD & NOTIFICATIONS', sub: '', items: [
    ['viewDashboardCharts', 'View Dashboard Charts'],
    ['sendOverdueReminders', 'Send Overdue Reminders Manually']
  ]}
];
const ALL_ADMIN_SUB_PERMS = ['manageUsers', 'updateUserRoles', 'managePermissions', 'approvalSetup', 'manageSeries', 'manageCategories', 'editEmailTemplates'];
const ADMIN_PANEL_PERMS = ['accessAdminPanel', 'manageBcFieldLinks', 'manageBcEntities', 'viewSurveyResults'];
const PHASE3_REG_PERMS = ['registerItemCodes', 'viewFieldsSent', 'resendSkippedFields', 'viewAllRegistrations'];
const ROLE_LOCKED_PERMS = {
  requestor: [...ALL_ADMIN_SUB_PERMS, ...ADMIN_PANEL_PERMS, ...PHASE3_REG_PERMS],
  approver: [...ALL_ADMIN_SUB_PERMS, ...ADMIN_PANEL_PERMS, ...PHASE3_REG_PERMS],
  editor: [...ALL_ADMIN_SUB_PERMS, ...ADMIN_PANEL_PERMS, ...PHASE3_REG_PERMS],
  entity: [...ALL_ADMIN_SUB_PERMS, ...ADMIN_PANEL_PERMS, 'overrideApproval', 'deleteRequest', 'archiveRequests', 'createInBC', 'sendOverdueReminders'],
  admin: [...ADMIN_PANEL_PERMS, 'viewAllRegistrations'],
  superadmin: []
};
const ROLE_PERMS = {
  requestor: {
    editItem: true
  },
  approver: {
    editItem: true,
    assignCoEditor: true,
    viewDashboardCharts: true
  },
  editor: {
    editItem: true,
    assignCoEditor: true,
    viewDashboardCharts: true
  },
  entity: {
    registerItemCodes: true,
    viewFieldsSent: true,
    resendSkippedFields: true,
    viewItemCodeDetails: true
  },
  admin: {
    createInBC: true,
    editItem: true,
    assignCoEditor: true,
    archiveRequests: true,
    viewItemCodeDetails: true,
    viewDashboardCharts: true,
    registerItemCodes: true,
    viewFieldsSent: true,
    resendSkippedFields: true,
    viewBcItemDetails: true,
    icmsBcCheck: true
  },
  superadmin: {
    manageUsers: true, updateUserRoles: true, managePermissions: true, approvalSetup: true,
    manageSeries: true, manageCategories: true, editEmailTemplates: true,
    accessAdminPanel: true, manageBcFieldLinks: true, manageBcEntities: true, viewSurveyResults: true,
    registerItemCodes: true, viewFieldsSent: true, resendSkippedFields: true, viewAllRegistrations: true,
    createInBC: true, overrideApproval: true, editItem: true, assignCoEditor: true,
    deleteRequest: true, archiveRequests: true, viewItemCodeDetails: true,
    viewBcItemDetails: true, icmsBcCheck: true,
    viewDashboardCharts: true, sendOverdueReminders: true
  }
};
function isPermLocked(role, key) {
  return (ROLE_LOCKED_PERMS[role] || []).includes(key);
}
function roleDefaultPerm(role, key) {
  if (isPermLocked(role, key)) return false;
  return !!(ROLE_PERMS[role] && ROLE_PERMS[role][key]);
}
function currentRoleUser() {
  if (typeof USERS === 'undefined') return null;
  const info = ROLE_INFO[ROLE];
  return info ? USERS.find(u => u.name === info.name && u.roles && u.roles[0] === ROLE) : null;
}
function hasPerm(key) {
  if (isPermLocked(ROLE, key)) return false;
  const u = currentRoleUser();
  if (u && u.permOverrides && Object.prototype.hasOwnProperty.call(u.permOverrides, key)) {
    return !!u.permOverrides[key];
  }
  return roleDefaultPerm(ROLE, key);
}
function canAccessPage(page) {
  if (!page) return false;
  if (page === 'users') return hasPerm('manageUsers') || hasPerm('updateUserRoles') || hasPerm('managePermissions') || hasPerm('approvalSetup');
  if (page === 'categories') return hasPerm('manageSeries') || hasPerm('manageCategories');
  if (page === 'email') return hasPerm('editEmailTemplates');
  if (page === 'archive') return hasPerm('archiveRequests');
  if (page === 'registrations') return hasPerm('registerItemCodes') || hasPerm('viewAllRegistrations');
  if (page === 'entities') return hasPerm('manageBcFieldLinks') || hasPerm('manageBcEntities');
  if (page === 'pending') return (NAVS[ROLE] || []).some(n => n.p === 'pending');
  return true;
}

/* ════════ NAV ════════ */
let ROLE = 'requestor';
const ROLE_INFO = {
  requestor: { name: 'Hussein Maulana', role: 'Requestor', av: 'HM', home: 'dashboard' },
  approver: { name: 'Dewi Lestari', role: 'Approver', av: 'DL', home: 'dashboard' },
  admin: { name: 'Antonitte', role: 'BC Admin · Final Approver', av: 'AN', home: 'dashboard' },
  superadmin: { name: 'Maya Iskandar', role: 'System Admin', av: 'MI', home: 'dashboard' },
  editor: { name: 'Chua Wira Dirgantara', role: 'Editor', av: 'CW', home: 'dashboard' },
  entity: { name: 'Nur Aisyah', role: 'Entity Admin · Esco Malaysia', av: 'NA', home: 'dashboard' }
};
try { const savedRole = localStorage.getItem('icms.role'); if (savedRole && ROLE_INFO[savedRole]) ROLE = savedRole; } catch (e) { }
const NAVS = {
  requestor: [
    { g: 'Overview' }, { p: 'dashboard', i: 'dashboard', t: 'Dashboard' }, { p: 'notif', i: 'bell', t: 'Notifications' },
    { p: 'guide', i: 'book', t: 'Guide' },
    { g: 'Item codes' }, { p: 'summary', i: 'barcode', t: 'Item Code Summary' },
    { g: 'Requests' }, { p: 'new', i: 'pluscircle', t: 'New Request' }, { p: 'my', i: 'file', t: 'My Requests' }
  ],
  approver: [
    { g: 'Overview' }, { p: 'dashboard', i: 'dashboard', t: 'Dashboard' }, { p: 'notif', i: 'bell', t: 'Notifications' },
    { p: 'guide', i: 'book', t: 'Guide' },
    { g: 'Item codes' }, { p: 'summary', i: 'barcode', t: 'Item Code Summary' },
    { g: 'Requests' }, { p: 'new', i: 'pluscircle', t: 'New Request' }, { p: 'my', i: 'file', t: 'My Requests' },
    { g: 'Approval' }, { p: 'pending', i: 'clock', t: 'Request Queue', b: 1 }
  ],
  admin: [
    { g: 'Overview' }, { p: 'dashboard', i: 'dashboard', t: 'Dashboard' }, { p: 'notif', i: 'bell', t: 'Notifications' },
    { p: 'guide', i: 'book', t: 'Guide' },
    { g: 'Item codes' }, { p: 'summary', i: 'barcode', t: 'Item Code Summary' }, { p: 'registrations', i: 'share', t: 'Entity registrations' },
    { g: 'Requests' }, { p: 'new', i: 'pluscircle', t: 'New Request' }, { p: 'my', i: 'file', t: 'My Requests' },
    { g: 'Approval' }, { p: 'pending', i: 'clock', t: 'Request Queue', b: 1 }, { p: 'archive', i: 'archive', t: 'Archive' },
    { g: 'Administration' }, { p: 'users', i: 'users', t: 'User Management' }, { p: 'categories', i: 'tags', t: 'Series & Category' }, { p: 'entities', i: 'plug', t: 'BC Connections' }, { p: 'email', i: 'mail', t: 'Email Templates' }
  ],
  entity: [
    { g: 'Overview' }, { p: 'dashboard', i: 'dashboard', t: 'Dashboard' }, { p: 'notif', i: 'bell', t: 'Notifications' },
    { p: 'guide', i: 'book', t: 'Guide' },
    { g: 'Item codes' }, { p: 'summary', i: 'barcode', t: 'Item Code Summary' }, { p: 'registrations', i: 'share', t: 'Entity registrations' }
  ],
  // s:1 = page not built yet → rendered as a "Soon" item (SMS pattern), never routed
  superadmin: [
    { g: 'Overview' }, { p: 'dashboard', i: 'dashboard', t: 'Dashboard' }, { p: 'notif', i: 'bell', t: 'Notifications' },
    { p: 'guide', i: 'book', t: 'Guide' },
    { g: 'Item codes' }, { p: 'summary', i: 'barcode', t: 'Item Code Summary' }, { p: 'registrations', i: 'share', t: 'Entity registrations' },
    { g: 'Requests' }, { p: 'new', i: 'pluscircle', t: 'New Request' }, { p: 'my', i: 'file', t: 'My Requests' },
    { g: 'Approval' }, { p: 'pending', i: 'clock', t: 'Request Queue', b: 1 }, { p: 'archive', i: 'archive', t: 'Archive' },
    { g: 'Administration' }, { p: 'users', i: 'users', t: 'User Management' }, { p: 'categories', i: 'tags', t: 'Series & Category' }, { p: 'entities', i: 'plug', t: 'BC Connections' }, { p: 'email', i: 'mail', t: 'Email Templates' },
    { p: 'alerts', i: 'alert', t: 'Alerts', s: 1 }, { p: 'adminpanel', i: 'wrench', t: 'Admin Panel', s: 1 },
    { g: 'Account' }, { p: 'signout', i: 'logout', t: 'Sign out', s: 1 }
  ],
  editor: [
    { g: 'Overview' }, { p: 'dashboard', i: 'dashboard', t: 'Dashboard' }, { p: 'notif', i: 'bell', t: 'Notifications' },
    { p: 'guide', i: 'book', t: 'Guide' },
    { g: 'Item codes' }, { p: 'summary', i: 'barcode', t: 'Item Code Summary' },
    { g: 'Requests' }, { p: 'new', i: 'pluscircle', t: 'New Request' }, { p: 'my', i: 'file', t: 'My Requests' },
    { g: 'Approval' }, { p: 'pending', i: 'clock', t: 'Request Queue', b: 1 }
  ]
};
const LOGO = 'assets/logo-blue.png'; // navbar is white (SMS shell), so the blue mark is used
function visibleNavItems(role) {
  const raw = NAVS[role] || [];
  const filtered = raw.filter(n => n.g || n.s || canAccessPage(n.p));
  return filtered.filter((n, idx) => !n.g || (filtered[idx + 1] && !filtered[idx + 1].g));
}
function buildNav() {
  document.getElementById('nav').innerHTML = visibleNavItems(ROLE).map(n => {
    if (n.g) return '<div class="nav-group">' + n.g + '</div>';
    if (n.s) return '<div class="nav-item is-soon" role="link" aria-disabled="true" tabindex="0" data-soon="' + n.t + '" title="' + n.t + ' is coming soon">' + ic(n.i, 18) + '<span>' + n.t + '</span><em class="nav-soon">Soon</em></div>';
    // b:1 only flags "show a count"; the Request Queue count is computed live so it matches the table
    const b = n.b && n.p === 'pending' && typeof queueWaitingCount === 'function' ? queueWaitingCount() : n.b;
    return '<div class="nav-item" role="link" tabindex="0" data-page="' + n.p + '" title="' + n.t + '">' + ic(n.i, 18) + '<span>' + n.t + '</span>' + (b ? '<span class="nav-badge" aria-label="' + b + ' waiting for your action">' + b + '</span>' : '') + '</div>';
  }).join('');
  const info = ROLE_INFO[ROLE];
  document.getElementById('pfAv').textContent = info.av;
  document.getElementById('pfName').textContent = info.name;
  document.getElementById('pfRole').textContent = info.role;
  document.querySelectorAll('#roleSwitch button').forEach(b => b.classList.toggle('active', b.dataset.role === ROLE));
  const tbRegIco = document.getElementById('tbRegIco'); if (tbRegIco) tbRegIco.innerHTML = ic('database', 15);
  const tbRep = document.getElementById('tbReportIco'); if (tbRep) tbRep.innerHTML = ic('alert', 14);
  const tbSug = document.getElementById('tbSuggestIco'); if (tbSug) tbSug.innerHTML = ic('bulb', 14);
  const tbBell = document.getElementById('tbBellIco'); if (tbBell) tbBell.innerHTML = ic('bell', 18);
  const nbMenu = document.getElementById('nbMenuBtn'); if (nbMenu) nbMenu.innerHTML = ic('menu', 20);
  applySidebarCollapsed(sidebarCollapsed);
  document.getElementById('rdEye').innerHTML = ic('eye', 15);
  const rdHide = document.getElementById('rdHide'); if (rdHide) rdHide.innerHTML = ic('x', 15);
  document.getElementById('brandLogo').src = LOGO;
  updateBell();
}
function setRole(r) { ROLE = r; try { localStorage.setItem('icms.role', r); } catch (e) { } closeNotif(); queueReset_state(); myReset_state(); archReset_state(); buildNav(); go(ROLE_INFO[r].home); }
function queueReset_state() { dashViewClear(true); queueFilter = 'all'; queueQuery = ''; queueTypeF = 'all'; queueSiteF = 'all'; queuePage = 1; if (typeof FB !== 'undefined') { FB.qStatus.length = 0; FB.qType.length = 0; FB.qSite.length = 0; } }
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
