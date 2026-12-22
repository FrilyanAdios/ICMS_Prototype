/* My Requests page — register layout ported from SMS Service Report (toolbar · framed table · pager) */
let myQuery = '', myStatusF = 'all', myTypeF = 'all', myPage = 1, myPer = 10;
let myFilterOpen = false, myFilterCat = 'Status', myFilterQ = '';
const MY_FILTER_CATS = ['Status', 'Type', 'Series Category', 'Bulk Request', 'Sellable', 'Site'];
const MY_ALL_CATS = MY_FILTER_CATS.concat('Created date'); // set by the dashboard's date filter: shown as a chip, not in the popover
let myApplied = {}, myDraftF = {}, mySort = ''; // mySort: '' | 'oldest' | 'newest'
MY_ALL_CATS.forEach(c => { myApplied[c] = []; myDraftF[c] = []; });
function myCloneF(f) { const o = {}; MY_ALL_CATS.forEach(c => o[c] = (f[c] || []).slice()); return o; }
function myFilterCount(f) { return MY_ALL_CATS.reduce((n, c) => n + (f[c] ? f[c].length : 0), 0); }
function myFilterOpts(cat) {
  if (cat === 'Status') return [['draft', 'Draft', 'Not submitted yet'], ['pending', 'Pending Approval', 'Waiting for site or final approval'], ['revision', 'Revision Required', 'Sent back to the requestor to revise'], ['generated', 'Item Code Generated', 'Item codes generated, not yet in Business Central'], ['created_bc', 'Created in BC', 'Created in Business Central']];
  if (cat === 'Created date') return dashDateOpts(myApplied[cat]);
  if (cat === 'Type') return SERIES.map(s => [s.group, s.prefix + ' Series ' + (GROUP_LABEL[s.group] || s.group)]);
  if (cat === 'Series Category') {
    const out = [];
    SERIES.forEach(s => (seriesCatsFor(s.group) || []).forEach(c => out.push([c.id, c.label + ' (' + s.prefix + ' Series)'])));
    return out;
  }
  if (cat === 'Bulk Request') return [['yes', 'Bulk Requests'], ['no', 'Non-Bulk Requests']];
  if (cat === 'Sellable') return [['yes', 'Sellable'], ['no', 'Non-Sellable']];
  if (cat === 'Site') return SITES.map(s => [s.name, s.name]);
  return [];
}
function toggleMyFilter() {
  myFilterOpen = !myFilterOpen;
  if (myFilterOpen) { myDraftF = myCloneF(myApplied); myFilterQ = ''; }
  renderMyFilterPop();
}
function setMyFilterCat(c) { myFilterCat = c; myFilterQ = ''; renderMyFilterPop(); }
function toggleMyFilterVal(cat, val) {
  const arr = myDraftF[cat] || (myDraftF[cat] = []);
  const idx = arr.indexOf(val);
  if (idx >= 0) arr.splice(idx, 1); else arr.push(val);
  fpSyncCounts('myFilterPop', MY_FILTER_CATS, myDraftF);
}
function applyMyFilter() { myApplied = myCloneF(myDraftF); myFilterOpen = false; myPage = 1; renderMyFilterPop(); refreshMyFilterUI(); }
function resetMyFilter() { MY_ALL_CATS.forEach(c => { myDraftF[c] = []; myApplied[c] = []; }); mySort = ''; myFilterQ = ''; myFilterOpen = false; myPage = 1; renderMyFilterPop(); refreshMyFilterUI(); }
function renderMyFilterPop() {
  const pop = document.getElementById('myFilterPop'); if (!pop) return;
  const btn = document.getElementById('myFilterBtn'); if (btn) { btn.classList.toggle('open', myFilterOpen); btn.setAttribute('aria-expanded', myFilterOpen); }
  pop.classList.toggle('open', myFilterOpen);
  if (!myFilterOpen) { pop.innerHTML = ''; return; }
  pop.innerHTML = fpPopHTML({ cats: MY_FILTER_CATS, cat: myFilterCat, draft: myDraftF, opts: myFilterOpts,
    fn: { cat: 'setMyFilterCat', toggle: 'toggleMyFilterVal', apply: 'applyMyFilter', reset: 'resetMyFilter' } });
}
function removeMyApplied(cat, val) { myApplied[cat] = (myApplied[cat] || []).filter(v => v !== val); myDraftF[cat] = myApplied[cat].slice(); myPage = 1; refreshMyFilterUI(); }
function refreshMyFilterUI() {
  fpRefresh({ btnId: 'myFilterBtn', count: myFilterCount(myApplied), chipsId: 'myChips', chipsHTML: myChipsHTML() });
  dashCameSync();
  renderMyTable();
}
function myChipsHTML() { return fpChipsHTML({ cats: MY_ALL_CATS, applied: myApplied, opts: myFilterOpts, remove: 'removeMyApplied', clear: 'resetMyFilter' }); }
const MY_PAGE_SIZES = [10, 20, 50];
function myReset() { myQuery = ''; mySort = ''; MY_ALL_CATS.forEach(c => { myApplied[c] = []; myDraftF[c] = []; }); myFilterOpen = false; myPage = 1; renderMy(); }
function mySiteName(r) { const st = r.site ? siteById(r.site) : null; return (st && st.name) || r.entity || '—'; }
function myTypeCell(r) {
  const pills = (r.types || []).map(g => {
    const ser = SERIES.find(s => s.group === g);
    const txt = ser ? (ser.prefix + ' series') : (typeShort(g) || g);
    return '<span class="b-type ' + (typeKind(g) === 'rm' ? 'b-rm' : 'b-fg') + '">' + esc(txt) + '</span>';
  }).join(' ');
  const sell = (r.types || []).some(g => groupEditor(g)) ? '<span class="b-sell">' + (r.sellable ? 'Sellable' : 'Non-sellable') + '</span>' : '';
  return '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">' + pills + sell + bulkPill(r) + '</div>';
}
function duplicateMy(i) {
  const r = MY_REQUESTS[i]; if (!r) return;
  openModal('<div class="modal" style="max-width:440px"><div class="modal-head">' + mhIc('copy') + '<div class="mt">Duplicate this request?</div><button type="button" class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body"><p style="margin:0;color:var(--fg-2);line-height:1.5">A new draft will be created with the details and item lines from <b>' + esc(r.no) + '</b>. Item codes and approvals are not copied, and <b>' + esc(r.no) + '</b> is left untouched.</p></div>' +
    '<div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="button" class="btn btn-primary" onclick="closeModal();if(typeof duplicateRequestToNew===\'function\')duplicateRequestToNew(MY_REQUESTS[' + i + '])">Duplicate</button></div></div>');
}
function deleteMy(i) {
  const r = MY_REQUESTS[i]; if (!r) return;
  openModal('<div class="modal" style="max-width:440px"><div class="modal-head">' + mhIc('trash', 'danger') + '<div class="mt">Delete this draft?</div><button type="button" class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body"><p style="margin:0;color:var(--fg-2);line-height:1.5">This draft will be permanently deleted and cannot be recovered.</p></div>' +
    '<div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="button" class="btn" style="background:var(--error);border-color:var(--error);color:#fff" onclick="confirmDeleteMy(' + i + ')">Delete</button></div></div>');
}
function confirmDeleteMy(i) {
  const r = MY_REQUESTS[i]; if (!r) return;
  MY_REQUESTS.splice(i, 1);
  closeModal();
  renderMyTable();
  toast('Draft ' + r.no + ' deleted');
}
function renderMy() {
  const fCount = myFilterCount(myApplied);
  const active = myQuery || fCount;
  setView('<div class="reg">' +
    '<div class="reg-tools" role="toolbar" aria-label="My requests tools" style="position:relative">' +
    '<div class="fb-search"><span class="fb-ic">' + ic('search', 15) + '</span>' +
    '<input type="text" aria-label="Search my requests" placeholder="Search requests, remarks, item details…" value="' + esc(myQuery) + '" oninput="myQuery=this.value;myPage=1;renderMyTable()">' +
    (myQuery ? '<button class="fb-clear-x" aria-label="Clear search" title="Clear search" onclick="myQuery=\'\';renderMy()">' + ic('x', 14) + '</button>' : '') + '</div>' +
    '<div style="position:relative">' +
      fpBtnHTML({ id: 'myFilterBtn', count: fCount, onclick: 'toggleMyFilter()', label: 'Filter requests' }) +
    '<div id="myFilterPop" class="fp-pop" role="dialog" onclick="event.stopPropagation()" aria-label="Filters"></div>' +
    '</div>' +
    '<div class="sp"></div>' +
    '</div>' +
    '<div id="myChips" class="fp-chips-slot">' + myChipsHTML() + '</div>' +
    dashCameHTML('my') +
    '<div class="reg-frame" id="myTableWrap"></div>' +
    '<div class="reg-foot" id="myFoot"></div>' +
    '</div>', true);
  renderMyFilterPop();
  renderMyTable();
}
function myFiltered() {
  const q = myQuery.trim().toLowerCase();
  const st = { pendingfinal: 'pending', bc_partial: 'generated', issued: 'created_bc' }, today = dashToday(); // stored status → filter option
  const rows = MY_REQUESTS.map((r, i) => ({ r, i })).filter(({ r }) => {
    if (r.seed && !myApplied.Status.includes('created_bc')) return false; // older finished requests show only with the "Created in BC" filter
    if (myApplied.Status.length && !myApplied.Status.includes(st[r.status] || r.status)) return false;
    if (myApplied['Created date'].length && !dashInDates(r, myApplied['Created date'])) return false;
    if (myApplied.Type.length && !(r.types || []).some(t => myApplied.Type.includes(t))) return false;
    if (myApplied['Series Category'].length && !(r.lines || []).some(l => myApplied['Series Category'].includes(l.seriesCat))) return false;
    if (myApplied['Bulk Request'].length && !myApplied['Bulk Request'].includes(r.bulk ? 'yes' : 'no')) return false;
    if (myApplied.Sellable.length && !myApplied.Sellable.includes(r.sellable ? 'yes' : 'no')) return false;
    if (myApplied.Site.length && !myApplied.Site.includes(mySiteName(r))) return false;
    if (q) { const hay = [r.no, r.requested, mySiteName(r), (r.types || []).map(typeShort).join(' '), shortStatus(r.status), r.lines.length + ' items'].join(' ').toLowerCase(); if (!hay.includes(q)) return false; }
    return true;
  });
  if (mySort) { rows.forEach(o => { o.k = mySort === 'newest' ? -(dashIssuedOf(o.r) || 0) : dashSinceOf(o.r, today); }); rows.sort((a, b) => a.k - b.k || dashParse(a.r.requested) - dashParse(b.r.requested)); }
  return rows;
}
/* Row action menu — same pattern as the Request Queue row menu */
function closeMyMenu() { const m = document.getElementById('myFloatMenu'); if (m) m.remove(); }
function toggleMyMenu(i, ev) {
  ev.stopPropagation();
  const prev = document.getElementById('myFloatMenu');
  if (prev) { const same = prev.dataset.i === String(i); prev.remove(); if (same) return; }
  const r = MY_REQUESTS[i]; if (!r) return;
  const isDraft = r.status === 'draft';
  const item = (icon, label, fn, cls) => '<button type="button" role="menuitem" class="row-menu-item' + (cls ? ' ' + cls : '') + '" onclick="closeMyMenu();' + fn + '(' + i + ')">' + ic(icon, 15) + label + '</button>';
  const m = document.createElement('div');
  m.id = 'myFloatMenu'; m.className = 'row-menu'; m.setAttribute('role', 'menu'); m.dataset.i = i;
  m.onclick = e => e.stopPropagation();
  const rect = ev.currentTarget.getBoundingClientRect();
  m.style.right = (window.innerWidth - rect.right) + 'px';
  m.style.top = (rect.bottom + 4) + 'px';
  m.innerHTML = (isDraft ? item('pencil', 'Edit draft', 'editDraftMy') : item('eye', 'View request', 'viewMy')) +
    item('copy', 'Clone request', 'duplicateMy') +
    (isDraft ? '<div class="row-menu-sep" role="separator"></div>' + item('trash', 'Delete draft', 'deleteMy', 'danger') : '');
  document.body.appendChild(m);
}
document.addEventListener('click', closeMyMenu);
function renderMyTable() {
  const all = myFiltered(), total = all.length, pages = Math.max(1, Math.ceil(total / myPer));
  myPage = Math.min(Math.max(1, myPage), pages);
  const list = all.slice((myPage - 1) * myPer, myPage * myPer);
  const wrap = document.getElementById('myTableWrap'); if (!wrap) return;
  wrap.onscroll = closeMyMenu;
  // the row opens the request (draft: its editor); secondary + destructive jobs live in the row menu
  wrap.innerHTML = '<table class="reg-table my-table"><colgroup><col style="width:14%"><col style="width:13%"><col style="width:11%"><col style="width:22%"><col style="width:9%"><col style="width:23%"><col style="width:8%"></colgroup><thead><tr><th>Request no.</th><th>Request date</th><th>Site</th><th>Type</th><th>Items</th><th>Status</th><th style="text-align:right">Action</th></tr></thead><tbody>' +
    (list.length ? list.map(({ r, i }) => {
      const isDraft = r.status === 'draft';
      const open = isDraft ? 'editDraftMy(' + i + ')' : 'viewMy(' + i + ')';
      return '<tr class="clickable" tabindex="0" onclick="' + open + '" onkeydown="if(event.key===\'Enter\')' + open + '" title="Open ' + esc(r.no) + '">' +
        '<td class="mono">' + copyableHTML(esc(r.no), r.no, 'request no.') + '</td><td>' + (r.requested || '—') + '</td><td>' + esc(mySiteName(r)) + '</td><td class="my-type-td">' + myTypeCell(r) + '</td><td>' + r.lines.length + '</td><td>' + statusBadge(r.status) + '</td>' +
        '<td style="text-align:right"><button type="button" class="icon-btn" title="Actions" aria-label="Actions for ' + esc(r.no) + '" aria-haspopup="menu" onkeydown="event.stopPropagation()" onclick="toggleMyMenu(' + i + ',event)">' + ic('dots', 16) + '</button></td></tr>';
    }).join('')
      : '<tr><td colspan="7"><div class="empty">No requests match your filters.' + ((myQuery || FB.myStatus.length || FB.myType.length) ? ' <button class="fb-reset" style="height:auto" onclick="myReset()">Reset filters</button>' : '') + '</div></td></tr>') +
    '</tbody></table>';
  const foot = document.getElementById('myFoot'); if (!foot) return;
  foot.innerHTML = regFootHTML({ total, page: myPage, per: myPer, sizes: MY_PAGE_SIZES, unit: 'request', pageVar: 'myPage', perVar: 'myPer', render: 'renderMyTable()' });
}
/* CSV of what the register currently shows (all pages, current filters) */
function myExport() {
  const rows = myFiltered().map(({ r }) => [r.no, r.requested || '', mySiteName(r), (r.types || []).map(typeShort).join(' / '), r.lines.length, shortStatus(r.status)]);
  const csv = [['Request no.', 'Request date', 'Site', 'Type', 'Items', 'Status']].concat(rows).map(a => a.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'my-requests.csv'; a.click(); URL.revokeObjectURL(a.href);
  toast('Exported ' + rows.length + ' request' + (rows.length === 1 ? '' : 's'));
}
function editDraftMy(i) { const r = MY_REQUESTS[i]; if (r && typeof editDraftInNew === 'function') { editDraftInNew(r); try { sessionStorage.setItem('icms.subview', JSON.stringify({ fn: 'editDraftMy', i })); } catch (e) { } } else viewMy(i); }
function viewMy(i) {
  const r = MY_REQUESTS[i]; if (!r) return;
  if (r && r.status === 'draft' && typeof editDraftInNew === 'function') { editDraftMy(i); return; }
  try { sessionStorage.setItem('icms.subview', JSON.stringify({ fn: 'viewMy', i })); } catch (e) { }
  CUR_REQ = r; detailTab = (r.types || [])[0];
  const needApproval = !!(r.hierarchy && r.hierarchy.length);
  const active = ['pending', 'pendingfinal', 'revision', 'generated'].includes(r.status);
  const apprBlock = needApproval ? hierCard(r)
    : block('Auto-approved', 'checkc',
      ((r.types || []).some(g => groupEditor(g)) ? editorStepHTML(r) : '') + reqFlowBlock(r),
      { cls: 'tone-ok', jump: 'Approval', sub: 'This request type skips the approval workflow — the item code ' + (r.status === 'draft' ? 'will be generated on submit' : 'was generated automatically on submit') + '. Antonitte reviews these codes in the daily check.' });
  const myCommentsList = (r.comments && r.comments.length)
    ? r.comments.map(c => '<div class="comment"><div class="comment-h"><b>' + esc(c.who) + '</b> <span class="badge">' + esc(c.role) + '</span><span>' + esc(c.when) + '</span></div><div class="comment-b">' + esc(c.text) + '</div></div>').join('')
    : '<div style="font-size:12.5px;color:var(--fg-2)">No comments yet — start the conversation below.</div>';
  const tbBtn = 'width:32px;height:32px;padding:0;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--border);border-radius:var(--radius-control,8px);background:var(--bg);color:var(--fg-2);cursor:pointer;font-family:var(--font);font-size:14px;line-height:1';
  const tbSep = '<span style="width:1px;height:20px;background:var(--border);margin:0 4px"></span>';
  const commentCard = '<section class="block" style="margin-top:18px"><header class="block-h"><div class="block-t"><h3>Comments</h3></div></header><div class="block-b">' +
    '<div id="commentsBox" style="font-size:var(--fs-sub);color:var(--fg-2);margin-bottom:14px">' + myCommentsList + '</div>' +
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
  detailTopbar(r, 'my');
  setView(detailHeaderHTML(r) +
    (r.status === 'revision' ? '<div class="reject-box" style="margin-bottom:18px"><div style="font-weight:700;color:var(--warning);display:flex;align-items:center;gap:8px">' + ic('alert', 16) + 'Revision required</div><div style="font-size:var(--fs-sub);color:var(--fg-2);margin-top:6px">' + r.reason + '</div><button class="btn btn-primary btn-sm" style="margin-top:12px" onclick="go(\'new\')">Revise &amp; resubmit</button></div>' : '') +
    '<div style="margin-bottom:18px">' + itemDetailCard() + '</div>' +
    '<div style="margin-bottom:18px">' + commentCard.replace('style="margin-top:18px"', '') + '</div>' +
    apprBlock +
    '<div style="margin-top:18px">' + activityLogCard(r.activity) + '</div>');
  renderItemDetail();
  mountDetailJump();
}
function sendComment() {
  const el = document.getElementById('newComment') || document.getElementById('myComment');
  const v = ((el && el.value) || '').trim();
  if (!v) { toast('Type a comment first', false); return; }
  el.value = '';
  if (typeof qCommentSync === 'function') qCommentSync();
  if (CUR_REQ) {
    CUR_REQ.comments = CUR_REQ.comments || [];
    CUR_REQ.comments.push({ who: (ROLE_INFO[ROLE] && ROLE_INFO[ROLE].name) || 'User', role: (ROLE_INFO[ROLE] && ROLE_INFO[ROLE].role) || 'Requestor', when: 'Just now', text: v });
    const box = document.getElementById('commentsBox');
    if (box) box.innerHTML = CUR_REQ.comments.map(c => '<div class="comment"><div class="comment-h"><b>' + esc(c.who) + '</b> <span class="badge">' + esc(c.role) + '</span><span>' + esc(c.when) + '</span></div><div class="comment-b">' + esc(c.text) + '</div></div>').join('');
  }
  toast('Comment added');
}
