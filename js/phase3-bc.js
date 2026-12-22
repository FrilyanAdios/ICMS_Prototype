/* ICMS Phase 3 Multi-Entity BC v3 — Item Code Summary, Entity registrations, BC Connections */
/* ════════ DATA ════════ */
const P3_SITES = [
  { code: 'Bintan', company: 'PT Esco Bintan Indonesia' },
  { code: 'Taicang', company: 'Taicang Esco Medical Devices Technology Co., Ltd.' },
  { code: 'EMT', company: 'Esco Medical Technologies, UAB' }
];
const P3_ENT_LIST = [
  ['Esco Singapore', 'Esco Micro Pte. Ltd.', 'Singapore', 'SG', ['Lim Wei Jie']],
  ['Esco Malaysia', 'Esco Micro (M) Sdn. Bhd.', 'Malaysia', 'MY', ['Nur Aisyah']],
  ['Esco Thailand', 'Esco Lifesciences (Thailand) Co.,Ltd.', 'Thailand', 'TH', ['Nur Aisyah', 'Somchai Prasert']],
  ['Esco Vietnam', 'Esco Vietnam Company Ltd.', 'Vietnam', 'VN', ['Nur Aisyah']],
  ['Esco Philippines', 'Esco Philippines, Inc.', 'Philippines', 'PH', ['Maria Santos']],
  ['Esco India', 'ELG Lifesciences India Pvt Ltd', 'India', 'IN', ['Rahul Mehta']],
  ['Esco Japan', 'Esco Japan Co., Ltd.', 'Japan', 'JP', ['Kenji Sato']],
  ['Esco Korea', 'Esco Lifesciences Korea Co., Ltd.', 'South Korea', 'KR', ['Min-jun Park']],
  ['Esco China', 'Esco (Shanghai) Enterprise Development Co., Ltd.', 'China', 'CN', ['Li Wei']],
  ['Esco Taiwan', 'Esco Lifesciences Taiwan Co., Ltd.', 'Taiwan', 'TW', ['Chen Yu']],
  ['Esco Australia', 'Esco Lifesciences (Australia) Pty Ltd', 'Australia', 'AU', ['Jack Wilson']],
  ['Esco UK', 'Esco GB Ltd.', 'United Kingdom', 'UK', ['Oliver Brown']],
  ['Esco Germany', 'Esco Lifesciences GmbH', 'Germany', 'DE', ['Lukas Weber']],
  ['Esco Italy', 'Esco Lifesciences Italy', 'Italy', 'IT', ['Giulia Rossi']],
  ['Esco Spain', 'Esco Spain S.L.', 'Spain', 'ES', ['Lucia Garcia']],
  ['Esco Türkiye', 'Esco Türkiye Ltd.', 'Türkiye', 'TR', ['Emre Yilmaz']],
  ['Esco Middle East', 'Esco Middle East FZE', 'United Arab Emirates', 'AE', ['Omar Haddad']],
  ['Esco South Africa', 'Esco Technologies Pty Ltd.', 'South Africa', 'ZA', ['Thabo Nkosi']],
  ['Esco USA', 'Esco Technologies, Inc.', 'United States', 'US', ['Emily Clark']],
  ['Esco Brazil', 'Esco do Brasil Ltda', 'Brazil', 'BR', ['Ana Souza']]
];
let P3_ENTITIES = P3_ENT_LIST.map(([code, company, country, cc, admins]) => ({
  code, company, country,
  bc: 'ESCO-' + cc + '-' + (cc === 'VN' ? 'SANDBOX' : 'PROD'),
  env: cc === 'VN' ? 'Sandbox' : 'Production',
  conn: cc === 'VN' ? 'failed' : 'connected',
  admins,
  uom: cc === 'VN' ? 0 : 18 + (cc.charCodeAt(0) % 9),
  synced: cc === 'VN' ? '—' : '3 Dec 2026, 07:30'
}));
const P3_SITE_ADMINS = {
  Bintan: ['Uci Ikhwana', 'Sharon Gloria Gosal', 'Chua Wira Dirgantara'],
  Taicang: ['Wangfang Zong', 'Li Wei'],
  EMT: ['Kristina Stasiukaitiene']
};
const P3_SITE_ENTITY_ID = { Bintan: 'ID01', Taicang: 'CN01', EMT: 'LT01' };
const P3_FIRST_CREATED = {
  '10004801-A0': '02 Dec 2026', '10004800-A0': '02 Dec 2026', '10004799-A0': '01 Dec 2026',
  '10004798-A0': '01 Dec 2026', '10004797-A0': '01 Dec 2026', '10004795-A0': '29 Nov 2026',
  '10004794-A0': '29 Nov 2026', '10000315-A0': '01 Dec 2026'
};
const P3_MISSING = {
  'Esco Thailand': ['PC'],
  'Esco Vietnam': ['PC', 'UT'],
  'Esco Malaysia': ['ROLL', 'BAG'],
  'Esco Japan': ['PC'],
  'Esco India': ['UT'],
  'Esco Brazil': ['ROLL'],
  'Esco Singapore': []
};
const P3_MISSING_CAT = {
  'Esco Malaysia': ['501* CARCASS'],
  'Esco Thailand': ['1817* Electrical', '108* ELECT']
};
const P3_BC_EXISTING = {
  '10004794-A0': { 'Esco Malaysia': 'CARBON RIBBON 731', 'Esco Thailand': 'LABEL PRINTER HEAD 300DPI' },
  '10004798-A0': { 'Esco Taiwan': '200mL conical flask clamp' },
  '10004799-A0': { 'Esco Taiwan': 'WALL SOCKET IP44', 'Esco Singapore': 'IP65 ELECTRICAL OUTLET' },
  '10004797-A0': { 'Esco Thailand': 'HOT MELT GLUE STICK 11MM' }
};
const P3_FAIL_BC = {
  'Esco Japan': 'BC refused the item: "You do not have permission to insert Item." Nothing was created.'
};
const P3_ITEMS = [
  { code: '10004800-A0', cat: '1817* Electrical', site: 'EMT', d1: 'SWITCH POWER SUPPLY 48V (ESCO 1081151)', d2: 'SWITCH POWER SUPPLY 48V', uom: 'VNT.', req: 'Kristina Stasiukaitiene' },
  { code: '10004799-A0', cat: '108* ELECT', site: 'Bintan', d1: 'IP65 ELECTRICAL OUTLET', d2: 'CODE D', uom: 'PC', req: 'Muhammad Khairi' },
  { code: '10004798-A0', cat: '', site: 'Taicang', d1: '200mL conical flask clamp', d2: '200mL', uom: 'PC', req: 'Wangfang Zong' },
  { code: '10004797-A0', cat: '', site: 'Taicang', d1: 'Glass glue gun', d2: 'Glass glue gun', uom: 'PC', req: 'Wangfang Zong' },
  { code: '10004795-A0', cat: '', site: 'Taicang', d1: 'Rechargeable screwdriver', d2: 'GDZ10-60(2.0S)', uom: 'UT', req: 'Wangfang Zong' },
  { code: '10004794-A0', cat: '', site: 'Taicang', d1: 'Carbon ribbon 731', d2: 'Carbon ribbon 731', uom: 'ROLL', req: 'Wangfang Zong' },
  { code: '10000315-A0', cat: 'RAWMAT', site: 'Bintan', d1: 'RAW MATERIALS, SEMI FG, OEM ACCESSORIES', d2: 'Software / firmware', uom: 'BAG', req: 'Immanuel Dion Valentino Sormin' }
];
let P3_REGS = [
  { code: '10004800-A0', from: 'EMT', to: 'Esco Singapore', how: 'push', pic: 'Kristina Stasiukaitiene', at: '02 Dec 2026, 14:02', st: 'ok', skip: [] },
  { code: '10004799-A0', from: 'Bintan', to: 'Esco Malaysia', how: 'pull', pic: 'Nur Aisyah', at: '02 Dec 2026, 16:40', st: 'ok', skip: [] },
  { code: '10004799-A0', from: 'Bintan', to: 'Esco Thailand', how: 'pull', pic: 'Somchai Prasert', at: '02 Dec 2026, 17:05', st: 'partial', skip: [{ field: 'Base unit of measure', value: 'PC', reason: 'Not in BC UOM list' }] },
  { code: '10004797-A0', from: 'Taicang', to: 'Esco Singapore', how: 'pull', pic: 'Lim Wei Jie', at: '01 Dec 2026, 10:18', st: 'ok', skip: [] },
  {
    code: '10000315-A0', from: 'Bintan', to: 'Esco Malaysia', how: 'push', pic: 'Chua Wira Dirgantara', at: '01 Dec 2026, 13:16', st: 'partial',
    createdSkip: [{ field: 'Sales unit of measure', value: 'BAG', reason: 'Not in BC UOM list' }, { field: 'Base unit of measure', value: 'BAG', reason: 'Not in BC UOM list' }, { field: 'Gen. prod. posting group', value: 'RAW-MAT', reason: 'Not in BC posting groups' }],
    skip: [{ field: 'Base unit of measure', value: 'BAG', reason: 'Not in BC UOM list' }],
    events: [{ kind: 'n', title: 'Resent by Chua Wira Dirgantara · 1 field still skipped', meta: '02 Dec 2026, 09:12', skip: [{ field: 'Base unit of measure', value: 'BAG', reason: 'Not in BC UOM list' }] }]
  },
  { code: '10004800-A0', from: 'EMT', to: 'Bintan', how: 'push', pic: 'Kristina Stasiukaitiene', at: '02 Dec 2026, 14:05', st: 'ok', skip: [] },
  { code: '10004800-A0', from: 'EMT', to: 'Taicang', how: 'pull', pic: 'Wangfang Zong', at: '02 Dec 2026, 15:20', st: 'ok', skip: [] },
  { code: '10004799-A0', from: 'Bintan', to: 'Esco Singapore', how: 'found', pic: 'Lim Wei Jie', at: '02 Dec 2026, 16:52', st: 'ok', skip: [] },
  { code: '10004797-A0', from: 'Taicang', to: 'Esco Thailand', how: 'pull', pic: 'Somchai Prasert', at: '01 Dec 2026, 11:02', st: 'conflict', bcDesc: 'HOT MELT GLUE STICK 11MM', skip: [] }
];
P3_ENTITIES.filter(e => e.conn === 'connected' && e.code !== 'Esco Singapore').slice(0, 12).forEach((e, i) => {
  P3_REGS.push({ code: '10004800-A0', from: 'EMT', to: e.code, how: i % 3 ? 'pull' : 'push', pic: e.admins[0], at: '02 Dec 2026, 1' + (4 + (i % 5)) + ':' + String(10 + i * 3).slice(0, 2), st: 'ok', skip: [] });
});
P3_ENTITIES.filter(e => e.conn === 'connected').forEach((e, i) => {
  P3_REGS.push({
    code: '10004795-A0', from: 'Taicang', to: e.code, how: 'push', pic: 'Wangfang Zong', at: '30 Nov 2026, 09:' + String(10 + i).slice(0, 2),
    st: P3_FAIL_BC[e.code] ? 'fail' : e.code === 'Esco Malaysia' ? 'partial' : 'ok',
    why: P3_FAIL_BC[e.code] || '',
    skip: e.code === 'Esco Malaysia' ? [{ field: 'Base unit of measure', value: 'UT', reason: 'Not in Esco Malaysia BC unit of measure list' }] : []
  });
});

/* ════════ HELPERS ════════ */
const P3_FAM = {
  ok: ['approved', 'Registered in BC'], wait: ['issued', 'Sending'], bad: ['rejected', 'Issue to fix'],
  none: ['pending', 'Not registered'], partial: ['revision', 'Fields skipped'],
  generated: ['issued', 'Item code generated'], created: ['approved', 'Create in BC'],
  pendingSite: ['revision', 'Pending approval (site)'], pendingFinal: ['revision', 'Pending approval'],
  connected: ['approved', 'Connected'], failed: ['rejected', 'Connection failed'],
  untested: ['pending', 'Not tested'], fail: ['rejected', 'Failed'], conflict: ['rejected', 'Code conflict']
};
function p3Pill(k, text) {
  const f = P3_FAM[k] || ['pending', k];
  return '<span class="p3-pill b-' + f[0] + '"><span class="d"></span>' + esc(text || f[1]) + '</span>';
}
function p3EntityOf(code) {
  const e = P3_ENTITIES.find(x => x.code === code);
  if (e) return e;
  const st = P3_SITES.find(x => x.code === code);
  return st ? { code: st.code, company: st.company, conn: 'connected', site: true, bc: 'ESCO-' + st.code.toUpperCase().slice(0, 3) + '-PROD' } : null;
}
function p3SiteCompany(c) { return (P3_SITES.find(s => s.code === c) || {}).company || c; }
function p3Norm(s) { return String(s || '').trim().replace(/\s+/g, ' ').toLowerCase(); }
function p3BcLookup(it, ent) { const d = (P3_BC_EXISTING[it.code] || {})[ent]; return d == null ? null : { desc: d, same: p3Norm(d) === p3Norm(it.d1) }; }
function p3SkippedFields(it, ent) {
  const out = [];
  if ((P3_MISSING[ent] || []).includes(it.uom)) out.push({ field: 'Base unit of measure', value: it.uom, reason: 'Not in BC UOM list' });
  if (it.cat && (P3_MISSING_CAT[ent] || []).includes(it.cat)) out.push({ field: 'Item category code', value: it.cat, reason: 'Not in BC categories' });
  return out;
}
function p3Stamp() { return '10 Dec 2026, ' + new Date().toTimeString().slice(0, 5); }
function p3MyBCs() {
  if (ROLE === 'superadmin') return null;
  if (ROLE === 'admin') return ['Bintan'];
  if (ROLE === 'entity') return ['Esco Malaysia', 'Esco Thailand', 'Esco Vietnam'];
  return [];
}
function p3OwnReg(r) {
  const m = p3MyBCs();
  return !m || m.includes(r.from) || m.includes(r.to);
}
function p3RegsFor(code) { return P3_REGS.filter(r => r.code === code); }
function p3HeldIn(code) { return p3RegsFor(code).filter(r => r.st === 'ok' || r.st === 'partial' || r.st === 'wait'); }

