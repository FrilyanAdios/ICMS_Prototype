/* ICMS Phase 3 v5 — Item Code Summary: BC item codes, BC Item Details, ICMS ↔ BC check */
const p3v5 = { tab: 'icms', show: null, pend: null, open: false, fq: '', q: '', synced: '14 Dec 2026, 02:00', page: 1, per: 10, total: 6940 };
const p3chk = { bc: 'Bintan', field: '', st: 'all', q: '', synced: '14 Dec 2026, 02:00', page: 1, per: 10, total: 4769 };
const p3bci = { code: '', bc: '', mode: 'all', q: '', fetched: '14 Dec 2026, 10:58' };
const p3cmp = { code: '', bc: '', only: false, fetched: '14 Dec 2026, 09:31', back: false };

const p3V5Now = () => '14 Dec 2026, ' + new Date().toTimeString().slice(0, 5);
const p3AllBCs = () => [...P3_SITES.map(s => s.code), ...P3_ENTITIES.map(e => e.code)];
const p3IsSite = c => P3_SITES.some(s => s.code === c);
const p3BcCompany = c => {
  const s = P3_SITES.find(x => x.code === c);
  if (s) return s.company;
  const e = P3_ENTITIES.find(x => x.code === c);
  return e ? e.company : c;
};
const p3BcEnv = c => {
  const s = P3_SITES.find(x => x.code === c);
  if (s) return 'Site · ' + s.company;
  const e = P3_ENTITIES.find(x => x.code === c);
  return e ? (e.bc + ' · ' + e.env) : '';
};
const p3ShowSet = () => p3v5.show || new Set(p3AllBCs());

const P3_BC_EXTRA = [
  { code: '22190000010', cat: 'DOWNFLOW BOOTH', d1: 'DFBG2, SC, SA, AB, 3.6M EW, 1.0M BS', d2: 'G4-H13-CAR-H14,INT SS304,EXT SS304', uom: 'UT', pu: 'UT', su: 'UT', req: 'Febri Putri', reqNo: 'ICR-2026-0611', inBC: ['Bintan', 'Taicang', 'Esco Malaysia'], series: 2 },
  { code: '10004812-A0', cat: '501* CARCASS', d1: 'HINGE, SS', d2: 'HG-25', uom: 'PC', pu: 'PC', su: 'PC', req: '', inBC: ['Bintan'], series: 1 },
  { code: '10004790-A0', cat: '', d1: 'CABLE TIE 200MM', d2: 'CT-200', uom: 'BAG', pu: 'BAG', su: '', req: '', inBC: ['Taicang', 'Esco China'], series: 1 }
];
const P3_BC_COUNT = { Bintan: 4812, Taicang: 3120, EMT: 2210 };
function p3BcTotal(sel) {
  const all = p3AllBCs();
  if (sel.size === all.length) return 6940;
  const sum = [...sel].reduce((a, c) => a + (P3_BC_COUNT[c] || 640 + (c.charCodeAt(5) % 7) * 90), 0);
  return Math.min(6940, Math.round(sum * 0.72));
}
function p3BcItems() {
  const fromIcms = P3_ITEMS.map(i => ({
    code: i.code,
    cat: i.cat,
    d1: i.d1,
    d2: i.d2,
    uom: i.uom,
    pu: i.uom,
    su: i.code === '10004801-A0' ? '' : i.uom,
    req: i.req,
    reqNo: p3ReqNoFor(i.code),
    series: (/^2/.test(i.code) || /^22/.test(i.code)) ? 2 : 1,
    inBC: [...new Set([i.site, ...p3HeldIn(i.code).map(r => r.to)])]
  }));
  return [P3_BC_EXTRA[0], ...fromIcms, P3_BC_EXTRA[1], P3_BC_EXTRA[2]];
}

const P3_CHK_TOT = {
  Bintan: { same: 4559, empty: 132, diff: 41, miss: 2, onlybc: 38 },
  Taicang: { same: 2980, empty: 64, diff: 12, miss: 1, onlybc: 63 },
  EMT: { same: 2150, empty: 21, diff: 9, miss: 0, onlybc: 30 },
  'Esco Malaysia': { same: 812, empty: 27, diff: 6, miss: 1, onlybc: 14 }
};
const p3ChkTot = bc => P3_CHK_TOT[bc] || { same: 600, empty: 8, diff: 2, miss: 0, onlybc: 5 };
const p3ChkIssues = bc => p3ChkData(bc).filter(r => !p3ChkRowSt(r).includes('same')).length;

/* View switch: three short tabs, one click. Only the active tab carries its count, to keep it quiet. */
function p3SumTabsHTML(active) {
  const canChk = hasPerm('icmsBcCheck');
  const bcCnt = p3BcTotal(p3ShowSet()).toLocaleString('en-US');
  const chkCnt = p3ChkData(p3chk.bc).length.toLocaleString('en-US');
  const tab = (k, t, n, tip) => '<button type="button" role="radio" data-p3view="' + k + '" title="' + esc(tip) + '" aria-checked="' + (active === k) + '"' + (active === k ? ' class="on"' : '') + '>' + t + (active === k ? ' <span class="tn">' + esc(n) + '</span>' : '') + '</button>';
  return '<div class="p3-viewsw p3-sumtabs" role="radiogroup" aria-label="Item codes view">' +
    tab('icms', 'ICMS', '5,245', 'Item codes created in ICMS') +
    tab('bc', 'BC', bcCnt, 'Item codes as they are in the BCs you pick') +
    (canChk ? tab('check', 'ICMS ↔ BC', chkCnt, 'Compare ICMS with one BC and find differences') : '') +
    '</div>';
}

/* Switching views: the white tab marker slides from the old tab to the new one, and the content
   below fades in, instead of the whole page snapping. Off when the OS asks for reduced motion. */
const p3ReduceMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let p3TabSwitch = null;
function p3BindSumTabs() {
  const sw = document.querySelector('.p3-sumtabs');
  if (sw) {
    const ind = document.createElement('span');
    ind.className = 'p3-sumtabs-ind';
    ind.setAttribute('aria-hidden', 'true');
    sw.prepend(ind);
    const on = sw.querySelector('button.on');
    const place = r => { ind.style.transform = 'translateX(' + r.left + 'px)'; ind.style.width = r.width + 'px'; };
    const to = on ? { left: on.offsetLeft, width: on.offsetWidth } : null;
    const sw0 = p3TabSwitch;
    p3TabSwitch = null;
    if (to) {
      if (sw0 && !p3ReduceMotion()) {
        place(sw0.from);
        void ind.offsetWidth;
        ind.classList.add('anim');
        requestAnimationFrame(() => place(to));
        if (!sw0.vt) document.querySelectorAll('.p3-sum > :not(.reg-tools)').forEach(el => el.classList.add('p3-view-in'));
      } else place(to);
    }
  }
  document.querySelectorAll('[data-p3view]').forEach(b => b.onclick = () => {
    if (p3v5.tab === b.dataset.p3view) return;
    const cur = sw && sw.querySelector('button.on');
    p3TabSwitch = { from: cur ? { left: cur.offsetLeft, width: cur.offsetWidth } : null };
    if (!p3TabSwitch.from) p3TabSwitch = null;
    p3v5.tab = b.dataset.p3view;
    p3v5.open = false;
    /* Browsers with View Transitions cross-fade the old view into the new one and morph the table card's
       size and place; the rest fall back to the fade-in above */
    if (document.startViewTransition && !p3ReduceMotion()) {
      if (p3TabSwitch) p3TabSwitch.vt = true;
      document.documentElement.classList.add('p3-vt');
      const t = document.startViewTransition(() => renderSummary());
      t.finished.finally(() => document.documentElement.classList.remove('p3-vt'));
    } else renderSummary();
  });
}

function p3SyncRegisterCTA(show) {
  const btn = document.getElementById('tbRegister');
  if (btn) btn.style.display = show ? '' : 'none';
  if (show) p3SyncChkExportCTA(false);
}

function p3SyncChkExportCTA(show) {
  const btn = document.getElementById('tbChkExport');
  if (!btn) return;
  btn.style.display = show ? '' : 'none';
  const ico = document.getElementById('tbChkExpIco');
  if (ico && !ico.innerHTML) ico.innerHTML = ic('download', 15);
  btn.onclick = () => toast('Exported ICMS_BC_check_' + p3chk.bc.replace(/\s/g, '_') + '.xlsx (' + p3ChkIssues(p3chk.bc) + ' issues)');
}

function p3v5RouteSummary() {
  if (p3v5.tab === 'check' && !hasPerm('icmsBcCheck')) p3v5.tab = 'icms';
  if (p3v5.tab === 'bc') { renderSummaryBC(); return true; }
  if (p3v5.tab === 'check') { renderSummaryCheck(); return true; }
  return false;
}

/* Quick picks for the BC picker: one click covers the common choices */
function p3ShowPresets() {
  const mine = p3MyBCs();
  return [
    { k: 'all', t: 'All', set: p3AllBCs() },
    ...(mine && mine.length ? [{ k: 'mine', t: 'My BCs', set: mine }] : []),
    { k: 'sites', t: 'Sites', set: P3_SITES.map(x => x.code) },
    { k: 'ents', t: 'Entities', set: P3_ENTITIES.map(x => x.code) }
  ];
}
const p3SameSet = (sel, arr) => sel.size === arr.length && arr.every(c => sel.has(c));

