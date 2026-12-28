/* Notifications slide-out drawer — matches ICMS Escolab staging */
const NOTIF_ITEMS = [
  {
    kind: 'restored',
    pill: 'Request restored to the queue',
    date: '5d ago',
    group: 'OLDER',
    reqNo: 'ICR-2026-0159',
    site: 'Bintan',
    series: '1 Series Raw Materials, Semi FG, and OEM/Trading Accessories, Software/Firmware',
    requestor: 'Soleha',
    restoredBy: 'Chua Wira Dirgantara'
  },
  {
    kind: 'archived',
    pill: 'Request archived',
    date: '5d ago',
    group: 'OLDER',
    reqNo: 'ICR-2026-0161',
    site: 'Bintan',
    series: '1 Series Raw Materials, Semi FG, and OEM/Trading Accessories, Software/Firmware',
    requestor: 'Soleha',
    archivedBy: 'Chua Wira Dirgantara'
  },
  {
    kind: 'archived',
    pill: 'Request archived',
    date: '5d ago',
    group: 'OLDER',
    reqNo: 'ICR-2026-0159',
    site: 'Bintan',
    series: '1 Series Raw Materials, Semi FG, and OEM/Trading Accessories, Software/Firmware',
    requestor: 'Soleha',
    archivedBy: 'Chua Wira Dirgantara'
  },
  {
    kind: 'archived',
    pill: 'Request archived',
    date: '5d ago',
    group: 'OLDER',
    reqNo: 'ICR-2026-0156',
    site: 'Bintan',
    series: '1 Series Raw Materials, Semi FG, and OEM/Trading Accessories, Software/Firmware',
    requestor: 'Soleha',
    archivedBy: 'Chua Wira Dirgantara'
  }
];

const NOTIFS = {
  requestor: NOTIF_ITEMS,
  approver: NOTIF_ITEMS,
  admin: NOTIF_ITEMS,
  entity: NOTIF_ITEMS,
  superadmin: NOTIF_ITEMS,
  editor: NOTIF_ITEMS
};

let notifSeen = {};
let ntfQ = '';
let ntfFilterOpen = false;
let ntfFilterCat = 'Notification type';
let ntfApplied = { 'Notification type': [], Site: [], 'Request type': [], 'Series category': [] };
let ntfDraftF = { 'Notification type': [], Site: [], 'Request type': [], 'Series category': [] };
const NTF_FILTER_CATS = ['Notification type', 'Site', 'Request type', 'Series category'];

function ntfCloneF(f) { const o = {}; NTF_FILTER_CATS.forEach(c => o[c] = (f[c] || []).slice()); return o; }
function ntfFilterCount(f) { return NTF_FILTER_CATS.reduce((n, c) => n + (f[c] ? f[c].length : 0), 0); }

function ntfFilterOpts(cat) {
  if (cat === 'Notification type') {
    return [
      ['restored', 'Request restored to the queue'],
      ['archived', 'Request archived'],
      ['override', 'Approval overridden (System Admin)'],
      ['email', 'Email notification sent'],
      ['inapp', 'In-app notification sent'],
      ['approved', 'Request approved'],
      ['created', 'Request created'],
      ['duplicated', 'Request duplicated into a new draft']
    ];
  }
  if (cat === 'Site') {
    return (typeof SITES !== 'undefined' ? SITES : [{ name: 'Bintan' }, { name: 'EMT' }, { name: 'Taicang' }])
      .map(s => [s.name, s.name]);
  }
  if (cat === 'Request type') {
    const out = (typeof SERIES !== 'undefined' ? SERIES : []).map(s => [s.group, s.prefix + ' Series — ' + s.name]);
    out.push(['Force Approve Bulk', 'Force Approve Bulk']);
    return out;
  }
  if (cat === 'Series category') {
    const out = [];
    if (typeof SERIES !== 'undefined' && typeof seriesCatsFor === 'function') {
      SERIES.forEach(s => (seriesCatsFor(s.group) || []).forEach(c => out.push([c.id, c.label + ' (' + s.prefix + ' Series)'])));
    }
    return out;
  }
  return [];
}