const P3_PER_OPTS = [5, 10, 20, 50];
function p3PagerHTML(id, total, pg, per) {
  const pages = Math.max(1, Math.ceil(total / per));
  const from = total ? (pg - 1) * per + 1 : 0, to = Math.min(total, pg * per);
  return '<div class="p3-pager"><label class="lbl" for="' + id + 'Per">Rows per page</label>' +
    '<select class="select" id="' + id + 'Per">' + P3_PER_OPTS.map(n => '<option value="' + n + '"' + (n === per ? ' selected' : '') + '>' + n + '</option>').join('') + '</select>' +
    '<span class="p3-total"><b>' + (total ? from + '–' + to : 0) + '</b> of ' + total + ' results</span><span class="p3-spacer"></span>' +
    '<div class="pg"><button type="button" class="btn btn-sm" id="' + id + 'Prev"' + (pg <= 1 ? ' disabled' : '') + '>Previous</button>' +
    '<span class="pg-of">Page ' + pg + ' of ' + pages + '</span>' +
    '<button type="button" class="btn btn-sm" id="' + id + 'Next"' + (pg >= pages ? ' disabled' : '') + '>Next</button></div></div>';
}
function p3BindPager(id, st, total, rerender) {
  const pages = Math.max(1, Math.ceil(total / st.per));
  const perEl = document.getElementById(id + 'Per');
  const prevEl = document.getElementById(id + 'Prev');
  const nextEl = document.getElementById(id + 'Next');
  if (perEl) perEl.onchange = e => { st.per = +e.target.value; st.page = 1; rerender(); };
  if (prevEl) prevEl.onclick = () => { st.page = Math.max(1, st.page - 1); rerender(); };
  if (nextEl) nextEl.onclick = () => { st.page = Math.min(pages, st.page + 1); rerender(); };
}
function p3KeepFocus(id, fn, rerender) {
  return e => {
    const pos = e.target.selectionStart;
    fn(e.target.value);
    rerender();
    const el = document.getElementById(id);
    if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (err) { } }
  };
}

/* Summary scroll order: scrolling down over the table first scrolls the page until the table card
   reaches the top, then the table body scrolls. Scrolling up chains back to the page natively. */
document.addEventListener('wheel', e => {
  const body = e.target.closest && e.target.closest('.p3-sum-card .p3-sum-body');
  if (!body || e.deltaY <= 0 || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  const page = body.closest('.content');
  if (!page) return;
  const room = page.scrollHeight - page.clientHeight - page.scrollTop;
  if (room <= 1) return;
  e.preventDefault();
  const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * page.clientHeight : e.deltaY;
  page.scrollTop += Math.min(dy, room);
}, { passive: false });

/* ════════ ITEM CODE SUMMARY ════════ */
const p3s2 = { q: '', notIn: '', sel: new Set(), page: 1, per: 10, batch: null };
let p3SumSelMode = false;
function p3SumSetSelMode(on) {
  p3SumSelMode = on;
  p3s2.sel.clear();
  if (typeof p3SumFilterOpen !== 'undefined' && p3SumFilterOpen) { p3SumFilterOpen = false; renderP3SumFilterPop(); }
  renderSummary();
}
function p3SumStartSelect() {
  if (typeof p3v5 !== 'undefined' && p3v5.tab !== 'icms') p3v5.tab = 'icms';
  p3SumSetSelMode(true);
}
function p3SumCancelSelect() { p3SumSetSelMode(false); }
function p3SumSelBarHTML(mine) {
  if (!p3SumSelMode) return '';
  const n = p3s2.sel.size;
  return '<div class="qsel-bar" role="region" aria-label="Register selection">' +
    '<span class="qsel-ic">' + ic('database', 16) + '</span>' +
    '<div class="qsel-t"><b>' + (n ? n + ' item code' + (n === 1 ? '' : 's') + ' selected' : 'Select item codes to register') + '</b>' +
    '<span>' + (n ? 'Ready to register into your Business Central' + (mine.length > 1 ? 's' : '') + '.' : 'Tick the item codes you want to register into another Business Central.') + '</span></div>' +
    '<div class="sp"></div>' +
    '<button type="button" class="btn btn-md" id="p3CancelSel">Cancel</button>' +
    '<button type="button" class="btn btn-md btn-primary" id="p3TakeGo"' + (n ? '' : ' disabled') + '>' + ic('database', 15) + ' Register</button>' +
    '</div>';
}
function p3SumSyncSelUI(mine) {
  const bar = document.getElementById('p3SumSelBar');
  if (bar) {
    const n = p3s2.sel.size;
    const titleEl = bar.querySelector('.qsel-t b');
    const subEl = bar.querySelector('.qsel-t span');
    const goBtn = document.getElementById('p3TakeGo');
    if (titleEl && subEl && goBtn) {
      titleEl.textContent = n ? n + ' item code' + (n === 1 ? '' : 's') + ' selected' : 'Select item codes to register';
      subEl.textContent = n ? 'Ready to register into your Business Central' + (mine.length > 1 ? 's' : '') + '.' : 'Tick the item codes you want to register into another Business Central.';
      goBtn.disabled = !n;
      goBtn.innerHTML = ic('database', 15) + ' Register';
    } else {
      bar.innerHTML = p3SumSelBarHTML(mine);
    }
  }
  const cbs = [...document.querySelectorAll('[data-p3s]')];
  cbs.forEach(cb => {
    const on = p3s2.sel.has(cb.dataset.p3s);
    cb.checked = on;
    const tr = cb.closest('tr');
    if (tr) tr.classList.toggle('picked', on);
  });
  const selectable = cbs.filter(cb => !cb.disabled);
  const pageSel = selectable.filter(cb => cb.checked).length;
  const selAll = document.getElementById('p3SelAll');
  if (selAll) {
    selAll.checked = selectable.length > 0 && pageSel === selectable.length;
    selAll.indeterminate = pageSel > 0 && pageSel < selectable.length;
  }
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && p3SumSelMode && !document.querySelector('.modal') && document.querySelector('.p3-sum')) p3SumCancelSelect(); });
const p3tk = { targets: new Set(), open: false, q: '', row: '' };
let p3SumFilterOpen = false, p3SumFilterCat = 'Type';
let p3SumApplied = { Type: [], 'Series Category': [], Site: [], Sellable: [], Requestor: [] };
let p3SumDraftF = { Type: [], 'Series Category': [], Site: [], Sellable: [], Requestor: [] };
const P3_SUM_CATS = ['Type', 'Series Category', 'Site', 'Sellable', 'Requestor'];
function p3SumCloneF(f) { const o = {}; P3_SUM_CATS.forEach(c => o[c] = (f[c] || []).slice()); return o; }
function p3SumFilterCount(f) { return P3_SUM_CATS.reduce((n, c) => n + (f[c] ? f[c].length : 0), 0); }
function p3SumGroupOf(code) { return (/^2/.test(code) || /^22/.test(code)) ? 'Finished goods' : 'Raw materials'; }
function p3SumSellableOf(i) { return typeof i.sellable === 'boolean' ? i.sellable : p3SumGroupOf(i.code) === 'Finished goods'; }
function p3SumFilterOpts(cat) {
  if (cat === 'Type') return (typeof SERIES !== 'undefined' ? SERIES : []).map(s => [s.group, s.prefix + ' Series ' + (GROUP_LABEL[s.group] || s.group)]);
  if (cat === 'Series Category') {
    const out = [];
    if (typeof SERIES !== 'undefined' && typeof seriesCatsFor === 'function') {
      SERIES.forEach(s => (seriesCatsFor(s.group) || []).forEach(c => out.push([c.id, c.label + ' (' + s.prefix + ' Series)'])));
    }
    return out;
  }
  if (cat === 'Site') {
    const base = typeof SITES !== 'undefined' ? SITES.map(s => s.name) : [];
    const extra = P3_ITEMS.map(i => i.site);
    return [...new Set([...base, ...extra])].map(s => [s, s]);
  }
  if (cat === 'Sellable') return [['yes', 'Sellable'], ['no', 'Non-Sellable']];
  if (cat === 'Requestor') return [...new Set(P3_ITEMS.map(i => i.req))].sort().map(r => [r, r]);
  return [];
}
function toggleP3SumFilter() {
  p3SumFilterOpen = !p3SumFilterOpen;
  if (p3SumFilterOpen) p3SumDraftF = p3SumCloneF(p3SumApplied);
  renderP3SumFilterPop();
}
function setP3SumFilterCat(c) { p3SumFilterCat = c; renderP3SumFilterPop(); }
function toggleP3SumFilterVal(cat, val) {
  const arr = p3SumDraftF[cat] || (p3SumDraftF[cat] = []);
  const idx = arr.indexOf(val);
  if (idx >= 0) arr.splice(idx, 1); else arr.push(val);
  fpSyncCounts('p3SumFilterPop', P3_SUM_CATS, p3SumDraftF);
}
function applyP3SumFilter() { p3SumApplied = p3SumCloneF(p3SumDraftF); p3SumFilterOpen = false; p3s2.page = 1; renderSummary(); }
function resetP3SumFilter() { P3_SUM_CATS.forEach(c => { p3SumDraftF[c] = []; p3SumApplied[c] = []; }); p3SumFilterOpen = false; p3s2.page = 1; renderSummary(); }
function removeP3SumApplied(cat, val) { p3SumApplied[cat] = (p3SumApplied[cat] || []).filter(v => v !== val); p3SumDraftF[cat] = p3SumApplied[cat].slice(); p3s2.page = 1; renderSummary(); }
function p3SumChipsHTML() { return fpChipsHTML({ cats: P3_SUM_CATS, applied: p3SumApplied, opts: p3SumFilterOpts, remove: 'removeP3SumApplied', clear: 'resetP3SumFilter' }); }
function renderP3SumFilterPop() {
  const pop = document.getElementById('p3SumFilterPop'); if (!pop) return;
  const btn = document.getElementById('p3SumFilterBtn'); if (btn) { btn.classList.toggle('open', p3SumFilterOpen); btn.setAttribute('aria-expanded', p3SumFilterOpen); }
  pop.classList.toggle('open', p3SumFilterOpen);
  if (!p3SumFilterOpen) { pop.innerHTML = ''; return; }
  pop.innerHTML = fpPopHTML({
    cats: P3_SUM_CATS, cat: p3SumFilterCat, draft: p3SumDraftF, opts: p3SumFilterOpts,
    fn: { cat: 'setP3SumFilterCat', toggle: 'toggleP3SumFilterVal', apply: 'applyP3SumFilter', reset: 'resetP3SumFilter' }
  });
}

/* Segmented modal section — shared .fsec card (grey header bar + body), as in the item form */
function p3Sec(title, body, meta) {
  return '<section class="fsec"><div class="fsec-h"><div class="fsec-head-txt"><div class="fsec-t">' + title + '</div></div>' +
    (meta ? '<div class="fsec-acts p3-sec-meta">' + meta + '</div>' : '') + '</div><div class="fsec-b">' + body + '</div></section>';
}
/* Summary hint strip: the search rule on the left, the user's register scope on the right */
function p3SumHint(scope) {
  return '<div class="p3-hint">' +
    '<span class="p3-hint-ic">' + ic('search', 16) + '</span>' +
    '<div class="p3-hint-txt"><b>Search before you request</b><span>If the item already has a code, reuse it. Only codes already created in their site\'s BC appear here.</span></div>' +
    '<div class="p3-hint-scope">' + scope + '</div></div>';
}
function p3OpenMyBCs() {
  const mine = p3MyBCs() || P3_ENTITIES.filter(e => e.conn === 'connected').map(e => e.code);
  const isSite = m => P3_SITES.some(x => x.code === m);
  const legal = m => isSite(m) ? p3SiteCompany(m) : ((p3EntityOf(m) || {}).company || '');
  const sites = mine.filter(isSite), ents = mine.filter(m => !isSite(m));
  const group = (title, arr) => arr.length ? p3Sec(title, '<ul class="p3-reg-rows">' +
    arr.map(m => '<li><div><b>' + esc(m) + '</b><span class="lg">' + esc(legal(m)) + '</span></div></li>').join('') + '</ul>', '<span class="p3-tnum">' + arr.length + '</span>') : '';
  openModal('<div class="modal wide"><div class="modal-head">' + mhIc('database') + '<div><div class="mt">You can register item codes into ' + mine.length + ' BC' + (mine.length > 1 ? 's' : '') + '</div></div><button type="button" class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body p3-msecs">' + group('Sites', sites) + group('Entities', ents) + '</div>' +
    '<div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Close</button></div></div>');
}
function p3BatchStrip() {
  const bt = p3s2.batch; if (!bt) return '';
  const pl = (n, w) => n + ' ' + w + (n !== 1 ? 's' : '');
  if (bt.done < bt.total) {
    return '<div class="p3-prog" id="p3BatchStrip" role="status"><div class="p3-prog-t">' + ic('refresh', 14) +
      '<span><b>Sending ' + pl(bt.total, 'registration') + ' to ' + pl(bt.bcs, 'BC') + '</b> · ' + bt.done + ' of ' + bt.total + ' done</span>' +
      '<span class="p3-spacer"></span><button type="button" class="lnk" onclick="go(\'registrations\')">Open Entity registrations</button></div>' +
      '<div class="bar"><i style="width:' + Math.round(100 * bt.done / bt.total) + '%"></i></div></div>';
  }
  const parts = [[bt.res.ok, 'in sync'], [bt.res.partial, 'with fields skipped'], [bt.res.conflict, 'code conflict'], [bt.res.fail, 'failed']].filter(([k]) => k).map(([k, l]) => k + ' ' + l).join(' · ');
  return '<div class="p3-prog done" id="p3BatchStrip" role="status"><div class="p3-prog-t">' + ic('check', 14) +
    '<span><b>' + pl(bt.total, 'registration') + ' finished</b>' + (parts ? ' · ' + parts : '') + '</span>' +
    '<span class="p3-spacer"></span><button type="button" class="lnk" onclick="go(\'registrations\')">Open Entity registrations</button>' +
    '<button type="button" class="icon-btn" id="p3BatchX" aria-label="Close" title="Close">' + ic('x', 14) + '</button></div></div>';
}