function p3ShowBcsHTML() {
  const all = p3AllBCs();
  const sel = p3v5.open ? p3v5.pend : p3ShowSet();
  const allOn = sel.size === all.length;
  const tags = allOn
    ? '<span class="p3-msel-txt">All BCs</span>'
    : (sel.size
      ? '<span class="p3-msel-txt">' + [...sel].slice(0, 2).map(esc).join(', ') + (sel.size > 2 ? ' +' + (sel.size - 2) : '') + '</span>'
      : '<span class="p3-msel-txt is-ph">No BC picked</span>');
  const q = p3v5.fq.toLowerCase();
  const hit = (c, meta) => !q || (c + ' ' + p3BcCompany(c) + ' ' + meta).toLowerCase().includes(q);
  const sites = P3_SITES.filter(s => hit(s.code, s.company));
  const ents = P3_ENTITIES.filter(e => hit(e.code, e.bc + ' ' + e.country));
  const grp = (title, list, isSiteGrp) => {
    if (!list.length) return '';
    const full = list.every(x => sel.has(x.code));
    return '<div class="p3-dgrp"><span>' + title + ' · ' + list.length + '</span>' +
      '<button type="button" class="p3-dgrp-act" data-p3grp="' + esc(list.map(x => x.code).join('|')) + '" data-p3grpon="' + (full ? '0' : '1') + '">' + (full ? 'Clear' : 'Select all') + '</button></div>' +
      list.map(x => '<div class="p3-drow" title="' + esc(isSiteGrp ? x.company : x.company + ' · ' + x.bc) + '">' +
        '<label><input type="checkbox" data-p3showbc="' + esc(x.code) + '"' + (sel.has(x.code) ? ' checked' : '') + '><span>' + esc(x.code) + '</span></label>' +
        '<span class="p3-dmeta">' + esc(isSiteGrp ? (P3_SITE_ENTITY_ID[x.code] || 'Site') : x.bc) + '</span>' +
        '<button type="button" class="p3-donly" data-p3only="' + esc(x.code) + '" aria-label="Show only ' + esc(x.code) + '">Only</button></div>').join('');
  };
  const presets = q ? '' : '<div class="p3-dpre" role="group" aria-label="Quick pick"><div class="p3-viewsw">' +
    p3ShowPresets().map(p => '<button type="button" data-p3pre="' + p.k + '"' + (p3SameSet(sel, p.set) ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + esc(p.t) + ' <span class="tn">' + p.set.length + '</span></button>').join('') +
    '</div></div>';
  return '<div class="p3-bcf">' +
    '<span class="p3-bcf-l" id="p3ShowBcL">Show BCs</span>' +
    '<button type="button" class="p3-msel' + (p3v5.open ? ' focus' : '') + '" id="p3ShowBc" aria-haspopup="listbox" aria-expanded="' + p3v5.open + '" aria-labelledby="p3ShowBcL">' +
    '<span class="p3-msel-tags">' + tags + '</span><span class="p3-msel-cnt">' + (allOn ? all.length : sel.size + ' of ' + all.length) + '</span>' + ic(p3v5.open ? 'chevup' : 'chev', 15) + '</button>' +
    (p3v5.open ? '<div class="p3-drop" role="listbox" aria-multiselectable="true" aria-labelledby="p3ShowBcL">' +
      '<label class="p3-dsearch">' + ic('search', 15) + '<input id="p3ShowBcQ" type="search" aria-label="Search BCs" placeholder="Search site, entity or country…" value="' + esc(p3v5.fq) + '"></label>' +
      presets +
      '<div class="p3-dlist">' + grp('Sites', sites, true) + grp('Entities', ents, false) + (sites.length + ents.length ? '' : '<div class="p3-drow p3-dempty">No BC matches.</div>') + '</div>' +
      '<div class="p3-dfoot"><span class="p3-dfoot-n"><b>' + sel.size + '</b> of ' + all.length + ' selected</span><button type="button" class="btn btn-sm btn-primary" id="p3ShowBcOk"' + (sel.size ? '' : ' disabled') + '>Apply</button></div>' +
      '</div>' : '') +
    '</div>';
}

function p3V5NoteHTML(icon, title, text, right) {
  return '<section class="p3-v5-note" aria-label="' + esc(title) + '">' +
    '<span class="p3-v5-tile">' + ic(icon, 16) + '</span>' +
    '<div class="p3-v5-note-t"><b>' + esc(title) + '</b><span>' + text + '</span></div>' +
    (right ? '<div class="p3-v5-note-r">' + right + '</div>' : '') +
    '</section>';
}

function p3RefreshShowBcs() {
  const cur = document.querySelector('.p3-bcf');
  if (!cur) return;
  const tmp = document.createElement('div');
  tmp.innerHTML = p3ShowBcsHTML();
  const next = tmp.firstElementChild;
  if (next) { cur.replaceWith(next); p3BindShowBcs(); }
}

function p3BindShowBcs() {
  const sb = document.getElementById('p3ShowBc');
  if (sb) sb.onclick = e => { e.stopPropagation(); p3v5.open = !p3v5.open; p3v5.pend = new Set(p3ShowSet()); p3v5.fq = ''; p3RefreshShowBcs(); const q = document.getElementById('p3ShowBcQ'); if (q) q.focus(); };
  const sbQ = document.getElementById('p3ShowBcQ');
  if (sbQ) sbQ.oninput = e => {
    const pos = e.target.selectionStart;
    p3v5.fq = e.target.value;
    p3RefreshShowBcs();
    const el = document.getElementById('p3ShowBcQ');
    if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (err) { } }
  };
  /* Buttons re-render the picker, so stop the click before the outside-click closer sees a detached target */
  const act = (el, fn) => { el.onclick = e => { e.stopPropagation(); fn(); p3RefreshShowBcs(); }; };
  document.querySelectorAll('[data-p3pre]').forEach(b => act(b, () => {
    const p = p3ShowPresets().find(x => x.k === b.dataset.p3pre);
    if (p) p3v5.pend = new Set(p.set);
  }));
  document.querySelectorAll('[data-p3grp]').forEach(b => act(b, () => {
    b.dataset.p3grp.split('|').forEach(c => b.dataset.p3grpon === '1' ? p3v5.pend.add(c) : p3v5.pend.delete(c));
  }));
  document.querySelectorAll('[data-p3only]').forEach(b => act(b, () => { p3v5.pend = new Set([b.dataset.p3only]); }));
  document.querySelectorAll('[data-p3showbc]').forEach(c => c.onchange = () => {
    if (c.checked) p3v5.pend.add(c.dataset.p3showbc); else p3v5.pend.delete(c.dataset.p3showbc);
    p3RefreshShowBcs();
  });
  const sbOk = document.getElementById('p3ShowBcOk');
  if (sbOk) sbOk.onclick = () => {
    const all = p3AllBCs();
    p3v5.show = p3v5.pend.size === all.length ? null : new Set(p3v5.pend);
    p3v5.open = false; p3v5.page = 1;
    renderSummary();
  };
}

/* ════════ TAB 2: BC ITEM CODES ════════ */
function renderSummaryBC() {
  const sel = p3ShowSet();
  const total = p3BcTotal(sel);
  const canView = hasPerm('viewBcItemDetails');
  const q = p3v5.q.trim().toLowerCase();
  const list = p3BcItems().filter(r =>
    r.inBC.some(b => sel.has(b)) &&
    (!q || (r.code + ' ' + r.d1 + ' ' + r.d2 + ' ' + r.cat + ' ' + (r.req || '')).toLowerCase().includes(q))
  );
  p3v5.total = list.length ? total : 0;
  const pages = Math.max(1, Math.ceil(Math.max(1, list.length) / p3v5.per));
  if (p3v5.page > pages) p3v5.page = pages;
  const pageRows = list.slice((p3v5.page - 1) * p3v5.per, p3v5.page * p3v5.per);

  const nul = v => v ? '<td>' + esc(v) + '</td>' : '<td class="p3-null">—</td>';
  const rows = pageRows.map(r => {
    const inSel = r.inBC.filter(b => sel.has(b));
    const n = inSel.length - 1;
    const codeHtml = copyableHTML(canView
      ? '<button type="button" class="p3-code-link" data-p3bcview="' + esc(r.code) + '" onclick="event.stopPropagation()">' + esc(r.code) + '</button>'
      : esc(r.code), r.code, 'item code');
    const inBcHtml = '<div class="p3-flags"><span class="p3-flag' + (p3IsSite(inSel[0]) ? ' owner' : '') + '">' + esc(inSel[0]) + '</span>' +
      (n > 0 ? '<button type="button" class="p3-flag p3-more-btn" data-p3inbc="' + esc(r.code) + '" onclick="event.stopPropagation()">' + ic('database', 12) + ' +' + n + ' more</button>' : '') +
      '</div>';
    return '<tr' + (canView ? ' class="clickable" data-p3bcrow="' + esc(r.code) + '" title="View ' + esc(r.code) + ' in BC"' : '') + '>' +
      '<td class="mono p3-col-code" data-label="Item code">' + codeHtml + '</td>' +
      (r.cat ? '<td data-label="Item category code">' + esc(r.cat) + '</td>' : '<td class="p3-null" data-label="Item category code">—</td>') +
      '<td class="wrap-cell" data-label="SKU description 1">' + esc(r.d1) + '</td>' +
      '<td class="wrap-cell" data-label="Description 2">' + esc(r.d2 || '—') + '</td>' +
      nul(r.uom) + nul(r.pu) + nul(r.su) +
      (r.req ? '<td class="wrap-cell">' + esc(r.req) + '</td>' : '<td class="p3-null">—</td>') +
      '<td>' + inBcHtml + '</td></tr>';
  }).join('');

  const sync = '<span>Synced from <b>' + (sel.size === p3AllBCs().length ? 'all ' : '') + sel.size + ' BC' + (sel.size === 1 ? '' : 's') + '</b> · last sync ' + esc(p3v5.synced) + '</span>' +
    '<button type="button" class="p3-lnk" id="p3BcSync">' + ic('refresh', 13) + ' Sync now</button>';

  p3SyncRegisterCTA(false);

  setView('<div class="reg p3-sum">' +
    '<div class="reg-tools" role="toolbar" aria-label="BC item code tools">' +
    '<div class="fb-search"><span class="fb-ic">' + ic('search', 15) + '</span>' +
    '<input type="text" id="p3bcq" aria-label="Search BC item codes" placeholder="Search code, description, category…" value="' + esc(p3v5.q) + '">' +
    (p3v5.q ? '<button type="button" class="fb-clear-x" id="p3bcqX" aria-label="Clear search" title="Clear search">' + ic('x', 14) + '</button>' : '') +
    '</div>' + p3SumTabsHTML('bc') + '<div class="sp"></div>' + p3ShowBcsHTML() + '</div>' +
    p3V5NoteHTML('database', 'Item codes as they are in BC',
      'Every item code in the BCs you pick. Read only, no BC licence needed.' + (canView ? '' : ' Opening an item\'s BC details needs the View BC item code details permission.'),
      sync) +
    '<div class="p3-sum-card"><div class="reg-frame"><div class="p3-sum-body" style="max-height:none"><table class="reg-table p3-sum-tbl">' +
    '<colgroup><col style="width:155px"><col style="width:11%"><col><col style="width:11%"><col style="width:8%"><col style="width:9%"><col style="width:8%"><col style="width:11%"><col style="width:120px"></colgroup>' +
    '<thead><tr><th class="p3-col-code">Item code</th><th>Item category code</th><th>SKU description 1</th><th>Description 2</th><th>Base UOM</th><th>Purchase UOM</th><th>Sales UOM</th><th>Requestor</th><th>In BC</th></tr></thead>' +
    '<tbody>' + (rows || '<tr><td colspan="9"><div class="empty">No BC item code matches. Clear the search or show more BCs.</div></td></tr>') + '</tbody>' +
    '</table></div></div>' +
    '<div class="reg-foot">' + regFootHTML({ total: p3v5.total || 0, page: p3v5.page, per: p3v5.per, sizes: [10, 20, 50], unit: 'item code', pageVar: 'p3v5.page', perVar: 'p3v5.per', render: 'renderSummary()' }) + '</div>' + '</div>' +
    '</div>', true);

  p3BindSumTabs();
  const qEl = document.getElementById('p3bcq');
  if (qEl) qEl.oninput = p3KeepFocus('p3bcq', v => { p3v5.q = v; p3v5.page = 1; }, renderSummary);
  const qX = document.getElementById('p3bcqX');
  if (qX) qX.onclick = () => { p3v5.q = ''; p3v5.page = 1; renderSummary(); };
  p3BindShowBcs();
  const syncBtn = document.getElementById('p3BcSync');
  if (syncBtn) syncBtn.onclick = () => { p3v5.synced = p3V5Now(); renderSummary(); toast('Synced item codes from ' + sel.size + ' BCs'); };
  document.querySelectorAll('[data-p3bcview]').forEach(b => b.onclick = e => { e.stopPropagation(); p3OpenBcItem(b.dataset.p3bcview); });
  document.querySelectorAll('[data-p3bcrow]').forEach(tr => tr.onclick = e => { if (e.target.closest('button, a, input, label, select')) return; p3OpenBcItem(tr.dataset.p3bcrow); });
  document.querySelectorAll('[data-p3inbc]').forEach(b => b.onclick = e => { e.stopPropagation(); p3OpenInBC(b.dataset.p3inbc); });
}

