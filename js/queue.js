/* Request Queue page (approver + admin) */
/* ════════ REQUEST QUEUE (approver + admin) ════════ */
const QBANNER = {
  requestor: 'Read-only view of the request queue — you can see where each request stands. Only approvers and the admin can take action.',
  approver: 'Requests awaiting your approval. <b>Approve</b> to pass it to the next step, or <b>return for revision</b> with a comment.',
  admin: 'Requests awaiting final approval and item code issuance. <b>Approve</b> as final approver, then <b>Issue code in BC</b> once the code is generated.',
  superadmin: 'System Admin oversight — you can review, approve, <b>revert an approval</b>, and issue codes for any request.',
  editor: 'Editor view — once the item code is <b>generated</b>, you can open a request and <b>edit its item-line data</b>. Editors cannot approve or reject requests.'
};
function queueAction(q, i) {
  const btn = (lbl) => '<button type="button" class="btn btn-sm" onclick="event.stopPropagation();review(' + i + ')">' + lbl + '</button>';
  if (ROLE === 'requestor') return '';
  if (ROLE === 'editor') return q.status === 'generated' ? btn(ic('pencil', 14) + ' Edit') : '';
  const canBC = typeof hasPerm === 'function' ? hasPerm('createInBC') : (ROLE === 'admin' || ROLE === 'superadmin');
  if (q.status === 'bc_partial') return canBC ? btn('Review BC status') : '';
  if (q.status === 'generated') return canBC ? btn('Issue in BC') : '';
  if (q.status === 'issued') return '';
  if (q.stage === 'approve') {
    const cur = q.hierarchy.find(s => s.state === 'cur'); const isFinal = !!(cur && /final/i.test(cur.role));
    let mine = false;
    if (ROLE === 'superadmin') mine = true; else if (ROLE === 'admin') mine = isFinal; else if (ROLE === 'approver') mine = !isFinal;
    return mine ? btn('Review') : '';
  }
  return '';
}
function roNote(msg) { return '<div class="banner" style="margin:0">' + ic('info', 16) + '<div>' + msg + '</div></div>'; }
let queueFilter = 'all', queueQuery = '', queueTypeF = 'all', queueSiteF = 'all', queuePage = 1, queuePer = 10;
let qFilterOpen = false, qFilterCat = 'Status', qFilterQ = '';
const Q_FILTER_CATS = ['Status', 'Next step', 'Waiting', 'Type', 'Series Category', 'Bulk Request', 'Sellable', 'Site', 'Requestor'];
const Q_ALL_CATS = Q_FILTER_CATS.concat('Created date'); // set by the dashboard's date filter: shown as a chip, not in the popover
let qApplied = {}, qDraftF = {}, qSort = ''; // qSort: '' | 'oldest' | 'newest'
Q_ALL_CATS.forEach(c => { qApplied[c] = []; qDraftF[c] = []; });
function qCloneF(f) { const o = {}; Q_ALL_CATS.forEach(c => o[c] = (f[c] || []).slice()); return o; }
function qFilterCount(f) { return Q_ALL_CATS.reduce((n, c) => n + (f[c] ? f[c].length : 0), 0); }
function qFilterOpts(cat) {
  if (cat === 'Status') return [['pending', 'Pending Approval', 'Waiting for site or final approval'], ['revision', 'Revision Required', 'Sent back to the requestor to revise'], ['generated', 'Item Code Generated', 'Item codes generated, not yet in Business Central'], ['bc_partial', 'Issue to Fix', 'Business Central refused one or more lines'], ['issued', 'Create in BC', 'Created in Business Central']];
  if (cat === 'Next step') return [['site', 'Site approval', 'Waiting for the site approver'], ['final', 'Final approval', 'Waiting for the final approver'], ['fill', 'Fill in details', 'Item lines with required fields still empty'], ['ready', 'Ready to create in BC', 'All item lines are complete'], ['fix', 'Fix BC issue', 'Correct the fields BC refused']];
  if (cat === 'Waiting') return [['over3', 'Over ' + DASH_LATE + ' days', 'In the current step for more than ' + DASH_LATE + ' days']];
  if (cat === 'Created date') return dashDateOpts(qApplied[cat]);
  if (cat === 'Type') return SERIES.map(s => [s.group, s.prefix + ' Series ' + (GROUP_LABEL[s.group] || s.group)]);
  if (cat === 'Series Category') {
    const out = [];
    SERIES.forEach(s => (seriesCatsFor(s.group) || []).forEach(c => out.push([c.id, c.label + ' (' + s.prefix + ' Series)'])));
    return out;
  }
  if (cat === 'Bulk Request') return [['yes', 'Bulk Requests'], ['no', 'Non-Bulk Requests']];
  if (cat === 'Sellable') return [['yes', 'Sellable'], ['no', 'Non-Sellable']];
  if (cat === 'Site') return SITES.map(s => [s.id, s.name]);
  if (cat === 'Requestor') return [...new Set(activeQueue().map(r => r.requestor).filter(Boolean))].map(n => [n, n]);
  return [];
}
function toggleQFilter() {
  qFilterOpen = !qFilterOpen;
  if (qFilterOpen) { qDraftF = qCloneF(qApplied); qFilterQ = ''; }
  renderQFilterPop();
}
function setQFilterCat(c) { qFilterCat = c; qFilterQ = ''; renderQFilterPop(); }
function toggleQFilterVal(cat, val) {
  const arr = qDraftF[cat] || (qDraftF[cat] = []);
  const idx = arr.indexOf(val);
  if (idx >= 0) arr.splice(idx, 1); else arr.push(val);
  fpSyncCounts('qFilterPop', Q_FILTER_CATS, qDraftF);
}
function applyQFilter() { qApplied = qCloneF(qDraftF); qFilterOpen = false; queuePage = 1; renderQFilterPop(); refreshQFilterUI(); }
function resetQFilter() { Q_ALL_CATS.forEach(c => { qDraftF[c] = []; qApplied[c] = []; }); qSort = ''; qFilterQ = ''; qFilterOpen = false; queuePage = 1; renderQFilterPop(); refreshQFilterUI(); }
function renderQFilterPop() {
  const pop = document.getElementById('qFilterPop'); if (!pop) return;
  const btn = document.getElementById('qFilterBtn'); if (btn) { btn.classList.toggle('open', qFilterOpen); btn.setAttribute('aria-expanded', qFilterOpen); }
  pop.classList.toggle('open', qFilterOpen);
  if (!qFilterOpen) { pop.innerHTML = ''; return; }
  pop.innerHTML = fpPopHTML({
    cats: Q_FILTER_CATS, cat: qFilterCat, draft: qDraftF, opts: qFilterOpts,
    fn: { cat: 'setQFilterCat', toggle: 'toggleQFilterVal', apply: 'applyQFilter', reset: 'resetQFilter' }
  });
}
function removeQApplied(cat, val) { qApplied[cat] = (qApplied[cat] || []).filter(v => v !== val); qDraftF[cat] = qApplied[cat].slice(); queuePage = 1; refreshQFilterUI(); }
function refreshQFilterUI() {
  fpRefresh({ btnId: 'qFilterBtn', count: qFilterCount(qApplied), chipsId: 'qChips', chipsHTML: qChipsHTML() });
  dashCameSync();
  renderQueueTable();
}
function qChipsHTML() { return fpChipsHTML({ cats: Q_ALL_CATS, applied: qApplied, opts: qFilterOpts, remove: 'removeQApplied', clear: 'resetQFilter' }); }
const QUEUE_PAGE_SIZES = [10, 20, 50];
function queueReset() { queueQuery = ''; qSort = ''; Q_ALL_CATS.forEach(c => { qApplied[c] = []; qDraftF[c] = []; }); qFilterOpen = false; queuePage = 1; renderPending(); }
/* The next thing that has to happen to a request (same rules as the dashboard) */
function qNextStep(r) {
  if (r.stage === 'approve' || r.status === 'pending' || r.status === 'pendingfinal') return dashIsFinal(r) ? 'final' : 'site';
  if (r.status === 'bc_partial') return 'fix';
  if (r.status === 'generated') { const a = bcAudit(r); return a.incomplete.length || !a.total ? 'fill' : 'ready'; }
  return '';
}
function queueFiltered() {
  const q = queueQuery.trim().toLowerCase();
  const stMatch = (r) => { if (!qApplied.Status.length) return true; return qApplied.Status.some(v => v === 'pending' ? (r.stage === 'approve' || r.status === 'pending' || r.status === 'pendingfinal') : r.status === v); };
  const wantDone = qApplied.Status.includes('issued'), picked = qApplied.Status.length || qApplied['Next step'].length, today = dashToday();
  const rows = QUEUE.map((qq, i) => ({ q: qq, i })).filter(({ q: r }) => {
    if ((r.archived || r.history) && !(wantDone && r.status === 'issued')) return false; // finished work shows only with the "Created in BC" filter
    if (ROLE === 'editor' && r.status !== 'generated' && !picked) return false;          // Editor's default list; other statuses are view only
    if (!stMatch(r)) return false;
    if (qApplied['Next step'].length && !qApplied['Next step'].includes(qNextStep(r))) return false;
    if (qApplied.Waiting.length && (r.status === 'issued' || (today - dashSinceOf(r, today)) / DASH_DAY <= DASH_LATE)) return false;
    if (qApplied['Created date'].length && !dashInDates(r, qApplied['Created date'])) return false;
    if (qApplied.Type.length && !(r.types || []).some(t => qApplied.Type.includes(t))) return false;
    if (qApplied['Series Category'].length && !(r.lines || []).some(l => qApplied['Series Category'].includes(l.seriesCat))) return false;
    if (qApplied['Bulk Request'].length && !qApplied['Bulk Request'].includes(r.bulk ? 'yes' : 'no')) return false;
    if (qApplied.Sellable.length && !qApplied.Sellable.includes(r.sellable ? 'yes' : 'no')) return false;
    if (qApplied.Site.length && !qApplied.Site.includes(r.site)) return false;
    if (qApplied.Requestor.length && !qApplied.Requestor.includes(r.requestor)) return false;
    if (q) { const hay = [r.no, r.requestor, r.entity, r.requested, r.due, (r.types || []).map(typeShort).join(' '), shortStatus(r.status)].join(' ').toLowerCase(); if (!hay.includes(q)) return false; }
    return true;
  });
  if (qSort) { rows.forEach(o => { o.k = qSort === 'newest' ? -(dashIssuedOf(o.q) || 0) : dashSinceOf(o.q, today); }); rows.sort((a, b) => a.k - b.k || dashParse(a.q.requested) - dashParse(b.q.requested)); }
  return rows;
}
/* ── Bulk archive: select requests in the queue, then confirm ── */
let qSelMode = false;
const qSel = new Set();
function qSelBarHTML() {
  if (!qSelMode) return '';
  const n = qSel.size;
  return '<div class="qsel-bar" role="region" aria-label="Archive selection">' +
    '<span class="qsel-ic">' + ic('archive', 16) + '</span>' +
    '<div class="qsel-t"><b>' + (n ? n + ' request' + (n === 1 ? '' : 's') + ' selected' : 'Select requests to archive') + '</b>' +
    '<span>' + (n ? 'They leave the active queue and move to the Archive. You can restore them later.' : 'Tick the requests you want to move out of the active queue.') + '</span></div>' +
    '<div class="sp"></div>' +
    (n ? '<button type="button" class="btn btn-md btn-ghost" onclick="qClearSel()">Clear selection</button>' : '') +
    '<button type="button" class="btn btn-md" onclick="qCancelSelect()">Cancel</button>' +
    '<button type="button" class="btn btn-md btn-primary"' + (n ? ' onclick="archiveManyConfirm([...qSel])"' : ' disabled') + '>' + ic('archive', 15) + ' Archive' + (n ? ' ' + n : '') + '</button>' +
    '</div>';
}
function qSetSelMode(on) {
  qSelMode = on; qSel.clear();
  const b = document.getElementById('qArchBtn'); if (b) b.hidden = on;
  const bn = document.getElementById('qBanner'); if (bn) bn.hidden = on || dashCame('pending');
  if (typeof qFilterOpen !== 'undefined' && qFilterOpen) { qFilterOpen = false; renderQFilterPop(); }
  const f = document.getElementById('qFloatMenu'); if (f) f.remove();
  renderQueueTable();
}
function qStartSelect() { qSetSelMode(true); }
function qCancelSelect() { qSetSelMode(false); }
function qClearSel() { qSel.clear(); renderQueueTable(); }
function qToggleSel(i) { if (qSel.has(i)) qSel.delete(i); else qSel.add(i); renderQueueTable(); }
function qToggleSelAll(on) {
  const all = queueFiltered(), items = all.slice((queuePage - 1) * queuePer, queuePage * queuePer);
  items.forEach(o => on ? qSel.add(o.i) : qSel.delete(o.i));
  renderQueueTable();
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && qSelMode && !document.querySelector('.modal') && document.getElementById('queueWrap')) qCancelSelect(); });
function renderPending() {
  const fCount = qFilterCount(qApplied);
  const active = queueQuery || fCount;
  setView('<div class="reg">' +
    '<div class="reg-tools" role="toolbar" aria-label="Request queue tools" style="position:relative">' +
    '<div class="fb-search"><span class="fb-ic">' + ic('search', 15) + '</span>' +
    '<input type="text" aria-label="Search request queue" placeholder="Search request no, requestor, entity…" value="' + esc(queueQuery) + '" oninput="queueQuery=this.value;queuePage=1;renderQueueTable()">' +
    (queueQuery ? '<button type="button" class="fb-clear-x" aria-label="Clear search" title="Clear" onclick="queueQuery=\'\';renderPending()">' + ic('x', 14) + '</button>' : '') + '</div>' +
    '<div style="position:relative">' +
    fpBtnHTML({ id: 'qFilterBtn', count: fCount, onclick: 'toggleQFilter()', label: 'Filter queue' }) +
    '<div id="qFilterPop" class="fp-pop" role="dialog" onclick="event.stopPropagation()" aria-label="Filters"></div>' +
    '</div>' +
    '<div class="sp"></div>' +
    (canArchive() ? '<button type="button" id="qArchBtn" class="btn btn-md" onclick="qStartSelect()"' + (qSelMode ? ' hidden' : '') + '>' + ic('archive', 15) + ' Archive</button>' : '') +
    '</div>' +
    '<div id="qChips" class="fp-chips-slot">' + qChipsHTML() + '</div>' +
    '<div id="qSelBar" class="fp-chips-slot">' + qSelBarHTML() + '</div>' +
    dashCameHTML('pending') +
    '<div id="qBanner" class="banner reg-banner"' + (qSelMode || dashCame('pending') ? ' hidden' : '') + '>' + ic('info', 16) + '<div>' + QBANNER[ROLE] + '</div></div>' +
    '<div class="reg-frame" id="queueWrap"></div>' +
    '<div class="reg-foot" id="queueFoot"></div>' +
    '</div>', true);
  renderQFilterPop();
  renderQueueTable();
}
function qPrimaryLabel(q) {
  if (ROLE === 'editor' && q.status === 'generated') return 'Edit';
  const canBC = typeof hasPerm === 'function' ? hasPerm('createInBC') : (ROLE === 'admin' || ROLE === 'superadmin');
  if (q.status === 'bc_partial' && canBC) return 'Review BC status';
  if (q.status === 'generated' && canBC) return 'Issue in BC';
  if (q.stage === 'approve') return 'Review';
  return 'View details';
}
let qOpenMenu = null;
function toggleQMenu(i, ev) {
  ev.stopPropagation();
  let float = document.getElementById('qFloatMenu');
  if (float && qOpenMenu === i) { float.remove(); qOpenMenu = null; return; }
  if (float) float.remove();
  qOpenMenu = i;
  const q = QUEUE[i]; if (!q) return;
  const pLbl = qPrimaryLabel(q);
  const canArch = typeof canArchive === 'function' && canArchive();
  float = document.createElement('div');
  float.id = 'qFloatMenu';
  float.onclick = e => e.stopPropagation();
  const rect = ev.currentTarget.getBoundingClientRect();
  float.style.cssText = 'position:fixed;right:' + (window.innerWidth - rect.right) + 'px;top:' + (rect.bottom + 4) + 'px;min-width:155px;background:var(--bg);border:1px solid var(--border);border-radius:var(--radius-field);box-shadow:var(--shadow-lg);z-index:999;padding:4px';
  float.innerHTML =
    '<button type="button" onclick="document.getElementById(\'qFloatMenu\').remove();qOpenMenu=null;review(' + i + ')" style="width:100%;text-align:left;padding:8px 10px;border:0;background:transparent;border-radius:var(--radius-control);font-size:var(--fs-sub);color:var(--fg);cursor:pointer;display:flex;align-items:center;gap:8px">' + esc(pLbl) + '</button>' +
    (canArch ? '<button type="button" onclick="document.getElementById(\'qFloatMenu\').remove();qOpenMenu=null;archiveRequest(' + i + ',event)" style="width:100%;text-align:left;padding:8px 10px;border:0;background:transparent;border-radius:var(--radius-control);font-size:var(--fs-sub);color:var(--fg);cursor:pointer;display:flex;align-items:center;gap:8px">' + ic('archive', 14) + ' Archive</button>' : '');
  document.body.appendChild(float);
}
document.addEventListener('click', () => {
  const float = document.getElementById('qFloatMenu');
  if (float) float.remove();
  qOpenMenu = null;
});
function renderQueueTable() {
  const all = queueFiltered(), total = all.length, pages = Math.max(1, Math.ceil(total / queuePer));
  queuePage = Math.min(Math.max(1, queuePage), pages);
  const items = all.slice((queuePage - 1) * queuePer, queuePage * queuePer);
  const cnt = document.getElementById('queueCount'); if (cnt) cnt.textContent = total + ' of ' + activeQueue().length;
  const wrap = document.getElementById('queueWrap'); if (!wrap) return;
  /* Frame scrolls (overflow:auto from .reg-frame). The row menu is position:fixed, so close it on scroll. */
  wrap.onscroll = () => { const f = document.getElementById('qFloatMenu'); if (f) f.remove(); qOpenMenu = null; };
  const dotsSvg = ic('dots', 16);
  /* Archive selection mode: checkbox column replaces the row menu; clicking a row toggles it instead of opening it. */
  if (qSelMode) { const vis = new Set(all.map(o => o.i));[...qSel].forEach(i => { if (!vis.has(i)) qSel.delete(i); }); }
  const pageIdx = items.map(o => o.i), pageSel = pageIdx.filter(i => qSel.has(i)).length;
  const ckHead = qSelMode ? '<th class="ck"><input type="checkbox" id="qSelAll" aria-label="Select all requests on this page"' + (pageIdx.length && pageSel === pageIdx.length ? ' checked' : '') + ' onchange="qToggleSelAll(this.checked)"></th>' : '';
  const ckCol = qSelMode ? '<col style="width:44px">' : '';
  wrap.innerHTML = '<table class="reg-table q-table' + (qSelMode ? ' selecting' : '') + '"><colgroup>' + ckCol + '<col style="width:13%"><col style="width:16%"><col style="width:12%"><col style="width:12%"><col style="width:18%"><col style="width:11%"><col style="width:18%"></colgroup><thead><tr>' + ckHead + '<th class="q-col-no">Request no.</th><th>Requestor</th><th>Requested date</th><th>Due date</th><th>ESCO entity</th><th>Type</th><th>Status</th></tr></thead><tbody>' +
    (items.length ? items.map(({ q, i }) => {
      const on = qSel.has(i);
      const act = qSelMode ? 'qToggleSel(' + i + ')' : 'review(' + i + ')';
      return '<tr class="clickable' + (on ? ' sel' : '') + '" tabindex="0" onclick="' + act + '" onkeydown="if(event.key===\'Enter\'||(event.key===\' \'&&' + qSelMode + ')){event.preventDefault();' + act + '}"' + (qSelMode ? ' aria-selected="' + on + '"' : ' title="Open ' + esc(q.no) + '"') + '>' +
        (qSelMode ? '<td class="ck" data-label="Select"><input type="checkbox" aria-label="Select ' + esc(q.no) + '"' + (on ? ' checked' : '') + ' onclick="event.stopPropagation()" onchange="qToggleSel(' + i + ')"></td>' : '') +
        '<td class="mono q-col-no" data-label="Request no.">' + copyableHTML(esc(q.no), q.no, 'request no.') + '</td><td data-label="Requestor">' + esc(q.requestor) + '</td><td data-label="Requested date">' + (q.requested || '—') + '</td><td data-label="Due date">' + q.due + '</td><td data-label="ESCO entity">' + esc(q.entity) + '</td><td data-label="Type">' + typeCell(q) + '</td><td data-label="Status">' + statusBadge(q.status) + '</td></tr>';
    }).join('')
      : '<tr><td colspan="' + (qSelMode ? 8 : 7) + '"><div class="empty">No requests match your filters.' + ((queueQuery || qFilterCount(qApplied)) ? ' <button type="button" class="fb-reset" style="height:auto" onclick="queueReset()">Reset filters</button>' : '') + '</div></td></tr>') +
    '</tbody></table>';
  const sa = document.getElementById('qSelAll'); if (sa) sa.indeterminate = pageSel > 0 && pageSel < pageIdx.length;
  const sb = document.getElementById('qSelBar'); if (sb) sb.innerHTML = qSelBarHTML();
  syncQueueBadge();
  const foot = document.getElementById('queueFoot'); if (!foot) return;
  // rows the unfiltered default list would show (same exclusions as queueFiltered) minus what is visible now
  const base = QUEUE.filter(r => !(r.archived || r.history) && !(ROLE === 'editor' && r.status !== 'generated')).length;
  const hidden = (queueQuery || qFilterCount(qApplied)) ? Math.max(0, base - total) : 0;
  foot.innerHTML = regFootHTML({ total, page: queuePage, per: queuePer, sizes: QUEUE_PAGE_SIZES, unit: 'request', pageVar: 'queuePage', perVar: 'queuePer', render: 'renderQueueTable()', hidden, clear: 'queueReset()' });
}
/* Sidebar badge = requests that need THIS role's action (same rule as queueAction), computed from data — never a fixed number */
function queueWaitingCount() { return QUEUE.reduce((n, q, i) => n + (!q.archived && !q.history && queueAction(q, i) ? 1 : 0), 0); }
function syncQueueBadge() {
  const item = document.querySelector('.nav-item[data-page="pending"]'); if (!item) return;
  const n = queueWaitingCount(); let b = item.querySelector('.nav-badge');
  if (!n) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('span'); b.className = 'nav-badge'; item.appendChild(b); }
  b.textContent = n; b.setAttribute('aria-label', n + ' waiting for your action');
}
/* Comments editor helpers (Request Queue detail) */
function qCommentSync() { const t = document.getElementById('newComment'), b = document.getElementById('qAddCommentBtn'); if (t && b) b.disabled = !t.value.trim(); }
function qFmt(kind) {
  const t = document.getElementById('newComment'); if (!t) return;
  const s = t.selectionStart, e = t.selectionEnd, sel = t.value.slice(s, e);
  let rep = sel;
  if (kind === 'b') rep = '**' + (sel || 'bold') + '**';
  else if (kind === 'i') rep = '_' + (sel || 'italic') + '_';
  else if (kind === 'ul') rep = (sel || 'item').split('\n').map(l => '• ' + l).join('\n');
  else if (kind === 'ol') rep = (sel || 'item').split('\n').map((l, n) => (n + 1) + '. ' + l).join('\n');
  else if (kind === 'clear') { t.value = t.value.replace(/\*\*|_|• |^\d+\. /gm, ''); qCommentSync(); return; }
  t.value = t.value.slice(0, s) + rep + t.value.slice(e);
  t.focus(); t.selectionStart = s; t.selectionEnd = s + rep.length; qCommentSync();
}
let CUR_REVIEW_I = null;
function review(i, backTo) {
  CUR_REVIEW_I = i;
  try { sessionStorage.setItem('icms.subview', JSON.stringify({ fn: 'review', i, backTo: backTo || null })); } catch (e) { }
  const q = QUEUE[i]; CUR_REQ = q; detailTab = (q.types || [])[0];
  const canAct = ROLE === 'approver' || ROLE === 'admin' || ROLE === 'superadmin';
  const cur = q.hierarchy.find(s => s.state === 'cur');
  const isFinal = !!(cur && /final/i.test(cur.role));
  const canOverride = typeof hasPerm === 'function' ? hasPerm('overrideApproval') : (ROLE === 'superadmin');
  const canBC = typeof hasPerm === 'function' ? hasPerm('createInBC') : (ROLE === 'admin' || ROLE === 'superadmin');
  const canViewBC = typeof hasPerm === 'function' ? (hasPerm('viewItemCodeDetails') || canBC) : (ROLE === 'admin' || ROLE === 'superadmin');
  let canApproveNow = false;
  if (q.stage === 'approve' && cur) {
    if (canOverride) canApproveNow = true;
    else if (ROLE === 'admin') canApproveNow = isFinal;        // Admin = final approver (step 2)
    else if (ROLE === 'approver') canApproveNow = !isFinal;    // Approver = intermediate (step 1)
  }
  let waitNote = '';
  if (q.stage === 'approve' && cur && !canApproveNow && ROLE !== 'requestor') {
    waitNote = 'Waiting for ' + cur.name + ' — ' + cur.role + '. This step isn\'t yours to approve.';
  }
  const hopts = ROLE === 'requestor' ? {} : { qi: i, canAct: canApproveNow, canRevert: canOverride && q.stage === 'approve', forceAll: canOverride && q.stage === 'approve', showApprove: canApproveNow, isFinal: isFinal, waitNote: waitNote };
  let codePanel = '';
  if (q.bcIntegration) {
    codePanel = bcIntegrationPanelHTML(q, i);
  } else if (ROLE === 'requestor') {
    codePanel = roNote('Read-only — you are viewing this as a requestor. Approval and code actions belong to the approvers and the admin.');
  } else if (ROLE === 'editor') {
    codePanel = q.status === 'generated'
      ? roNote('Item code generated — you can <b>edit any item line above</b> (open a line and tap <b>Edit</b>). Your changes are saved to the request before the admin issues the codes in BC. Editors cannot approve or issue.')
      : (q.status === 'issued' ? roNote('Completed — issued in Business Central. The editing window is closed.')
        : roNote('This request is still in the approval flow. You can edit item lines once the item code has been generated.'));
  } else if (ROLE === 'approver' && q.stage === 'approve') {
    codePanel = roNote('As the approver, you can <b>edit the item-line inputs</b> the requestor submitted — open a line above and tap <b>Edit</b> — before you approve. Your changes are logged in the activity timeline.');
  } else if (q.status === 'generated') {
    codePanel = canViewBC
      ? bcCodePanelHTML(q, i)
      : roNote('Item code generated. Awaiting the Admin to issue the codes in Business Central.');
  } else if (q.status === 'issued') {
    codePanel = canViewBC
      ? bcCodePanelHTML(q, i)
      : roNote('Completed — item codes have been issued in Business Central. No further actions available.');
  }
  const qCommentsList = (q.comments && q.comments.length)
    ? q.comments.map(c => '<div class="comment"><div class="comment-h"><b>' + esc(c.who) + '</b> <span class="badge">' + esc(c.role) + '</span><span>' + esc(c.when) + '</span></div><div class="comment-b">' + esc(c.text) + '</div></div>').join('')
    : '<div style="font-size:12.5px;color:var(--fg-2)">No comments yet — start the conversation below.</div>';
  const tbBtn = 'width:32px;height:32px;padding:0;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--border);border-radius:var(--radius-control,8px);background:var(--bg);color:var(--fg-2);cursor:pointer;font-family:var(--font);font-size:14px;line-height:1';
  const tbSep = '<span style="width:1px;height:20px;background:var(--border);margin:0 4px"></span>';
  const qCommentsCard = '<section class="block"><header class="block-h"><div class="block-t"><h3>Comments</h3></div></header><div class="block-b">' +
    '<div id="commentsBox" style="font-size:var(--fs-sub);color:var(--fg-2);margin-bottom:14px">' + qCommentsList + '</div>' +
    '<div style="border:1px solid var(--border-input);border-radius:var(--radius-card,12px);overflow:hidden;background:var(--bg)">' +
    '<div style="display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid var(--border);background:var(--bg)">' +
    '<button type="button" style="' + tbBtn + '" title="Bold" aria-label="Bold" onclick="qFmt(\'b\')">' + ic('bold', 15) + '</button>' +
    '<button type="button" style="' + tbBtn + '" title="Italic" aria-label="Italic" onclick="qFmt(\'i\')">' + ic('italic', 15) + '</button>' +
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
  detailTopbar(q, backTo || 'pending');
  const hasUnifiedBC = (q.status === 'generated' || q.status === 'issued' || q.status === 'bc_partial') && canBC;
  const topSection = '<div style="margin-bottom:18px">' + itemDetailCard({ withBC: hasUnifiedBC, qi: i }) + '</div>' +
    (!hasUnifiedBC && codePanel ? '<div style="margin-bottom:18px">' + codePanel + '</div>' : '');
  setView(detailHeaderHTML(q) +
    topSection +
    '<div style="margin-bottom:18px">' + qCommentsCard + '</div>' +
    hierCard(q, hopts) +
    '<div style="margin-top:18px">' + activityLogCard(q.activity) + '</div>');
  renderItemDetail();
  mountDetailJump();
}
/* Admin/System Admin panel on a generated request — line list plus the entry point to the BC pre-flight check. */
function issuePanelHTML(q, i) {
  const a = bcAudit(q);
  const rows = a.lines.map(o => {
    const l = o.line, miss = o.missing.length, hasCat = l.cat && l.cat !== '—';
    const flag = miss
      ? '<span class="badge b-wait no-dot">' + bcPlural(miss, 'field') + ' empty</span>'
      : '<span class="badge b-approved">All fields filled</span>';
    return '<div class="issue-line"><div class="issue-top"><div style="min-width:0"><div class="t-desc">' + esc(l.title) + '</div>' +
      '<div class="t-sub" style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:3px">' +
      '<span class="b-type ' + (typeKind(l.type) === 'rm' ? 'b-rm' : 'b-fg') + '">' + typeShort(l.type) + '</span>' +
      (hasCat ? '<span>cat ' + esc(l.cat) + '</span>' : '') + flag + '</div></div>' +
      '<div class="issue-codewrap">' + (hasCat ? '<span class="temp-tag">' + esc(l.cat) + '</span>' + ic('aright', 15) : '') +
      '<span class="code-final">' + esc(l.code || '—') + '</span></div></div></div>';
  }).join('');
  const note = a.incomplete.length
    ? '<div class="bc-foot-note">' + ic('alert', 15) + '<span>' + bcPlural(a.missingTotal, 'required field') + ' still empty on ' + bcPlural(a.incomplete.length, 'line') + ' — you\'ll see them before the push.</span></div>'
    : '<div class="bc-foot-note" style="color:var(--success)">' + ic('checkc', 15) + '<span>No empty fields — all ' + a.total + ' lines are complete.</span></div>';
  return block('Issue code in Business Central', 'send',
    rows +
    '<div style="display:flex;align-items:center;gap:14px;margin-top:14px;flex-wrap:wrap">' + note +
    '<button class="btn btn-success" onclick="bcPrecheck(' + i + ')">' + ic('checkc', 16) + ' Create in BC</button></div>',
    { sub: 'Item codes are <b>auto-generated</b>. Review the pre-flight check, then push. Status becomes <b>Create in BC</b>; the requestor and Item Code Manager <b>' + qIcm(q) + '</b> are notified automatically.' });
}
function qIcm(q) { const s = SITES.find(x => x.id === q.site) || SITES.find(x => x.name === q.entity) || SITES[0]; return s ? s.icm : 'the site Item Code Manager'; }
function issueInBC(i) {
  const q = QUEUE[i];
  const canBC = typeof hasPerm === 'function' ? hasPerm('createInBC') : ['admin', 'superadmin'].includes(ROLE);
  if (!q || q.status !== 'generated' || !canBC) return;
  const audit = bcAudit(q);
  if (!audit.total || audit.incomplete.length) { bcPrecheck(i); return; }
  // Simulate BC creation and notifications in this in-memory prototype.
  const date = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  q.status = 'issued'; q.issued = date;
  q.activity = q.activity || [];
  q.activity.unshift({ t: 'Create in BC', m: date + ' · ' + ROLE_INFO[ROLE].name, s: q.lines.length + ' item records created in Business Central' },
    { t: 'Notifications sent', m: date + ' · System', s: 'Requestor, Editor, Approver and BC Admin / Item Code Manager notified (prototype).' });
  const own = MY_REQUESTS.find(r => r.no === q.no);
  if (own) Object.assign(own, { status: q.status, issued: date, lines: q.lines, activity: q.activity });
  Object.keys(NOTIFS).forEach(role => {
    NOTIFS[role].unshift({ ic: 'checkc', bg: 'var(--success-bg)', fg: 'var(--success)', t: esc(q.no) + ' — Create in BC', m: q.lines.length + ' item records created. This request is complete.', tt: 'Just now' });
    notifSeen[role] = false;
  });
  updateBell();
  resultModal('checkc', 'var(--success-bg)', 'var(--success)', 'Create in BC', esc(q.no) + ' is complete. All ' + q.lines.length + ' item records have been created and related roles notified.<br><br><span style="color:var(--fg-3);font-size:var(--fs-label)">Prototype simulation — no data is sent to Business Central.</span>');
}
function resultModal(icon, bg, fg, title, sub) {
  openModal('<div class="modal" style="max-width:440px;text-align:center"><div class="modal-body" style="padding:32px 28px">' +
    '<div class="center-icon" style="background:' + bg + ';color:' + fg + '">' + ic(icon, 24) + '</div>' +
    '<div style="font-size:var(--fs-page);font-weight:700;margin-bottom:6px">' + title + '</div>' +
    '<div style="font-size:var(--fs-body);color:var(--fg-2)">' + sub + '</div></div>' +
    '<div class="modal-foot" style="justify-content:center"><button class="btn btn-primary" onclick="closeModal();go(\'pending\')">Back to queue</button></div></div>');
}