function renderSummary() {
  if (typeof p3v5RouteSummary === 'function' && p3v5RouteSummary()) return;
  const canReg = hasPerm('registerItemCodes');
  const mine = canReg ? (p3MyBCs() || P3_ENTITIES.filter(e => e.conn === 'connected').map(e => e.code)) : [];
  const canRegister = canReg && mine.length > 0;
  const noBC = canReg && !mine.length;
  const canView = hasPerm('viewItemCodeDetails');

  const fCount = p3SumFilterCount(p3SumApplied);
  const active = !!(p3s2.q.trim() || fCount || p3s2.notIn);
  const catMatch = (i, selCats) => {
    if (!selCats.length) return true;
    if (i.seriesCat && selCats.includes(i.seriesCat)) return true;
    const grp = p3SumGroupOf(i.code);
    const cats = typeof seriesCatsFor === 'function' ? (seriesCatsFor(grp) || []) : [];
    const txt = (i.cat + ' ' + i.d1 + ' ' + i.d2).toLowerCase();
    return selCats.some(cid => {
      const c = cats.find(x => x.id === cid);
      return c && (txt.includes(c.label.toLowerCase()) || (cid === '1-elec' && /elect/i.test(txt)) || (cid === '1-std' && grp === 'Raw materials' && !/elect/i.test(txt)));
    });
  };
  let list = P3_ITEMS.filter(i => {
    if (p3s2.q && !(i.code + i.d1 + i.d2 + i.cat + i.site + i.req).toLowerCase().includes(p3s2.q.toLowerCase())) return false;
    if (canRegister && p3s2.notIn && (i.site === p3s2.notIn || p3HeldIn(i.code).some(r => r.to === p3s2.notIn))) return false;
    if (p3SumApplied.Type.length && !p3SumApplied.Type.includes(p3SumGroupOf(i.code))) return false;
    if (!catMatch(i, p3SumApplied['Series Category'])) return false;
    if (p3SumApplied.Site.length && !p3SumApplied.Site.includes(i.site)) return false;
    if (p3SumApplied.Sellable.length && !p3SumApplied.Sellable.includes(p3SumSellableOf(i) ? 'yes' : 'no')) return false;
    if (p3SumApplied.Requestor.length && !p3SumApplied.Requestor.includes(i.req)) return false;
    return true;
  });
  const holds = (code, m) => (P3_ITEMS.find(i => i.code === code) || {}).site === m || p3HeldIn(code).some(r => r.to === m);
  const inAll = code => mine.every(m => holds(code, m));
  const pages = Math.max(1, Math.ceil(list.length / p3s2.per));
  if (p3s2.page > pages) p3s2.page = pages;
  const pageRows = list.slice((p3s2.page - 1) * p3s2.per, p3s2.page * p3s2.per);
  const showTick = canRegister && p3SumSelMode;
  const selectable = showTick ? pageRows.filter(i => !inAll(i.code)) : [];
  const pageSel = selectable.filter(i => p3s2.sel.has(i.code)).length;
  const allOn = selectable.length > 0 && pageSel === selectable.length;

  const rows = pageRows.map(i => {
    const n = p3HeldIn(i.code).length;
    const disabled = inAll(i.code);
    const on = showTick && p3s2.sel.has(i.code);
    const reg = '<div class="p3-flags"><span class="p3-flag owner" title="First created in ' + esc(i.site) + '">' + esc(i.site) + '</span>' +
      (n ? '<button type="button" class="p3-flag p3-more-btn" data-p3reg="' + esc(i.code) + '" onclick="event.stopPropagation()">' + ic('building', 12) + ' +' + n + ' more</button>' : '') + '</div>';
    const codeCell = copyableHTML(canView
      ? '<button type="button" class="p3-code-link" data-p3view="' + esc(i.code) + '" onclick="event.stopPropagation()">' + esc(i.code) + '</button>'
      : esc(i.code), i.code, 'item code');
    const rowAttrs = showTick && !disabled
      ? ' class="clickable' + (on ? ' picked' : '') + '" data-p3sumrow="' + esc(i.code) + '"'
      : (!showTick && canView ? ' class="clickable" data-p3viewrow="' + esc(i.code) + '" title="View details of ' + esc(i.code) + '"' : ' class="' + (on ? 'picked' : '') + '"');
    return '<tr' + rowAttrs + '>' +
      (showTick ? '<td class="p3-tick"><input type="checkbox" data-p3s="' + esc(i.code) + '"' + (on ? ' checked' : '') + (disabled ? ' disabled' : '') + ' onclick="event.stopPropagation()" aria-label="Select ' + esc(i.code) + '"></td>' : '') +
      '<td class="mono p3-col-code" data-label="Item code">' + codeCell + '</td>' +
      '<td class="' + (i.cat ? '' : 'p3-null') + '" data-label="Item category code">' + esc(i.cat || '—') + '</td>' +
      '<td class="wrap-cell" data-label="SKU description 1">' + esc(i.d1) + '</td>' +
      '<td class="wrap-cell" data-label="Description 2">' + esc(i.d2) + '</td>' +
      '<td data-label="Base UOM">' + esc(i.uom) + '</td><td class="p3-null" data-label="Purchase UOM">—</td><td class="p3-null" data-label="Sales UOM">—</td>' +
      '<td class="wrap-cell" data-label="Requestor">' + esc(i.req) + '</td><td data-label="Registered in">' + reg + '</td></tr>';
  }).join('');

  const banner = (canRegister && p3SumSelMode) ? '' : p3SumHint(canRegister
    ? '<span class="p3-hint-lbl">You can register into</span><button type="button" class="btn btn-sm" id="p3MyBCs">' + ic('building', 14) + mine.length + ' BC' + (mine.length > 1 ? 's' : '') + '</button>'
    : noBC ? '<span class="badge b-wait">No BC assigned</span><span class="p3-hint-lbl">A System Admin must add you as a site or entity admin in BC Connections before you can register codes.</span>'
      : '<span class="badge b-draft">View only</span><span class="p3-hint-lbl">You can search codes and see where each one is registered.</span>');
  const strip = p3BatchStrip();
  const cols = showTick ? 10 : 9;
  const colGroup = '<colgroup>' +
    (showTick ? '<col style="width:44px">' : '') +
    '<col style="width:155px"><col style="width:11%"><col><col style="width:11%">' +
    '<col style="width:8%"><col style="width:9%"><col style="width:8%"><col style="width:11%"><col style="width:120px">' +
    '</colgroup>';
  if (typeof p3SyncRegisterCTA === 'function') p3SyncRegisterCTA(canRegister && !p3SumSelMode);
  setView('<div class="reg p3-sum">' +
    '<div class="reg-tools" role="toolbar" aria-label="Item code tools">' +
    '<div class="fb-search"><span class="fb-ic">' + ic('search', 15) + '</span>' +
    '<input type="text" id="p3q" aria-label="Search item codes" placeholder="Search code, description, requestor…" value="' + esc(p3s2.q) + '">' +
    (p3s2.q ? '<button type="button" class="fb-clear-x" id="p3qX" aria-label="Clear search" title="Clear search">' + ic('x', 14) + '</button>' : '') + '</div>' +
    (typeof p3SumTabsHTML === 'function' ? p3SumTabsHTML('icms') : '') +
    '<div style="position:relative">' +
    fpBtnHTML({ id: 'p3SumFilterBtn', count: fCount, onclick: 'toggleP3SumFilter()', label: 'Filter item codes' }) +
    '<div id="p3SumFilterPop" class="fp-pop" role="dialog" onclick="event.stopPropagation()" aria-label="Filters"></div>' +
    '</div>' +
    '<div class="sp"></div>' +
    (canRegister ? '<select class="fb-sel" id="p3fNotIn" aria-label="Show"><option value="">All item codes</option>' + mine.map(m => '<option value="' + esc(m) + '"' + (p3s2.notIn === m ? ' selected' : '') + '>Not yet in ' + esc(m) + '</option>').join('') + '</select>' : '') +
    '</div>' +
    '<div id="p3SumChips" class="fp-chips-slot">' + p3SumChipsHTML() + '</div>' +
    (canRegister && p3SumSelMode ? '<div id="p3SumSelBar" class="fp-chips-slot">' + p3SumSelBarHTML(mine) + '</div>' : '') +
    (strip ? '<div class="p3-sum-strip">' + strip + '</div>' : '') +
    banner +
    '<div class="p3-sum-card"><div class="reg-frame">' +
    '<div class="p3-sum-head"><table class="reg-table p3-sum-tbl' + (showTick ? ' has-tick selecting' : '') + '">' + colGroup + '<thead><tr>' +
    (showTick ? '<th class="p3-tick"><input type="checkbox" id="p3SelAll"' + (allOn ? ' checked' : '') + (selectable.length ? '' : ' disabled') + ' aria-label="Select all"></th>' : '') +
    '<th class="p3-col-code">Item code</th><th>Item category code</th><th>SKU description 1</th><th>Description 2</th><th>Base UOM</th><th>Purchase UOM</th><th>Sales UOM</th><th>Requestor</th><th>Registered in</th>' +
    '</tr></thead></table></div>' +
    '<div class="p3-sum-body"><table class="reg-table p3-sum-tbl' + (showTick ? ' has-tick selecting' : '') + '">' + colGroup + '<tbody>' +
    (rows || '<tr><td colspan="' + cols + '"><div class="empty">No item code matches. Clear the search or filter to see all codes.</div></td></tr>') +
    '</tbody></table></div></div>' +
    '<div class="reg-foot">' + regFootHTML({ total: list.length, page: p3s2.page, per: p3s2.per, sizes: [10, 20, 50], unit: 'item code', pageVar: 'p3s2.page', perVar: 'p3s2.per', render: 'renderSummary()' }) + '</div>' + '</div>' +
    '</div>', true);

  const qEl = document.getElementById('p3q');
  if (qEl) qEl.oninput = p3KeepFocus('p3q', v => { p3s2.q = v; p3s2.page = 1; }, renderSummary);
  const sumBody = document.querySelector('.p3-sum-body');
  const sumHead = document.querySelector('.p3-sum-head');
  if (sumBody) {
    let hideT = null;
    sumBody.addEventListener('scroll', () => {
      if (sumHead) sumHead.scrollLeft = sumBody.scrollLeft;
      sumBody.classList.add('is-scrolling');
      clearTimeout(hideT);
      hideT = setTimeout(() => sumBody.classList.remove('is-scrolling'), 900);
    }, { passive: true });
  }
  const fNotIn = document.getElementById('p3fNotIn');
  if (fNotIn) fNotIn.onchange = e => { p3s2.notIn = e.target.value; p3s2.page = 1; renderSummary(); };
  renderP3SumFilterPop();
  document.querySelectorAll('[data-p3view]').forEach(b => b.onclick = () => p3OpenItemDetails(b.dataset.p3view));
  document.querySelectorAll('[data-p3viewrow]').forEach(tr => tr.onclick = () => p3OpenItemDetails(tr.dataset.p3viewrow));
  document.querySelectorAll('[data-p3reg]').forEach(b => b.onclick = () => p3OpenRegisteredIn(b.dataset.p3reg));
  document.querySelectorAll('[data-p3s]').forEach(cb => cb.onchange = () => { if (cb.checked) p3s2.sel.add(cb.dataset.p3s); else p3s2.sel.delete(cb.dataset.p3s); p3SumSyncSelUI(mine); });
  document.querySelectorAll('[data-p3sumrow]').forEach(tr => tr.onclick = () => { const c = tr.dataset.p3sumrow; if (p3s2.sel.has(c)) p3s2.sel.delete(c); else p3s2.sel.add(c); p3SumSyncSelUI(mine); });
  const selAll = document.getElementById('p3SelAll');
  if (selAll) {
    selAll.indeterminate = pageSel > 0 && pageSel < selectable.length;
    selAll.onchange = e => { document.querySelectorAll('[data-p3s]:not(:disabled)').forEach(cb => { if (e.target.checked) p3s2.sel.add(cb.dataset.p3s); else p3s2.sel.delete(cb.dataset.p3s); }); p3SumSyncSelUI(mine); };
  }
  const cancelSel = document.getElementById('p3CancelSel');
  if (cancelSel) cancelSel.onclick = p3SumCancelSelect;
  const bx = document.getElementById('p3BatchX');
  if (bx) bx.onclick = () => { p3s2.batch = null; renderSummary(); };
  const takeGo = document.getElementById('p3TakeGo');
  if (takeGo) takeGo.onclick = () => {
    p3tk.targets = new Set(mine.length === 1 ? mine : [...p3tk.targets].filter(m => mine.includes(m)));
    p3tk.open = false; p3tk.q = ''; p3tk.row = null;
    p3OpenTakeDialog(mine);
  };
  const myBC = document.getElementById('p3MyBCs');
  if (myBC) myBC.onclick = p3OpenMyBCs;
  const qX = document.getElementById('p3qX');
  if (qX) qX.onclick = () => { p3s2.q = ''; p3s2.page = 1; renderSummary(); };
  if (typeof p3BindSumTabs === 'function') p3BindSumTabs();
}

function p3OpenRegisteredIn(code) {
  const it = P3_ITEMS.find(i => i.code === code); if (!it) return;
  const rows = p3HeldIn(code).map(r => {
    const isSite = P3_SITES.some(x => x.code === r.to), e = p3EntityOf(r.to) || {};
    return { name: r.to, legal: isSite ? p3SiteCompany(r.to) : (e.company || ''), at: r.at.split(',')[0], site: isSite };
  }).sort((x, y) => (y.site === true) - (x.site === true) || x.name.localeCompare(y.name));
  const nSites = rows.filter(t => t.site).length, nEnt = rows.length - nSites;
  const count = [nSites ? nSites + ' site' + (nSites > 1 ? 's' : '') : '', nEnt ? nEnt + ' entit' + (nEnt > 1 ? 'ies' : 'y') : ''].filter(Boolean).join(' · ');
  openModal('<div class="modal wide"><div class="modal-head">' + mhIc('layers') + '<div><div class="mt">Registered in ' + (rows.length + 1) + ' BCs</div><div class="ms"><span class="p3-mono">' + esc(code) + '</span> · ' + esc(it.d1) + '</div></div><button type="button" class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body p3-msecs">' +
    p3Sec('First created in', '<div class="p3-reg-site"><div><b>' + esc(it.site) + '</b><span>' + esc(p3SiteCompany(it.site)) + '</span></div><span class="p3-tnum" style="font-size:var(--fs-help);color:var(--fg-3)">' + (P3_FIRST_CREATED[code] || '—') + '</span></div>', 'Site chosen on the request form') +
    p3Sec('Also registered in', (rows.length ? '<ul class="p3-reg-rows">' + rows.map(t => '<li><div><b>' + esc(t.name) + (t.site ? ' <span class="p3-flag owner">Site</span>' : '') + '</b><span class="lg">' + esc(t.legal) + '</span></div><span class="p3-tnum" style="font-size:var(--fs-help);color:var(--fg-3)">' + esc(t.at) + '</span></li>').join('') + '</ul>' : '<p class="p3-help">This code is only in its first site\'s BC.</p>'), '<span class="p3-tnum">' + (count || 'None yet') + '</span>') +
    '</div>' +
    '<div class="modal-foot">' + (canAccessPage('registrations') ? '<button type="button" class="btn btn-sm" onclick="closeModal();go(\'registrations\')">Open Entity registrations</button>' : '<button type="button" class="btn" onclick="closeModal()">Close</button>') + '</div></div>');
}

