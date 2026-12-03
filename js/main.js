/* Boot */
/* ════════ INIT ════════ */
seedFlow();
buildNav();
let startPage = ROLE_INFO[ROLE].home;
try {
  const savedPage = localStorage.getItem('icms.page');
  if (savedPage && TITLES[savedPage] && NAVS[ROLE].some(n => n.p === savedPage && !n.s)) startPage = savedPage;
} catch (e) { }
go(startPage);