function p3OpenInBC(code) {
  const r = p3BcItems().find(x => x.code === code); if (!r) return;
  const tiles = r.inBC.map(c => ({ c, site: p3IsSite(c), co: p3BcCompany(c), env: p3BcEnv(c) }));
  const canView = hasPerm('viewBcItemDetails');
  openModal('<div class="modal wide"><div class="modal-head">' + mhIc('database') + '<div><div class="mt">In ' + tiles.length + ' BCs</div><div class="ms"><span class="p3-mono">' + esc(code) + '</span> · ' + esc(r.d1) + '</div></div><button type="button" class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body p3-msecs"><ul class="p3-reg-rows">' +
    tiles.map(t => '<li><div><b>' + esc(t.c) + (t.site ? ' <span class="p3-flag owner">Site</span>' : '') + '</b><span class="lg">' + esc(t.env) + '</span></div></li>').join('') +
    '</ul></div>' +
    '<div class="modal-foot">' + (canView ? '<button type="button" class="btn btn-sm" id="p3InBcView">View BC details</button>' : '') + '<button type="button" class="btn" onclick="closeModal()">Close</button></div></div>');
  const vb = document.getElementById('p3InBcView');
  if (vb) vb.onclick = () => p3OpenBcItem(code);
}

/* ════════ BC ITEM DETAILS MODAL ════════ */
const P3_BC_CARD = [
  ['Item', [[null, [['No.', '{code}', 't', 'Item code'], ['No. 2', 'PRODUCTION', 't', 'PIC / No. 2 in BC'], ['Description', '{d1}', 't', 'SKU description 1'], ['Description 2', '{d2}', 't', 'Description 2'], ['Spare Part', 'No', 'b'], ['Card Creation Date', '12/8/2026', 't'], ['Old Item Code', '', 't'], ['Product Type', 'EQUIPMENT', 't', 'Product Type'], ['Product Class', 'DFBG2', 't', 'Product Class'], ['Product Group', 'DFBG2', 't'], ['Accessories Suffix Code', '', 't'], ['Accessories Suffix', '', 't'], ['Blocked', 'Yes', 'b'], ['Type', 'Inventory', 't', 'Type'], ['Base Unit of Measure', '{uom}', 't', 'Base Unit of Measure'], ['Item Category Code', '{cat}', 't', 'Item Category Code'], ['Variant Mandatory if Exists', 'Default (No)', 't'], ['Status', 'BASED ON PROJECT', 't', 'Item Status'], ['BO Release Lead Time', '', 't'], ['Sellable', 'Yes', 't'], ['Buy Free Stock', 'Yes', 't', 'Buy Free Stock']]]]],
  ['Inventory', [[null, [['Shelf No.', '', 't'], ['Bin No.', '', 't'], ['Created From Catalog Item', 'No', 'b'], ['Search Description', '{d1}', 't'], ['Inventory', '0', 'n'], ['Qty. on Purch. Order', '0', 'n'], ['Qty. on Prod. Order', '0', 'n'], ['Qty. on Component Lines', '0', 'n'], ['Qty. on Sales Order', '0', 'n'], ['Qty. on Service Order', '0', 'n'], ['Qty. on Project Order', '0', 'n'], ['Qty. on Assembly Order', '0', 'n'], ['Qty. on Asm. Component', '0', 'n'], ['Stockout Warning', 'Default (Yes)', 't'], ['Prevent Negative Inventory', 'Default (Yes)', 't'], ['Net Weight', '0', 'n', 'Net Weight (kg)'], ['Gross Weight', '0', 'n', 'Gross Weight (kg)'], ['Unit Volume', '0', 'n', 'Shipping Volume (m³)'], ['Over-Receipt Code', '', 't']]]]],
  ['Costs & Posting', [['Cost Details', [['Costing Method', 'Standard', 't', 'Costing Method'], ['Standard Cost', '0.00', 'n', 'Standard Cost (SGD)'], ['Unit Cost', '0.00', 'n'], ['Indirect Cost %', '0', 'n'], ['Last Direct Cost', '0.00', 'n', 'Original Purchase Price'], ['Net Invoiced Qty.', '0', 'n'], ['Cost is Adjusted', 'Yes', 'b'], ['Cost is Posted to G/L', 'Yes', 'b'], ['Purchase Prices & Discounts', 'Create New…', 'k']]], ['Posting Details', [['Gen. Prod. Posting Group', 'COGS-EQPT', 't', 'Gen. Prod. Posting Group'], ['VAT Prod. Posting Group', 'GOZ', 't', 'VAT Prod. Posting Group'], ['WHT Product Posting Group', '', 't'], ['Inventory Posting Group', 'FG-MFG', 't', 'Inventory Posting Group'], ['Default Deferral Template', '', 't']]], ['Foreign Trade', [['Tariff No.', '', 't', 'Tariff No.'], ['Country/Region of Origin Code', '', 't'], ['Outer Pack', 'PALLET', 't'], ['Dimension(mm)', '', 't', 'Shipping Dimension (WxDxH mm)'], ['M3', '0.00', 'n'], ['HS Code', '', 't', 'HS Code'], ['HS Code Description', '', 't'], ['HS Code VN', '', 't'], ['HS Code ID', '', 't'], ['HS Code MY', '', 't'], ['HS Code CN', '', 't']]]]],
  ['Prices & Sales', [[null, [['Unit Price', '0.00', 'n'], ['Profit %', '0.00', 'n'], ['Sales Prices & Discounts', 'Create New…', 'k'], ['Sales Unit of Measure', '{su}', 't', 'Sales Unit of Measure'], ['Sales Blocked', 'No', 'b'], ['Service Blocked', 'No', 'b']]]]],
  ['Replenishment', [[null, [['Replenishment System', 'Prod. Order', 't', 'Replenishment System'], ['Lead Time Calculation', '15W', 't', 'Lead Time Calculation (Weeks)']]], ['Purchase', [['Vendor No.', 'BPROD-001', 't', 'Vendor No.'], ['Vendor Name', 'Bintan Production', 't'], ['Vendor Item No.', '', 't', 'EXT-TEXT 1 / Vendor Item No.'], ['Vendor Name (Used for …)', 'Bintan Production', 't'], ['Purch. Unit of Measure', '{pu}', 't', 'Purch. Unit of Measure'], ['Purchasing Blocked', 'No', 'b']]], ['Production', [['Manufacturing Policy', 'Make-to-Order', 't', 'Manufacturing Policy'], ['Routing No.', '', 't'], ['Production BOM No.', '', 't'], ['Rounding Precision', '1', 'n'], ['Flushing Method', 'Manual', 't'], ['Scrap %', '0', 'n'], ['Lot Size', '0', 'n'], ['Allow Whse. Overpick', 'No', 'b'], ['Production Blocked', '', 't']]], ['Assembly', [['Assembly Policy', 'Assemble-to-Stock', 't', 'Assembly Policy'], ['Assembly BOM', 'No', 't']]]]],
  ['Planning', [[null, [['Reordering Policy', '', 't'], ['Order Tracking Policy', 'None', 't'], ['Stockkeeping Unit Exists', 'No', 't'], ['Critical', 'No', 'b'], ['Safety Lead Time', '', 't', 'Safety Lead Time (Weeks)'], ['Safety Stock Quantity', '0', 'n']]], ['Lot-for-Lot Parameters', [['Include Inventory', 'No', 'b'], ['Lot Accumulation Period', '', 't'], ['Rescheduling Period', '', 't']]], ['Reorder-Point Parameters', [['Reorder Point', '0', 'n', 'ROP (BC: Reorder Point)'], ['Reorder Quantity', '0', 'n'], ['Maximum Inventory', '0', 'n']]], ['Order Modifiers', [['Minimum Order Quantity', '1', 'n', 'Minimum Order Quantity'], ['Maximum Order Quantity', '0', 'n'], ['Order Multiple', '1', 'n', 'Order Multiple']]]]],
  ['Item Tracking', [[null, [['Item Tracking Code', 'SNTRACK', 't'], ['Serial Nos.', 'SN-PHARMA', 't'], ['Lot Nos.', '', 't'], ['Expiration Calculation', '', 't'], ['Required Fast Track Quantity', '0.00', 'n']]]]],
  ['Warehouse', [[null, [['Warehouse Class Code', '', 't'], ['Put-away Template Code', '', 't'], ['Put-away Unit of Measure Code', '', 't'], ['Phys Invt Counting Period Code', '', 't'], ['Last Phys. Invt. Date', '', 't'], ['Last Counting Period Update', '', 't'], ['Next Counting Start Date', '', 't'], ['Next Counting End Date', '', 't']]]]]
];
const P3_BC_DIMS = [
  ['BU', 'HEALTHCARE', 'Healthcare', 'Business Unit'],
  ['PRODUCT CATEGORY', 'DOWNFLOW BOOTH', 'Downflow Booth', 'Product Category'],
  ['PRODUCT FAMILY', 'A/FLOW CONTAINMENT', 'Airflow Containment', 'Product Family'],
  ['PRODUCT SOURCE', 'EM - CUSTOMIZED', 'EM - Customized', 'Product Source'],
  ['SVC BU', 'SVC-HEALTHCARE', 'SVC-HEALTHCARE', 'Service BU Code']
];
const P3_ENT_MATCH = {
  'Esco Malaysia': {
    ren: { vat_prod_posting_group: 'SST Prod. Posting Group', hs_code: 'HS Code MY' },
    miss: ['tariff_no'],
    extra: {
      Item: [['MY Product Code', '', 't'], ['Halal Certified', 'No', 'b']],
      'Costs & Posting': [['SST Exemption', 'No', 'b'], ['MY Customs Code', '', 't'], ['Customs Tariff Code', '', 't']],
      'Prices & Sales': [['Price Group (MY)', '', 't']],
      Planning: [['MY Safety Stock Days', '0', 'n']],
      Warehouse: [['Bonded Warehouse', 'No', 'b'], ['Bin Type (MY)', '', 't']]
    }
  },
  'Esco Thailand': { ren: { hs_code: 'HS Code TH' }, miss: [], extra: {} }
};
const P3_LBL2KEY = { 'VAT Prod. Posting Group': 'vat_prod_posting_group', 'HS Code': 'hs_code', 'Tariff No.': 'tariff_no' };