function p3IcdSections(it) {
  const ser = (/^2/.test(it.code) || /^22/.test(it.code)) ? 2 : 1;
  const isSoftware = ser === 1;
  return [
    ['Item', [['Series category', ser === 1 ? 'Raw Materials' : 'Finished Goods'], ['SKU description 1', it.d1], ['Description 2', it.d2], ['PIC / No. 2 in BC', ''], ['EXT-TEXT 1 / Vendor Item No. (BC Remarks from Purchaser)', ''], ['EXT-TEXT 2', ''], ['EXT-TEXT 3', ''], ['EXT-TEXT 4', ''], ['EXT-TEXT 5', ''], ['Type', ''], ['Base Unit of Measure', it.uom], ['Conversion of UOM', ''], ['Item Category Code', it.cat], ['Item Status', 'ACTIVE'], ['Buy Free Stock', 'Yes'], ['Product Type', isSoftware ? 'SOFTWARE' : 'HARDWARE'], ['Product Class', 'AC2-D']]],
    ['BC classification (dimensions)', [['Business Unit', 'Medical'], ['Product Category', 'AIRSHOWER'], ['Product Family', ''], ['Product Source', 'EM - STANDARD']]],
    ['Inventory', [['Net Weight (kg)', ''], ['Gross Weight (kg)', ''], ['Shipping Volume (m³)', ''], ['Shipping Dimension (WxDxH mm)', '']]],
    ['Costs & posting', [['Costing Method', ''], ['Original Purchase Price', ''], ['Standard Cost (SGD)', ''], ['Gen. Prod. Posting Group', ''], ['VAT Prod. Posting Group', ''], ['Inventory Posting Group', isSoftware ? 'SOFTWARE' : '']]],
    ['Prices & sales', [['Sales Unit of Measure', it.uom]]],
    ['Replenishment', [['Replenishment System', ''], ['Lead Time Calculation (Weeks)', '5'], ['Vendor No.', ''], ['Purch. Unit of Measure', '']]],
    ['Planning', [['Safety Lead Time (Weeks)', ''], ['ROP (BC: Reorder Point)', ''], ['Minimum Order Quantity', ''], ['Order Multiple', '']]]
  ];
}

function p3ReqNoFor(code) {
  const ix = P3_ITEMS.findIndex(i => i.code === code);
  if (ix === 0) return 'ICR-2026-0501';
  return 'ICR-2026-' + String(501 - Math.max(0, ix)).padStart(4, '0');
}

function p3OpenItemDetails(code) {
  const it = P3_ITEMS.find(i => i.code === code); if (!it) return;
  const ser = (/^2/.test(it.code) || /^22/.test(it.code)) ? 2 : 1;
  const seriesLabel = ser === 1 ? 'Raw Materials, Semi FG, and OEM/Trading Accessories, Software/Firmware' : 'Finished Goods, OEM/Trading Equipment, Consumables';
  const d = v => (v == null || v === '' ? '<span class="p3-null">—</span>' : esc(v));
  const sec = (title, fields) => p3Sec(esc(title), '<dl class="p3-icd-grid">' + fields.map(([k, v]) => '<div><dt>' + esc(k) + '</dt><dd>' + d(v) + '</dd></div>').join('') + '</dl>');
  openModal('<div class="modal wide" style="max-width:820px"><div class="modal-head">' + mhIc('barcode') + '<div><div class="mt">Item Code Details</div><div class="ms" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px"><span class="p3-flag code">' + copyableHTML(esc(code), code, 'item code') + '</span><span class="p3-flag owner">' + esc(seriesLabel) + '</span></div></div><button type="button" class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body p3-msecs" style="max-height:68vh;overflow-y:auto">' +
    p3Sec('Request', '<dl class="p3-icd-grid"><div><dt>Request</dt><dd>' + copyableHTML(esc(p3ReqNoFor(code)), p3ReqNoFor(code), 'request no.') + '</dd></div><div><dt>Status</dt><dd>' + p3Pill('created') + '</dd></div><div><dt>Site</dt><dd>' + esc(it.site) + '</dd></div><div><dt>Entity</dt><dd>' + (P3_SITE_ENTITY_ID[it.site] || '—') + '</dd></div><div><dt>Requestor</dt><dd>' + esc(it.req) + '</dd></div><div><dt>Request date</dt><dd>' + (P3_FIRST_CREATED[code] || '02 Dec 2026') + '</dd></div></dl>') +
    p3IcdSections(it).map(([t, f]) => sec(t, f)).join('') +
    '</div><div class="modal-foot"><button type="button" class="btn btn-primary" onclick="p3OpenRequestFromItem(\'' + esc(code) + '\')">Open Request ' + ic('arrowupright', 14) + '</button></div></div>');
}

function p3OpenRequestFromItem(code) {
  closeModal();
  const qi = typeof QUEUE !== 'undefined' ? QUEUE.findIndex(q => (q.lines || []).some(l => l.code === code)) : -1;
  if (qi >= 0 && typeof review === 'function') { review(qi, 'summary'); return; }
  const it = P3_ITEMS.find(i => i.code === code); if (!it) return;
  const ser = (/^2/.test(it.code) || /^22/.test(it.code)) ? 2 : 1;
  const group = ser === 1 ? 'Raw materials' : 'Finished goods';
  const reqNo = p3ReqNoFor(code);
  const reqDate = P3_FIRST_CREATED[code] || '02 Dec 2026';
  const email = it.req.toLowerCase().replace(/[^a-z]+/g, '.') + '@escolifesciences.com';
  const r = {
    no: reqNo,
    site: it.site,
    requestor: it.req,
    email,
    due: '—',
    entity: p3SiteCompany(it.site) || it.site,
    types: [group],
    requested: reqDate,
    status: 'issued',
    header: { ref: reqNo, remarks: 'Created in ' + it.site + ' Business Central.' },
    hierarchy: [],
    lines: [{
      type: group,
      title: it.d1,
      cat: it.cat || '—',
      code: it.code,
      filled: true,
      vals: {
        'SKU description 1': it.d1,
        'Description 2': it.d2 || '',
        'Base unit of measure': it.uom || '',
        'Item status': 'ACTIVE',
        'Buy free stock': 'Yes',
        'Product type': ser === 1 ? 'SOFTWARE' : 'HARDWARE',
        'Product class': 'AC2-D',
        'Business unit': 'Medical',
        'Product category': 'AIRSHOWER',
        'Product source': 'EM - STANDARD',
        'Lead time calculation (Weeks)': '5'
      }
    }],
    comments: [],
    activity: [
      { t: 'Create in BC', m: reqDate + ' · ' + it.req, s: 'Item code ' + it.code + ' created in ' + it.site + ' Business Central' },
      { t: 'Code Generated', m: reqDate + ' · System', s: 'Item code ' + it.code + ' generated' }
    ]
  };
  try { sessionStorage.setItem('icms.subview', JSON.stringify({ fn: 'p3OpenRequestFromItem', code })); } catch (e) { }
  CUR_REQ = r;
  detailTab = group;
  ITEM_VIEW_TAB = 'item';
  ITEM_VIEW_QI = null;
  if (typeof detailTopbar === 'function') detailTopbar(r, 'summary');
  else {
    const pt = document.getElementById('pageTitle');
    if (pt) pt.innerHTML = '<button type="button" class="btn btn-sm" onclick="go(\'summary\')">' + ic('aleft', 15) + ' Back</button>';
  }
  const qCommentsList = '<div style="font-size:12.5px;color:var(--fg-2)">No comments yet — start the conversation below.</div>';
  const tbBtn = 'width:32px;height:32px;padding:0;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--border);border-radius:var(--radius-control,8px);background:var(--bg);color:var(--fg-2);cursor:pointer;font-family:var(--font);font-size:14px;line-height:1';
  const tbSep = '<span style="width:1px;height:20px;background:var(--border);margin:0 4px"></span>';
  const qCommentsCard = '<section class="block"><header class="block-h"><div class="block-t"><h3>Comments</h3></div></header><div class="block-b">' +
    '<div id="commentsBox" style="font-size:var(--fs-sub);color:var(--fg-2);margin-bottom:14px">' + qCommentsList + '</div>' +
    '<div style="border:1px solid var(--border-input);border-radius:var(--radius-card,12px);overflow:hidden;background:var(--bg)">' +
    '<div style="display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid var(--border);background:var(--bg)">' +
    '<button type="button" style="' + tbBtn + '" title="Bold" onclick="qFmt(\'b\')">B</button>' +
    '<button type="button" style="' + tbBtn + ';font-style:italic;font-family:serif" title="Italic" onclick="qFmt(\'i\')">I</button>' +
    '<button type="button" style="' + tbBtn + '" title="Bullet list" onclick="qFmt(\'ul\')">' + ic('list', 15) + '</button>' +
    '<button type="button" style="' + tbBtn + '" title="Numbered list" onclick="qFmt(\'ol\')">' + ic('olist', 15) + '</button>' +
    tbSep +
    '<button type="button" style="' + tbBtn + '" title="Clear formatting" onclick="qFmt(\'clear\')">' + ic('eraser', 15) + '</button>' +
    tbSep +
    '<button type="button" style="' + tbBtn + '" title="Attach file">' + ic('paperclip', 15) + '</button>' +
    '</div>' +
    '<textarea id="newComment" rows="4" placeholder="Write a comment or type @ to tag someone" oninput="qCommentSync()" style="display:block;width:100%;box-sizing:border-box;border:0;outline:none;background:transparent;resize:none;font-family:var(--font);font-size:var(--fs-body);color:var(--fg);padding:14px;min-height:110px"></textarea>' +
    '</div>' +
    '<div style="display:flex;justify-content:flex-end;margin-top:12px"><button type="button" id="qAddCommentBtn" class="btn btn-primary" disabled onclick="sendComment()">Add Comment</button></div>' +
    '</div></section>';
  setView(detailHeaderHTML(r) +
    '<div style="margin-bottom:18px">' + itemDetailCard() + '</div>' +
    '<div style="margin-bottom:18px">' + qCommentsCard + '</div>' +
    '<div style="margin-top:18px">' + activityLogCard(r.activity) + '</div>');
  renderItemDetail();
}

function p3TakePlan() {
  const codes = [...p3s2.sel].map(c => P3_ITEMS.find(i => i.code === c)).filter(Boolean);
  const tg = [...p3tk.targets];
  const rows = codes.map(it => {
    const clean = [], skipped = [], already = [], skipRows = [], linked = [], conflict = [];
    tg.forEach(b => {
      if (it.site === b || p3HeldIn(it.code).some(r => r.to === b)) { already.push(b); return; }
      const found = p3BcLookup(it, b);
      if (found) { if (found.same) linked.push(b); else conflict.push({ bc: b, desc: found.desc }); return; }
      const sk = p3SkippedFields(it, b);
      if (sk.length) { skipped.push(b); sk.forEach(x => skipRows.push({ ...x, bc: b })); } else clean.push(b);
    });
    return { it, nw: clean.length + skipped.length, clean, skipped, already, skipRows, linked, conflict };
  });
  const sum = f => rows.reduce((a, r) => a + f(r), 0);
  return { rows, tg, nw: sum(r => r.nw), linked: sum(r => r.linked.length), conflict: sum(r => r.conflict.length), skipped: sum(r => r.skipRows.length), already: sum(r => r.already.length) };
}

