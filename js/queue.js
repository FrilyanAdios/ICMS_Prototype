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
function roNote(msg) { return '<div class="card card-pad" style="display:flex;gap:10px;align-items:flex-start">' + ic('info', 16) + '<div style="font-size:var(--fs-body);color:var(--fg-2)">' + msg + '</div></div>'; }
let queueFilter = 'all', queueQuery = '', queueTypeF = 'all', queueSiteF = 'all', queuePage = 1, queuePer = 10;
let qFilterOpen = false, qFilterCat = 'Status', qFilterQ = '';
const Q_FILTER_CATS = ['Status', 'Type', 'Series Category', 'Bulk Request', 'Sellable', 'Site', 'Requestor'];
let qApplied = { Status: [], Type: [], 'Series Category': [], 'Bulk Request': [], Sellable: [], Site: [], Requestor: [] };
let qDraftF = { Status: [], Type: [], 'Series Category': [], 'Bulk Request': [], Sellable: [], Site: [], Requestor: [] };
const Q_FILTER_IC = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>';
function qCloneF(f) { const o = {}; Q_FILTER_CATS.forEach(c => o[c] = (f[c] || []).slice()); return o; }
function qFilterCount(f) { return Q_FILTER_CATS.reduce((n, c) => n + (f[c] ? f[c].length : 0), 0); }
function qFilterOpts(cat) {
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
  renderQFilterPop();
}
function applyQFilter() { qApplied = qCloneF(qDraftF); qFilterOpen = false; queuePage = 1; renderPending(); }
function resetQFilter() { Q_FILTER_CATS.forEach(c => { qDraftF[c] = []; qApplied[c] = []; }); qFilterQ = ''; qFilterOpen = false; queuePage = 1; renderPending(); }
function renderQFilterPop() {
  const pop = document.getElementById('qFilterPop'); if (!pop) return;
  const fBtn = document.getElementById('qFilterBtn');
  if (fBtn) {
    const fActive = qFilterOpen || qFilterCount(qApplied) > 0;
    fBtn.style.borderColor = fActive ? 'var(--primary)' : '';
    fBtn.style.boxShadow = qFilterOpen ? '0 0 0 2px rgba(0,71,133,.18)' : '';
    fBtn.style.background = fActive ? 'var(--primary-50, #eef4fb)' : '';
    fBtn.style.color = fActive ? 'var(--primary)' : '';
  }
  pop.style.display = qFilterOpen ? 'block' : 'none';
  if (!qFilterOpen) return;
  const selChips = [];
  Q_FILTER_CATS.forEach(c => (qDraftF[c] || []).forEach(v => {
    const opt = qFilterOpts(c).find(o => o[0] === v);
    selChips.push('<span style="display:inline-flex;align-items:center;gap:6px;background:var(--bg);border:1px solid var(--border);border-radius:999px;padding:4px 10px;font-size:12.5px;color:var(--fg)"><span><b>' + esc(c) + ':</b> ' + esc(opt ? opt[1] : v) + '</span><button type="button" style="border:0;background:none;cursor:pointer;padding:0;line-height:1;color:var(--fg-2);font-size:14px" onclick="toggleQFilterVal(\'' + c + '\',\'' + esc(v) + '\')">&times;</button></span>');
  }));
  const q = qFilterQ.trim().toLowerCase();
  const opts = qFilterOpts(qFilterCat).filter(([, lbl]) => !q || lbl.toLowerCase().includes(q));
  pop.innerHTML =
    '<div style="padding:12px 14px;border-bottom:1px solid var(--border)">' +
    '<div style="font-size:11px;font-weight:700;letter-spacing:.04em;color:var(--fg-2);margin-bottom:6px">SELECTED FILTER</div>' +
    (selChips.length ? '<div style="display:flex;flex-wrap:wrap;gap:6px">' + selChips.join('') + '</div>' : '<div style="font-size:12.5px;color:var(--fg-3, #94a3b8)">No filters selected yet.</div>') +
    '</div>' +
    '<div style="display:flex;min-height:220px;max-height:270px">' +
    '<div style="width:152px;border-right:1px solid var(--border);padding:6px 0;background:var(--bg)">' +
    Q_FILTER_CATS.map(c => {
      const cnt = (qDraftF[c] || []).length;
      const act = c === qFilterCat;
      return '<button type="button" onclick="setQFilterCat(\'' + c + '\')" style="width:100%;text-align:left;padding:9px 14px;border:0;border-left:3px solid ' + (act ? 'var(--primary)' : 'transparent') + ';background:' + (act ? 'var(--primary-50, #eef4fb)' : 'transparent') + ';color:' + (act ? 'var(--primary)' : 'var(--fg)') + ';font-weight:' + (act ? '600' : '500') + ';font-size:13px;cursor:pointer;display:flex;justify-content:space-between;align-items:center">' +
        '<span>' + esc(c) + '</span>' + (cnt ? '<span style="font-size:11px;color:var(--primary);font-weight:700">' + cnt + '</span>' : '') + '</button>';
    }).join('') +
    '</div>' +
    '<div style="flex:1;padding:10px 14px;display:flex;flex-direction:column;min-width:0">' +
    '<div style="display:flex;align-items:center;gap:8px;border:1px solid var(--border-input);border-radius:8px;padding:6px 10px;margin-bottom:10px;background:var(--bg);transition:border-color .15s,box-shadow .15s">' +
    '<input type="text" placeholder="Search" value="' + esc(qFilterQ) + '" onfocus="this.parentElement.style.borderColor=\'var(--primary)\';this.parentElement.style.boxShadow=\'0 0 0 2px rgba(0,71,133,.14)\'" onblur="this.parentElement.style.borderColor=\'var(--border-input)\';this.parentElement.style.boxShadow=\'none\'" oninput="qFilterQ=this.value;renderQFilterPop()" style="border:0;outline:none;background:transparent;width:100%;font-size:13px;color:var(--fg)">' +
    '<span style="color:var(--fg-2);display:inline-flex">' + ic('search', 14) + '</span></div>' +
    '<div style="overflow-y:auto;flex:1;display:flex;flex-direction:column;gap:8px">' +
    (opts.length ? opts.map(([val, lbl]) => {
      const chk = (qDraftF[qFilterCat] || []).includes(val);
      return '<label style="display:flex;align-items:flex-start;gap:8px;font-size:13px;cursor:pointer;padding:2px 0;line-height:1.35"><input type="checkbox" style="margin-top:2px;accent-color:var(--primary)"' + (chk ? ' checked' : '') + ' onchange="toggleQFilterVal(\'' + qFilterCat + '\',\'' + esc(val) + '\')"><span>' + esc(lbl) + '</span></label>';
    }).join('') : '<div style="font-size:12.5px;color:var(--fg-2);padding:8px 0">No options</div>') +
    '</div>' +
    '</div>' +
    '</div>' +
    '<div style="padding:10px 14px;border-top:1px solid var(--border);display:flex;align-items:center;justify-content:flex-end;gap:10px">' +
    '<button type="button" class="btn btn-sm btn-ghost" onclick="resetQFilter()">Reset</button>' +
    '<button type="button" class="btn btn-sm btn-primary" onclick="applyQFilter()">Apply</button>' +
    '</div>';
}
const QUEUE_PAGE_SIZES = [10, 20, 50];
function queueReset() { queueQuery = ''; Q_FILTER_CATS.forEach(c => { qApplied[c] = []; qDraftF[c] = []; }); qFilterOpen = false; queuePage = 1; renderPending(); }
function queueFiltered() {
  const q = queueQuery.trim().toLowerCase();
  const stMatch = (r) => { if (!qApplied.Status.length) return true; return qApplied.Status.some(v => v === 'pending' ? r.stage === 'approve' : (v === 'revision' ? r.status === 'revision' : (v === 'generated' ? ['generated', 'bc_partial'].includes(r.status) : (v === 'issued' ? r.status === 'issued' : false)))); };
  return QUEUE.map((qq, i) => ({ q: qq, i })).filter(({ q: r }) => {
    if (r.archived) return false;                                  // archived requests live on the Archive page
    if (ROLE === 'editor' && r.status !== 'generated') return false;
    if (!stMatch(r)) return false;
    if (qApplied.Type.length && !(r.types || []).some(t => qApplied.Type.includes(t))) return false;
    if (qApplied['Series Category'].length && !(r.lines || []).some(l => qApplied['Series Category'].includes(l.seriesCat))) return false;
    if (qApplied['Bulk Request'].length && !qApplied['Bulk Request'].includes(r.bulk ? 'yes' : 'no')) return false;
    if (qApplied.Sellable.length && !qApplied.Sellable.includes(r.sellable ? 'yes' : 'no')) return false;
    if (qApplied.Site.length && !qApplied.Site.includes(r.site)) return false;
    if (qApplied.Requestor.length && !qApplied.Requestor.includes(r.requestor)) return false;
    if (q) { const hay = [r.no, r.requestor, r.entity, r.requested, r.due, (r.types || []).map(typeShort).join(' '), shortStatus(r.status)].join(' ').toLowerCase(); if (!hay.includes(q)) return false; }
    return true;
  });
}
function renderPending() {
  const fCount = qFilterCount(qApplied);
  const active = queueQuery || fCount;
  setView('<div class="reg">' +
    '<div class="reg-tools" role="toolbar" aria-label="Request queue tools" style="position:relative">' +
    '<div class="fb-search"><span class="fb-ic">' + ic('search', 15) + '</span>' +
    '<input type="text" aria-label="Search request queue" placeholder="Search request no, requestor, entity…" value="' + esc(queueQuery) + '" oninput="queueQuery=this.value;queuePage=1;renderQueueTable()">' +
    (queueQuery ? '<button type="button" class="fb-clear-x" aria-label="Clear search" title="Clear" onclick="queueQuery=\'\';renderPending()">' + ic('x', 14) + '</button>' : '') + '</div>' +
    '<div style="position:relative">' +
    '<button type="button" id="qFilterBtn" class="btn btn-md" onclick="toggleQFilter()" aria-label="Filter queue" style="position:relative;display:inline-flex;align-items:center;justify-content:center;padding:0 10px;' + (fCount ? 'background:var(--primary-50, #eef4fb);border-color:var(--primary);color:var(--primary)' : '') + '">' + Q_FILTER_IC + (fCount ? '<span style="position:absolute;top:-6px;right:-6px;min-width:18px;height:18px;border-radius:999px;background:var(--primary);color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 4px;line-height:1">' + fCount + '</span>' : '') + '</button>' +
    '<div id="qFilterPop" style="display:none;position:absolute;top:calc(100% + 6px);left:0;width:440px;background:var(--bg);border:1px solid var(--border);border-radius:var(--radius-card);box-shadow:var(--shadow-lg);z-index:40;overflow:hidden"></div>' +
    '</div>' +
    (active ? '<button type="button" class="fb-reset" onclick="queueReset()" style="display:inline-flex;align-items:center;gap:4px;color:var(--primary)">' + ic('x', 13) + ' Reset</button>' : '') +
    '<div class="sp"></div>' +
    '<span class="fb-count" id="queueCount"></span>' +
    '</div>' +
    '<div class="banner reg-banner">' + ic('info', 16) + '<div>' + QBANNER[ROLE] + '</div></div>' +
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
  const dotsSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>';
  wrap.innerHTML = '<table class="reg-table" style="width:100%;table-layout:fixed"><colgroup><col style="width:12%"><col style="width:15%"><col style="width:11%"><col style="width:11%"><col style="width:16%"><col style="width:10%"><col style="width:18%"><col style="width:7%"></colgroup><thead><tr><th>Request no.</th><th>Requestor</th><th>Requested date</th><th>Due date</th><th>ESCO entity</th><th>Type</th><th>Status</th><th style="text-align:right">Action</th></tr></thead><tbody>' +
    (items.length ? items.map(({ q, i }) => '<tr class="clickable" tabindex="0" onclick="review(' + i + ')" onkeydown="if(event.key===\'Enter\')review(' + i + ')" title="Open ' + esc(q.no) + '">' +
      '<td class="mono">' + q.no + '</td><td>' + esc(q.requestor) + '</td><td>' + (q.requested || '—') + '</td><td>' + q.due + '</td><td>' + esc(q.entity) + '</td><td>' + typeCell(q) + '</td><td>' + statusBadge(q.status) + '</td>' +
      '<td style="text-align:right"><button type="button" class="icon-btn" title="Actions" aria-label="Actions for ' + esc(q.no) + '" onclick="toggleQMenu(' + i + ',event)">' + dotsSvg + '</button></td></tr>').join('')
      : '<tr><td colspan="8"><div class="empty">No requests match your filters.' + ((queueQuery || qFilterCount(qApplied)) ? ' <button type="button" class="fb-reset" style="height:auto" onclick="queueReset()">Reset filters</button>' : '') + '</div></td></tr>') +
    '</tbody></table>';
  const foot = document.getElementById('queueFoot'); if (!foot) return;
  foot.innerHTML = regFootHTML({ total, page: queuePage, per: queuePer, sizes: QUEUE_PAGE_SIZES, unit: 'request', pageVar: 'queuePage', perVar: 'queuePer', render: 'renderQueueTable()' });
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
function review(i) {
  CUR_REVIEW_I = i;
  try { sessionStorage.setItem('icms.subview', JSON.stringify({ fn: 'review', i })); } catch (e) { }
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
  const pt = document.getElementById('pageTitle');
  if (pt) pt.innerHTML = '<button type="button" class="btn btn-sm" onclick="go(\'pending\')">' + ic('aleft', 15) + ' Back to Request Queue</button>';
  const hasUnifiedBC = (q.status === 'generated' || q.status === 'issued' || q.status === 'bc_partial') && canViewBC;
  const topSection = '<div style="margin-bottom:18px">' + itemDetailCard({ withBC: hasUnifiedBC, qi: i }) + '</div>' +
    (!hasUnifiedBC && codePanel ? '<div style="margin-bottom:18px">' + codePanel + '</div>' : '');
  setView(detailHeaderHTML(q) +
    topSection +
    '<div style="margin-bottom:18px">' + qCommentsCard + '</div>' +
    hierCard(q, hopts) +
    '<div style="margin-top:18px">' + activityLogCard(q.activity) + '</div>');
  renderItemDetail();
}
/* Admin/System Admin panel on a generated request — line list plus the entry point to the BC pre-flight check. */
function issuePanelHTML(q, i) {
  const a = bcAudit(q);
  const rows = a.lines.map(o => {
    const l = o.line, miss = o.missing.length, hasCat = l.cat && l.cat !== '—';
    const flag = miss
      ? '<span class="badge b-wait">' + bcPlural(miss, 'field') + ' empty</span>'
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
    { sub: 'Item codes are <b>auto-generated</b>. Review the pre-flight check, then push. Status becomes <b>Issued in BC</b>; the requestor and Item Code Manager <b>' + qIcm(q) + '</b> are notified automatically.' });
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
  q.activity.unshift({ t: 'Issued in BC', m: date + ' · ' + ROLE_INFO[ROLE].name, s: q.lines.length + ' item records created in Business Central' },
    { t: 'Notifications sent', m: date + ' · System', s: 'Requestor, Editor, Approver and BC Admin / Item Code Manager notified (prototype).' });
  const own = MY_REQUESTS.find(r => r.no === q.no);
  if (own) Object.assign(own, { status: q.status, issued: date, lines: q.lines, activity: q.activity });
  Object.keys(NOTIFS).forEach(role => {
    NOTIFS[role].unshift({ ic: 'checkc', bg: 'var(--success-bg)', fg: 'var(--success)', t: esc(q.no) + ' issued in BC', m: q.lines.length + ' item records created. This request is complete.', tt: 'Just now' });
    notifSeen[role] = false;
  });
  updateBell();
  resultModal('checkc', 'var(--success-bg)', 'var(--success)', 'Code issued in BC', esc(q.no) + ' is complete. All ' + q.lines.length + ' item records have been created and related roles notified.<br><br><span style="color:var(--fg-3);font-size:var(--fs-label)">Prototype simulation — no data is sent to Business Central.</span>');
}
function resultModal(icon, bg, fg, title, sub) {
  openModal('<div class="modal" style="max-width:440px;text-align:center"><div class="modal-body" style="padding:32px 28px">' +
    '<div class="center-icon" style="background:' + bg + ';color:' + fg + '">' + ic(icon, 24) + '</div>' +
    '<div style="font-size:var(--fs-page);font-weight:700;margin-bottom:6px">' + title + '</div>' +
    '<div style="font-size:var(--fs-body);color:var(--fg-2)">' + sub + '</div></div>' +
    '<div class="modal-foot" style="justify-content:center"><button class="btn btn-primary" onclick="closeModal();go(\'pending\')">Back to queue</button></div></div>');
}