function toggleNtfFilter(e) {
  if (e) e.stopPropagation();
  ntfFilterOpen = !ntfFilterOpen;
  if (ntfFilterOpen) ntfDraftF = ntfCloneF(ntfApplied);
  renderNtfFilterPop();
}
function setNtfFilterCat(c) { ntfFilterCat = c; renderNtfFilterPop(); }
function toggleNtfFilterVal(cat, val) {
  const arr = ntfDraftF[cat] || (ntfDraftF[cat] = []);
  const idx = arr.indexOf(val);
  if (idx >= 0) arr.splice(idx, 1); else arr.push(val);
  fpSyncCounts('ntfFilterPop', NTF_FILTER_CATS, ntfDraftF);
}
function applyNtfFilter() { ntfApplied = ntfCloneF(ntfDraftF); ntfFilterOpen = false; renderNtfFilterPop(); renderNotifFeed(); }
function resetNtfFilter() { NTF_FILTER_CATS.forEach(c => { ntfDraftF[c] = []; ntfApplied[c] = []; }); ntfFilterOpen = false; renderNtfFilterPop(); renderNotifFeed(); }
function renderNtfFilterPop() {
  const pop = document.getElementById('ntfFilterPop'); if (!pop) return;
  const btn = document.getElementById('ntfFilterBtn');
  if (btn) { btn.classList.toggle('open', ntfFilterOpen); btn.setAttribute('aria-expanded', ntfFilterOpen); }
  pop.classList.toggle('open', ntfFilterOpen);
  if (!ntfFilterOpen) { pop.innerHTML = ''; return; }
  pop.innerHTML = fpPopHTML({
    cats: NTF_FILTER_CATS, cat: ntfFilterCat, draft: ntfDraftF, opts: ntfFilterOpts,
    fn: { cat: 'setNtfFilterCat', toggle: 'toggleNtfFilterVal', apply: 'applyNtfFilter', reset: 'resetNtfFilter' }
  });
}

function updateBell() {
  const d = document.getElementById('bellDot');
  if (!d) return;
  const list = NOTIFS[ROLE] || [];
  const unread = !notifSeen[ROLE] ? Math.min(3, list.length) : 0;
  d.textContent = unread ? String(unread) : '';
  d.classList.toggle('on', unread > 0);
}

function toggleNotif(e) {
  if (e) e.stopPropagation();
  const p = document.getElementById('notifPanel');
  if (!p) return;
  const open = p.classList.toggle('open');
  const bell = document.getElementById('tbBell');
  if (bell) bell.setAttribute('aria-expanded', open ? 'true' : 'false');
  const navBtn = document.querySelector('.nav-item[data-page="notif"]');
  if (navBtn) navBtn.classList.toggle('active', open);
  if (open) {
    renderNotif();
    notifSeen[ROLE] = true;
    updateBell();
  }
}

function closeNotif() {
  const p = document.getElementById('notifPanel');
  if (p) p.classList.remove('open');
  const bell = document.getElementById('tbBell');
  if (bell) bell.setAttribute('aria-expanded', 'false');
  const navBtn = document.querySelector('.nav-item[data-page="notif"]');
  if (navBtn) navBtn.classList.remove('active');
  ntfFilterOpen = false;
}