function p3OpenTakeDialog(mine, onlyPicker) {
  mine = mine || (p3MyBCs() || P3_ENTITIES.filter(e => e.conn === 'connected').map(e => e.code));
  const P = p3TakePlan(), n = p3s2.sel.size;
  const sel = [...p3tk.targets], codes = [...p3s2.sel];
  const shown = mine.filter(m => !p3tk.q || (m + ' ' + ((p3EntityOf(m) || {}).company || '')).toLowerCase().includes(p3tk.q.toLowerCase()));
  const usable = mine.filter(m => (p3EntityOf(m) || {}).conn === 'connected');
  const allOn = usable.length && usable.every(m => p3tk.targets.has(m));
  const tags = sel.slice(0, 3).map(m => '<span class="p3-flag sel p3-flag-rm"><span>' + esc(m) + '</span><span class="p3-flag-x" role="button" tabindex="0" data-p3rm="' + esc(m) + '" aria-label="Remove ' + esc(m) + '">' + ic('x', 12) + '</span></span>').join('') + (sel.length > 3 ? '<span class="p3-flag">+' + (sel.length - 3) + '</span>' : '');
  const pickerInner = '<label>Register in <span class="req">*</span></label>' +
    '<button type="button" class="p3-msel' + (p3tk.open ? ' focus' : '') + '" id="p3PkBtn" style="width:100%" aria-expanded="' + p3tk.open + '"><span class="tags">' + (tags || '<span class="ph">Choose one or more BCs</span>') + '</span><span class="cnt">' + sel.length + ' of ' + mine.length + ' selected</span>' + ic(p3tk.open ? 'chevup' : 'chev', 16) + '</button>' +
    (p3tk.open ? '<div class="p3-drop"><div class="p3-dsearch">' + ic('search', 16) + '<input id="p3PkQ" type="search" placeholder="Search entity or legal company…" value="' + esc(p3tk.q) + '"></div>' +
      (p3tk.q ? '' : '<label class="p3-drow head"><input type="checkbox" id="p3PkAll"' + (allOn ? ' checked' : '') + '><b>Select all</b><span class="dmeta">' + sel.length + ' selected</span></label>') +
      '<div class="p3-dlist">' + (shown.map(m => {
        const e = p3EntityOf(m) || {}, off = e.conn !== 'connected';
        const hasAll = codes.length && codes.every(c => (P3_ITEMS.find(i => i.code === c) || {}).site === m || p3HeldIn(c).some(r => r.to === m));
        return '<label class="p3-drow' + (off ? ' off' : '') + '"><input type="checkbox" data-p3pk="' + esc(m) + '"' + (p3tk.targets.has(m) ? ' checked' : '') + (off ? ' disabled' : '') + '><span class="nm"><b>' + esc(m) + '</b><small>' + esc(e.company || '') + '</small></span><span class="dmeta' + (off ? ' err' : '') + '">' + (off ? "Can't connect right now" : hasAll ? (codes.length === 1 ? 'Already has this code' : 'Already has all ' + codes.length + ' codes') : '') + '</span></label>';
      }).join('') || '<div class="p3-drow">No entity matches.</div>') + '</div></div>' : '');

  const ov = document.getElementById('overlay');
  const existingModal = ov && ov.classList.contains('open') ? document.getElementById('p3TakeModal') : null;
  if (onlyPicker === 'sync' && existingModal) {
    const tagsEl = document.querySelector('#p3PkBtn .tags');
    const cntEl = document.querySelector('#p3PkBtn .cnt');
    const allMeta = document.querySelector('#p3PkField .p3-drow.head .dmeta');
    const allCb = document.getElementById('p3PkAll');
    if (tagsEl) tagsEl.innerHTML = tags || '<span class="ph">Choose one or more BCs</span>';
    if (cntEl) cntEl.textContent = sel.length + ' of ' + mine.length + ' selected';
    if (allMeta) allMeta.textContent = sel.length + ' selected';
    if (allCb) {
      allCb.checked = !!allOn;
      allCb.indeterminate = sel.length > 0 && !allOn;
    }
    document.querySelectorAll('[data-p3pk]').forEach(cb => { cb.checked = p3tk.targets.has(cb.dataset.p3pk); });
  } else if (onlyPicker && existingModal) {
    const f = document.getElementById('p3PkField');
    if (f) f.innerHTML = pickerInner;
  }
  if (onlyPicker !== true) {
    const shownRows = P.rows.filter(r => r.nw || r.linked.length || r.conflict.length);
    if (p3tk.row === null && shownRows.length === 1) p3tk.row = shownRows[0].it.code;
    /* Before any BC is picked the plan area says what it is waiting for (SMS .trc-gate pattern):
       icon, title, one line of why, the steps with the current one marked, and a reassurance hint */
    const gate = (n, on, title, sub) => '<li class="p3-gate-s' + (on ? ' on' : '') + '"><span class="n">' + n + '</span><span><b>' + title + '</b><em>' + sub + '</em></span></li>';
    const body = !P.tg.length ? '<div class="p3-gate">' +
      '<div class="p3-gate-ic">' + ic('database', 26) + '</div>' +
      '<h3>The registration plan appears here</h3>' +
      '<p>Pick the BCs in <b>Register in</b> above. You then see what will be created in each BC, before anything is sent.</p>' +
      '<ol class="p3-gate-l">' +
      gate(1, true, 'Choose BCs', 'Pick one or more Business Centrals to register into') +
      gate(2, false, 'Review &amp; register', 'Available after Step 1 is complete') +
      '</ol>' +
      '<div class="p3-gate-hint">' + ic('info', 14) + 'Nothing is sent until you click Register.</div>' +
      '</div>' :
      '<div class="p3-take-facts">' +
      '<div tabindex="0" data-ftip="Not in BC yet; item will be created (arrives Blocked)"><b>' + P.nw + '</b><span>To create</span></div>' +
      '<div tabindex="0" data-ftip="same code and description already there, nothing sent"><b>' + P.linked + '</b><span>Link only</span></div>' +
      '<div tabindex="0" data-ftip="Created, but some fields not in BC list were skipped"><b class="' + (P.skipped ? 'warn' : '') + '">' + P.skipped + '</b><span>Skipped fields</span></div>' +
      '<div tabindex="0" data-ftip="BC uses this code for a different item, nothing sent"><b class="' + (P.conflict ? 'err' : '') + '">' + P.conflict + '</b><span>Code conflict</span></div>' +
      '<div tabindex="0" data-ftip="Already registered via ICMS or at its first site"><b class="mute">' + P.already + '</b><span>Already there</span></div>' +
      '</div>' +
      '<div class="p3-tbl-scroll"><table class="p3-tbl"><thead><tr><th>Item code</th><th>Description</th><th>Remark</th><th></th></tr></thead><tbody>' +
      shownRows.map(r => {
        const open = p3tk.row === r.it.code, skN = r.skipRows.length;
        const ps = [
          r.conflict.length ? p3Pill('conflict', r.conflict.length + ' code conflict') : '',
          skN ? p3Pill('partial', skN + ' field' + (skN > 1 ? 's' : '') + ' skipped') : '',
          r.linked.length ? p3Pill('none', r.linked.length + ' link only') : ''
        ].filter(Boolean);
        const grp = (cls, icon, title, count, inner) => '<section class="p3-tgrp ' + cls + '"><div class="p3-tgh">' + ic(icon, 14) + '<b>' + title + '</b><span class="gc">· ' + count + ' BC' + (count > 1 ? 's' : '') + '</span></div>' + inner + '</section>';
        const flags = xs => '<div class="p3-flags">' + xs.map(b => '<span class="p3-flag">' + esc(b) + '</span>').join('') + '</div>';
        return '<tr class="p3-trow"><td><span class="p3-tcode">' + esc(r.it.code) + '</span></td><td class="wrap-cell">' + esc(r.it.d1) + '</td>' +
          '<td>' + (ps.length ? '<div style="display:flex;flex-direction:column;gap:4px">' + ps.join('') + '</div>' : '<span class="p3-null">—</span>') + '</td>' +
          '<td style="text-align:right"><button type="button" class="p3-tchev" data-p3row="' + esc(r.it.code) + '" aria-expanded="' + open + '">' + ic(open ? 'chevup' : 'chev', 16) + '</button></td></tr>' +
          (open ? '<tr class="p3-tdet"><td colspan="4"><div class="p3-tgrp-list">' +
            (r.conflict.length ? grp('bad', 'xc', 'Code used by a different item, not sent', r.conflict.length, '<table class="p3-sk"><thead><tr><th>Entity / site</th><th>In that BC</th><th>In ICMS</th></tr></thead><tbody>' + r.conflict.map(c => '<tr><td>' + esc(c.bc) + '</td><td>' + esc(c.desc) + '</td><td>' + esc(r.it.d1) + '</td></tr>').join('') + '</tbody></table>') : '') +
            (r.skipped.length ? grp('w', 'alert', 'Created, fields skipped', r.skipped.length, '<table class="p3-sk"><thead><tr><th>Entity / site</th><th>Field</th><th>Value</th><th>Reason</th></tr></thead><tbody>' + r.skipRows.map(x => '<tr><td>' + esc(x.bc) + '</td><td>' + esc(x.field) + '</td><td class="p3-mono">' + esc(x.value) + '</td><td>' + esc(x.reason) + '</td></tr>').join('') + '</tbody></table>') : '') +
            (r.linked.length ? grp('ok', 'link', 'Already in BC, linked (nothing sent)', r.linked.length, flags(r.linked)) : '') +
            (r.clean.length ? grp('ok', 'check', 'Created with all fields', r.clean.length, flags(r.clean)) : '') +
            (r.already.length ? grp('', 'minuscircle', 'Already there, left out', r.already.length, flags(r.already)) : '') +
            '</div></td></tr>' : '');
      }).join('') + '</tbody></table></div>';

    const regN = P.nw + P.linked;
    const footHTML = '<div class="p3-take-fnote">' + ic('lock', 13) + '<div><span><b>Blocked</b> on arrival in each BC. Unblock them in BC after review.</span>' + (P.tg.length ? '<span>' + regN + ' registration' + (regN !== 1 ? 's' : '') + ' (' + n + ' code' + (n !== 1 ? 's' : '') + ' × ' + P.tg.length + ' BC' + (P.tg.length > 1 ? 's' : '') + ')</span>' : '') + '</div></div>' +
      '<div style="display:flex;gap:8px;flex-shrink:0"><button type="button" class="btn" onclick="closeModal()">Cancel</button>' +
      '<button type="button" class="btn btn-primary" id="p3TmGo"' + (regN ? '' : ' disabled') + '>' + (P.tg.length ? 'Register in ' + P.tg.length + ' BC' + (P.tg.length > 1 ? 's' : '') : 'Register') + '</button></div>';

    if (existingModal) {
      if (onlyPicker !== 'sync' && onlyPicker !== 'body') {
        const f = document.getElementById('p3PkField');
        if (f) f.innerHTML = pickerInner;
      }
      const bEl = document.getElementById('p3TakeBody');
      if (bEl) bEl.innerHTML = body;
      const ft = document.getElementById('p3TakeFoot');
      if (ft) ft.innerHTML = footHTML;
    } else {
      openModal('<div class="modal wide" id="p3TakeModal"><div class="modal-head">' + mhIc('database') + '<div class="mt">Register ' + n + ' item code' + (n > 1 ? 's' : '') + '</div><button type="button" class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
        '<div class="modal-body" style="max-height:66vh;overflow-y:auto;display:flex;flex-direction:column;gap:14px">' +
        '<div class="field" id="p3PkField" style="position:relative">' + pickerInner + '</div>' +
        '<div id="p3TakeBody">' + body + '</div></div>' +
        '<div class="modal-foot" id="p3TakeFoot" style="justify-content:space-between;gap:12px">' + footHTML + '</div></div>');
    }
  }

  document.getElementById('p3PkBtn').onclick = e => {
    const rm = e.target.closest('[data-p3rm]');
    if (rm) {
      e.stopPropagation();
      p3tk.targets.delete(rm.dataset.p3rm);
      p3OpenTakeDialog(mine, 'sync');
      return;
    }
    p3tk.open = !p3tk.open;
    p3OpenTakeDialog(mine, true);
  };
  document.getElementById('p3PkBtn').onkeydown = e => {
    const rm = e.target.closest('[data-p3rm]');
    if (rm && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      e.stopPropagation();
      p3tk.targets.delete(rm.dataset.p3rm);
      p3OpenTakeDialog(mine, 'sync');
    }
  };
  if (window._p3PkOutside) { document.removeEventListener('mousedown', window._p3PkOutside, true); window._p3PkOutside = null; }
  if (p3tk.open) {
    window._p3PkOutside = e => {
      const f = document.getElementById('p3PkField');
      if (!f) { document.removeEventListener('mousedown', window._p3PkOutside, true); window._p3PkOutside = null; return; }
      if (!f.contains(e.target)) {
        p3tk.open = false;
        document.removeEventListener('mousedown', window._p3PkOutside, true);
        window._p3PkOutside = null;
        p3OpenTakeDialog(mine, true);
      }
    };
    document.addEventListener('mousedown', window._p3PkOutside, true);
  }
  const pkQ = document.getElementById('p3PkQ');
  if (pkQ) pkQ.oninput = e => { p3tk.q = e.target.value; p3OpenTakeDialog(mine, true); const el = document.getElementById('p3PkQ'); if (el) { el.focus(); try { el.setSelectionRange(el.value.length, el.value.length); } catch (err) { } } };
  const pkAll = document.getElementById('p3PkAll');
  if (pkAll) pkAll.onchange = e => { usable.forEach(m => { if (e.target.checked) p3tk.targets.add(m); else p3tk.targets.delete(m); }); p3OpenTakeDialog(mine, 'sync'); };
  document.querySelectorAll('[data-p3pk]').forEach(cb => cb.onchange = () => { if (cb.checked) p3tk.targets.add(cb.dataset.p3pk); else p3tk.targets.delete(cb.dataset.p3pk); p3OpenTakeDialog(mine, 'sync'); });
  document.querySelectorAll('[data-p3row]').forEach(b => b.onclick = () => { p3tk.row = p3tk.row === b.dataset.p3row ? '' : b.dataset.p3row; p3OpenTakeDialog(mine, 'body'); });
  document.getElementById('p3TmGo').onclick = () => {
    const P2 = p3TakePlan(), me = (ROLE_INFO[ROLE] || {}).name || 'Admin';
    const batch = { total: 0, done: 0, bcs: P2.tg.length, res: { ok: 0, partial: 0, fail: 0, conflict: 0 }, pending: [] };
    const put = rec => {
      const old = P3_REGS.find(x => x.code === rec.code && x.to === rec.to && (x.st === 'fail' || x.st === 'conflict'));
      if (old) { Object.assign(old, rec, { events: [], origin: undefined, createdSkip: undefined }); return old; }
      P3_REGS.push(rec); return rec;
    };
    P2.rows.forEach(r => {
      r.linked.forEach(b => { put({ code: r.it.code, from: r.it.site, to: b, how: 'found', pic: me, at: p3Stamp(), st: 'ok', skip: [] }); batch.total++; batch.done++; batch.res.ok++; });
      r.conflict.forEach(c => { put({ code: r.it.code, from: r.it.site, to: c.bc, how: 'pull', pic: me, at: p3Stamp(), st: 'conflict', bcDesc: c.desc, skip: [] }); batch.total++; batch.done++; batch.res.conflict++; });
      [...r.clean, ...r.skipped].forEach(b => { batch.pending.push(put({ code: r.it.code, from: r.it.site, to: b, how: 'pull', pic: me, at: p3Stamp(), st: 'wait', skip: [] })); batch.total++; });
    });
    p3s2.sel.clear(); p3SumSelMode = false; p3tk.open = false; p3tk.row = ''; closeModal();
    p3s2.batch = batch;
    toast(batch.total + ' registration' + (batch.total > 1 ? 's' : '') + ' sending to ' + batch.bcs + ' BC' + (batch.bcs > 1 ? 's' : ''));
    renderSummary();
    p3RunBatch(batch);
  };
}

function p3RunBatch(bt) {
  const step = Math.max(1, Math.ceil(bt.pending.length / 6));
  const tick = () => {
    bt.pending.splice(0, step).forEach(r => {
      const it = P3_ITEMS.find(i => i.code === r.code);
      if (P3_FAIL_BC[r.to]) { r.st = 'fail'; r.why = P3_FAIL_BC[r.to]; bt.res.fail++; }
      else { r.skip = p3SkippedFields(it, r.to); r.st = r.skip.length ? 'partial' : 'ok'; bt.res[r.st]++; }
      bt.done++;
    });
    const el = document.getElementById('p3BatchStrip');
    if (el) { el.outerHTML = p3BatchStrip(); const bx = document.getElementById('p3BatchX'); if (bx) bx.onclick = () => { p3s2.batch = null; renderSummary(); }; }
    if (bt.pending.length) setTimeout(tick, 450);
  };
  setTimeout(tick, 700);
}