function p3CardFor(r, bc) {
  const m = p3IsSite(bc) ? null : P3_ENT_MATCH[bc];
  const fill = v => v.replace('{code}', r.code || '').replace('{d1}', r.d1 || '').replace('{d2}', r.d2 || '').replace('{uom}', r.uom || '').replace('{cat}', r.cat || '').replace('{su}', r.su || '').replace('{pu}', r.pu || '');
  return P3_BC_CARD.map(([sec, groups]) => {
    const gs = groups.map(([g, fs]) => [g, fs.map(([l, v, k, icField]) => {
      const key = P3_LBL2KEY[l];
      if (m && key && m.ren[key]) return { l: m.ren[key], v: fill(v), k, ic: icField, ren: l };
      if (m && key && m.miss.includes(key)) return { l, v: '', k, ic: icField, miss: true };
      return { l, v: fill(v), k, ic: icField };
    })]);
    const ex = m && m.extra[sec];
    if (ex) gs[gs.length - 1][1].push(...ex.map(([l, v, k]) => ({ l, v, k })));
    return { sec, gs };
  });
}

function p3OpenBcItem(code, bc) {
  const r = p3BcItems().find(x => x.code === code); if (!r) return;
  if (p3bci.code !== code) Object.assign(p3bci, { code, q: '', mode: 'all' });
  p3bci.bc = bc || (r.inBC.includes(p3bci.bc) ? p3bci.bc : r.inBC[0]);
  p3RenderBcItem();
}

function p3RenderBcItem() {
  const r = p3BcItems().find(x => x.code === p3bci.code); if (!r) return;
  const bc = p3bci.bc, site = p3IsSite(bc), card = p3CardFor(r, bc), icms = p3bci.mode === 'icms';
  const q = p3bci.q.trim().toLowerCase();
  const hiQ = t => {
    const raw = p3bci.q.trim();
    if (!raw) return esc(t);
    const i = t.toLowerCase().indexOf(raw.toLowerCase());
    return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<mark class="p3-hit">' + esc(t.slice(i, i + raw.length)) + '</mark>' + esc(t.slice(i + raw.length));
  };
  const match = f => (!icms || f.ic) && (!q || f.l.toLowerCase().includes(q) || (f.ic || '').toLowerCase().includes(q));
  const shown = card.map(s => ({ sec: s.sec, gs: s.gs.map(([g, fs]) => [g, fs.filter(f => (icms || !f.miss) && match(f))]).filter(([, fs]) => fs.length) }));
  const total = card.reduce((a, s) => a + s.gs.reduce((b, g) => b + g[1].filter(f => !f.miss).length, 0), 0);
  const nIc = card.reduce((a, s) => a + s.gs.reduce((b, g) => b + g[1].filter(f => f.ic).length, 0), 0) + P3_BC_DIMS.length;
  const fieldsShown = shown.reduce((a, s) => a + s.gs.reduce((b, g) => b + g[1].length, 0), 0);
  const from = site ? bc : (r.inBC.find(p3IsSite) || 'Bintan');
  const dimsOk = !q || 'dimensions'.includes(q) || P3_BC_DIMS.some(d => d[0].toLowerCase().includes(q));
  const cmtOk = !icms && (!q || 'comments'.includes(q));
  const cmts = r.code === '22190000010' && bc === 'Bintan'
    ? [['12/8/2026', 'Febri Putri - requestor']]
    : r.req ? [[P3_FIRST_CREATED[r.code] || '01 Dec 2026', r.req + ' - requestor']] : [];

  const fld = f => '<div class="p3-bci-f' + (f.miss ? ' miss' : '') + '"><dt><span class="lbl">' + hiQ(f.l) + '</span>' +
    (f.ic ? '<span class="p3-icms-tag" title="ICMS field: ' + esc(f.ic) + '">ICMS</span>' : '') + '</dt>' +
    '<dd class="' + (f.miss ? '' : f.v === '' ? 'e' : f.k === 'k' ? 'k' : '') + '">' +
    (f.miss ? 'Not found in this BC' : f.v === '' ? '—' : esc(f.v)) +
    (f.ren ? '<small class="p3-bci-ren">Called "' + esc(f.ren) + '" in ' + esc(from) + ' BC</small>' : '') +
    '</dd></div>';

  const secs = shown.map((s, i) => !s.gs.length ? '' :
    '<section class="p3-bci-sec" id="p3bci-s' + i + '" data-p3bcisec="' + i + '"><h3>' + esc(s.sec) + '<small>' +
    ((n => n + ' field' + (n === 1 ? '' : 's') + (icms ? ' in ICMS' : ''))(s.gs.reduce((a, g) => a + g[1].length, 0))) + '</small></h3>' +
    s.gs.map(([g, fs]) => (g ? '<div class="p3-bci-grp">' + esc(g) + '</div>' : '') + '<dl class="p3-bci-grid">' + fs.map(fld).join('') + '</dl>').join('') +
    '</section>'
  ).join('');

  const dims = !dimsOk ? '' :
    '<section class="p3-bci-sec" id="p3bci-sd" data-p3bcisec="d"><h3>Dimensions<small>Default Dimensions · ' + P3_BC_DIMS.length + '</small></h3>' +
    '<div class="p3-bci-hx" tabindex="0"><table class="p3-bci-tbl"><thead><tr><th>Table ID</th><th>No.</th><th>Dimension Code</th><th>Dimension Value Code</th><th>Dimension Value Name</th><th>Value Posting</th><th>Allowed Values Filter</th></tr></thead><tbody>' +
    P3_BC_DIMS.map(([c, v, n, icField]) => '<tr><td>27</td><td>' + esc(r.code) + '</td><td><span class="p3-bci-dc">' + hiQ(c) + '<span class="p3-icms-tag" title="ICMS field: ' + esc(icField) + '">ICMS</span></span></td><td>' + esc(v) + '</td><td>' + esc(n) + '</td><td class="p3-null">—</td><td class="p3-null">—</td></tr>').join('') +
    '</tbody></table></div><p class="p3-help">Scroll sideways to see every column, like in BC.</p></section>';

  const cmt = !cmtOk ? '' :
    '<section class="p3-bci-sec" id="p3bci-sc" data-p3bcisec="c"><h3>Comments<small>Comment Sheet · ' + cmts.length + '</small></h3>' +
    (cmts.length ? '<table class="p3-bci-tbl p3-bci-cmt"><thead><tr><th>Date</th><th>Comment</th></tr></thead><tbody>' +
      cmts.map(([d, c]) => '<tr><td>' + esc(d) + '</td><td>' + esc(c) + '</td></tr>').join('') +
      '</tbody></table>' : '<p class="p3-help">No comments in this BC.</p>') + '</section>';

  const nav = '<nav class="p3-bci-nav" aria-label="BC item card sections">' +
    shown.map((s, i) => {
      const n = s.gs.reduce((a, g) => a + g[1].length, 0);
      return '<button type="button" data-p3bcij="' + i + '"' + (n ? '' : ' disabled') + '>' + esc(s.sec) + '<span>' + (n || '—') + '</span></button>';
    }).join('') +
    '<hr><button type="button" data-p3bcij="d"' + (dimsOk ? '' : ' disabled') + '>Dimensions<span>' + (dimsOk ? P3_BC_DIMS.length : '—') + '</span></button>' +
    '<button type="button" data-p3bcij="c"' + (cmtOk ? '' : ' disabled') + '>Comments<span>' + (cmtOk ? cmts.length : '—') + '</span></button></nav>';

  const src = icms ? '<div class="p3-bci-src">' + ic('info', 14) + '<span>' +
    (site ? 'Fields in ICMS come from <b>BC Fields Link · Sites · ' + esc(bc) + '</b> (series ' + (r.series || 1) + '): the ICMS form fields linked to a BC field.'
      : 'Fields in ICMS come from <b>BC Fields Link · Entities · ' + esc(from) + ' → ' + esc(bc) + '</b>: the fields ticked to send, matched to ' + esc(bc) + '\'s own BC field names.') +
    '</span>' + (hasPerm('manageBcFieldLinks') ? '<button type="button" class="p3-lnk" id="p3BciLink">Open BC Fields Link</button>' : '') + '</div>' : '';

  const res = q ? '<p class="p3-bci-res">' + fieldsShown + ' field' + (fieldsShown === 1 ? '' : 's') + ' match “' + esc(p3bci.q.trim()) + '” · other sections are hidden while you search</p>' : '';
  const inIcms = r.req ? 'Yes · ' + esc(r.reqNo || '—') + ' · ' + esc(r.req) : 'No · not requested in ICMS';
  const canCmp = hasPerm('icmsBcCheck');

  openModal('<div class="modal p3-bci-dlg"><div class="modal-head">' + mhIc('database') +
    '<div class="p3-icd-title"><div class="mt">BC Item Details</div><div class="p3-icd-tags"><span class="p3-flag code">' + copyableHTML(esc(r.code), r.code, 'item code') + '</span><span class="p3-flag">' + esc(r.d1) + '</span></div></div>' +
    '<button type="button" class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body p3-bci-mb">' +
    '<div class="p3-bci-topcard">' +
    '<div class="p3-bci-tophead"><label for="p3BciBc" class="p3-bci-lbl">BC company</label>' +
    '<div class="p3-v5-sync"><span class="p3-v5-sync-t">Fetched <b>' + esc(p3bci.fetched) + '</b></span><button type="button" class="p3-lnk" id="p3BciFetch">' + ic('refresh', 13) + ' Fetch latest</button></div></div>' +
    '<div class="p3-bci-co"><select class="fb-sel p3-bci-sel" id="p3BciBc">' +
    r.inBC.map((c, i) => '<option value="' + esc(c) + '"' + (c === bc ? ' selected' : '') + '>' + esc(c) + ' · ' + esc(p3BcCompany(c)) + (i === 0 ? ' (first created)' : '') + '</option>').join('') +
    '</select>' +
    '<dl class="p3-bci-card"><div><dt>Fields in this BC</dt><dd>' + total + ' fields · ' + P3_BC_CARD.length + ' sections</dd></div><div><dt>In ICMS</dt><dd>' + inIcms + '</dd></div><div><dt>Blocked in BC</dt><dd>' + (r.code === '22190000010' ? 'Yes' : 'No') + '</dd></div></dl></div>' +
    '<div class="p3-bci-tools"><div class="fb-search p3-bci-q"><span class="fb-ic">' + ic('search', 15) + '</span><input id="p3BciQ" type="search" placeholder="Find a field…" value="' + esc(p3bci.q) + '"></div>' +
    '<div class="p3-viewsw" role="radiogroup" aria-label="Fields shown"><button type="button" role="radio" data-p3bcim="all" class="' + (icms ? '' : 'on') + '" aria-checked="' + (!icms) + '">All fields <span class="tn">' + total + '</span></button><button type="button" role="radio" data-p3bcim="icms" class="' + (icms ? 'on' : '') + '" aria-checked="' + icms + '">Fields in ICMS <span class="tn">' + nIc + '</span></button></div>' +
    '<div class="sp"></div>' +
    (canCmp ? (r.req ? '<button type="button" class="btn btn-md" id="p3BciCmp" onclick="p3cmp.back=true;p3OpenCompare(p3bci.code,p3bci.bc)">' + ic('compare', 15) + ' Compare to ICMS</button>' : '<button type="button" class="btn btn-md" disabled title="This code isn\'t in ICMS, so there is nothing to compare">' + ic('compare', 15) + ' Compare to ICMS</button>') : '') +
    '</div></div>' + src + res +
    '<div class="p3-bci-wrap">' + nav + '<div class="p3-bci-pane" id="p3BciPane" tabindex="0">' + (secs + dims + cmt || '<div class="empty">No field matches. Clear the search to see every field.</div>') + '</div></div>' +
    '</div>' +
    '<div class="modal-foot"><span class="p3-icd-src">Field names and order come from ' + esc(bc) + '\'s BC item card. Read only.</span><div class="sp"></div><button type="button" class="btn" onclick="closeModal()">Close</button></div></div>');

  const pane = document.getElementById('p3BciPane');
  let lock = null, lockT = 0;
  const spy = () => {
    if (!pane) return;
    if (lock) { document.querySelectorAll('[data-p3bcij]').forEach(b => b.classList.toggle('on', b.dataset.p3bcij === lock)); return; }
    const secsEl = [...pane.querySelectorAll('[data-p3bcisec]')];
    let cur = secsEl[0];
    secsEl.forEach(s => { if (s.offsetTop - pane.offsetTop <= pane.scrollTop + 12) cur = s; });
    document.querySelectorAll('[data-p3bcij]').forEach(b => b.classList.toggle('on', !!cur && b.dataset.p3bcij === cur.dataset.p3bcisec));
  };
  if (pane) { pane.onscroll = spy; spy(); pane.addEventListener('wheel', () => { lock = null; }, { passive: true }); }
  const bcSel = document.getElementById('p3BciBc');
  if (bcSel) bcSel.onchange = e => { p3bci.bc = e.target.value; p3RenderBcItem(); };
  const fetchBtn = document.getElementById('p3BciFetch');
  if (fetchBtn) fetchBtn.onclick = () => { p3bci.fetched = p3V5Now(); p3RenderBcItem(); toast('Fetched ' + p3bci.code + ' from ' + p3bci.bc + ' BC'); };
  const qEl = document.getElementById('p3BciQ');
  if (qEl) qEl.oninput = e => { const pos = e.target.selectionStart; p3bci.q = e.target.value; p3RenderBcItem(); const el = document.getElementById('p3BciQ'); if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (err) { } } };
  document.querySelectorAll('[data-p3bcim]').forEach(b => b.onclick = () => { p3bci.mode = b.dataset.p3bcim; p3RenderBcItem(); });
  document.querySelectorAll('[data-p3bcij]').forEach(b => b.onclick = () => {
    const t = document.getElementById('p3bci-s' + b.dataset.p3bcij) || document.getElementById(b.dataset.p3bcij === 'd' ? 'p3bci-sd' : 'p3bci-sc');
    if (!t || !pane) return;
    lock = b.dataset.p3bcij; clearTimeout(lockT); lockT = setTimeout(() => { lock = null; }, 900);
    pane.scrollTo({ top: t.offsetTop - pane.offsetTop, behavior: 'smooth' });
    spy();
  });
  const cmpBtn = document.getElementById('p3BciCmp');
  if (cmpBtn) cmpBtn.onclick = () => { p3cmp.back = true; p3OpenCompare(p3bci.code, p3bci.bc); };
  const lnkBtn = document.getElementById('p3BciLink');
  if (lnkBtn) lnkBtn.onclick = () => { closeModal(); go('entities'); };
}

