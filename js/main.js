/* Boot */
/* ════════ INIT ════════ */
seedFlow();
dashSeedHistory();
buildNav();
let startPage = ROLE_INFO[ROLE].home;
try {
  const savedPage = sessionStorage.getItem('icms.page');
  if (savedPage && TITLES[savedPage] && NAVS[ROLE].some(n => n.p === savedPage && !n.s)) startPage = savedPage;
} catch (e) { }
let savedSub = null;
try { savedSub = JSON.parse(sessionStorage.getItem('icms.subview') || 'null'); } catch (e) { }
go(startPage);
try {
  if (savedSub && typeof window[savedSub.fn] === 'function' && ((savedSub.fn === 'review' && startPage === 'pending') || ((savedSub.fn === 'viewMy' || savedSub.fn === 'editDraftMy') && (startPage === 'my' || startPage === 'new')))) {
    window[savedSub.fn](savedSub.i);
  }
} catch (e) { }