/* ════════ ENTITY REGISTRATIONS ════════ */
const p3s3 = { q: '', page: 1, per: 10 };
const P3_HOW = { push: 'By BC Admin', pull: 'By Entity Admin', found: 'Already in BC' };
let p3RegFilterOpen = false, p3RegFilterCat = 'Status';
let p3RegApplied = { Status: [], From: [], To: [], Method: [] };
let p3RegDraftF = { Status: [], From: [], To: [], Method: [] };
const P3_REG_CATS = ['Status', 'From', 'To', 'Method'];
function p3RegCloneF(f) { const o = {}; P3_REG_CATS.forEach(c => o[c] = (f[c] || []).slice()); return o; }
function p3RegFilterCount(f) { return P3_REG_CATS.reduce((n, c) => n + (f[c] ? f[c].length : 0), 0); }
function p3RegScope() {
  const mine = hasPerm('viewAllRegistrations') ? null : p3MyBCs();
  let scope = P3_REGS.slice().reverse();
  if (mine) scope = scope.filter(r => mine.includes(r.from) || mine.includes(r.to));
  return { mine, scope };
}
function p3RegFilterOpts(cat) {
  const { mine, scope } = p3RegScope();
  if (cat === 'Status') return [
    ['ok', 'Registered in BC', 'All fields sent and accepted by BC'],
    ['partial', 'Fields skipped', 'Created in BC, some fields were skipped'],
    ['fail', 'Failed', 'BC refused the item; nothing created'],
    ['conflict', 'Code conflict', 'BC uses this code for a different item'],
    ['wait', 'Sending', 'Sending to Business Central']
  ].filter(([k]) => scope.some(r => r.st === k) || (p3RegApplied.Status || []).includes(k));
  if (cat === 'From') return P3_SITES.map(s => [s.code, s.code, 'Site · ' + s.company]);
  if (cat === 'To') {
    const toOpts = mine ? [...new Set(scope.map(r => r.to))].sort() : [...P3_SITES.map(s => s.code), ...P3_ENTITIES.map(e => e.code).sort()];
    return toOpts.map(v => {
      const s = P3_SITES.find(x => x.code === v);
      if (s) return [v, v, 'Site · ' + s.company];
      const e = P3_ENTITIES.find(x => x.code === v);
      return [v, v, e ? e.country + ' · ' + e.company : 'Entity'];
    });
  }
  if (cat === 'Method') return [
    ['push', P3_HOW.push, 'Sent from Request Details by site BC Admin'],
    ['pull', P3_HOW.pull, 'Registered from Item Code Summary by Entity Admin'],
    ['found', P3_HOW.found, 'Already in that BC with matching description']
  ];
  return [];
}
function toggleP3RegFilter() {
  p3RegFilterOpen = !p3RegFilterOpen;
  if (p3RegFilterOpen) p3RegDraftF = p3RegCloneF(p3RegApplied);
  renderP3RegFilterPop();
}
function setP3RegFilterCat(c) { p3RegFilterCat = c; renderP3RegFilterPop(); }
function toggleP3RegFilterVal(cat, val) {
  const arr = p3RegDraftF[cat] || (p3RegDraftF[cat] = []);
  const idx = arr.indexOf(val);
  if (idx >= 0) arr.splice(idx, 1); else arr.push(val);
  fpSyncCounts('p3RegFilterPop', P3_REG_CATS, p3RegDraftF);
}
function applyP3RegFilter() { p3RegApplied = p3RegCloneF(p3RegDraftF); p3RegFilterOpen = false; p3s3.page = 1; renderRegistrations(); }
function resetP3RegFilter() { P3_REG_CATS.forEach(c => { p3RegDraftF[c] = []; p3RegApplied[c] = []; }); p3RegFilterOpen = false; p3s3.page = 1; renderRegistrations(); }
function removeP3RegApplied(cat, val) { p3RegApplied[cat] = (p3RegApplied[cat] || []).filter(v => v !== val); p3RegDraftF[cat] = p3RegApplied[cat].slice(); p3s3.page = 1; renderRegistrations(); }
function p3RegChipsHTML() { return fpChipsHTML({ cats: P3_REG_CATS, applied: p3RegApplied, opts: p3RegFilterOpts, remove: 'removeP3RegApplied', clear: 'resetP3RegFilter' }); }
function renderP3RegFilterPop() {
  const pop = document.getElementById('p3RegFilterPop'); if (!pop) return;
  const btn = document.getElementById('p3RegFilterBtn'); if (btn) { btn.classList.toggle('open', p3RegFilterOpen); btn.setAttribute('aria-expanded', p3RegFilterOpen); }
  pop.classList.toggle('open', p3RegFilterOpen);
  if (!p3RegFilterOpen) { pop.innerHTML = ''; return; }
  pop.innerHTML = fpPopHTML({
    cats: P3_REG_CATS, cat: p3RegFilterCat, draft: p3RegDraftF, opts: p3RegFilterOpts,
    fn: { cat: 'setP3RegFilterCat', toggle: 'toggleP3RegFilterVal', apply: 'applyP3RegFilter', reset: 'resetP3RegFilter' }
  });
}

function renderRegistrations() {
  const { mine, scope } = p3RegScope();
  let list = scope.filter(r => {
    if (p3RegApplied.Status.length && !p3RegApplied.Status.includes(r.st)) return false;
    if (p3RegApplied.From.length && !p3RegApplied.From.includes(r.from)) return false;
    if (p3RegApplied.To.length && !p3RegApplied.To.includes(r.to)) return false;
    if (p3RegApplied.Method.length && !p3RegApplied.Method.includes(r.how)) return false;
    if (p3s3.q && !(r.code + r.pic + r.to + r.from).toLowerCase().includes(p3s3.q.toLowerCase())) return false;
    return true;
  });
  const pages = Math.max(1, Math.ceil(list.length / p3s3.per));
  if (p3s3.page > pages) p3s3.page = pages;
  const rows = list.slice((p3s3.page - 1) * p3s3.per, p3s3.page * p3s3.per);
  const fCount = p3RegFilterCount(p3RegApplied);
  const canFields = hasPerm('viewFieldsSent');

  const colGroup = '<colgroup><col style="width:155px"><col><col style="width:20%"><col style="width:12%"><col style="width:14%"><col style="width:12%"><col style="width:84px"></colgroup>';

  setView('<div class="reg p3-sum">' +
    '<div class="reg-tools" role="toolbar" aria-label="Entity registrations tools">' +
    '<div class="fb-search"><span class="fb-ic">' + ic('search', 15) + '</span>' +
    '<input type="text" id="p3q3" aria-label="Search registrations" placeholder="Search item code, entity or PIC…" value="' + esc(p3s3.q) + '">' +
    (p3s3.q ? '<button type="button" class="fb-clear-x" id="p3q3X" aria-label="Clear search" title="Clear search">' + ic('x', 14) + '</button>' : '') + '</div>' +
    '<div style="position:relative">' +
    fpBtnHTML({ id: 'p3RegFilterBtn', count: fCount, onclick: 'toggleP3RegFilter()', label: 'Filter registrations' }) +
    '<div id="p3RegFilterPop" class="fp-pop" role="dialog" onclick="event.stopPropagation()" aria-label="Filters"></div>' +
    '</div>' +
    '<div class="sp"></div>' +
    '<button type="button" class="btn btn-md" id="p3ExportReg">' + ic('download', 14) + ' Export to Excel</button>' +
    '</div>' +
    '<div id="p3RegChips" class="fp-chips-slot">' + p3RegChipsHTML() + '</div>' +
    dashCameHTML('registrations') +
    '<div class="banner reg-banner"' + (dashCame('registrations') ? ' hidden' : '') + '>' + ic('info', 16) + '<div>Every item code registered in a Business Central other than the site it was first created in. ' +
    (mine && !mine.length ? 'You don\'t manage any BC yet, so there\'s nothing to show.' : mine ? 'Showing registrations from or into <b>' + mine.map(esc).join(', ') + '</b>.' : 'Showing all sites and entities.') + '</div></div>' +
    '<div class="p3-sum-card"><div class="reg-frame">' +
    '<div class="p3-sum-head"><table class="reg-table p3-sum-tbl p3-reg-tbl">' + colGroup + '<thead><tr><th class="p3-col-code">Item code</th><th>Description</th><th>From → To</th><th>Method</th><th>PIC</th><th>Status</th><th>History</th></tr></thead></table></div>' +
    '<div class="p3-sum-body"><table class="reg-table p3-sum-tbl p3-reg-tbl">' + colGroup + '<tbody>' +
    (rows.length ? rows.map(r => {
      const it = P3_ITEMS.find(i => i.code === r.code), ix = P3_REGS.indexOf(r);
      const canOpenFields = canFields && r.st !== 'fail' && r.st !== 'conflict';
      const codeHtml = copyableHTML(canOpenFields
        ? '<button type="button" class="p3-code-link" data-p3fields="' + ix + '">' + esc(r.code) + '</button>'
        : '<span class="p3-no">' + esc(r.code) + '</span>', r.code, 'item code');
      return '<tr' + (canOpenFields ? ' class="clickable" data-p3fieldsrow="' + ix + '" title="View fields sent to ' + esc(r.to) + ' BC"' : '') + '><td class="p3-col-code">' + codeHtml + '</td><td class="wrap-cell">' + esc(it ? it.d1 : '') + '</td>' +
        '<td><span class="p3-route">' + esc(r.from) + ic('aright', 14) + esc(r.to) + '</span></td>' +
        '<td class="nowrap">' + esc(P3_HOW[r.how]) + '</td><td>' + esc(r.pic) + '</td><td>' + p3Pill(r.st) + '</td>' +
        '<td><div class="p3-acts">' +
        '<button type="button" class="icon-btn" title="History" aria-label="History" data-p3hist="' + ix + '" onclick="event.stopPropagation()">' + ic('history', 16) + '</button></div></td></tr>';
    }).join('') : '<tr><td colspan="7"><div class="empty">No registration matches. Clear the search or reset the filters.</div></td></tr>') +
    '</tbody></table></div></div>' +
    '<div class="reg-foot">' + regFootHTML({ total: list.length, page: p3s3.page, per: p3s3.per, sizes: [10, 20, 50], unit: 'registration', pageVar: 'p3s3.page', perVar: 'p3s3.per', render: 'renderRegistrations()' }) + '</div>' +
    '</div></div>', true);

  renderP3RegFilterPop();
  const sumBody = document.querySelector('.p3-sum-body');
  const sumHead = document.querySelector('.p3-sum-head');
  if (sumBody) {
    let hideT = null;
    sumBody.addEventListener('scroll', () => {
      if (sumHead) sumHead.scrollLeft = sumBody.scrollLeft;
      sumBody.classList.add('is-scrolling');
      clearTimeout(hideT);
      hideT = setTimeout(() => sumBody.classList.remove('is-scrolling'), 900);
    }, { passive: true });
  }
  const q3 = document.getElementById('p3q3');
  if (q3) q3.oninput = p3KeepFocus('p3q3', v => { p3s3.q = v; p3s3.page = 1; }, renderRegistrations);
  const q3X = document.getElementById('p3q3X');
  if (q3X) q3X.onclick = () => { p3s3.q = ''; p3s3.page = 1; renderRegistrations(); };
  const exp = document.getElementById('p3ExportReg');
  if (exp) exp.onclick = () => toast('Exported ' + list.length + ' registration' + (list.length === 1 ? '' : 's'));
  document.querySelectorAll('[data-p3hist]').forEach(b => b.onclick = e => { e.stopPropagation(); p3OpenHistory(+b.dataset.p3hist); });
  document.querySelectorAll('[data-p3fields]').forEach(b => b.onclick = e => { e.stopPropagation(); p3OpenFields(+b.dataset.p3fields); });
  document.querySelectorAll('[data-p3fieldsrow]').forEach(tr => tr.onclick = e => { if (e.target.closest('button, a, input, label, select')) return; p3OpenFields(+tr.dataset.p3fieldsrow); });
}

function p3OpenFields(ix) {
  const r = P3_REGS[ix]; if (!r) return;
  const it = P3_ITEMS.find(i => i.code === r.code) || { code: r.code, d1: '', d2: '', uom: '', cat: '', site: r.from };
  const skip = new Map((r.skip || []).map(s => [s.field.toLowerCase(), s]));
  const d = v => (v == null || v === '' ? '<span class="p3-null">—</span>' : esc(v));
  const cell = ([k, v]) => {
    const s = skip.get(k.toLowerCase());
    return s ? '<div class="skip"><dt>' + esc(k) + '<span class="p3-sk-tag">' + ic('alert', 12) + 'Skipped</span></dt><dd><s>' + d(s.value || v) + '</s></dd><span class="why">' + esc(s.reason || 'Not in BC list') + '</span></div>'
      : '<div><dt>' + esc(k) + '</dt><dd>' + d(v) + '</dd></div>';
  };
  const sec = (title, fields) => p3Sec(esc(title), '<dl class="p3-icd-grid">' + fields.map(cell).join('') + '</dl>', fields.some(([k]) => skip.has(k.toLowerCase())) ? '<span class="p3-sk-tag">' + ic('alert', 12) + 'Has skipped fields</span>' : '');
  const last = (r.events && r.events.length) ? r.events[r.events.length - 1] : null;
  const sentAt = last ? last.meta : r.at;
  const tgt = p3EntityOf(r.to) || {};
  const sk = r.skip || [];
  openModal('<div class="modal wide" style="max-width:820px"><div class="modal-head">' + mhIc('send') +
    '<div class="p3-icd-title"><div class="mt">Fields sent to ' + esc(r.to) + ' BC</div><div class="p3-icd-tags">' +
    '<span class="p3-flag code">' + copyableHTML(esc(r.code), r.code, 'item code') + '</span>' +
    '<span class="p3-flag owner">' + esc(r.from) + ' → ' + esc(r.to) + '</span>' +
    p3Pill(r.st) +
    '</div></div><button type="button" class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body p3-msecs" style="max-height:68vh;overflow-y:auto">' +
    p3Sec('Registration', '<dl class="p3-icd-grid"><div><dt>Item code</dt><dd>' + copyableHTML(esc(r.code), r.code, 'item code') + '</dd></div><div><dt>From → To</dt><dd>' + esc(r.from) + ' → ' + esc(r.to) + '</dd></div><div><dt>Status</dt><dd>' + p3Pill(r.st) + '</dd></div><div><dt>Last sent</dt><dd>' + esc(sentAt) + '</dd></div><div><dt>Sent by</dt><dd>' + esc(last ? ((ROLE_INFO[ROLE] || {}).name || r.pic) : r.pic) + ' · ' + esc(P3_HOW[r.how]) + '</dd></div><div><dt>BC company</dt><dd class="p3-mono">' + esc(tgt.bc || (P3_SITE_ENTITY_ID[r.to] ? P3_SITE_ENTITY_ID[r.to] + ' (site BC)' : '—')) + '</dd></div></dl>') +
    (sk.length && r.st !== 'wait' ? '<div class="p3-callout">' + ic('alert', 16) + '<span><b>' + sk.length + ' field' + (sk.length > 1 ? 's' : '') + ' skipped</b> · ' + sk.map(s => esc(s.field)).join(', ') + '</span></div>' : '') +
    p3IcdSections(it).map(([t, f]) => sec(t, f)).join('') +
    '</div><div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Close</button></div></div>');
}