/* ════════ TAB 3: ICMS ↔ BC CHECK ════════ */
const P3_ST5 = {
  same: ['b-approved', 'Same'],
  empty: ['b-wait', 'Field empty in BC'],
  diff: ['b-rev', 'Field different'],
  miss: ['b-draft', 'Code only in ICMS'],
  onlybc: ['b-issued', 'Code only in BC'],
  notfound: ['b-draft', 'Not found in this BC'],
  notin: ['b-draft', 'Not in BC'],
  noticms: ['b-draft', 'Not in ICMS']
};
const p3Pill5 = (k, extra) => {
  const s = P3_ST5[k] || ['b-wait', k];
  return '<span class="badge ' + s[0] + '"><span class="b-dot"></span>' + esc(String(s[1])) + (extra != null && extra !== '' ? ' · ' + esc(String(extra)) : '') + '</span>';
};
const P3_CHK_ROWS = {
  Bintan: [
    { code: '22190000010', d1: 'DFBG2, SC, SA, AB, 3.6M EW, 1.0M BS', first: 'Bintan', iss: {} },
    { code: '10004801-A0', d1: 'SS304 STRUCTURE, SOFT CAPSULE', first: 'Bintan', iss: { empty: ['Base Unit of Measure', 'Inventory Posting Group'] } },
    { code: '10004800-A0', d1: 'SWITCH POWER SUPPLY 48V', first: 'Bintan', iss: {} },
    { code: '10004785-A0', d1: 'DOOR GASKET, AIRSTREAM', first: 'Bintan', iss: { empty: ['Base Unit of Measure'] } },
    { code: '10000315-A0', d1: 'RAW MATERIALS, SEMI FG, OEM ACCESSORIES', first: 'Bintan', iss: { diff: ['Gen. Prod. Posting Group'] } },
    { code: '10004777-A0', d1: 'SASH WINDOW GLASS 1.2M', first: 'Bintan', iss: { empty: ['Item Category Code', 'Inventory Posting Group'], diff: ['Description 2', 'Standard Cost (SGD)'] } },
    { code: '10004799-A0', d1: 'IP65 ELECTRICAL OUTLET', first: 'Bintan', iss: {} },
    { code: '10004803-A0', d1: 'PRE-FILTER, MESH 50', first: 'Bintan', code5: 'miss', at: '03 Dec 2026' },
    { code: '10004812-A0', d1: 'HINGE, SS', first: '', code5: 'onlybc' },
    { code: '10004401-A0', d1: 'HOSE CLAMP 25MM', first: 'Bintan', iss: { empty: ['Base Unit of Measure', 'Item Category Code', 'Inventory Posting Group'], diff: ['Description 2', 'Gen. Prod. Posting Group'] } }
  ],
  Taicang: [
    { code: '10004798-A0', d1: '200mL conical flask clamp', first: 'Taicang', iss: { empty: ['Item Category Code'] } },
    { code: '10004794-A0', d1: 'Carbon ribbon 731', first: 'Taicang', iss: { diff: ['Base Unit of Measure'] } },
    { code: '10004790-A0', d1: 'CABLE TIE 200MM', first: '', code5: 'onlybc' }
  ],
  'Esco Malaysia': [
    { code: '10004799-A0', d1: 'IP65 ELECTRICAL OUTLET', first: 'Bintan', iss: { empty: ['Inventory Posting Group'] } },
    { code: '10000315-A0', d1: 'RAW MATERIALS, SEMI FG, OEM ACCESSORIES', first: 'Bintan', iss: { empty: ['Sales Unit of Measure'], diff: ['Gen. Prod. Posting Group'] } },
    { code: '22190000010', d1: 'DFBG2, SC, SA, AB, 3.6M EW, 1.0M BS', first: 'Bintan', iss: { empty: ['Inventory Posting Group'] } }
  ]
};
const P3_CHK_FIELDS = ['Base Unit of Measure', 'Inventory Posting Group', 'Gen. Prod. Posting Group', 'Item Category Code', 'Description 2', 'Standard Cost (SGD)', 'Sales Unit of Measure', 'Tariff No.'];
const P3_BY_FIELD = {
  Bintan: [
    ['Base Unit of Measure', 'Base_Unit_of_Measure', 64, 3],
    ['Inventory Posting Group', 'Inventory_Posting_Group', 41, 0],
    ['Gen. Prod. Posting Group', 'Gen_Prod_Posting_Group', 12, 27],
    ['Item Category Code', 'Item_Category_Code', 9, 6],
    ['Description 2', 'Description_2', 6, 5]
  ]
};
const p3ChkRowSt = r => r.code5 ? [r.code5] : Object.keys(r.iss).length ? Object.keys(r.iss) : ['same'];

