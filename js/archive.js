/* Archive page + archive / restore actions */
/* ════════ ARCHIVE ════════ */

/* Antonitte (Admin) and the System Admin are the only roles that may archive a
   request or open the Archive. Everyone else gets no nav entry and a blocked page. */
const ARCHIVE_ROLES = ['admin', 'superadmin'];
function canArchive() { return typeof hasPerm === 'function' ? hasPerm('archiveRequests') : ARCHIVE_ROLES.indexOf(ROLE) >= 0; }

const ARCH_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function archToday() { const d = new Date(); return ('0' + d.getDate()).slice(-2) + ' ' + ARCH_MONTHS[d.getMonth()] + ' ' + d.getFullYear(); }
function archWho() { return (ROLE_INFO[ROLE] || {}).name || 'Admin'; }

/* Archiving flags the request rather than deleting it. Indices into QUEUE stay stable
   (every queue/review action addresses a request by index) and the item detail plus the
   whole activity log survive the move. */
function activeQueue() { return QUEUE.filter(q => !q.archived); }
function archivedRows() { return QUEUE.map((q, i) => ({ q, i })).filter(o => o.q.archived); }

/* ── archive ── */
function archiveBtn(q, i) {
  if (!canArchive() || q.archived) return '';
  return '<button class="icon-btn" title="Archive ' + esc(q.no) + '" onclick="archiveRequest(' + i + ',event)">' + ic('archive', 15) + '</button>';
}
function archiveRequest(i, e) {
  if (e) e.stopPropagation();
  if (!canArchive()) { toast('Only the Admin and System Admin can archive requests', false); return; }
  const q = QUEUE[i]; if (!q || q.archived) return;
  const stillOpen = q.status !== 'issued';
  openModal('<div class="modal" style="max-width:480px"><div class="modal-head"><div><div class="mt">Archive ' + esc(q.no) + '?</div>' +
    '<div class="ms">It leaves the active request queue and moves to the Archive.</div></div>' +
    '<button class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body"><div class="revert-info" style="margin-top:0">' +
    '<div class="ri-row"><span class="ri-k">Requestor</span><span class="ri-v">' + esc(q.requestor) + '</span></div>' +
    '<div class="ri-row"><span class="ri-k">ESCO entity</span><span class="ri-v">' + esc(q.entity) + '</span></div>' +
    '<div class="ri-row"><span class="ri-k">Items</span><span class="ri-v">' + q.lines.length + ' lines</span></div>' +
    '<div class="ri-row"><span class="ri-k">Status</span><span class="ri-v">' + statusBadge(q.status) + '</span></div>' +
    '</div>' +
    (stillOpen
      ? '<div class="reject-box"><div style="font-weight:700;color:var(--warning);display:flex;align-items:center;gap:8px">' + ic('alert', 16) + 'Not issued yet</div>' +
      '<div style="font-size:var(--fs-sub);color:var(--fg-2);margin-top:6px">This request is still <b>' + esc(shortStatus(q.status)) + '</b>. Archiving pulls it out of the approval and issuance flow. You can restore it from the Archive if that was a mistake.</div></div>'
      : '<div class="t-sub" style="margin-top:12px">Item detail and the full activity log stay available in the Archive.</div>') +
    '</div>' +
    '<div class="modal-foot"><button class="btn" onclick="closeModal()">Cancel</button>' +
    '<button class="btn btn-primary" onclick="doArchive(' + i + ')">Archive request</button></div></div>');
}
function doArchive(i) {
  const q = QUEUE[i], when = archToday(), who = archWho();
  q.archived = true; q.archivedAt = when; q.archivedBy = who;
  q.activity = [{ t: 'Archived', m: when + ' · ' + who, s: 'Moved out of the active request queue — details and history kept in the Archive.' }].concat(q.activity || []);
  closeModal();
  toast(q.no + ' moved to the Archive');
  /* From the queue table just repaint it; from a request detail page there is nothing
     left to show, so fall through to the Archive. */
  if (document.getElementById('queueWrap')) renderQueueTable(); else go('archive');
}