const p3hs = { ix: -1, open: new Set() };
function p3HistOf(r) {
  const created = r.createdSkip || r.skip || [];
  const st0 = r.origin || r.st, d1 = (P3_ITEMS.find(i => i.code === r.code) || {}).d1 || '';
  const main = r.how === 'found' ? { kind: '', title: 'Already in ' + r.to + ' BC, linked · nothing sent', meta: r.at + ' · ' + r.pic + ' · ' + P3_HOW[r.how], note: 'Same code and description were already in this BC. ICMS recorded it as registered and changed nothing in BC.', skip: [] }
    : st0 === 'conflict' ? { kind: 'e', title: 'Code conflict in ' + r.to + ' BC · nothing sent', meta: r.at + ' · ' + r.pic + ' · ' + P3_HOW[r.how], note: 'Code used by a different item in this BC. In ' + r.to + ' BC: "' + (r.bcDesc || '') + '" · In ICMS: "' + d1 + '". Fix it in BC, then register again.', skip: [] }
      : st0 === 'fail' ? { kind: 'e', title: 'Failed in ' + r.to + ' BC', meta: r.at + ' · ' + r.pic + ' · ' + P3_HOW[r.how], note: r.why || 'BC refused the item. Nothing was created.', skip: [] }
        : r.st === 'wait' && !r.createdSkip ? { kind: 'n', title: 'Sending to ' + r.to + ' BC', meta: r.at + ' · ' + r.pic + ' · ' + P3_HOW[r.how], skip: [] }
          : { kind: created.length ? 'w' : '', title: 'Created in ' + r.to + ' BC' + (created.length ? ' · ' + created.length + ' field' + (created.length > 1 ? 's' : '') + ' skipped' : ''), meta: r.at + ' · ' + r.pic + ' · ' + P3_HOW[r.how], skip: created };
  return [{ kind: '', title: 'First created in ' + r.from + ' BC' + (P3_FIRST_CREATED[r.code] ? ' · ' + P3_FIRST_CREATED[r.code] : ''), meta: '', skip: [] }, main, ...(r.events || [])].reverse();
}
function p3OpenHistory(ix, keepOpen) {
  const r = P3_REGS[ix]; if (!r) return;
  if (!keepOpen) {
    p3hs.ix = ix; p3hs.open = new Set();
    const ev = p3HistOf(r), withSkip = ev.map((e, i) => (e.skip && e.skip.length ? i : -1)).filter(i => i >= 0);
    if (withSkip.length === 1) p3hs.open.add(withSkip[0]);
  }
  const ev = p3HistOf(r);
  const skCards = rows => '<div class="p3-sk-list">' + rows.map(s =>
    '<div class="p3-sk-card"><div class="p3-sk-row"><b>' + esc(s.field) + '</b><span class="p3-sk-sep"> · </span><span class="p3-sk-val">' + esc(s.value) + '</span></div>' +
    '<div class="p3-sk-why">' + esc(s.reason || 'Not in BC list') + '</div></div>'
  ).join('') + '</div>';
  const own = p3OwnReg(r);
  const canResend = r.st === 'partial' && hasPerm('resendSkippedFields') && own;
  const canAgain = (r.st === 'fail' || r.st === 'conflict') && hasPerm('registerItemCodes') && own;
  openModal('<div class="modal wide"><div class="modal-head">' + mhIc('history') +
    '<div class="p3-icd-title"><div class="mt">History</div><div class="p3-icd-tags">' +
    '<span class="p3-flag code">' + copyableHTML(esc(r.code), r.code, 'item code') + '</span>' +
    '<span class="p3-flag owner">' + esc(r.from) + ' → ' + esc(r.to) + '</span>' +
    p3Pill(r.st) +
    '</div></div><button type="button" class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body p3-hist-body">' +
    '<ul class="p3-log">' + ev.map((e, i) => {
      const n = (e.skip || []).length, on = p3hs.open.has(i);
      const dotCls = e.kind === 'e' ? 'err' : e.kind === 'n' ? 'wait' : 'info';
      const skLabel = (on ? 'Hide' : 'Show') + ' ' + n + ' skipped field' + (n > 1 ? 's' : '');
      return '<li><span class="p3-dot ' + dotCls + '"></span><div class="p3-log-cnt">' +
        '<b' + (e.kind === 'e' ? ' class="is-err"' : '') + '>' + esc(e.title) + '</b>' +
        (e.meta ? '<span class="p3-log-meta">' + esc(e.meta) + '</span>' : '') +
        (e.note ? '<em>' + esc(e.note) + '</em>' : '') +
        (n ? '<button type="button" class="p3-sktog' + (on ? ' open' : '') + '" data-p3ev="' + i + '" data-count="' + n + '" aria-expanded="' + on + '">' +
          '<span class="p3-sktog-txt">' + skLabel + '</span>' + ic('chev', 14) + '</button>' +
          '<div class="p3-sk-collapse' + (on ? ' open' : '') + '" data-p3skwrap="' + i + '"><div class="p3-sk-collapse-in">' + skCards(e.skip) + '</div></div>' : '') +
        '</div></li>';
    }).join('') + '</ul>' +
    '</div><div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Close</button>' +
    (canResend ? '<button type="button" class="btn btn-primary" id="p3HsResend">' + ic('refresh', 14) + ' Resend to ' + esc(r.to) + '</button>' : '') +
    (canAgain ? '<button type="button" class="btn btn-primary" id="p3HsAgain">' + ic('refresh', 14) + ' Register again in ' + esc(r.to) + '</button>' : '') +
    (r.st === 'wait' ? '<button type="button" class="btn btn-primary" disabled>Sending…</button>' : '') +
    '</div></div>');

  document.querySelectorAll('[data-p3ev]').forEach(b => b.onclick = () => {
    const i = +b.dataset.p3ev, n = +b.dataset.count;
    const isOpen = p3hs.open.has(i);
    if (isOpen) p3hs.open.delete(i); else p3hs.open.add(i);
    const next = !isOpen;
    b.classList.toggle('open', next);
    b.setAttribute('aria-expanded', String(next));
    const txt = b.querySelector('.p3-sktog-txt');
    if (txt) txt.textContent = (next ? 'Hide' : 'Show') + ' ' + n + ' skipped field' + (n > 1 ? 's' : '');
    const wrap = document.querySelector('[data-p3skwrap="' + i + '"]');
    if (wrap) wrap.classList.toggle('open', next);
  });
  const hsAgain = document.getElementById('p3HsAgain');
  if (hsAgain) hsAgain.onclick = () => {
    r.origin = r.origin || r.st; r.st = 'wait'; renderRegistrations(); p3OpenHistory(ix, true);
    setTimeout(() => {
      const it = P3_ITEMS.find(i => i.code === r.code) || {}, look = p3BcLookup(it, r.to), me = (ROLE_INFO[ROLE] || {}).name || 'Admin';
      r.events = r.events || [];
      if (look && !look.same) { r.st = 'conflict'; r.bcDesc = look.desc; r.events.push({ kind: 'e', title: 'Registered again by ' + me + ' · still a code conflict', meta: p3Stamp(), note: r.to + ' BC still has "' + look.desc + '" under this code.', skip: [] }); toast('Still a code conflict in ' + r.to + ' BC', false); }
      else if (look) { r.st = 'ok'; r.events.push({ kind: 'n', title: 'Registered again by ' + me + ' · already in BC, linked', meta: p3Stamp(), skip: [] }); toast('Linked to the item already in ' + r.to + ' BC'); }
      else { const sk = p3SkippedFields(it, r.to); r.skip = sk; r.createdSkip = sk; r.st = sk.length ? 'partial' : 'ok'; r.events.push({ kind: 'n', title: 'Registered again by ' + me + ' · created' + (sk.length ? ', ' + sk.length + ' field' + (sk.length > 1 ? 's' : '') + ' skipped' : ' with all fields'), meta: p3Stamp(), skip: sk }); toast('Created in ' + r.to + ' BC'); }
      renderRegistrations(); if (p3hs.ix === ix) { p3hs.open = new Set([0]); p3OpenHistory(ix, true); }
    }, 900);
  };
  const hsResend = document.getElementById('p3HsResend');
  if (hsResend) hsResend.onclick = () => {
    r.createdSkip = r.createdSkip || r.skip || [];
    r.st = 'wait'; renderRegistrations(); p3OpenHistory(ix, true);
    setTimeout(() => {
      const it = P3_ITEMS.find(i => i.code === r.code);
      const still = it ? p3SkippedFields(it, r.to) : (r.skip || []);
      const me = (ROLE_INFO[ROLE] || {}).name || 'Admin';
      r.events = r.events || [];
      r.events.push({ kind: 'n', title: 'Resent by ' + me + (still.length ? ' · ' + still.length + ' field' + (still.length > 1 ? 's' : '') + ' still skipped' : ' · all fields pushed'), meta: p3Stamp(), skip: still });
      r.skip = still; r.st = still.length ? 'partial' : 'ok';
      toast(still.length ? 'Resent. ' + still.length + ' field(s) still skipped' : 'Resent. All fields pushed to ' + r.to + ' BC');
      renderRegistrations(); if (p3hs.ix === ix) { p3hs.open = new Set([0]); p3OpenHistory(ix, true); }
    }, 900);
  };
}

/* ════════ BC CONNECTIONS ════════ */
const p3s5 = { tab: 'fields', q: '', page: 1, per: 10, testing: false, lastTest: '04/12/26 at 10:52' };
const P3_DIRECTORY = { 'nur.aisyah@escolifesciences.com': 'Nur Aisyah', 'somchai.prasert@escolifesciences.com': 'Somchai Prasert', 'lim.weijie@escolifesciences.com': 'Lim Wei Jie', 'nguyen.thiha@escolifesciences.com': 'Nguyen Thi Ha', 'maria.santos@escolifesciences.com': 'Maria Santos' };
const P3_NO_REGISTER = new Set(['maria.santos@escolifesciences.com', 'nguyen.thiha@escolifesciences.com']);
const P3_ADDED = {};
const p3NameToEmail = n => Object.keys(P3_DIRECTORY).find(k => P3_DIRECTORY[k] === n) || n.toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '') + '@escolifesciences.com';
function p3BcRows() {
  return [...P3_SITES.map(x => ({ code: x.code, company: x.company, kind: 'Site', bc: 'ESCO-' + x.code.toUpperCase().slice(0, 3) + '-PROD', env: 'Production', conn: 'connected', admins: P3_SITE_ADMINS[x.code] || [] })), ...P3_ENTITIES.map(e => ({ ...e, kind: 'Entity', ref: e }))];
}

function renderEntities() {
  const canFields = hasPerm('manageBcFieldLinks');
  const canEnt = hasPerm('manageBcEntities');
  if (!canEnt) p3s5.tab = 'fields';
  else if (!canFields) p3s5.tab = 'entities';
  const ent = p3s5.tab === 'entities';
  const all = p3BcRows();
  const topAction = ent
    ? '<button type="button" class="btn btn-primary btn-sm" id="p3AddEntity">' + ic('plus', 14) + ' Add entity</button>'
    : '<button type="button" class="btn btn-sm" id="p3TopExport">' + ic('download', 15) + ' Export</button>';
  const tabs = '<div class="p3-bc-top"><div class="tabs" role="tablist">' +
    (canFields ? '<button type="button" role="tab" class="tab' + (!ent ? ' active' : '') + '" aria-selected="' + (!ent) + '" data-p3tab5="fields">BC Fields Link</button>' : '') +
    (canEnt ? '<button type="button" role="tab" class="tab' + (ent ? ' active' : '') + '" aria-selected="' + ent + '" data-p3tab5="entities">BC Entities Connections <span class="badge">' + all.length + '</span></button>' : '') +
    '</div>' + topAction + '</div>';

  if (!ent) {
    setView('<div class="reg p3-bc-reg">' + tabs +
      (typeof p3ViewFields === 'function' ? p3ViewFields() : '') + '</div>', true);
    document.querySelectorAll('[data-p3tab5]').forEach(b => b.onclick = () => { p3s5.tab = b.dataset.p3tab5; renderEntities(); });
    const topEx = document.getElementById('p3TopExport');
    if (topEx && typeof p3OpenFlExport === 'function') topEx.onclick = p3OpenFlExport;
    if (typeof p3BindFields === 'function') p3BindFields();
    return;
  }

  const list = all.filter(e => !p3s5.q || (e.code + ' ' + e.company + ' ' + e.bc + ' ' + e.admins.join(' ')).toLowerCase().includes(p3s5.q.toLowerCase()));
  const pages = Math.max(1, Math.ceil(list.length / p3s5.per));
  if (p3s5.page > pages) p3s5.page = pages;
  const rows = list.slice((p3s5.page - 1) * p3s5.per, p3s5.page * p3s5.per);
  const failed = all.filter(e => e.conn === 'failed'), okN = all.filter(e => e.conn === 'connected').length, untested = all.filter(e => e.conn === 'untested');
  const status = p3s5.testing ? '<span class="p3-dot wait"></span>Testing connection to ' + all.length + ' BCs…'
    : '<span class="p3-dot ' + (failed.length ? 'err' : 'ok') + '"></span>Last connection test ' + p3s5.lastTest + ' · <b>' + okN + ' of ' + all.length + ' connected</b>' + (failed.length ? ' · <span class="fail">' + failed.length + ' failed (' + failed.map(e => esc(e.code)).join(', ') + ')</span>' : '') + (untested.length ? ' · ' + untested.length + ' not tested yet' : '');

  setView('<div class="reg p3-bc-reg">' + tabs +
    '<div class="reg-tools" role="toolbar" aria-label="BC connections tools">' +
    '<div class="fb-search"><span class="fb-ic">' + ic('search', 15) + '</span>' +
    '<input type="text" id="p3q5" aria-label="Search entities" placeholder="Search entity, BC company or admin…" value="' + esc(p3s5.q) + '">' +
    (p3s5.q ? '<button type="button" class="fb-clear-x" id="p3q5X" aria-label="Clear search" title="Clear search">' + ic('x', 14) + '</button>' : '') + '</div>' +
    '<div class="sp"></div>' +
    '<button type="button" class="btn btn-sm" id="p3TestAll"' + (p3s5.testing ? ' disabled' : '') + '>' + ic('plug', 14) + ' ' + (p3s5.testing ? 'Testing…' : 'Test connection') + '</button>' +
    '<button type="button" class="btn btn-sm" id="p3ExportBc">' + ic('download', 14) + ' Export</button></div>' +
    '<div class="p3-bc-status-bar" role="status"><p class="p3-status-line">' + status + '</p></div>' +
    '<div class="p3-sum-card p3-fl-card">' +
    (() => {
      const cg = '<colgroup><col style="width:22%"><col style="width:10%"><col style="width:16%"><col style="width:11%"><col><col style="width:15%"><col style="width:96px"></colgroup>';
      const bodyRows = rows.length ? rows.map(e => {
        const more = e.admins.length - 1;
        return '<tr><td><b>' + esc(e.code) + '</b><span class="p3-sub-line">' + esc(e.company) + '</span></td>' +
          '<td>' + (e.kind === 'Site' ? '<span class="p3-flag owner">Site</span>' : '<span class="p3-flag">Entity</span>') + '</td>' +
          '<td><span class="p3-mono">' + esc(e.bc) + '</span></td><td>' + esc(e.env) + '</td>' +
          '<td>' + (e.admins.length ? '<div class="p3-flags"><span>' + esc(e.admins[0]) + '</span>' + (more > 0 ? '<button type="button" class="p3-flag p3-more-btn" data-p3admins="' + esc(e.code) + '">' + ic('users', 12) + ' +' + more + ' more</button>' : '') + '</div>' : '<span class="p3-null">No admin yet</span>') + '</td>' +
          '<td>' + p3Pill(e.conn) + '</td>' +
          '<td style="text-align:right;white-space:nowrap">' + (e.kind === 'Entity' ? '<button type="button" class="btn btn-sm" title="Edit entity" data-p3edit="' + esc(e.code) + '">' + ic('pencil', 14) + ' Edit</button>' : '') + '</td></tr>';
      }).join('') : '<tr><td colspan="7"><div class="empty">No entity matches.</div></td></tr>';
      return '<div class="p3-sum-head"><table class="reg-table p3-tbl">' + cg + '<thead><tr><th>Entity</th><th>Role in ICMS</th><th>BC company</th><th>Environment</th><th>Entity Admins</th><th>Connection</th><th style="text-align:right">Action</th></tr></thead></table></div>' +
        '<div class="p3-sum-body"><table class="reg-table p3-tbl">' + cg + '<tbody>' + bodyRows + '</tbody></table></div>';
    })() +
    '<div class="reg-foot">' + regFootHTML({ total: list.length, page: p3s5.page, per: p3s5.per, sizes: [5, 10, 20, 50], unit: 'result', pageVar: 'p3s5.page', perVar: 'p3s5.per', render: 'renderEntities()' }) + '</div></div></div>', true);

  const entBody = document.querySelector('.p3-fl-card .p3-sum-body'), entHead = document.querySelector('.p3-fl-card .p3-sum-head');
  if (entBody && entHead) entBody.addEventListener('scroll', () => { entHead.scrollLeft = entBody.scrollLeft; });

  document.querySelectorAll('[data-p3tab5]').forEach(b => b.onclick = () => { p3s5.tab = b.dataset.p3tab5; renderEntities(); });
  const q5 = document.getElementById('p3q5');
  if (q5) q5.oninput = p3KeepFocus('p3q5', v => { p3s5.q = v; p3s5.page = 1; }, renderEntities);
  const q5X = document.getElementById('p3q5X');
  if (q5X) q5X.onclick = () => { p3s5.q = ''; p3s5.page = 1; renderEntities(); };
  document.querySelectorAll('[data-p3admins]').forEach(b => b.onclick = () => p3OpenAdmins(b.dataset.p3admins));
  document.querySelectorAll('[data-p3edit]').forEach(b => b.onclick = () => p3OpenEntityDialog(P3_ENTITIES.find(x => x.code === b.dataset.p3edit)));
  document.getElementById('p3AddEntity').onclick = () => p3OpenEntityDialog(null);
  document.getElementById('p3TestAll').onclick = () => {
    p3s5.testing = true; renderEntities();
    setTimeout(() => {
      P3_ENTITIES.forEach(x => { if (x.conn === 'untested') x.conn = 'connected'; });
      const d = new Date(), pad = n => String(n).padStart(2, '0');
      p3s5.lastTest = '10/12/26 at ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
      p3s5.testing = false;
      const f = P3_ENTITIES.filter(x => x.conn === 'failed').length;
      toast(f ? 'Connection test done. ' + f + ' BC failed' : 'Connection test done. All BCs connected', f ? false : true);
      if (document.getElementById('p3TestAll')) renderEntities();
    }, 900);
  };
  document.getElementById('p3ExportBc').onclick = () => {
    const n = all.reduce((a, r) => a + r.admins.length, 0);
    toast('Exported BC_Connections.xlsx: Entities (' + all.length + ' rows) and Entity Admins (' + n + ' rows)');
  };
  p3BindPager('p3en', p3s5, list.length, renderEntities);
}