/* Demo data: the hand-written rows plus generated rows up to the BC's totals. Every count on the page
   (status strip, By field, tab, pager) is counted from this one list, so a number always matches the rows. */
const P3_CHK_POOL = ['CABLE GLAND M20', 'FAN FILTER UNIT', 'HEPA FILTER 610X610', 'LED LAMP 24V', 'SS304 SHEET 1.2MM', 'DOOR HINGE, SS', 'GASKET, SILICONE', 'PCB CONTROLLER', 'UV LAMP 30W', 'CASTER WHEEL 3IN', 'SCREW M4X10', 'POWER CORD 2M', 'LABEL, FRONT PANEL', 'GLASS SASH 1.5M', 'MOTOR BLOWER 230V', 'PRE-FILTER, MESH 30'];
const p3ChkCache = {};
function p3ChkData(bc) {
  if (p3ChkCache[bc]) return p3ChkCache[bc];
  const rows = (P3_CHK_ROWS[bc] || []).map(r => Object.assign({}, r, { iss: Object.assign({}, r.iss || {}) }));
  const t = p3ChkTot(bc);
  const first = p3IsSite(bc) ? bc : 'Bintan';
  let n = 0;
  const add = r => { n++; rows.push(Object.assign({ code: '1001' + String(n).padStart(4, '0') + '-A0', d1: P3_CHK_POOL[n % P3_CHK_POOL.length], first, iss: {} }, r)); };
  const targets = P3_BY_FIELD[bc] || [
    ['Base Unit of Measure', '', Math.ceil(t.empty / 2), Math.ceil(t.diff / 2)],
    ['Item Category Code', '', Math.floor(t.empty / 2), Math.floor(t.diff / 2)]
  ];
  const inField = (fld, k) => rows.filter(r => (r.iss[k] || []).includes(fld)).length;
  const inSt = k => rows.filter(r => p3ChkRowSt(r).includes(k)).length;
  targets.forEach(([fld, , e, d]) => {
    for (let i = inField(fld, 'empty'); i < e; i++) add({ iss: { empty: [fld] } });
    for (let i = inField(fld, 'diff'); i < d; i++) add({ iss: { diff: [fld] } });
  });
  for (let i = inSt('same'); i < t.same; i++) add({});
  for (let i = inSt('miss'); i < t.miss; i++) add({ code5: 'miss' });
  for (let i = inSt('onlybc'); i < t.onlybc; i++) add({ code5: 'onlybc', first: '' });
  return (p3ChkCache[bc] = rows);
}
const p3BcFieldName = f => f.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '');
/* [ICMS field, BC field, items with it empty in BC, items with it different] — counted from the rows */
function p3ByField(bc) {
  const rows = p3ChkData(bc);
  const m = {};
  rows.forEach(r => ['empty', 'diff'].forEach(k => (r.iss[k] || []).forEach(fld => {
    const x = m[fld] || (m[fld] = [0, 0]);
    x[k === 'empty' ? 0 : 1]++;
  })));
  return Object.entries(m)
    .map(([fld, [e, d]]) => [fld, p3BcFieldName(fld), e, d])
    .sort((a, b) => (b[2] + b[3]) - (a[2] + a[3]));
}

const P3_CHK_CATS = ['Status', 'Compare with', 'Field'];
let p3ChkFilterOpen = false, p3ChkFilterCat = 'Status';
let p3ChkApplied = { Status: [], 'Compare with': ['Bintan'], Field: [] };
let p3ChkDraftF = { Status: [], 'Compare with': ['Bintan'], Field: [] };
const p3ChkCloneF = f => Object.fromEntries(P3_CHK_CATS.map(c => [c, (f[c] || []).slice()]));
const p3ChkFilterCount = f => (f.Status || []).length + (f.Field || []).length + ((f['Compare with'] && f['Compare with'][0] && f['Compare with'][0] !== 'Bintan') ? 1 : 0);
/* Item codes per status, counted from the rows (an item with empty and different fields counts in both) */
function p3ChkCounts(bc) {
  const rows = p3ChkData(bc);
  const c = { all: rows.length, same: 0, empty: 0, diff: 0, miss: 0, onlybc: 0 };
  rows.forEach(r => p3ChkRowSt(r).forEach(k => { c[k]++; }));
  return Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v.toLocaleString('en-US')]));
}
function p3ChkFilterOpts(cat) {
  if (cat === 'Status') {
    const cnt = p3ChkCounts(p3chk.bc);
    return [
      ['same', 'Same (' + cnt.same + ')'],
      ['empty', 'Field empty in BC (' + cnt.empty + ')'],
      ['diff', 'Field different (' + cnt.diff + ')'],
      ['miss', 'Code only in ICMS (' + cnt.miss + ')'],
      ['onlybc', 'Code only in BC (' + cnt.onlybc + ')']
    ];
  }
  if (cat === 'Compare with') {
    return p3AllBCs().map(c => {
      const e = P3_ENTITIES.find(x => x.code === c);
      return [c, c + ' · ' + (e ? e.bc : 'ESCO')];
    });
  }
  if (cat === 'Field') {
    return P3_CHK_FIELDS.map(f => [f, f]);
  }
  return [];
}
function toggleP3ChkFilter() {
  p3ChkFilterOpen = !p3ChkFilterOpen;
  if (p3ChkFilterOpen) p3ChkDraftF = p3ChkCloneF(p3ChkApplied);
  renderP3ChkFilterPop();
}
function setP3ChkFilterCat(c) { p3ChkFilterCat = c; renderP3ChkFilterPop(); }
function toggleP3ChkFilterVal(cat, val) {
  if (cat === 'Compare with') {
    p3ChkDraftF['Compare with'] = [val];
    renderP3ChkFilterPop();
    return;
  }
  const arr = p3ChkDraftF[cat] || (p3ChkDraftF[cat] = []);
  const idx = arr.indexOf(val);
  if (idx >= 0) arr.splice(idx, 1); else arr.push(val);
  fpSyncCounts('p3ChkFilterPop', P3_CHK_CATS, p3ChkDraftF);
}
function applyP3ChkFilter() {
  const prevBc = p3chk.bc;
  p3ChkApplied = p3ChkCloneF(p3ChkDraftF);
  if (!p3ChkApplied['Compare with'] || !p3ChkApplied['Compare with'].length) p3ChkApplied['Compare with'] = ['Bintan'];
  p3chk.bc = p3ChkApplied['Compare with'][0];
  p3chk.field = (p3ChkApplied.Field && p3ChkApplied.Field[0]) || '';
  if (p3chk.bc !== prevBc) { p3ChkApplied.Status = []; p3ChkApplied.Field = []; p3chk.field = ''; }
  p3ChkFilterOpen = false;
  p3chk.page = 1;
  renderSummary();
}
function resetP3ChkFilter() {
  p3ChkDraftF = { Status: [], 'Compare with': ['Bintan'], Field: [] };
  p3ChkApplied = { Status: [], 'Compare with': ['Bintan'], Field: [] };
  p3chk.bc = 'Bintan';
  p3chk.field = '';
  p3ChkFilterOpen = false;
  p3chk.page = 1;
  renderSummary();
}
function removeP3ChkApplied(cat, val) {
  if (cat === 'Compare with') {
    p3ChkApplied['Compare with'] = ['Bintan'];
    p3chk.bc = 'Bintan';
  } else {
    p3ChkApplied[cat] = (p3ChkApplied[cat] || []).filter(v => v !== val);
  }
  p3ChkDraftF = p3ChkCloneF(p3ChkApplied);
  p3chk.field = (p3ChkApplied.Field && p3ChkApplied.Field[0]) || '';
  p3chk.page = 1;
  renderSummary();
}
function p3ChkChipsHTML() {
  const shown = {
    Status: p3ChkApplied.Status || [],
    'Compare with': (p3ChkApplied['Compare with'] && p3ChkApplied['Compare with'][0] !== 'Bintan') ? p3ChkApplied['Compare with'] : [],
    Field: p3ChkApplied.Field || []
  };
  return fpChipsHTML({ cats: P3_CHK_CATS, applied: shown, opts: p3ChkFilterOpts, remove: 'removeP3ChkApplied', clear: 'resetP3ChkFilter' });
}
function renderP3ChkFilterPop() {
  const pop = document.getElementById('p3ChkFilterPop'); if (!pop) return;
  const btn = document.getElementById('p3ChkFilterBtn'); if (btn) { btn.classList.toggle('open', p3ChkFilterOpen); btn.setAttribute('aria-expanded', p3ChkFilterOpen); }
  pop.classList.toggle('open', p3ChkFilterOpen);
  if (!p3ChkFilterOpen) { pop.innerHTML = ''; return; }
  pop.innerHTML = fpPopHTML({
    cats: P3_CHK_CATS, cat: p3ChkFilterCat, draft: p3ChkDraftF, opts: p3ChkFilterOpts,
    fn: { cat: 'setP3ChkFilterCat', toggle: 'toggleP3ChkFilterVal', apply: 'applyP3ChkFilter', reset: 'resetP3ChkFilter' }
  });
}

/* Status overview above the table: each count is the filter itself, so the result shows right below it */
/* Same words as the status pills in the table, so the filter and the rows read alike */
const P3_CHK_ST = ['all', 'same', 'empty', 'diff', 'miss', 'onlybc'].map(k => [k, k === 'all' ? 'All' : P3_ST5[k][1]]);
function p3ChkStripHTML(sync) {
  const cnt = p3ChkCounts(p3chk.bc);
  const st = p3ChkApplied.Status || [];
  const cur = !st.length ? 'all' : st.length === 1 ? st[0] : '';
  return '<section class="p3-chk-st" aria-label="Match status">' +
    '<div class="p3-chk-st-row" role="radiogroup" aria-label="Show item codes by status">' +
    P3_CHK_ST.map(([k, t]) => '<button type="button" role="radio" class="p3-chk-st-b' + (cur === k ? ' on' : '') + '" data-p3chkst="' + k + '" aria-checked="' + (cur === k) + '">' +
      '<span class="p3-chk-st-l">' + (k === 'all' ? '' : '<span class="p3-chk-dot d-' + k + '"></span>') + esc(t) + '</span>' +
      '<b>' + esc(cnt[k]) + '</b></button>').join('') +
    '</div>' +
    '<div class="p3-chk-st-sync">' + sync + '</div>' +
    p3ChkByFieldHTML() +
    '</section>';
}

