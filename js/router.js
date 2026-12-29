/* Page router + view/toast helpers */
const TITLES = { dashboard: 'Dashboard', guide: 'Guide', new: 'New Request', my: 'My Requests', pending: 'Request Queue', archive: 'Archive', categories: 'Series & Category', email: 'Email Templates', users: 'User Management', notif: 'Notifications', summary: 'Item Code Summary', registrations: 'Entity registrations', entities: 'BC Connections' };
/* ════════ ROUTER ════════ */
function go(page) {
  if (page === 'notif') {
    const fallback = (typeof ROLE_INFO !== 'undefined' && ROLE_INFO[ROLE] && ROLE_INFO[ROLE].home) || 'dashboard';
    go(fallback);
    if (typeof toggleNotif === 'function') setTimeout(() => {
      const p = document.getElementById('notifPanel');
      if (p && !p.classList.contains('open')) toggleNotif();
    }, 0);
    return;
  }
  if (!TITLES[page] || (typeof canAccessPage === 'function' && !canAccessPage(page))) page = ROLE_INFO[ROLE].home;
  try { sessionStorage.setItem('icms.page', page); sessionStorage.removeItem('icms.subview'); } catch (e) { }
  document.querySelectorAll('.nav-item').forEach(n => { n.classList.toggle('active', n.dataset.page === page); n.toggleAttribute('aria-current', n.dataset.page === page); });
  document.getElementById('pageTitle').textContent = TITLES[page] || '';
  document.querySelector('.topbar').classList.remove('is-detail');
  if (typeof qSelMode !== 'undefined') { qSelMode = false; qSel.clear(); }
  document.getElementById('view').classList.remove('has-djump');
  const tbReg = document.getElementById('tbRegister');
  if (tbReg) tbReg.style.display = 'none';
  const tbDash = document.getElementById('tbDashActions');
  if (tbDash && page !== 'dashboard') { tbDash.style.display = 'none'; tbDash.innerHTML = ''; }
  const tbExp = document.getElementById('tbChkExport');
  if (tbExp) tbExp.style.display = 'none';
  const tbSExp = document.getElementById('tbSeriesExport');
  if (tbSExp) tbSExp.style.display = 'none';
  const tbSAdd = document.getElementById('tbSeriesAdd');
  if (tbSAdd) tbSAdd.style.display = 'none';
  const tbCAdd = document.getElementById('tbCatAdd');
  if (tbCAdd) tbCAdd.style.display = 'none';
  closeMobileSidebar();
  if (typeof guideEndTour === 'function') guideEndTour();
  if (typeof guideSyncReturnBar === 'function') guideSyncReturnBar(page);
  ({ dashboard: renderDashboard, guide: renderGuide, new: renderNew, my: renderMy, pending: renderPending, archive: renderArchive, categories: renderCategories, email: renderEmail, users: renderUsers, notif: renderNotifPage, summary: renderSummary, registrations: renderRegistrations, entities: renderEntities }[page])();
  document.querySelector('.content').scrollTop = 0;
}
function renderNotifPage() {
  notifSeen[ROLE] = true; updateBell();
  const feed = typeof ntfFeedHTML === 'function';
  const body = feed ? '<div class="ntf-feed">' + ntfFeedHTML() + '</div>' : emptyHTML('You\'re all caught up.');
  /* the feed brings its own padding, so the block body is flush */
  setView(block('Notifications', 'bell', body, { sub: 'Activity on requests relevant to your role, most recent first.', bodyCls: feed ? 'flush' : '' }));
}
function navActivate(it) { if (it.dataset.page && it.dataset.page !== 'notif') dashViewClear(); /* the menu always opens the full list */ if (it.dataset.soon) toast(it.dataset.soon + ' is coming soon', 'info'); else if (it.dataset.page === 'notif') { closeMobileSidebar(); toggleNotif(); } else go(it.dataset.page); }
document.getElementById('nav').addEventListener('click', e => { const it = e.target.closest('.nav-item'); if (it) navActivate(it); });
document.getElementById('nav').addEventListener('keydown', e => { const it = e.target.closest('.nav-item'); if (it && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); navActivate(it); } });
// flush=true for register pages (SMS Service Report layout: no content padding, toolbar/table/pager fill the page)
function setView(html, flush) { if (typeof closeDSelect === 'function') closeDSelect(); document.querySelector('.content').classList.toggle('flush', !!flush); const v = document.getElementById('view'); v.innerHTML = html; if (typeof initSelects === 'function') initSelects(v); }
function toast(msg, ok) { document.getElementById('toastMsg').textContent = msg; document.getElementById('toastIco').innerHTML = ic(ok === false ? 'alert' : ok === 'info' ? 'info' : 'check', 16); const t = document.getElementById('toast'); t.classList.add('show'); clearTimeout(window._tt); window._tt = setTimeout(() => t.classList.remove('show'), 2600); }