function p3OpenAdmins(code) {
  const e = p3BcRows().find(x => x.code === code); if (!e) return;
  openModal('<div class="modal wide"><div class="modal-head">' + mhIc('users') + '<div class="mt">Entity Admins · ' + esc(e.code) + '</div><button type="button" class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body"><ul class="p3-adm-list" style="border:1px solid var(--border);border-radius:var(--radius-field)">' +
    e.admins.map((n, i) => {
      const em = n.includes('@') ? n : p3NameToEmail(n);
      const init = esc(n.split(/[ .@]/).filter(Boolean).slice(0, 2).map(x => x[0].toUpperCase()).join(''));
      return '<li><span class="p3-av-sm">' + init + '</span><div class="p3-adm-who"><b>' + esc(n) + '</b><span>' + esc(em) + '</span></div><span style="font-size:var(--fs-help);color:var(--fg-3)">Added ' + (P3_ADDED[em] || (String(3 + i * 6).padStart(2, '0') + ' Nov 2026')) + '</span></li>';
    }).join('') +
    '</ul></div><div class="modal-foot">' + (e.kind === 'Entity' ? '<button type="button" class="btn" id="p3MgAdm">' + ic('pencil', 14) + ' Manage admins</button>' : '') + '<button type="button" class="btn" onclick="closeModal()">Close</button></div></div>');
  const mg = document.getElementById('p3MgAdm');
  if (mg) mg.onclick = () => p3OpenEntityDialog(e.ref);
}

const p3ed = { entity: null, admins: [], sel: new Set(), msg: '', errs: {}, vals: {} };
const P3_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function p3OpenEntityDialog(e, keep) {
  if (!keep) {
    p3ed.entity = e || null; p3ed.sel = new Set(); p3ed.msg = ''; p3ed.errs = {};
    p3ed.admins = e ? e.admins.map(n => { const m = p3NameToEmail(n); return { email: m, name: P3_DIRECTORY[m] || n }; }) : [];
    p3ed.vals = { name: e ? e.code : '', co: e ? e.company : '', bc: e ? e.bc : '', env: e ? e.env : '', add: '' };
  }
  const v = p3ed.vals;
  const companies = [...new Set([...P3_ENTITIES.map(x => x.bc), 'ESCO-PH-PROD', 'ESCO-AU-PROD', 'ESCO-KR-PROD', 'ESCO-MX-PROD', 'ESCO-CA-PROD'])].filter(x => x && x !== '—').sort();
  const linked = c => { const o = P3_ENTITIES.find(x => x.bc === c && x !== p3ed.entity); return o ? o.code : ''; };
  const n = p3ed.admins.length, ns = p3ed.sel.size, allOn = n && ns === n;
  const noReg = p3ed.admins.filter(a => P3_NO_REGISTER.has(a.email)).length;
  const err = k => p3ed.errs[k] ? '<div style="font-size:var(--fs-help);color:var(--error);margin-top:4px">' + esc(p3ed.errs[k]) + '</div>' : '';

  openModal('<div class="modal wide"><div class="modal-head">' + mhIc('building') + '<div class="mt">' + (p3ed.entity ? 'Update ' + esc(p3ed.entity.code) : 'Add entity') + '</div><button type="button" class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body" style="max-height:66vh;overflow-y:auto;display:flex;flex-direction:column;gap:16px">' +
    '<div class="form-row"><div class="field"><label>Display name <span class="req">*</span></label><input class="input" id="p3fName" value="' + esc(v.name) + '" placeholder="Esco Philippines">' + err('name') + '</div>' +
    '<div class="field"><label>Legal company name <span class="req">*</span></label><input class="input" id="p3fCo" value="' + esc(v.co) + '" placeholder="Esco Philippines Inc.">' + err('co') + '</div></div>' +
    '<div class="form-row"><div class="field"><label>BC company <span class="req">*</span></label><select class="select" id="p3fBc"><option value="">Choose a BC company</option>' + companies.map(c => { const l = linked(c); return '<option value="' + esc(c) + '"' + (v.bc === c ? ' selected' : '') + (l ? ' disabled' : '') + '>' + esc(c) + (l ? ' (linked to ' + esc(l) + ')' : '') + '</option>'; }).join('') + '</select>' + err('bc') + '</div>' +
    '<div class="field"><label>Environment <span class="req">*</span></label><select class="select" id="p3fEnv"><option value="">Choose an environment</option><option' + (v.env === 'Production' ? ' selected' : '') + '>Production</option><option' + (v.env === 'Sandbox' ? ' selected' : '') + '>Sandbox</option></select>' + err('env') + '</div></div>' +
    '<div style="font-size:var(--fs-help);color:var(--fg-3)">ICMS reaches every BC company through one shared connection, so no API keys are needed here.</div>' +
    '<div style="border-top:1px solid var(--border);padding-top:14px;display:flex;flex-direction:column;gap:10px">' +
    '<div style="font-size:var(--fs-card);font-weight:600">Entity Admins <span class="badge">' + n + '</span></div>' +
    '<div style="font-size:var(--fs-help);color:var(--fg-3)">They get the Entity Admin role and can register item codes into this BC. Paste several emails at once, separated by commas, spaces or new lines.</div>' +
    '<div style="display:flex;gap:8px"><input class="input" id="p3fAdd" style="flex:1" value="' + esc(v.add) + '" placeholder="name@escolifesciences.com, another@escolifesciences.com"><button type="button" class="btn btn-sm" id="p3AddAdm">' + ic('plus', 14) + ' Add</button></div>' +
    (p3ed.msg ? '<div style="font-size:var(--fs-help);color:var(--success)">' + p3ed.msg + '</div>' : '') +
    (noReg ? '<div class="p3-callout">' + ic('alert', 15) + '<span><b>' + noReg + ' admin' + (noReg > 1 ? 's' : '') + ' can\'t register yet.</b> They need Register item codes to BC in User management.</span></div>' : '') +
    (n ? '<div class="p3-adm"><div class="p3-adm-h"><label style="display:inline-flex;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" id="p3AdmAll"' + (allOn ? ' checked' : '') + '><span>' + (ns ? ns + ' selected' : 'Select all') + '</span></label><span class="p3-spacer"></span>' + (ns ? '<button type="button" class="btn btn-danger btn-sm" id="p3AdmDel">' + ic('trash', 14) + ' Remove ' + ns + '</button>' : '') + '</div>' +
      '<ul class="p3-adm-list">' + p3ed.admins.map((a, i) => '<li class="' + (p3ed.sel.has(i) ? 'on' : '') + (P3_NO_REGISTER.has(a.email) ? ' wrow' : '') + '"><input type="checkbox" data-p3adm="' + i + '"' + (p3ed.sel.has(i) ? ' checked' : '') + '><span class="p3-av-sm">' + esc((a.name || a.email).split(/[ .@]/).filter(Boolean).slice(0, 2).map(x => x[0].toUpperCase()).join('')) + '</span><div class="p3-adm-who"><b>' + esc(a.name || a.email) + '</b><span>' + esc(a.email) + (a.name ? '' : ' · invite will be sent') + '</span>' + (P3_NO_REGISTER.has(a.email) ? '<span class="warn-line">' + ic('alert', 12) + ' Doesn\'t have Register permission.</span>' : '') + '</div><button type="button" class="icon-btn" data-p3admx="' + i + '">' + ic('x', 15) + '</button></li>').join('') + '</ul></div>'
      : '<div class="p3-adm-empty">No Entity Admins yet. Add at least one so someone can register item codes into this BC.</div>') +
    '</div>' +
    '</div><div class="modal-foot" style="justify-content:space-between"><button type="button" class="btn" id="p3EntTest">' + ic('plug', 14) + ' Test connection</button><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="button" class="btn btn-primary" id="p3EntSave">' + (p3ed.entity ? 'Save changes' : 'Add entity') + '</button></div></div></div>');

  const grab = () => { v.name = document.getElementById('p3fName').value; v.co = document.getElementById('p3fCo').value; v.bc = document.getElementById('p3fBc').value; v.env = document.getElementById('p3fEnv').value; v.add = document.getElementById('p3fAdd').value; };
  const addEmails = () => {
    grab();
    const parts = v.add.split(/[\s,;]+/).map(x => x.trim().toLowerCase()).filter(Boolean);
    if (!parts.length) { p3ed.msg = ''; p3OpenEntityDialog(null, true); return; }
    const have = new Set(p3ed.admins.map(a => a.email)); let added = 0; const dup = [], bad = [];
    parts.forEach(p => { if (!P3_EMAIL_RE.test(p)) bad.push(p); else if (have.has(p)) dup.push(p); else { have.add(p); p3ed.admins.push({ email: p, name: P3_DIRECTORY[p] || '' }); added++; } });
    v.add = bad.join(', ');
    p3ed.msg = [added ? 'Added ' + added + '.' : '', dup.length ? dup.length + ' already in the list.' : '', bad.length ? '<span style="color:var(--error)">' + bad.length + ' not a valid email: ' + esc(bad.join(', ')) + '. Fix it above and add again.</span>' : ''].filter(Boolean).join(' ');
    p3OpenEntityDialog(null, true);
  };
  document.getElementById('p3AddAdm').onclick = addEmails;
  document.getElementById('p3fAdd').onkeydown = k => { if (k.key === 'Enter') { k.preventDefault(); addEmails(); } };
  document.getElementById('p3fAdd').onpaste = () => setTimeout(() => { if (/[\s,;]/.test((document.getElementById('p3fAdd') || {}).value || '')) addEmails(); }, 0);
  const admAll = document.getElementById('p3AdmAll');
  if (admAll) admAll.onchange = x => { grab(); p3ed.sel = x.target.checked ? new Set(p3ed.admins.map((_, i) => i)) : new Set(); p3OpenEntityDialog(null, true); };
  document.querySelectorAll('[data-p3adm]').forEach(cb => cb.onchange = () => { grab(); const i = +cb.dataset.p3adm; if (cb.checked) p3ed.sel.add(i); else p3ed.sel.delete(i); p3OpenEntityDialog(null, true); });
  document.querySelectorAll('[data-p3admx]').forEach(b => b.onclick = () => { grab(); p3ed.admins.splice(+b.dataset.p3admx, 1); p3ed.sel = new Set(); p3OpenEntityDialog(null, true); });
  const admDel = document.getElementById('p3AdmDel');
  if (admDel) admDel.onclick = () => { grab(); p3ed.admins = p3ed.admins.filter((_, i) => !p3ed.sel.has(i)); p3ed.sel = new Set(); p3OpenEntityDialog(null, true); };
  document.getElementById('p3EntTest').onclick = () => { grab(); toast(v.bc && v.env ? 'Connected to ' + v.bc + ' (' + v.env + '). 24 UOM values loaded' : 'Choose a BC company and environment first', !!(v.bc && v.env)); };
  document.getElementById('p3EntSave').onclick = () => {
    grab(); p3ed.errs = {};
    if (!v.name.trim()) p3ed.errs.name = 'Enter a display name.';
    if (!v.co.trim()) p3ed.errs.co = 'Enter the legal company name.';
    if (!v.bc) p3ed.errs.bc = 'Choose the BC company.';
    if (!v.env) p3ed.errs.env = 'Choose the environment.';
    if (Object.keys(p3ed.errs).length) { p3OpenEntityDialog(null, true); return; }
    const admins = p3ed.admins.map(a => a.name || a.email);
    p3ed.admins.forEach(a => { if (!P3_ADDED[a.email]) P3_ADDED[a.email] = '10 Dec 2026'; });
    if (p3ed.entity) Object.assign(p3ed.entity, { code: v.name.trim(), company: v.co.trim(), bc: v.bc, env: v.env, admins });
    else P3_ENTITIES.push({ code: v.name.trim(), company: v.co.trim(), bc: v.bc, env: v.env, conn: 'untested', admins, uom: 0, synced: '—', country: v.name.replace(/^Esco\s+/i, '') });
    P3_MISSING[v.name.trim()] = P3_MISSING[v.name.trim()] || [];
    const isNew = !p3ed.entity; closeModal(); toast(isNew ? 'Entity added. Test the connection before use' : 'Entity saved'); renderEntities();
  };
}