/* By field: which BC fields cause the issues. Folded by default; each number filters the table below. */
function p3ChkByFieldHTML() {
  const st = p3ChkApplied.Status || [], fl = p3ChkApplied.Field || [];
  const isOn = (k, fld) => st.length === 1 && st[0] === k && fl.length === 1 && fl[0] === fld;
  const cell = (k, fld, n) => n
    ? '<button type="button" class="p3-byf-n' + (isOn(k, fld) ? ' on' : '') + '" data-p3byf="' + esc(fld) + '" data-p3byk="' + k + '" aria-pressed="' + isOn(k, fld) + '">' + n.toLocaleString('en-US') + ' item' + (n === 1 ? '' : 's') + '</button>'
    : '<span class="p3-null">0</span>';
  const list = p3ByField(p3chk.bc);
  return '<div class="p3-chk-byf' + (p3chk.byf ? ' open' : '') + '">' +
    '<button type="button" class="p3-chk-byf-t" id="p3ChkByfT" aria-expanded="' + !!p3chk.byf + '" aria-controls="p3ChkByfP">' +
    '<span class="p3-chk-byf-chev">' + ic('chev', 15) + '</span>By field <span class="p3-chk-byf-c">' + list.length + ' fields with issues</span></button>' +
    /* Always in the page; opening animates its height (grid rows 0fr → 1fr) instead of re-rendering */
    '<div class="p3-byf-panel"' + (p3chk.byf ? '' : ' inert') + '><div id="p3ChkByfP"><div class="p3-cmp-wrap p3-byf-card"><table class="p3-cmp-t p3-byf-t"><colgroup><col><col style="width:22%"><col style="width:22%"></colgroup><thead><tr><th>ICMS field → BC field</th><th>Field empty in BC</th><th>Field different</th></tr></thead><tbody>' +
      list.map(([l, bf, e, d]) => '<tr><td><b>' + esc(l) + '</b><span class="k">BC: ' + esc(bf) + '</span></td><td>' + cell('empty', l, e) + '</td><td>' + cell('diff', l, d) + '</td></tr>').join('') +
      '</tbody></table></div><p class="p3-help">Counts item codes per field, so one item code with two fields shows in both rows. Only fields linked in BC Fields Link are compared.</p></div></div>' +
    '</div>';
}

function renderSummaryCheck() {
  const bcs = p3AllBCs();
  if (!bcs.includes(p3chk.bc)) p3chk.bc = 'Bintan';
  if (!p3ChkApplied['Compare with'] || !p3ChkApplied['Compare with'].length) p3ChkApplied['Compare with'] = [p3chk.bc];
  const stSel = p3ChkApplied.Status || [];
  const fldSel = p3ChkApplied.Field || [];
  const q = p3chk.q.trim().toLowerCase();
  const list = p3ChkData(p3chk.bc).filter(r =>
    (!stSel.length || p3ChkRowSt(r).some(s => stSel.includes(s))) &&
    (!fldSel.length || Object.values(r.iss || {}).some(fs => fs.some(f => fldSel.includes(f)))) &&
    (!q || (r.code + ' ' + r.d1).toLowerCase().includes(q))
  );
  const nF = n => n + ' field' + (n > 1 ? 's' : '');
  p3chk.total = list.length;
  const pages = Math.max(1, Math.ceil(list.length / p3chk.per));
  if (p3chk.page > pages) p3chk.page = pages;

  const rows = list.slice((p3chk.page - 1) * p3chk.per, p3chk.page * p3chk.per).map(r => {
    const st = !r.code5 && !Object.keys(r.iss).length
      ? p3Pill5('same')
      : r.code5
        ? p3Pill5(r.code5) + '<span class="p3-help">' + (r.code5 === 'miss' ? 'Registered to ' + esc(p3chk.bc) + ' in ICMS, not found in BC' : 'Maybe an old code made in BC before ICMS') + '</span>'
        : Object.entries(r.iss).map(([k, fs]) => p3Pill5(k, nF(fs.length))).join('');
    return '<tr class="clickable' + (r.code5 === 'onlybc' ? ' p3-onlybc' : '') + '" data-p3chkrow="' + esc(r.code) + '" onclick="if(!event.target.closest(\'button,a,input,label,select\'))p3OpenCompare(this.dataset.p3chkrow)">' +
      '<td class="mono p3-col-code">' + copyableHTML('<button type="button" class="p3-code-link" data-p3cmplink="' + esc(r.code) + '" onclick="event.stopPropagation();p3OpenCompare(this.dataset.p3cmplink)">' + esc(r.code) + '</button>', r.code, 'item code') + '</td>' +
      '<td class="wrap-cell">' + esc(r.d1) + '</td>' +
      '<td>' + (r.first ? '<span class="p3-flag' + (p3IsSite(r.first) ? ' owner' : '') + '">' + esc(r.first) + '</span>' : '<span class="p3-null">—</span>') + '</td>' +
      '<td><div class="p3-stc">' + st + '</div></td>' +
      '<td style="text-align:right"><button type="button" class="btn btn-sm" data-p3cmp="' + esc(r.code) + '" onclick="event.stopPropagation();p3OpenCompare(this.dataset.p3cmp)" aria-label="Details of ' + esc(r.code) + '">Details' + ic('chevright', 14) + '</button></td>' +
      '</tr>';
  }).join('');

  const sync = '<span><b>' + esc(p3chk.bc) + ' BC</b> · synced ' + esc(p3chk.synced) + '</span>' +
    '<button type="button" class="p3-lnk" id="p3ChkSync">' + ic('refresh', 13) + ' Sync now</button>';

  p3SyncRegisterCTA(false);
  p3SyncChkExportCTA(true);
  const fCount = p3ChkFilterCount(p3ChkApplied);

  setView('<div class="reg p3-sum">' +
    '<div class="reg-tools p3-chk-bar" role="toolbar" aria-label="ICMS BC check tools">' +
    '<div class="fb-search"><span class="fb-ic">' + ic('search', 15) + '</span>' +
    '<input type="text" id="p3ChkQ" aria-label="Search item code" placeholder="Search item code…" value="' + esc(p3chk.q) + '">' +
    (p3chk.q ? '<button type="button" class="fb-clear-x" id="p3ChkQX" aria-label="Clear search">' + ic('x', 14) + '</button>' : '') + '</div>' +
    p3SumTabsHTML('check') +
    '<div style="position:relative">' +
    fpBtnHTML({ id: 'p3ChkFilterBtn', count: fCount, onclick: 'toggleP3ChkFilter()', label: 'Filter ICMS BC check' }) +
    '<div id="p3ChkFilterPop" class="fp-pop" role="dialog" onclick="event.stopPropagation()" aria-label="Filters"></div>' +
    '</div>' +
    '</div>' +
    '<div id="p3ChkChips" class="fp-chips-slot">' + p3ChkChipsHTML() + '</div>' +
    p3ChkStripHTML(sync) +
    '<div class="p3-sum-card"><div class="reg-frame">' +
    '<div class="p3-sum-body" style="max-height:none"><table class="reg-table p3-sum-tbl p3-chk-tbl">' +
    '<colgroup><col style="width:155px"><col><col style="width:14%"><col style="width:26%"><col style="width:120px"></colgroup>' +
    '<thead><tr><th class="p3-col-code">Item code</th><th>SKU description 1</th><th>First created</th><th>Status</th><th><span class="sr-only">Actions</span></th></tr></thead>' +
    '<tbody>' + (rows || '<tr><td colspan="5"><div class="empty">No item code matches. Clear the search or pick another status or field.</div></td></tr>') + '</tbody>' +
    '</table></div></div>' +
    '<div class="reg-foot">' + regFootHTML({ total: p3chk.total, page: p3chk.page, per: p3chk.per, sizes: [10, 20, 50], unit: 'item code', pageVar: 'p3chk.page', perVar: 'p3chk.per', render: 'renderSummary()' }) + '</div>' + '</div>' +
    '</div>', true);

  p3BindSumTabs();
  renderP3ChkFilterPop();
  const qEl = document.getElementById('p3ChkQ');
  if (qEl) qEl.oninput = p3KeepFocus('p3ChkQ', v => { p3chk.q = v; p3chk.page = 1; }, renderSummary);
  const qX = document.getElementById('p3ChkQX');
  if (qX) qX.onclick = () => { p3chk.q = ''; p3chk.page = 1; renderSummary(); };
  const setChk = (k, fld) => {
    p3ChkApplied.Status = k === 'all' ? [] : [k];
    p3ChkApplied.Field = fld ? [fld] : [];
    p3ChkDraftF = p3ChkCloneF(p3ChkApplied);
    p3chk.page = 1;
    renderSummary();
  };
  document.querySelectorAll('[data-p3chkst]').forEach(b => b.onclick = () => setChk(b.dataset.p3chkst, ''));
  /* Picking a number folds the panel so the matching rows are right there under the status card */
  const byf = document.querySelector('.p3-chk-byf');
  const setByf = open => {
    p3chk.byf = open;
    if (!byf) return;
    byf.classList.toggle('open', open);
    const t = document.getElementById('p3ChkByfT');
    if (t) t.setAttribute('aria-expanded', open);
    const p = byf.querySelector('.p3-byf-panel');
    if (p) p.inert = !open;
  };
  document.querySelectorAll('[data-p3byf]').forEach(b => b.onclick = () => {
    setByf(false);
    const go = () => setChk(b.dataset.p3byk, b.dataset.p3byf);
    if (p3ReduceMotion()) go(); else setTimeout(go, 260);
  });
  const byfT = document.getElementById('p3ChkByfT');
  if (byfT) byfT.onclick = () => setByf(!p3chk.byf);
  const expBtn = document.getElementById('p3ChkExp');
  if (expBtn) expBtn.onclick = () => toast('Exported ICMS_BC_check_' + p3chk.bc.replace(/\s/g, '_') + '.xlsx (' + p3ChkIssues(p3chk.bc) + ' issues)');
  const syncBtn = document.getElementById('p3ChkSync');
  if (syncBtn) syncBtn.onclick = () => { p3chk.synced = p3V5Now(); renderSummary(); toast('Synced ' + p3chk.bc + ' BC'); };
  document.querySelectorAll('[data-p3cmp]').forEach(b => b.onclick = e => { e.stopPropagation(); p3OpenCompare(b.dataset.p3cmp); });
  document.querySelectorAll('[data-p3cmplink]').forEach(b => b.onclick = e => { e.stopPropagation(); p3OpenCompare(b.dataset.p3cmplink); });
  document.querySelectorAll('[data-p3chkrow]').forEach(tr => tr.onclick = e => { if (e.target.closest('button, a, input, label, select')) return; p3OpenCompare(tr.dataset.p3chkrow); });
}

