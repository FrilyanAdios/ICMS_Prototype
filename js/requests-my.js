/* My Requests page — register layout ported from SMS Service Report (toolbar · framed table · pager) */
let myQuery = '', myStatusF = 'all', myTypeF = 'all', myPage = 1, myPer = 10;
let myFilterOpen = false, myFilterCat = 'Status', myFilterQ = '';
const MY_FILTER_CATS = ['Status', 'Type', 'Series Category', 'Bulk Request', 'Sellable', 'Site'];
const MY_ALL_CATS = MY_FILTER_CATS.concat('Created date'); // set by the dashboard's date filter: shown as a chip, not in the popover
let myApplied = {}, myDraftF = {}, mySort = ''; // mySort: '' | 'oldest' | 'newest' | 'no_asc' | 'no_desc' | 'date_asc' | 'date_desc' | 'items_asc' | 'items_desc'
MY_ALL_CATS.forEach(c => { myApplied[c] = []; myDraftF[c] = []; });
function myCloneF(f) { const o = {}; MY_ALL_CATS.forEach(c => o[c] = (f[c] || []).slice()); return o; }
function myFilterCount(f) { return MY_ALL_CATS.reduce((n, c) => n + (f[c] ? f[c].length : 0), 0); }
function myFilterOpts(cat) {
  if (cat === 'Status') return [['draft', 'Draft', 'Not submitted yet'], ['pending', 'Pending Approval', 'Waiting for site or final approval'], ['revision', 'Revision Required', 'Sent back to the requestor to revise'], ['generated', 'Item Code Generated', 'Item codes generated, not yet in Business Central'], ['created_bc', 'Create in BC', 'Created in Business Central']];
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
/* Type cell: one tag row, same as the other registers (series tags, Sellable tag, Bulk tag). */
function myTypeCell(r) { return typeTagsHTML(r, { sell: true }); }
function duplicateMy(i) {
  const r = MY_REQUESTS[i]; if (!r) return;
  openModal('<div class="modal sm">' + modalHeadHTML('Duplicate this request?', { icon: 'copy' }) +
    '<div class="modal-body"><p class="modal-lead">A new draft will be created with the details and item lines from <b>' + esc(r.no) + '</b>. Item codes and approvals are not copied, and <b>' + esc(r.no) + '</b> is left untouched.</p></div>' +
    '<div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="button" class="btn btn-primary" onclick="closeModal();if(typeof duplicateRequestToNew===\'function\')duplicateRequestToNew(MY_REQUESTS[' + i + '])">Duplicate</button></div></div>');
}
function deleteMy(i) {
  const r = MY_REQUESTS[i]; if (!r) return;
  openModal('<div class="modal sm">' + modalHeadHTML('Delete this draft?', { icon: 'trash', tone: 'danger' }) +
    '<div class="modal-body"><p class="modal-lead">This draft will be permanently deleted and cannot be recovered.</p></div>' +
    '<div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="button" class="btn btn-danger-solid" onclick="confirmDeleteMy(' + i + ')">Delete</button></div></div>');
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
    '<div class="reg-tools" role="toolbar" aria-label="My requests tools">' +
    '<div class="fb-search"><span class="fb-ic">' + ic('search', 15) + '</span>' +
    '<input type="text" aria-label="Search my requests" placeholder="Search requests, remarks, item details…" value="' + esc(myQuery) + '" oninput="myQuery=this.value;myPage=1;renderMyTable()">' +
    (myQuery ? '<button type="button" class="fb-clear-x" aria-label="Clear search" title="Clear search" onclick="myQuery=\'\';renderMy()">' + ic('x', 14) + '</button>' : '') + '</div>' +
    '<div class="fp-anchor">' +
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
  if (mySort) {
    if (mySort === 'oldest' || mySort === 'newest') {
      rows.forEach(o => {
        o.k = mySort === 'newest'
          ? -(dashIssuedOf(o.r) || 0)
          : (dashParse(o.r.requested) || dashParse(o.r.submitted) || dashSinceOf(o.r, today));
      });
      rows.sort((a, b) => a.k - b.k || dashSinceOf(a.r, today) - dashSinceOf(b.r, today));
    } else {
      const [col, dir] = mySort.split('_'), mul = dir === 'desc' ? -1 : 1;
      rows.sort((a, b) => {
        if (col === 'no') return mul * (a.r.no || '').localeCompare(b.r.no || '', undefined, { numeric: true });
        if (col === 'items') return mul * (((a.r.lines || []).length) - ((b.r.lines || []).length));
        const ta = dashParse(a.r.requested) || dashParse(a.r.submitted) || 0;
        const tb = dashParse(b.r.requested) || dashParse(b.r.submitted) || 0;
        return mul * (ta - tb);
      });
    }
  }
  return rows;
}
function toggleMySort(col) {
  const asc = col + '_asc', desc = col + '_desc';
  mySort = mySort === asc ? desc : mySort === desc ? '' : asc;
  myPage = 1;
  renderMyTable();
}
function mySortTh(col, label) {
  const active = mySort === col + '_asc' ? 'asc' : mySort === col + '_desc' ? 'desc' : '';
  const ariaSort = active === 'asc' ? 'ascending' : active === 'desc' ? 'descending' : 'none';
  const icon = active === 'asc' ? ic('sortasc', 14) : active === 'desc' ? ic('sortdesc', 14) : ic('sort', 14);
  const tip = active === 'asc' ? 'Sorted ascending — click for descending' : active === 'desc' ? 'Sorted descending — click to clear' : 'Sort by ' + label;
  return '<th aria-sort="' + ariaSort + '"><button type="button" class="th-sort' + (active ? ' is-' + active : '') + '" title="' + esc(tip) + '" onclick="toggleMySort(\'' + col + '\')">' + label + '<span class="th-sort-ic" aria-hidden="true">' + icon + '</span></button></th>';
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
  wrap.innerHTML = '<table class="reg-table reg-list my-table"><colgroup><col style="width:14%"><col style="width:13%"><col style="width:11%"><col style="width:22%"><col style="width:9%"><col style="width:23%"><col style="width:8%"></colgroup><thead><tr>' + mySortTh('no', 'Request no.') + mySortTh('date', 'Request date') + '<th>Site</th><th>Type</th>' + mySortTh('items', 'Items') + '<th>Status</th><th class="my-act">Action</th></tr></thead><tbody>' +
    (list.length ? list.map(({ r, i }) => {
      const isDraft = r.status === 'draft';
      const open = isDraft ? 'editDraftMy(' + i + ')' : 'viewMy(' + i + ')';
      return '<tr class="clickable" tabindex="0" onclick="' + open + '" onkeydown="if(event.key===\'Enter\')' + open + '" title="Open ' + esc(r.no) + '">' +
        '<td class="mono">' + copyableHTML(esc(r.no), r.no, 'request no.') + '</td><td>' + (r.requested || '—') + '</td><td>' + esc(mySiteName(r)) + '</td><td>' + myTypeCell(r) + '</td><td>' + r.lines.length + '</td><td>' + statusBadge(r.status) + '</td>' +
        '<td class="my-act"><button type="button" class="icon-btn" title="Actions" aria-label="Actions for ' + esc(r.no) + '" aria-haspopup="menu" onkeydown="event.stopPropagation()" onclick="toggleMyMenu(' + i + ',event)">' + ic('dots', 16) + '</button></td></tr>';
    }).join('')
      : '<tr><td colspan="7">' + emptyHTML('No requests match your filters.', (myQuery || myFilterCount(myApplied)) ? { action: '<button type="button" class="btn-link" onclick="myReset()">Reset filters</button>' } : {}) + '</td></tr>') +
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
      { cls: 'tone-ok', sub: 'This request type skips the approval workflow. The item code ' + (r.status === 'draft' ? 'will be generated on submit' : 'was generated automatically on submit') + '. Antonitte reviews these codes in the daily check.' });
  const revBanner = r.status === 'revision'
    ? bannerHTML('error', esc(r.reason || ''), { title: 'Revision required', action: '<button type="button" class="btn btn-primary btn-sm" onclick="go(\'new\')">Revise &amp; resubmit</button>' })
    : '';
  detailTopbar(r, 'my');
  setView(detailHeaderHTML(r) + revBanner + itemDetailCard() + commentsBlockHTML(r.comments) + apprBlock + activityLogCard(r.activity));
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
    if (box) box.innerHTML = commentListHTML(CUR_REQ.comments);
  }
  toast('Comment added');
}