function ntfFiltered() {
  const list = NOTIFS[ROLE] || [];
  const q = ntfQ.trim().toLowerCase();
  return list.filter(n => {
    if (ntfApplied['Notification type'].length && !ntfApplied['Notification type'].includes(n.kind)) return false;
    if (ntfApplied.Site.length && !ntfApplied.Site.includes(n.site)) return false;
    if (ntfApplied['Request type'].length) {
      const matchReqType = ntfApplied['Request type'].some(rt =>
        (n.type && n.type === rt) || (n.series && n.series.toLowerCase().includes(rt.toLowerCase())) || (rt === 'Raw materials' && /^1\s+Series/i.test(n.series || '')) || (rt === 'Finished goods' && /^2\s+Series/i.test(n.series || ''))
      );
      if (!matchReqType) return false;
    }
    if (ntfApplied['Series category'].length && (!n.seriesCat || !ntfApplied['Series category'].includes(n.seriesCat))) return false;
    if (q) {
      const hay = [n.reqNo, n.site, n.series, n.requestor, n.restoredBy, n.archivedBy, n.triggeredBy, n.overriddenBy, n.type, n.to, n.pill].filter(Boolean).join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function ntfFeedHTML() {
  const all = NOTIFS[ROLE] || [];
  const shown = ntfFiltered();
  if (!shown.length) return '<div class="notif-empty">No matching notifications.</div>';
  const groups = {};
  shown.forEach(n => { const g = n.group || 'OLDER'; (groups[g] || (groups[g] = [])).push(n); });
  return Object.keys(groups).map(g =>
    '<div class="ntf-grp">' + esc(g) + '</div>' +
    groups[g].map(n => {
      const pillCls = n.kind === 'restored' ? 'ntf-pill-restored'
        : (n.kind === 'archived' ? 'ntf-pill-archived'
          : (n.kind === 'override' ? 'ntf-pill-override'
            : (n.kind === 'inapp' ? 'ntf-pill-inapp' : 'ntf-pill-email')));
      return '<div class="ntf-card" onclick="closeNotif();go(\'my\')">' +
        '<div class="ntf-card-top">' +
          '<span class="badge ' + pillCls + '">' + esc(n.pill) + '</span>' +
          '<span class="ntf-date">' + esc(n.date) + '</span>' +
        '</div>' +
        '<div class="ntf-req">' + esc(n.reqNo) + '</div>' +
        '<div class="ntf-site">' + ic('mappin', 12) + '<span>' + esc(n.site) + '</span></div>' +
        '<div class="ntf-series">' + esc(n.series) + '</div>' +
        '<div class="ntf-meta">' +
          '<div>Requestor: ' + esc(n.requestor) + '</div>' +
          (n.restoredBy ? '<div>Restored by: ' + esc(n.restoredBy) + '</div>' : '') +
          (n.archivedBy ? '<div>Archived by: ' + esc(n.archivedBy) + '</div>' : '') +
          (n.triggeredBy ? '<div>Triggered by: ' + esc(n.triggeredBy) + '</div>' : '') +
          (n.overriddenBy ? '<div>Overridden by: ' + esc(n.overriddenBy) + '</div>' : '') +
          (n.type ? '<div>Type: ' + esc(n.type) + '</div>' : '') +
          (n.to ? '<div class="ntf-to">To: ' + esc(n.to) + '</div>' : '') +
        '</div>' +
      '</div>';
    }).join('')
  ).join('');
}

function renderNotifFeed() {
  const all = NOTIFS[ROLE] || [];
  const shown = ntfFiltered();
  const feed = document.getElementById('ntfFeed');
  if (feed) feed.innerHTML = ntfFeedHTML();
  const cnt = document.getElementById('ntfCount');
  if (cnt) cnt.textContent = shown.length + ' of ' + all.length;
  const fBtn = document.getElementById('ntfFilterBtn');
  if (fBtn) {
    const fc = ntfFilterCount(ntfApplied);
    fBtn.classList.toggle('on', fc > 0);
    let b = fBtn.querySelector('.fp-btn-cnt');
    if (fc && !b) { b = document.createElement('span'); b.className = 'fp-btn-cnt'; fBtn.appendChild(b); }
    if (b) { if (fc) b.textContent = fc; else b.remove(); }
  }
}

function renderNotif() {
  const p = document.getElementById('notifPanel');
  if (!p) return;
  const all = NOTIFS[ROLE] || [];
  const shown = ntfFiltered();
  p.innerHTML =
    '<div class="ntf-head">' +
      '<div><div class="ntf-title">Notifications</div><div class="ntf-sub">Activity on requests relevant to you — most recent first.</div></div>' +
      '<button type="button" class="icon-btn ntf-close-btn" title="Close" aria-label="Close notifications" onclick="closeNotif()">' + ic('x', 15) + '</button>' +
    '</div>' +
    '<div class="ntf-tools">' +
      '<div class="ntf-search-row">' +
        '<div class="fb-search ntf-search"><span class="fb-ic">' + ic('search', 14) + '</span><input type="text" placeholder="Search request no, requestor, site, series…" value="' + esc(ntfQ) + '" aria-label="Search notifications" oninput="ntfQ=this.value;renderNotifFeed()"></div>' +
        '<div style="position:relative;flex-shrink:0">' +
          fpBtnHTML({ id: 'ntfFilterBtn', count: ntfFilterCount(ntfApplied), onclick: 'toggleNtfFilter(event)', label: 'Filter notifications' }) +
          '<div class="fp-pop ntf-fp-pop" id="ntfFilterPop" role="dialog" onclick="event.stopPropagation()" aria-label="Filter notifications"></div>' +
        '</div>' +
      '</div>' +
      '<div class="ntf-fbar"><span class="ntf-cnt" id="ntfCount">' + shown.length + ' of ' + all.length + '</span></div>' +
    '</div>' +
    '<div class="ntf-feed" id="ntfFeed">' + ntfFeedHTML() + '</div>';
  renderNtfFilterPop();
}

document.addEventListener('click', function (e) {
  const p = document.getElementById('notifPanel');
  const b = document.getElementById('tbBell');
  const navN = e.target.closest('.nav-item[data-page="notif"]');
  if (ntfFilterOpen && !e.target.closest('#ntfFilterPop') && !e.target.closest('#ntfFilterBtn')) {
    ntfFilterOpen = false;
    renderNtfFilterPop();
  }
  if (p && p.classList.contains('open') && !p.contains(e.target) && !(b && b.contains(e.target)) && !navN) {
    closeNotif();
  }
  if (!e.target.closest('.hmenu-wrap') && typeof closeHMenus === 'function') closeHMenus();
});