/* ════════ COMPARE & SUMMARY MODALS ════════ */
const P3_ICMS_FILL = { 'Base Unit of Measure': 'PC', 'Inventory Posting Group': 'RAW-MAT', 'Item Category Code': '501* CARCASS', 'Tariff No.': '8421.39', 'Sales Unit of Measure': 'PC', 'Gen. Prod. Posting Group': 'RAW-MAT', 'Description 2': 'SW-1200-T', 'Standard Cost (SGD)': '48.00' };
const P3_ICMS_DIFF = { 'Description 2': v => v.replace(/-T$/, '') + '-T', 'Gen. Prod. Posting Group': () => 'RAW-MAT', 'Standard Cost (SGD)': () => '48.00', 'Base Unit of Measure': () => 'PC' };
const p3KeyOf = l => l.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

function p3CmpData(code, bc) {
  const known = p3BcItems().find(x => x.code === code) || P3_ITEMS.find(x => x.code === code);
  const r = p3ChkData(bc).find(x => x.code === code) || { code, d1: (known || {}).d1 || '', iss: {} };
  const it = known || {};
  const itm = { code, d1: it.d1 || r.d1, d2: it.d2 || '', uom: it.uom || 'PC', cat: it.cat || '', su: it.su != null ? it.su : (it.uom || 'PC'), pu: it.pu != null ? it.pu : (it.uom || 'PC') };
  const iss = r.iss || {}, mode = r.code5 || '';
  const row = (l, b, bv0, miss) => {
    const k = p3KeyOf(l);
    if (mode === 'miss') return { l, k, b, iv: bv0 || P3_ICMS_FILL[l] || '', bv: '', res: 'notin' };
    if (mode === 'onlybc') return { l, k, b, iv: '', bv: bv0, res: 'noticms' };
    if (miss) return { l, k, b: '', iv: bv0 || P3_ICMS_FILL[l] || '', bv: '', res: 'notfound' };
    if ((iss.empty || []).includes(l)) return { l, k, b, iv: bv0 || P3_ICMS_FILL[l] || '—', bv: '', res: 'empty' };
    if ((iss.diff || []).includes(l)) { const bv = bv0 || 'OLD-VALUE', f = P3_ICMS_DIFF[l]; let iv = f ? f(bv) : bv + ' (ICMS)'; if (iv === bv) iv = bv + ' (ICMS)'; return { l, k, b, iv, bv, res: 'diff' }; }
    return { l, k, b, iv: bv0, bv: bv0, res: 'same' };
  };
  const secs = p3CardFor(itm, bc).map(s => [s.sec, s.gs.flatMap(([, fs]) => fs.filter(f => f.ic).map(f => row(f.ic, f.miss ? '' : f.l, f.v, f.miss)))]).filter(([, fs]) => fs.length);
  secs.push(['Dimensions', P3_BC_DIMS.map(([c, v, , icField]) => row(icField, 'Dimension ' + c, v))]);
  return { r, secs, mode };
}

function p3OpenCompare(code, bc) {
  Object.assign(p3cmp, { code, bc: bc || p3chk.bc });
  if (!bc) p3cmp.back = false;
  /* Open on what needs fixing: an item with issues starts on "Only issues"; a clean one shows all fields */
  const { secs } = p3CmpData(p3cmp.code, p3cmp.bc);
  p3cmp.only = secs.some(([, fs]) => fs.some(x => x.res !== 'same'));
  p3RenderCompare();
}

function p3RenderCompare() {
  const { r, secs, mode } = p3CmpData(p3cmp.code, p3cmp.bc);
  const all = secs.flatMap(([, fs]) => fs);
  const cnt = k => all.filter(f => f.res === k).length;
  const bcOpts = [...new Set([p3cmp.bc, ...((p3BcItems().find(x => x.code === p3cmp.code) || {}).inBC || [])])].sort((a, b) => a.localeCompare(b));
  const caps = '<span class="p3-cmp-n">' + (mode ? '<b>' + all.length + '</b> linked fields' : '<b>' + all.length + '</b> fields in both ICMS and ' + esc(p3cmp.bc) + ' BC') + '</span>' +
    (mode ? p3Pill5(mode) : ['same', 'empty', 'diff', 'notfound'].filter(k => cnt(k)).map(k => p3Pill5(k, cnt(k))).join(''));
  const note = mode === 'miss'
    ? '<div class="p3-v5-banner">' + ic('info', 16) + '<div>ICMS shows this code as registered to <b>' + esc(p3cmp.bc) + '</b>' + (r.at ? ' on ' + esc(r.at) : '') + ', but ' + esc(p3cmp.bc) + ' BC doesn\'t have it. It may have been deleted or blocked in BC, or the registration didn\'t finish.</div></div>'
    : mode === 'onlybc'
      ? '<div class="p3-v5-banner">' + ic('info', 16) + '<div>This code is in ' + esc(p3cmp.bc) + ' BC but not in ICMS. It may be an old code made in BC before ICMS.</div></div>' : '';
  const shown = secs.map(([s, fs]) => [s, p3cmp.only ? fs.filter(f => f.res !== 'same') : fs]).filter(([, fs]) => fs.length);
  const cls = { empty: 'e', diff: 'd', notfound: 'n', notin: 'n', noticms: 'n', same: '' };

  openModal('<div class="modal p3-xl-dlg"><div class="modal-head">' +
    mhIc('compare') +
    '<div class="p3-icd-title"><div class="mt">Compare</div><div class="p3-icd-tags"><span class="p3-flag code">' + copyableHTML(esc(p3cmp.code), p3cmp.code, 'item code') + '</span><span class="p3-flag owner">ICMS ↔ ' + esc(p3cmp.bc) + ' BC</span></div></div>' +
    '<span class="p3-cmp-hacts">' +
    (p3cmp.back ? '<button type="button" class="btn btn-sm p3-cmp-hback" id="p3CmpBack" onclick="p3cmp.back=false;p3OpenBcItem(p3cmp.code,p3cmp.bc)">' + ic('chevleft', 15) + ' Back</button>' : '') +
    '<button type="button" class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button>' +
    '</span></div>' +
    '<div class="modal-body p3-cmp-mb">' +
    '<div class="p3-cmp-topcard">' +
    '<div class="p3-cmp-top"><label class="p3-chk-sel"><span>Compare with</span><select class="fb-sel" id="p3CmpBc">' + bcOpts.map(c => '<option value="' + esc(c) + '"' + (c === p3cmp.bc ? ' selected' : '') + '>' + esc(c) + ' BC</option>').join('') + '</select></label>' +
    '<div class="p3-viewsw" role="radiogroup" aria-label="Rows shown"><button type="button" role="radio" data-p3cmpo="0" class="' + (p3cmp.only ? '' : 'on') + '" aria-checked="' + (!p3cmp.only) + '">All fields</button><button type="button" role="radio" data-p3cmpo="1" class="' + (p3cmp.only ? 'on' : '') + '" aria-checked="' + p3cmp.only + '">Only issues</button></div>' +
    '<div class="sp"></div><p class="p3-v5-sync"><span>Fetched <b>' + esc(p3cmp.fetched) + '</b></span><button type="button" class="p3-lnk" id="p3CmpFetch">' + ic('refresh', 13) + ' Fetch latest</button></p></div>' +
    '<div class="p3-cmp-caps">' + caps + '</div>' +
    '</div>' +
    '<div class="p3-cmp-secs">' + note +
    (shown.map(([s, fs]) => '<section class="p3-cmp-card"><div class="p3-cmp-card-h"><span>' + esc(s) + '</span><small>' + fs.length + ' field' + (fs.length === 1 ? '' : 's') + '</small></div><div class="p3-cmp-wrap"><table class="p3-cmp-t"><colgroup><col style="width:30%"><col style="width:22%"><col style="width:28%"><col></colgroup><thead><tr><th>ICMS field</th><th>ICMS value</th><th>BC value</th><th>Result</th></tr></thead><tbody>' +
      fs.map(f => '<tr class="' + (cls[f.res] || '') + '"><td><b>' + esc(f.l) + '</b><span class="k">' + esc(f.k) + '</span></td><td>' + (f.iv ? esc(f.iv) : '<span class="emp">' + (f.res === 'noticms' ? 'Not in ICMS' : '—') + '</span>') + '</td>' +
        '<td>' + (f.bv ? esc(f.bv) : '<span class="emp">' + (f.res === 'empty' ? 'Empty' : f.res === 'notin' ? 'Not in BC' : f.res === 'notfound' ? 'Not found in this BC' : '—') + '</span>') + '<span class="k">' + (f.b ? 'BC: ' + esc(f.b) : 'Pick a field in BC Fields Link') + '</span></td><td>' + p3Pill5(f.res) + '</td></tr>').join('') +
      '</tbody></table></div></section>').join('') || '<div class="empty">No issues. Every linked field is the same in ICMS and this BC.</div>') +
    '</div></div>' +
    '<div class="modal-foot">' +
    (mode === 'miss' && canAccessPage('registrations') ? '<button type="button" class="btn" onclick="closeModal();go(\'registrations\')">Open Entity registrations</button>' : '<span class="p3-help">Rows are the fields in both ICMS and ' + esc(p3cmp.bc) + ' BC, as in BC Item Details → Fields in ICMS. Read only.</span>') +
    '<div class="sp"></div><button type="button" class="btn" onclick="closeModal()">Close</button></div></div>');

  const bcSel = document.getElementById('p3CmpBc');
  if (bcSel) bcSel.onchange = e => { p3cmp.bc = e.target.value; p3RenderCompare(); };
  document.querySelectorAll('[data-p3cmpo]').forEach(b => b.onclick = () => { p3cmp.only = b.dataset.p3cmpo === '1'; p3RenderCompare(); });
  const fetchBtn = document.getElementById('p3CmpFetch');
  if (fetchBtn) fetchBtn.onclick = () => { p3cmp.fetched = p3V5Now(); p3RenderCompare(); toast('Fetched ' + p3cmp.code + ' from ' + p3cmp.bc + ' BC'); };
}

document.addEventListener('click', e => {
  if (p3v5.open && !e.target.closest('.p3-bcf')) {
    p3v5.open = false;
    p3RefreshShowBcs();
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && p3v5.open) {
    p3v5.open = false;
    p3RefreshShowBcs();
  }
});