/* ── restore ── */
function restoreRequest(i, e) {
  if (e) e.stopPropagation();
  if (!canArchive()) { toast('Only the Admin and System Admin can restore requests', false); return; }
  const q = QUEUE[i]; if (!q || !q.archived) return;
  openModal('<div class="modal" style="max-width:440px;text-align:center"><div class="modal-body" style="padding:30px 26px">' +
    '<div class="center-icon" style="background:var(--warning-bg);color:var(--warning)">' + ic('rotate', 24) + '</div>' +
    '<div style="font-size:var(--fs-section);font-weight:700;margin-bottom:6px">Restore ' + esc(q.no) + '?</div>' +
    '<div style="font-size:var(--fs-body);color:var(--fg-2)">It goes back to the active request queue at <b>' + esc(shortStatus(q.status)) + '</b> — exactly where it left off.</div></div>' +
    '<div class="modal-foot" style="justify-content:center"><button class="btn" onclick="closeModal()">Cancel</button>' +
    '<button class="btn btn-primary" onclick="doRestore(' + i + ')">Restore to queue</button></div></div>');
}
function doRestore(i) {
  const q = QUEUE[i], when = archToday(), who = archWho();
  q.archived = false; q.archivedAt = null; q.archivedBy = null;
  q.activity = [{ t: 'Restored from Archive', m: when + ' · ' + who, s: 'Returned to the active request queue.' }].concat(q.activity || []);
  closeModal();
  toast(q.no + ' restored to the request queue');
  if (document.getElementById('archWrap')) renderArchiveTable(); else go('archive');
}

