/* My Requests page — register layout ported from SMS Service Report (toolbar · framed table · pager) */
let myQuery = '', myStatusF = 'all', myTypeF = 'all', myPage = 1, myPer = 10;
let myFilterOpen = false, myFilterCat = 'Status', myFilterQ = '';
let myApplied = { Status: [], Type: [], 'Series Category': [], 'Bulk Request': [], Sellable: [], Site: [] };
let myDraftF = { Status: [], Type: [], 'Series Category': [], 'Bulk Request': [], Sellable: [], Site: [] };
const MY_FILTER_CATS = ['Status', 'Type', 'Series Category', 'Bulk Request', 'Sellable', 'Site'];
const MY_FILTER_IC = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>';
function myCloneF(f) { const o = {}; MY_FILTER_CATS.forEach(c => o[c] = (f[c] || []).slice()); return o; }
function myFilterCount(f) { return MY_FILTER_CATS.reduce((n, c) => n + (f[c] ? f[c].length : 0), 0); }
function myFilterOpts(cat) {
  if (cat === 'Status') return [['draft', 'Draft'], ['pending', 'Pending Approval'], ['revision', 'Revision Required'], ['generated', 'Item Code Generated'], ['created_bc', 'Created in BC']];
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
  renderMyFilterPop();
}
function applyMyFilter() { myApplied = myCloneF(myDraftF); myFilterOpen = false; myPage = 1; renderMy(); }
function resetMyFilter() { MY_FILTER_CATS.forEach(c => { myDraftF[c] = []; myApplied[c] = []; }); myFilterQ = ''; myFilterOpen = false; myPage = 1; renderMy(); }
function renderMyFilterPop() {
  const pop = document.getElementById('myFilterPop'); if (!pop) return;
  const fBtn = document.getElementById('myFilterBtn');
  if (fBtn) {
    const fActive = myFilterOpen || myFilterCount(myApplied) > 0;
    fBtn.style.borderColor = fActive ? 'var(--primary)' : '';
    fBtn.style.boxShadow = myFilterOpen ? '0 0 0 2px rgba(0,71,133,.18)' : '';
    fBtn.style.background = fActive ? 'var(--primary-50, #eef4fb)' : '';
    fBtn.style.color = fActive ? 'var(--primary)' : '';
  }
  pop.style.display = myFilterOpen ? 'block' : 'none';
  if (!myFilterOpen) return;
  const selChips = [];
  MY_FILTER_CATS.forEach(c => (myDraftF[c] || []).forEach(v => {
    const opt = myFilterOpts(c).find(o => o[0] === v);
    selChips.push('<span style="display:inline-flex;align-items:center;gap:6px;background:var(--bg);border:1px solid var(--border);border-radius:999px;padding:4px 10px;font-size:12.5px;color:var(--fg)"><span><b>' + esc(c) + ':</b> ' + esc(opt ? opt[1] : v) + '</span><button type="button" style="border:0;background:none;cursor:pointer;padding:0;line-height:1;color:var(--fg-2);font-size:14px" onclick="toggleMyFilterVal(\'' + c + '\',\'' + esc(v) + '\')">&times;</button></span>');
  }));
  const q = myFilterQ.trim().toLowerCase();
  const opts = myFilterOpts(myFilterCat).filter(([, lbl]) => !q || lbl.toLowerCase().includes(q));
  pop.innerHTML =
    '<div style="padding:12px 14px;border-bottom:1px solid var(--border)">' +
      '<div style="font-size:11px;font-weight:700;letter-spacing:.04em;color:var(--fg-2);margin-bottom:6px">SELECTED FILTER</div>' +
      (selChips.length ? '<div style="display:flex;flex-wrap:wrap;gap:6px">' + selChips.join('') + '</div>' : '<div style="font-size:12.5px;color:var(--fg-3, #94a3b8)">No filters selected yet.</div>') +
    '</div>' +
    '<div style="display:flex;min-height:220px;max-height:260px">' +
      '<div style="width:152px;border-right:1px solid var(--border);padding:6px 0;background:var(--bg)">' +
        MY_FILTER_CATS.map(c => {
          const cnt = (myDraftF[c] || []).length;
          const act = c === myFilterCat;
          return '<button type="button" onclick="setMyFilterCat(\'' + c + '\')" style="width:100%;text-align:left;padding:9px 14px;border:0;border-left:3px solid ' + (act ? 'var(--primary)' : 'transparent') + ';background:' + (act ? 'var(--primary-50, #eef4fb)' : 'transparent') + ';color:' + (act ? 'var(--primary)' : 'var(--fg)') + ';font-weight:' + (act ? '600' : '500') + ';font-size:13px;cursor:pointer;display:flex;justify-content:space-between;align-items:center">' +
            '<span>' + esc(c) + '</span>' + (cnt ? '<span style="font-size:11px;color:var(--primary);font-weight:700">' + cnt + '</span>' : '') + '</button>';
        }).join('') +
      '</div>' +
      '<div style="flex:1;padding:10px 14px;display:flex;flex-direction:column;min-width:0">' +
        '<div style="display:flex;align-items:center;gap:8px;border:1px solid var(--border-input);border-radius:8px;padding:6px 10px;margin-bottom:10px;background:var(--bg);transition:border-color .15s,box-shadow .15s">' +
        '<input type="text" placeholder="Search" value="' + esc(myFilterQ) + '" onfocus="this.parentElement.style.borderColor=\'var(--primary)\';this.parentElement.style.boxShadow=\'0 0 0 2px rgba(0,71,133,.14)\'" onblur="this.parentElement.style.borderColor=\'var(--border-input)\';this.parentElement.style.boxShadow=\'none\'" oninput="myFilterQ=this.value;renderMyFilterPop()" style="border:0;outline:none;background:transparent;width:100%;font-size:13px;color:var(--fg)">' +
        '<span style="color:var(--fg-2);display:inline-flex">' + ic('search', 14) + '</span></div>' +
        '<div style="overflow-y:auto;flex:1;display:flex;flex-direction:column;gap:8px">' +
          (opts.length ? opts.map(([val, lbl]) => {
            const chk = (myDraftF[myFilterCat] || []).includes(val);
            return '<label style="display:flex;align-items:flex-start;gap:8px;font-size:13px;cursor:pointer;padding:2px 0;line-height:1.35"><input type="checkbox" style="margin-top:2px;accent-color:var(--primary)"' + (chk ? ' checked' : '') + ' onchange="toggleMyFilterVal(\'' + myFilterCat + '\',\'' + esc(val) + '\')"><span>' + esc(lbl) + '</span></label>';
          }).join('') : '<div style="font-size:12.5px;color:var(--fg-2);padding:8px 0">No options</div>') +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div style="padding:10px 14px;border-top:1px solid var(--border);display:flex;align-items:center;justify-content:flex-end;gap:10px">' +
      '<button type="button" class="btn btn-sm btn-ghost" onclick="resetMyFilter()">Reset</button>' +
      '<button type="button" class="btn btn-sm btn-primary" onclick="applyMyFilter()">Apply</button>' +
    '</div>';
}
const MY_PAGE_SIZES = [10, 20, 50];
function myReset() { myQuery = ''; MY_FILTER_CATS.forEach(c => { myApplied[c] = []; myDraftF[c] = []; }); myFilterOpen = false; myPage = 1; renderMy(); }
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
  openModal('<div class="modal" style="max-width:440px"><div class="modal-head"><div class="mt">Duplicate this request?</div><button type="button" class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body"><p style="margin:0;color:var(--fg-2);line-height:1.5">A new draft will be created with the details and item lines from <b>' + esc(r.no) + '</b>. Item codes and approvals are not copied, and <b>' + esc(r.no) + '</b> is left untouched.</p></div>' +
    '<div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="button" class="btn btn-primary" onclick="closeModal();if(typeof duplicateRequestToNew===\'function\')duplicateRequestToNew(MY_REQUESTS[' + i + '])">Duplicate</button></div></div>');
}
function deleteMy(i) {
  const r = MY_REQUESTS[i]; if (!r) return;
  openModal('<div class="modal" style="max-width:440px"><div class="modal-head"><div class="mt">Delete this draft?</div><button type="button" class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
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
      '<button type="button" id="myFilterBtn" class="btn btn-md" onclick="toggleMyFilter()" aria-label="Filter requests" style="position:relative;display:inline-flex;align-items:center;justify-content:center;padding:0 10px;' + (fCount ? 'background:var(--primary-50, #eef4fb);border-color:var(--primary);color:var(--primary)' : '') + '">' + MY_FILTER_IC + (fCount ? '<span style="position:absolute;top:-6px;right:-6px;min-width:18px;height:18px;border-radius:999px;background:var(--primary);color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 4px;line-height:1">' + fCount + '</span>' : '') + '</button>' +
      '<div id="myFilterPop" style="display:none;position:absolute;top:calc(100% + 6px);left:0;width:440px;background:var(--bg);border:1px solid var(--border);border-radius:var(--radius-card);box-shadow:var(--shadow-lg);z-index:40;overflow:hidden"></div>' +
    '</div>' +
    (active ? '<button type="button" class="fb-reset" onclick="myReset()" style="display:inline-flex;align-items:center;gap:4px;color:var(--primary)">' + ic('x', 13) + ' Reset</button>' : '') +
    '<div class="sp"></div>' +
    '<button type="button" class="btn btn-md" onclick="myExport()">' + ic('download', 14) + ' Export all</button>' +
    '</div>' +
    '<div class="reg-frame" id="myTableWrap"></div>' +
    '<div class="reg-foot" id="myFoot"></div>' +
    '</div>', true);
  renderMyFilterPop();
  renderMyTable();
}
function myFiltered() {
  const q = myQuery.trim().toLowerCase();
  return MY_REQUESTS.map((r, i) => ({ r, i })).filter(({ r }) => {
    if (myApplied.Status.length && !myApplied.Status.includes(r.status)) return false;
    if (myApplied.Type.length && !(r.types || []).some(t => myApplied.Type.includes(t))) return false;
    if (myApplied['Series Category'].length && !(r.lines || []).some(l => myApplied['Series Category'].includes(l.seriesCat))) return false;
    if (myApplied['Bulk Request'].length && !myApplied['Bulk Request'].includes(r.bulk ? 'yes' : 'no')) return false;
    if (myApplied.Sellable.length && !myApplied.Sellable.includes(r.sellable ? 'yes' : 'no')) return false;
    if (myApplied.Site.length && !myApplied.Site.includes(mySiteName(r))) return false;
    if (q) { const hay = [r.no, r.requested, mySiteName(r), (r.types || []).map(typeShort).join(' '), shortStatus(r.status), r.lines.length + ' items'].join(' ').toLowerCase(); if (!hay.includes(q)) return false; }
    return true;
  });
}
function renderMyTable() {
  const all = myFiltered(), total = all.length, pages = Math.max(1, Math.ceil(total / myPer));
  myPage = Math.min(Math.max(1, myPage), pages);
  const list = all.slice((myPage - 1) * myPer, myPage * myPer);
  const wrap = document.getElementById('myTableWrap'); if (!wrap) return;
  // the row is the route to the request; Revise / Edit stay visible because they name a different job
  wrap.innerHTML = '<table class="reg-table"><thead><tr><th>Request no.</th><th>Request date</th><th>Site</th><th>Type</th><th>Items</th><th>Status</th><th style="text-align:left">Action</th></tr></thead><tbody>' +
    (list.length ? list.map(({ r, i }) => {
      const isDraft = r.status === 'draft';
      const lbl = isDraft ? 'Edit' : 'View';
      const mainBtn = '<button type="button" class="btn btn-sm' + (isDraft ? ' btn-primary' : '') + '" onclick="event.stopPropagation();' + (isDraft ? 'editDraftMy(' + i + ')' : 'viewMy(' + i + ')') + '">' + lbl + '</button>';
      const dupBtn = '<button type="button" class="icon-btn" title="Clone request" aria-label="Clone ' + r.no + '" onclick="event.stopPropagation();duplicateMy(' + i + ')">' + ic('copy', 15) + '</button>';
      const delBtn = isDraft ? '<button type="button" class="icon-btn danger" title="Delete draft" aria-label="Delete ' + r.no + '" onclick="event.stopPropagation();deleteMy(' + i + ')">' + ic('trash', 15) + '</button>' : '';
      return '<tr>' +
        '<td class="mono">' + r.no + '</td><td>' + (r.requested || '—') + '</td><td>' + esc(mySiteName(r)) + '</td><td class="my-type-td">' + myTypeCell(r) + '</td><td>' + r.lines.length + '</td><td>' + statusBadge(r.status) + '</td>' +
        '<td style="text-align:left"><span class="reg-acts" style="display:inline-flex;align-items:center;justify-content:flex-start;gap:6px;white-space:nowrap">' + mainBtn + dupBtn + delBtn + '</span></td></tr>';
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
      { cls: 'tone-ok', sub: 'This request type skips the approval workflow — the item code ' + (r.status === 'draft' ? 'will be generated on submit' : 'was generated automatically on submit') + '. Antonitte reviews these codes in the daily check.' });
  const myCommentsList = (r.comments && r.comments.length)
    ? r.comments.map(c => '<div class="comment"><div class="comment-h"><b>' + esc(c.who) + '</b> <span class="badge">' + esc(c.role) + '</span><span>' + esc(c.when) + '</span></div><div class="comment-b">' + esc(c.text) + '</div></div>').join('')
    : '<div style="font-size:12.5px;color:var(--fg-2)">No comments yet — start the conversation below.</div>';
  const tbBtn = 'width:32px;height:32px;padding:0;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--border);border-radius:var(--radius-control,8px);background:var(--bg);color:var(--fg-2);cursor:pointer;font-family:var(--font);font-size:14px;line-height:1';
  const tbSep = '<span style="width:1px;height:20px;background:var(--border);margin:0 4px"></span>';
  const commentCard = '<section class="block" style="margin-top:18px"><header class="block-h"><div class="block-t"><h3>Comments</h3></div></header><div class="block-b">' +
    '<div id="commentsBox" style="font-size:var(--fs-sub);color:var(--fg-2);margin-bottom:14px">' + myCommentsList + '</div>' +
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
  if (pt) pt.innerHTML = '<button type="button" class="btn btn-sm" onclick="go(\'my\')">' + ic('aleft', 15) + ' Back to My Request</button>';
  setView(detailHeaderHTML(r) +
    (r.status === 'revision' ? '<div class="reject-box" style="margin-bottom:18px"><div style="font-weight:700;color:var(--warning);display:flex;align-items:center;gap:8px">' + ic('alert', 16) + 'Revision required</div><div style="font-size:var(--fs-sub);color:var(--fg-2);margin-top:6px">' + r.reason + '</div><button class="btn btn-primary btn-sm" style="margin-top:12px" onclick="go(\'new\')">Revise &amp; resubmit</button></div>' : '') +
    '<div style="margin-bottom:18px">' + itemDetailCard() + '</div>' +
    '<div style="margin-bottom:18px">' + commentCard.replace('style="margin-top:18px"', '') + '</div>' +
    apprBlock +
    '<div style="margin-top:18px">' + activityLogCard(r.activity) + '</div>');
  renderItemDetail();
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
