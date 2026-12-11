/* Boot */
/* ════════ INIT ════════ */
seedFlow();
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

document.addEventListener('mousedown', e => {
  const closePop = (open, popId, btnId, closeFn) => {
    if (!open) return;
    const pop = document.getElementById(popId), btn = document.getElementById(btnId);
    if (pop && pop.contains(e.target)) return;
    if (btn && btn.contains(e.target)) return;
    closeFn();
  };
  if (typeof myFilterOpen !== 'undefined') closePop(myFilterOpen, 'myFilterPop', 'myFilterBtn', () => { myFilterOpen = false; renderMyFilterPop(); });
  if (typeof qFilterOpen !== 'undefined') closePop(qFilterOpen, 'qFilterPop', 'qFilterBtn', () => { qFilterOpen = false; renderQFilterPop(); });
  if (typeof aFilterOpen !== 'undefined') closePop(aFilterOpen, 'aFilterPop', 'aFilterBtn', () => { aFilterOpen = false; renderAFilterPop(); });
  if (typeof p3SumFilterOpen !== 'undefined') closePop(p3SumFilterOpen, 'p3SumFilterPop', 'p3SumFilterBtn', () => { p3SumFilterOpen = false; renderP3SumFilterPop(); });
});