/* ── page ── */
let archQuery = '', archPage = 1, archPer = 10;
const ARCH_PAGE_SIZES = [10, 20, 50];
let aFilterOpen = false, aFilterCat = 'Status', aFilterQ = '';
const A_FILTER_CATS = ['Status', 'Type', 'Series Category', 'Bulk Request', 'Sellable', 'Site', 'Requestor'];
let aApplied = { Status: [], Type: [], 'Series Category': [], 'Bulk Request': [], Sellable: [], Site: [], Requestor: [] };
let aDraftF = { Status: [], Type: [], 'Series Category': [], 'Bulk Request': [], Sellable: [], Site: [], Requestor: [] };
const A_FILTER_IC = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>';
function aCloneF(f) { const o = {}; A_FILTER_CATS.forEach(c => o[c] = (f[c] || []).slice()); return o; }
function aFilterCount(f) { return A_FILTER_CATS.reduce((n, c) => n + (f[c] ? f[c].length : 0), 0); }
function aFilterOpts(cat) {
  if (cat === 'Status') return [['pending', 'Pending Approval'], ['revision', 'Revision Required'], ['generated', 'Item Code Generated'], ['issued', 'Created in BC']];
  if (cat === 'Type') return SERIES.map(s => [s.group, s.prefix + ' Series ' + (GROUP_LABEL[s.group] || s.group)]);
  if (cat === 'Series Category') {
    const out = [];
    SERIES.forEach(s => (seriesCatsFor(s.group) || []).forEach(c => out.push([c.id, c.label + ' (' + s.prefix + ' Series)'])));
    return out;
  }
  if (cat === 'Bulk Request') return [['yes', 'Bulk Requests'], ['no', 'Non-Bulk Requests']];
  if (cat === 'Sellable') return [['yes', 'Sellable'], ['no', 'Non-Sellable']];
  if (cat === 'Site') return SITES.map(s => [s.id, s.name]);
  if (cat === 'Requestor') return [...new Set(archivedRows().map(o => o.q.requestor).filter(Boolean))].map(n => [n, n]);
  return [];
}
function toggleAFilter() {
  aFilterOpen = !aFilterOpen;
  if (aFilterOpen) { aDraftF = aCloneF(aApplied); aFilterQ = ''; }
  renderAFilterPop();
}
function setAFilterCat(c) { aFilterCat = c; aFilterQ = ''; renderAFilterPop(); }
function toggleAFilterVal(cat, val) {
  const arr = aDraftF[cat] || (aDraftF[cat] = []);
  const idx = arr.indexOf(val);
  if (idx >= 0) arr.splice(idx, 1); else arr.push(val);
  renderAFilterPop();
}
function applyAFilter() { aApplied = aCloneF(aDraftF); aFilterOpen = false; archPage = 1; renderArchive(); }
function resetAFilter() { A_FILTER_CATS.forEach(c => { aDraftF[c] = []; aApplied[c] = []; }); aFilterQ = ''; aFilterOpen = false; archPage = 1; renderArchive(); }
function renderAFilterPop() {
  const pop = document.getElementById('aFilterPop'); if (!pop) return;
  const fBtn = document.getElementById('aFilterBtn');
  if (fBtn) {
    const fActive = aFilterOpen || aFilterCount(aApplied) > 0;
    fBtn.style.borderColor = fActive ? 'var(--primary)' : '';
    fBtn.style.boxShadow = aFilterOpen ? '0 0 0 2px rgba(0,71,133,.18)' : '';
    fBtn.style.background = fActive ? 'var(--primary-50, #eef4fb)' : '';
    fBtn.style.color = fActive ? 'var(--primary)' : '';
  }
  pop.style.display = aFilterOpen ? 'block' : 'none';
  if (!aFilterOpen) return;
  const selChips = [];
  A_FILTER_CATS.forEach(c => (aDraftF[c] || []).forEach(v => {
    const opt = aFilterOpts(c).find(o => o[0] === v);
    selChips.push('<span style="display:inline-flex;align-items:center;gap:6px;background:var(--bg);border:1px solid var(--border);border-radius:999px;padding:4px 10px;font-size:12.5px;color:var(--fg)"><span><b>' + esc(c) + ':</b> ' + esc(opt ? opt[1] : v) + '</span><button type="button" style="border:0;background:none;cursor:pointer;padding:0;line-height:1;color:var(--fg-2);font-size:14px" onclick="toggleAFilterVal(\'' + c + '\',\'' + esc(v) + '\')">&times;</button></span>');
  }));
  const q = aFilterQ.trim().toLowerCase();
  const opts = aFilterOpts(aFilterCat).filter(([, lbl]) => !q || lbl.toLowerCase().includes(q));
  pop.innerHTML =
    '<div style="padding:12px 14px;border-bottom:1px solid var(--border)">' +
    '<div style="font-size:11px;font-weight:700;letter-spacing:.04em;color:var(--fg-2);margin-bottom:6px">SELECTED FILTER</div>' +
    (selChips.length ? '<div style="display:flex;flex-wrap:wrap;gap:6px">' + selChips.join('') + '</div>' : '<div style="font-size:12.5px;color:var(--fg-3, #94a3b8)">No filters selected yet.</div>') +
    '</div>' +
    '<div style="display:flex;min-height:220px;max-height:270px">' +
    '<div style="width:152px;border-right:1px solid var(--border);padding:6px 0;background:var(--bg)">' +
    A_FILTER_CATS.map(c => {
      const cnt = (aDraftF[c] || []).length;
      const act = c === aFilterCat;
      return '<button type="button" onclick="setAFilterCat(\'' + c + '\')" style="width:100%;text-align:left;padding:9px 14px;border:0;border-left:3px solid ' + (act ? 'var(--primary)' : 'transparent') + ';background:' + (act ? 'var(--primary-50, #eef4fb)' : 'transparent') + ';color:' + (act ? 'var(--primary)' : 'var(--fg)') + ';font-weight:' + (act ? '600' : '500') + ';font-size:13px;cursor:pointer;display:flex;justify-content:space-between;align-items:center">' +
        '<span>' + esc(c) + '</span>' + (cnt ? '<span style="font-size:11px;color:var(--primary);font-weight:700">' + cnt + '</span>' : '') + '</button>';
    }).join('') +
    '</div>' +
    '<div style="flex:1;padding:10px 14px;display:flex;flex-direction:column;min-width:0">' +
    '<div style="display:flex;align-items:center;gap:8px;border:1px solid var(--border-input);border-radius:8px;padding:6px 10px;margin-bottom:10px;background:var(--bg);transition:border-color .15s,box-shadow .15s">' +
    '<input type="text" placeholder="Search" value="' + esc(aFilterQ) + '" onfocus="this.parentElement.style.borderColor=\'var(--primary)\';this.parentElement.style.boxShadow=\'0 0 0 2px rgba(0,71,133,.14)\'" onblur="this.parentElement.style.borderColor=\'var(--border-input)\';this.parentElement.style.boxShadow=\'none\'" oninput="aFilterQ=this.value;renderAFilterPop()" style="border:0;outline:none;background:transparent;width:100%;font-size:13px;color:var(--fg)">' +
    '<span style="color:var(--fg-2);display:inline-flex">' + ic('search', 14) + '</span></div>' +
    '<div style="overflow-y:auto;flex:1;display:flex;flex-direction:column;gap:8px">' +
    (opts.length ? opts.map(([val, lbl]) => {
      const chk = (aDraftF[aFilterCat] || []).includes(val);
      return '<label style="display:flex;align-items:flex-start;gap:8px;font-size:13px;cursor:pointer;padding:2px 0;line-height:1.35"><input type="checkbox" style="margin-top:2px;accent-color:var(--primary)"' + (chk ? ' checked' : '') + ' onchange="toggleAFilterVal(\'' + aFilterCat + '\',\'' + esc(val) + '\')"><span>' + esc(lbl) + '</span></label>';
    }).join('') : '<div style="font-size:12.5px;color:var(--fg-2);padding:8px 0">No options</div>') +
    '</div>' +
    '</div>' +
    '</div>' +
    '<div style="padding:10px 14px;border-top:1px solid var(--border);display:flex;align-items:center;justify-content:flex-end;gap:10px">' +
    '<button type="button" class="btn btn-sm btn-ghost" onclick="resetAFilter()">Reset</button>' +
    '<button type="button" class="btn btn-sm btn-primary" onclick="applyAFilter()">Apply</button>' +
    '</div>';
}
function archReset() { archQuery = ''; A_FILTER_CATS.forEach(c => { aApplied[c] = []; aDraftF[c] = []; }); aFilterOpen = false; archPage = 1; renderArchive(); }
function archReset_state() { archQuery = ''; archPage = 1; A_FILTER_CATS.forEach(c => { aApplied[c] = []; aDraftF[c] = []; }); aFilterOpen = false; }
function archFiltered() {
  const s = archQuery.trim().toLowerCase();
  const stMatch = (r) => { if (!aApplied.Status.length) return true; return aApplied.Status.some(v => v === 'pending' ? r.stage === 'approve' : (v === 'revision' ? r.status === 'revision' : (v === 'generated' ? ['generated', 'bc_partial'].includes(r.status) : (v === 'issued' ? r.status === 'issued' : false)))); };
  return archivedRows().filter(({ q }) => {
    if (!stMatch(q)) return false;
    if (aApplied.Type.length && !(q.types || []).some(t => aApplied.Type.includes(t))) return false;
    if (aApplied['Series Category'].length && !(q.lines || []).some(l => aApplied['Series Category'].includes(l.seriesCat))) return false;
    if (aApplied['Bulk Request'].length && !aApplied['Bulk Request'].includes(q.bulk ? 'yes' : 'no')) return false;
    if (aApplied.Sellable.length && !aApplied.Sellable.includes(q.sellable ? 'yes' : 'no')) return false;
    if (aApplied.Site.length && !aApplied.Site.includes(q.site)) return false;
    if (aApplied.Requestor.length && !aApplied.Requestor.includes(q.requestor)) return false;
    if (s) { const hay = [q.no, q.requestor, q.entity, q.requested, q.archivedAt, q.archivedBy, (q.types || []).map(typeShort).join(' '), shortStatus(q.status)].join(' ').toLowerCase(); if (!hay.includes(s)) return false; }
    return true;
  });
}
function renderArchive() {
  if (!canArchive()) { setView(roNote('The Archive is restricted to the Admin and the System Admin.')); return; }
  const rows = archivedRows();
  const fCount = aFilterCount(aApplied);
  const active = archQuery || fCount;
  setView('<div class="reg">' +
    '<div class="reg-tools" role="toolbar" aria-label="Archive tools" style="position:relative">' +
    '<div class="fb-search"><span class="fb-ic">' + ic('search', 15) + '</span>' +
    '<input type="text" aria-label="Search archived requests" placeholder="Search request no, requestor, entity, archived by…" value="' + esc(archQuery) + '" oninput="archQuery=this.value;archPage=1;renderArchiveTable()">' +
    (archQuery ? '<button type="button" class="fb-clear-x" aria-label="Clear search" title="Clear" onclick="archQuery=\'\';renderArchive()">' + ic('x', 14) + '</button>' : '') + '</div>' +
    '<div style="position:relative">' +
    '<button type="button" id="aFilterBtn" class="btn btn-md" onclick="toggleAFilter()" aria-label="Filter archive" style="position:relative;display:inline-flex;align-items:center;justify-content:center;padding:0 10px;' + (fCount ? 'background:var(--primary-50, #eef4fb);border-color:var(--primary);color:var(--primary)' : '') + '">' + A_FILTER_IC + (fCount ? '<span style="position:absolute;top:-6px;right:-6px;min-width:18px;height:18px;border-radius:999px;background:var(--primary);color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 4px;line-height:1">' + fCount + '</span>' : '') + '</button>' +
    '<div id="aFilterPop" style="display:none;position:absolute;top:calc(100% + 6px);left:0;width:440px;background:var(--bg);border:1px solid var(--border);border-radius:var(--radius-card);box-shadow:var(--shadow-lg);z-index:40;overflow:hidden"></div>' +
    '</div>' +
    (active ? '<button type="button" class="fb-reset" onclick="archReset()" style="display:inline-flex;align-items:center;gap:4px;color:var(--primary)">' + ic('x', 13) + ' Reset</button>' : '') +
    '<div class="sp"></div>' +
    '<span class="fb-count" id="archCount"></span>' +
    '</div>' +
    '<div class="banner banner-arch reg-banner">' + ic('archive', 16) + '<div><b>Archived requests (' + rows.length + ')</b> — Moved out of the active queue. Item details and the full activity log remain available.</div></div>' +
    '<div class="reg-frame" id="archWrap"></div>' +
    '<div class="reg-foot" id="archFoot"></div>' +
    '</div>', true);
  renderAFilterPop();
  renderArchiveTable();
}
function renderArchiveTable() {
  const all = archFiltered(), total = all.length, pages = Math.max(1, Math.ceil(total / archPer));
  archPage = Math.min(Math.max(1, archPage), pages);
  const items = all.slice((archPage - 1) * archPer, archPage * archPer);
  const fullTotal = archivedRows().length;
  const cnt = document.getElementById('archCount'); if (cnt) cnt.textContent = total + ' of ' + fullTotal;
  const wrap = document.getElementById('archWrap'); if (!wrap) return;
  wrap.innerHTML = '<table class="reg-table"><thead><tr><th>Request no.</th><th>Requestor</th><th>ESCO entity</th><th>Type</th><th>Status</th><th>Archived on</th><th>Archived by</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>' +
    (items.length ? items.map(({ q, i }) => '<tr class="clickable" tabindex="0" onclick="viewArchived(' + i + ')" onkeydown="if(event.key===\'Enter\')viewArchived(' + i + ')" title="Open ' + esc(q.no) + '">' +
      '<td class="mono">' + q.no + '</td><td>' + esc(q.requestor) + '</td><td>' + esc(q.entity) + '</td><td>' + typeCell(q) + '</td><td>' + statusBadge(q.status) + '</td><td>' + esc(q.archivedAt || '—') + '</td><td>' + esc(q.archivedBy || '—') + '</td>' +
      '<td class="reg-go"><span class="reg-acts">' +
      ic('cright', 16) +
      '</span></td></tr>').join('')
      : '<tr><td colspan="8"><div class="empty archive-empty"><span class="archive-empty-icon">' + ic('archive', 22) + '</span><span>' + (fullTotal ? 'No archived requests match your filters.' : 'Nothing archived yet — use the Archive action in the Request Queue.') + '</span></div></td></tr>') +
    '</tbody></table>';
  const foot = document.getElementById('archFoot'); if (!foot) return;
  foot.innerHTML = regFootHTML({ total, page: archPage, per: archPer, sizes: ARCH_PAGE_SIZES, unit: 'request', pageVar: 'archPage', perVar: 'archPer', render: 'renderArchiveTable()' });
}
function viewArchived(i) {
  const q = QUEUE[i]; if (!q) return;
  if (!canArchive()) { go('dashboard'); return; }
  CUR_REQ = q; detailTab = (q.types || [])[0];
  const hasHier = !!(q.hierarchy && q.hierarchy.length);
  const pt = document.getElementById('pageTitle');
  if (pt) pt.innerHTML = '<button type="button" class="btn btn-sm" onclick="go(\'archive\')">' + ic('aleft', 15) + ' Back to Archive</button>';
  setView('<div class="banner banner-arch">' + ic('archive', 16) + '<div>Archived on <b>' + esc(q.archivedAt || '—') + '</b> by <b>' + esc(q.archivedBy || '—') + '</b>. Read-only — approval and issuance actions are no longer available.</div></div>' +
    detailHeaderHTML(q) +
    '<div style="margin-bottom:18px">' + itemDetailCard() + '</div>' +
    (hasHier ? hierCard(q, {}) : '') +
    '<div style="margin-top:18px">' + activityLogCard(q.activity) + '</div>');
  renderItemDetail();
}
