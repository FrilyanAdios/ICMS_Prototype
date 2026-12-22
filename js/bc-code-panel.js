/* "Code Created in Business Central" panel — Request Queue detail (Admin / System Admin).
   State follows the request: not yet sent (Create in BC · BC log) → issued (Update BC data · BC log).
   Series follows the lines: 1-series (rm) vs 2-series (fg); lines with empty required fields are blocked. */
const BCP_TAB = {};

function bcpState(q) {
  const a = bcAudit(q);
  const issued = q.status === 'issued';
  const blocked = a.lines.filter(o => o.missing.length);
  const blockedIdx = new Set(blocked.map(o => o.idx));
  return { a, issued, blocked, blockedIdx, ready: a.total - blocked.length };
}
function bcpName(l) {
  const named = l.title && l.title !== '(pending details)';
  return esc(named ? l.title : typeLabel(l.type));
}
function bcpSeries(l) { return '<span class="b-type b-rm">' + esc(typeShort(l.type)) + '</span>'; }

function bcpCreateRows(q, st) {
  let firstBlocked = true;
  return st.a.lines.map(o => {
    const l = o.line, isBlocked = st.blockedIdx.has(o.idx);
    let more, open = false, tone = '';
    if (isBlocked) {
      const mCnt = o.missing.length;
      more = '<div style="display:flex;align-items:center;gap:8px;font-weight:600;font-size:var(--fs-body);color:var(--fg);margin-bottom:10px"><span style="color:var(--warning);display:inline-flex">' + ic('alert', 16) + '</span><span>' + bcPlural(mCnt, 'field') + ' need' + (mCnt === 1 ? 's' : '') + ' to be completed</span></div>' +
        '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 20px">' +
        o.missing.map(f => '<span style="display:inline-flex;align-items:flex-start;gap:6px;font-size:var(--fs-sub);color:var(--fg);line-height:1.35"><span style="color:var(--warning);display:inline-flex;flex-shrink:0;margin-top:2px">' + ic('alert', 13) + '</span><span>' + esc(f.k) + '</span></span>').join('') +
        '</div>' +
        '<div style="margin-top:12px;display:flex;justify-content:flex-end"><button type="button" class="btn btn-sm btn-primary" onclick="event.stopPropagation();openEditLine(' + o.idx + ')">Fill in details</button></div>';
      tone = ' style="color:var(--fg)"';
      open = false;
    }
    else if (l.booked && !l.filled) { more = 'Reserved code \u2014 the Editor fills in the item details after it is created in Business Central.'; tone = ' style="color:var(--fg-2)"'; }
    else { more = 'All required fields are complete \u2014 ready to be created in Business Central.'; tone = ' style="color:var(--success)"'; }
    const incPill = isBlocked ? '<span class="bcp-pill" style="background:var(--warning-bg);border-color:var(--warning-line);color:var(--warning)">Incomplete</span>' : '';
    return '<div class="bcp-row has-more' + (open ? ' open' : '') + '">' +
      '<button type="button" class="bcp-bar" onclick="bcpToggle(this)" aria-expanded="' + open + '">' +
      '<span class="bcp-ic">' + ic('clock', 16) + '</span>' +
      '<span class="bcp-main"><div class="bcp-title">' + bcpName(l) + '</div><div class="bcp-sub">' + bcpSeries(l) + '<span class="code">' + copyableHTML(esc(l.code || '\u2014'), l.code, 'item code') + '</span></div></span>' +
      incPill + '<span class="bcp-pill">Not sent yet</span><span class="bcp-chev">' + ic('chev', 15) + '</span>' +
      '</button><div class="bcp-more"' + tone + '>' + more + '</div></div>';
  }).join('');
}
function bcpSyncRows(q) {
  const when = q.issued ? q.issued + ', 14:03' : '02 Dec 2026, 14:03';
  return (q.lines || []).map(l =>
    '<div class="bcp-row"><div class="bcp-bar" style="cursor:default">' +
    '<span class="bcp-ic ok">' + ic('checkc', 16) + '</span>' +
    '<span class="bcp-main"><div class="bcp-title">' + bcpName(l) + '</div><div class="bcp-sub">' + bcpSeries(l) + '<span class="code">' + copyableHTML(esc(l.code || '—'), l.code, 'item code') + '</span><span>Created ' + esc(when) + '</span><span class="lock">' + ic('lock', 12) + ' Blocked in BC</span></div></span>' +
    '<span class="bcp-pill ok">In sync with BC</span><span class="bcp-chev" style="visibility:hidden">' + ic('chev', 15) + '</span>' +
    '</div></div>').join('');
}

function bcpLogTable(q, st) {
  const n = st.a.total;
  const tools = '<div class="bcp-tools"><div class="fb-search"><span class="fb-ic">' + ic('search', 15) + '</span><input type="text" aria-label="Search item code or name" placeholder="Search item code or name" oninput="bcpFilterLog(this.value)"></div><div class="sp"></div>' +
    '<select class="select" aria-label="Filter by status"><option>All statuses</option><option>' + (st.issued ? 'Created' : 'Next') + '</option></select>' +
    '<button type="button" class="btn btn-md" onclick="toast(\'BC log exported (prototype)\')">' + ic('download', 14) + ' Export</button></div>';
  const head = '<thead><tr><th style="width:13%">Status</th><th style="width:27%">Changed by</th><th style="width:20%">Date &amp; time</th><th style="width:16%;white-space:nowrap">Item lines</th><th style="width:17%;white-space:nowrap">Result</th><th style="width:7%"></th></tr></thead>';
  if (q.status === 'bc_partial' && q.bcIntegration && (q.bcIntegration.log || []).length) {
    const bi = q.bcIntegration;
    const failedLines = (bi.lines || []).filter(x => x.status === 'failed');
    const nextNotes = failedLines.map(x => {
      const l = q.lines[x.lineIndex] || {};
      return '<div class="ln">' + esc(l.code || '—') + ' — issue to fix · fix and send again</div>';
    }).join('');
    const nextRow = '<tr class="next bcp-log-row" data-q="next not yet sent issue to fix">' +
      '<td><span class="bcp-pill">Next</span></td>' +
      '<td><div class="who">Not yet sent</div>' + nextNotes + '</td>' +
      '<td></td>' +
      '<td style="white-space:nowrap">' + (n === 1 ? 'Line 1' : 'Lines 1–' + n) + '</td>' +
      '<td style="white-space:nowrap">' + failedLines.length + ' to fix</td><td></td></tr>';
    const logs = bi.log;
    const rows = logs.map((e, idx) => {
      const isFail = /fail|partial|error/i.test(e.result || '');
      const isOk = /creat|success|complet/i.test(e.result || '') && !isFail;
      const pillStyle = isFail ? 'background:var(--error-bg);border-color:var(--error-line);color:var(--error)' : (isOk ? 'background:var(--success-bg);border-color:var(--success-line);color:var(--success)' : '');
      const detId = 'bcpPartLog_' + idx;
      return '<tr class="bcp-log-row" style="cursor:pointer" onclick="const d=document.getElementById(\'' + detId + '\');if(!d)return;const open=d.style.display===\'none\';d.style.display=open?\'table-row\':\'none\';const c=this.querySelector(\'.go span\');if(c)c.style.transform=open?\'rotate(0deg)\':\'rotate(-90deg)\';" data-q="' + esc((e.result + ' ' + e.detail + ' ' + e.actor).toLowerCase()) + '">' +
        '<td><span class="bcp-pill" style="' + pillStyle + '">' + esc(e.result) + '</span></td>' +
        '<td class="who">' + esc(e.actor) + '</td><td>' + esc(e.time) + '</td>' +
        '<td style="white-space:nowrap"><span class="lines-link">' + (n === 1 ? 'Line 1' : 'Lines 1–' + n) + '</span></td>' +
        '<td>' + esc(e.detail) + '</td><td class="go"><span style="display:inline-flex;transition:transform .15s;transform:rotate(-90deg)">' + ic('chev', 15) + '</span></td></tr>' +
        '<tr id="' + detId + '" style="display:none"><td colspan="6" style="padding:10px 14px;background:var(--muted);font-size:var(--fs-sub);color:var(--fg-2)">' + esc(e.detail) + ' · ' + esc(e.time) + ' · ' + esc(e.actor) + '</td></tr>';
    }).join('');
    return tools + '<table class="bcp-table">' + head + '<tbody>' + nextRow + rows + '</tbody></table>';
  }
  if (!st.issued) {
    return tools + '<table class="bcp-table">' + head + '<tbody><tr><td colspan="6"><div class="empty" style="padding:20px 12px">No BC log entries yet.</div></td></tr></tbody></table>';
  }
  const who = q.attemptedBy || 'Erland Faturrahman';
  const when = q.issued ? q.issued + ', 14:03' : '02 Dec 2026, 14:03';
  const statusPill = '<span class="bcp-pill ok">Created</span>';
  const resText = n + ' created';
  const resCls = 'res ok';
  const allLines = q.lines || [];
  const mkLineTr = (l, idx) => {
    const isBlk = !st.issued && st.blockedIdx.has(idx);
    const lPill = st.issued ? '<span class="bcp-pill ok">Create in BC</span>' : (isBlk ? '<span class="bcp-pill" style="background:var(--warning-bg);border-color:var(--warning-line);color:var(--warning)">Incomplete</span>' : '<span class="bcp-pill">Not sent yet</span>');
    const bcRef = st.issued ? esc(l.code || '—') : '—';
    return '<tr style="border-top:1px solid var(--border)"><td>' + (idx + 1) + '</td><td>' + esc((l.title && l.title !== '(pending details)') ? l.title : '—') + '</td><td class="ln">' + copyableHTML(esc(l.code || '—'), l.code, 'item code') + '</td><td>' + lPill + '</td><td class="ln">' + bcRef + '</td></tr>';
  };
  const first2 = allLines.slice(0, 2).map(mkLineTr).join('');
  const restRows = allLines.slice(2).map((l, idx) => mkLineTr(l, idx + 2)).join('');
  const moreLink = allLines.length > 2
    ? '<div id="bcpMoreLinesLink" style="padding:10px 12px;border-top:1px solid var(--border);font-size:12.5px"><button type="button" style="border:0;background:none;padding:0;color:var(--primary);text-decoration:underline;cursor:pointer;font-size:12.5px" onclick="document.getElementById(\'bcpRestLines\').style.display=\'table-row-group\';this.parentElement.style.display=\'none\'">+ ' + (allLines.length - 2) + ' more ' + (st.issued ? 'created' : 'items') + ' (Lines 3–' + allLines.length + ')</button></div>'
    : '';
  const detailTitle = st.issued ? 'Created' : 'Not yet sent';
  const detailPill = st.issued ? '<span class="bcp-pill ok">' + esc(resText) + '</span>' : '<span class="bcp-pill">' + esc(resText) + '</span>';
  const detailSub = st.issued
    ? ('Pushed by <b>' + esc(who) + '</b> · ' + esc(when) + ' · ' + n + ' lines sent (1–' + n + ')')
    : ('Pending push to Business Central · ' + n + ' lines (1–' + n + ')');
  const footTimeline = st.issued
    ? ('<span><span style="color:var(--fg-3)">●</span> Started ' + esc(when) + ' · ' + esc(who) + '</span><span>→</span><span><span style="color:var(--success)">●</span> Created ' + esc(when) + ' · ' + esc(who) + '</span>')
    : ('<span><span style="color:var(--fg-3)">●</span> Queued for Business Central · ' + n + ' lines</span>');
  const footLock = st.issued ? 'Snapshot of the data as first created. Locked.' : 'Ready for review before sending to Business Central.';
  return tools +
    '<table class="bcp-table">' + head + '<tbody>' +
    '<tr class="bcp-log-row" style="cursor:pointer" onclick="const d=document.getElementById(\'bcpLogDetail\');if(!d)return;const open=d.style.display===\'none\';d.style.display=open?\'block\':\'none\';this.style.borderLeft=open?\'3px solid var(--primary)\':\'\';this.style.background=open?\'var(--primary-50,#eef4fb)\':\'\';const c=this.querySelector(\'.go span\');if(c)c.style.transform=open?\'rotate(0deg)\':\'rotate(-90deg)\';" data-q="' + esc(allLines.map(l => (l.code || '') + ' ' + (l.title || '')).join(' ').toLowerCase()) + '">' +
    '<td>' + statusPill + '</td><td class="who">' + esc(who) + '</td><td>' + esc(when) + '</td>' +
    '<td style="white-space:nowrap"><span class="lines-link">Lines 1–' + n + '</span></td><td class="' + resCls + '" style="white-space:nowrap">' + esc(resText) + '</td><td class="go"><span style="display:inline-flex;transition:transform .15s;transform:rotate(-90deg)">' + ic('chev', 15) + '</span></td></tr>' +
    '</tbody></table>' +
    '<div id="bcpLogDetail" style="display:none;border:1px solid var(--border);border-radius:var(--radius-card);padding:14px;margin-top:8px;background:var(--bg)">' +
    '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px"><b style="font-size:14px">' + detailTitle + '</b>' + detailPill + '</div>' +
    '<div style="font-size:12.5px;color:var(--fg-2);margin-bottom:12px">' + detailSub + '</div>' +
    '<div style="border:1px solid var(--border);border-radius:var(--radius-field);overflow:hidden">' +
    '<table class="bcp-table" style="margin:0"><thead><tr><th style="width:10%">Line</th><th style="width:20%">Item</th><th style="width:24%">Item code</th><th style="width:22%">Status</th><th style="width:24%">BC reference</th></tr></thead>' +
    '<tbody>' + first2 + '</tbody>' +
    (restRows ? '<tbody id="bcpRestLines" style="display:none">' + restRows + '</tbody>' : '') +
    '</table>' + moreLink +
    '</div>' +
    '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;color:var(--fg-2);margin-top:12px">' + footTimeline + '</div>' +
    '<div style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--fg-3);margin-top:6px">' + ic('lock', 13) + '<span>' + footLock + '</span></div>' +
    '</div>';
}

function bcpValidValuesFor(field) {
  const f = (field || '').toLowerCase();
  if (f.includes('unit') || f.includes('uom')) return [['BOX', ''], ['CAN', ''], ['CTN', 'Carton'], ['DAY', ''], ['HOUR', ''], ['JOB', ''], ['KG', 'Kilogram'], ['KM', 'Kilometer'], ['METER', 'Meter'], ['PCS', 'Pieces'], ['ROLL', ''], ['SET', '']];
  if (f.includes('vendor')) return [['VE00012', 'Esco Lifesciences'], ['VE00045', 'Surya Makmur'], ['VE00088', 'Matrix Industrial'], ['VE00104', 'Delta Elektronik']];
  if (f.includes('category') || f.includes('posting')) return [['01BSC', 'Biosafety Cabinet'], ['02LF', 'Laminar Flow'], ['03LAB', 'Lab Equipment'], ['RM-MFG', 'Raw Material Mfg'], ['CLEAN-STD', 'Cleanroom Standard']];
  return [['10', 'Numeric example'], ['20', 'Numeric example'], ['50', 'Numeric example'], ['100', 'Numeric example']];
}
function bcpToggleValid(uid, btn) {
  const box = document.getElementById(uid); if (!box) return;
  const open = box.style.display === 'none';
  box.style.display = open ? 'block' : 'none';
  btn.innerHTML = ic('list', 13) + ' <span>' + (open ? 'Hide valid values' : 'Show valid values') + '</span> ' + ic('chev', 13);
}
function bcpFilterValid(uid, q) {
  const s = (q || '').trim().toLowerCase();
  const box = document.getElementById(uid); if (!box) return;
  let vis = 0;
  box.querySelectorAll('.bcp-val-row').forEach(r => {
    const show = !s || r.dataset.q.includes(s);
    r.style.display = show ? '' : 'none';
    if (show) vis++;
  });
  const cnt = box.querySelector('.bcp-val-cnt');
  if (cnt) cnt.textContent = vis + ' values';
}
function bcpPartialRows(q) {
  const bi = q.bcIntegration || {};
  return (bi.lines || []).map(rec => {
    const l = q.lines[rec.lineIndex] || {};
    if (rec.status === 'success') {
      return '<div class="bcp-row"><div class="bcp-bar" style="cursor:default">' +
        '<span class="bcp-ic ok">' + ic('checkc', 16) + '</span>' +
        '<span class="bcp-main"><div class="bcp-title">' + bcpName(l) + '</div><div class="bcp-sub">' + bcpSeries(l) + '<span class="code">' + copyableHTML(esc(l.code || '—'), l.code, 'item code') + '</span><span>Created ' + esc(rec.completedAt || bi.lastAttempt || '—') + '</span><span class="lock">' + ic('lock', 12) + ' Blocked in BC</span></div></span>' +
        '<span class="bcp-pill ok">In sync with BC</span><span class="bcp-chev" style="visibility:hidden">' + ic('chev', 15) + '</span>' +
        '</div></div>';
    }
    const errs = rec.errors || [];
    const errList = errs.map((e, idx) => {
      const uid = 'bcpVal_' + rec.lineIndex + '_' + idx;
      const vals = bcpValidValuesFor(e.field);
      return '<div style="padding:10px 12px;border:1px solid var(--border);border-radius:var(--radius-field);background:var(--muted);margin-bottom:8px">' +
        '<div style="display:flex;align-items:center;gap:8px;font-weight:600;color:var(--fg);font-size:var(--fs-body);margin-bottom:4px">' +
        '<span style="width:20px;height:20px;border-radius:999px;background:var(--error-bg);color:var(--error);font-size:11px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0">' + (idx + 1) + '</span>' +
        '<span>' + esc(e.field) + '</span>' +
        '</div>' +
        '<div style="font-size:var(--fs-sub);color:var(--fg-2);margin-bottom:6px;padding-left:28px">' + esc(e.problem) + '</div>' +
        '<div style="padding-left:28px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">' +
        '<button type="button" onclick="bcpToggleValid(\'' + uid + '\',this)" style="display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border:1px solid var(--primary);border-radius:var(--radius-field);background:var(--bg);color:var(--primary);font-size:var(--fs-label);font-weight:500;cursor:pointer">' + ic('list', 13) + ' <span>Show valid values</span> ' + ic('chev', 13) + '</button>' +
        '<button type="button" class="btn btn-sm" onclick="event.stopPropagation();openEditLine(' + rec.lineIndex + ',\'' + esc(e.field).replace(/'/g, '\\\'') + '\')">Fill in details</button>' +
        '</div>' +
        '<div id="' + uid + '" style="display:none;margin-top:8px;border:1px solid var(--border);border-radius:var(--radius-field);background:var(--bg);overflow:hidden">' +
        '<div style="display:flex;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid var(--border)">' + ic('search', 14) + '<input type="text" placeholder="Search code or name…" oninput="bcpFilterValid(\'' + uid + '\',this.value)" style="border:0;outline:none;width:100%;font-size:var(--fs-sub);background:transparent;color:var(--fg)"></div>' +
        '<div class="bcp-val-cnt" style="padding:6px 12px;font-size:var(--fs-label);color:var(--fg-3)">' + vals.length + ' values</div>' +
        '<div style="max-height:170px;overflow-y:auto;padding:0 12px 8px">' +
        vals.map(([c, nm]) => '<div class="bcp-val-row" data-q="' + esc((c + ' ' + nm).toLowerCase()) + '" style="padding:4px 0;font-size:var(--fs-sub)"><b style="color:var(--fg)">' + esc(c) + '</b>' + (nm ? ' <span style="color:var(--fg-2);margin-left:8px">' + esc(nm) + '</span>' : '') + '</div>').join('') +
        '</div>' +
        '<div style="padding:8px 12px;border-top:1px solid var(--border);font-size:var(--fs-label);color:var(--fg-3)">Use one of these on the item. If the field is a dropdown, a System Admin can correct its options under Admin → Series.</div>' +
        '</div>' +
        '</div>' +
        '</div>';
    }).join('');
    const diffRows = errs.map(e => {
      const curVal = (typeof bcFieldValue === 'function') ? bcFieldValue(l, { k: e.field }) : ((l.vals && l.vals[e.field]) || '');
      return '<tr style="border-top:1px solid var(--border)"><td>' + esc(e.field) + '</td><td style="color:var(--error);font-style:italic">Empty</td><td style="font-weight:600;color:var(--fg)">' + esc(curVal || '—') + '</td></tr>';
    }).join('');
    return '<div class="bcp-row has-more open">' +
      '<button type="button" class="bcp-bar" onclick="bcpToggle(this)" aria-expanded="true">' +
      '<span class="bcp-ic" style="background:var(--error-bg);border-color:var(--error-line);color:var(--error)">' + ic('xc', 16) + '</span>' +
      '<span class="bcp-main"><div class="bcp-title">' + bcpName(l) + '</div><div class="bcp-sub">' + bcpSeries(l) + '<span class="code">' + copyableHTML(esc(l.code || '—'), l.code, 'item code') + '</span><span>Edited by ' + esc(q.requestor || 'Editor') + ' · ' + esc(rec.completedAt || bi.lastAttempt || '—') + '</span><span class="lock">' + ic('lock', 12) + ' Blocked in BC</span></div></span>' +
      '<span class="bcp-pill" style="background:var(--error-bg);border-color:var(--error-line);color:var(--error)">' + errs.length + ' issue to fix</span><span class="bcp-chev">' + ic('chev', 15) + '</span>' +
      '</button>' +
      '<div class="bcp-more" style="color:var(--fg)">' +
      '<div style="font-weight:600;font-size:var(--fs-sub);margin-bottom:8px">Last update: ' + bcPlural(errs.length, 'problem') + ' to fix</div>' +
      errList +
      '<div style="font-size:var(--fs-label);color:var(--fg-2);margin:10px 0 8px">Fix the line with Edit, save it, then send again. BC kept its previous values for this item.</div>' +
      '<div style="border:1px solid var(--border);border-radius:var(--radius-field);overflow:hidden">' +
      '<table class="bcp-table" style="margin:0"><thead><tr><th style="width:36%">Field</th><th style="width:34%">Previous (last BC sync)</th><th style="width:30%">New</th></tr></thead><tbody>' + diffRows + '</tbody></table>' +
      '</div>' +
      '</div></div>';
  }).join('');
}
function bcCodeInnerHTML(q, qi, tab) {
  const st = bcpState(q);
  const canAct = typeof hasPerm === 'function' ? hasPerm('createInBC') : ['admin', 'superadmin'].includes(ROLE);
  const n = st.a.total;
  if (tab === 'log') {
    return '<p class="bcp-desc">Every push to Business Central and every change to BC data creates a new log entry. Created records are locked and never overwritten; changes are recorded here with previous and new values.</p>' + bcpLogTable(q, st);
  }
  if (q.status === 'bc_partial' && q.bcIntegration) {
    const rows = q.bcIntegration.lines || [];
    const okCnt = rows.filter(x => x.status === 'success').length;
    const failCnt = rows.filter(x => x.status === 'failed').length;
    return '<p class="bcp-desc">Edits to lines that are already in Business Central are saved in ICMS first. Send them from here: ICMS runs the empty fields check and the BC compatibility check again, then sends only the changed fields.</p>' +
      '<div class="bcp-banner" role="status" style="background:var(--error-bg);border-color:var(--error-line)">' + ic('alert', 16) + '<div><b style="color:var(--error)">' + bcPlural(failCnt, 'line') + ' has an issue to fix</b>Open it below to see what to fix.</div></div>' +
      '<div class="bcp-stats"><div class="bcp-stat"><b>' + n + '</b>Total items</div><div class="bcp-stat ok"><b>' + okCnt + '</b>In sync with BC</div><div class="bcp-stat"><b>0</b>Updated</div><div class="bcp-stat"><b style="color:var(--error)">' + failCnt + '</b>Issue to fix</div></div>' +
      '<div class="bcp-list">' + bcpPartialRows(q) + '</div>' +
      '<div class="bcp-foot" style="justify-content:space-between;align-items:center"><span style="font-size:var(--fs-sub);color:var(--error)">' + failCnt + ' to fix</span><button type="button" class="btn btn-md btn-success" onclick="bcRetryConfirm(' + qi + ')">' + ic('send', 15) + ' Send ' + failCnt + ' data to BC</button></div>';
  }
  if (st.issued) {
    return '<p class="bcp-desc">Edits to lines that are already in Business Central are saved in ICMS first. Send them from here: ICMS runs the empty fields check and the BC compatibility check again, then sends only the changed fields.</p>' +
      '<div class="bcp-banner ok" role="status">' + ic('checkc', 16) + '<div><b>Every line is in sync with Business Central</b>Editing a line saves it in ICMS only. Send the changes with Send data to BC.</div></div>' +
      '<div class="bcp-stats"><div class="bcp-stat"><b>' + n + '</b>Total items</div><div class="bcp-stat ok"><b>' + n + '</b>In sync with BC</div><div class="bcp-stat"><b>0</b>Updated</div><div class="bcp-stat"><b>0</b>Issue to fix</div></div>' +
      '<div class="bcp-list">' + bcpSyncRows(q) + '</div>' +
      '<div class="bcp-foot"><button type="button" class="btn btn-md" disabled>' + ic('send', 15) + ' Send data to BC</button></div>';
  }
  const can = canAct && n > 0 && !st.blocked.length;
  return '<p class="bcp-desc">ICMS creates these items in Business Central for you, so there\'s no need to enter them in BC by hand. Lines already created can be edited meanwhile; their changes are sent in the same push.</p>' +
    '<div class="bcp-banner" role="status">' + ic('info', 16) + '<div><b>' + bcPlural(n, 'item') + ' will be sent to Business Central</b>Each value is checked against Business Central first. Items that pass are created; anything BC rejects is listed here to fix and send again.</div></div>' +
    '<div class="bcp-stats"><div class="bcp-stat"><b>' + n + '</b>Not sent yet</div><div class="bcp-stat"><b>0</b>Created in BC</div><div class="bcp-stat"><b>0</b>Updated</div><div class="bcp-stat"><b>0</b>Issue to fix</div></div>' +
    '<div class="bcp-list">' + bcpCreateRows(q, st) + '</div>' +
    '<div class="bcp-foot"><button type="button" class="btn btn-md btn-success"' + (can ? ' onclick="bcPrecheck(' + qi + ')"' : ' disabled') + '>Create in BC</button></div>';
}
function bcpToggleWarnMore(btn) {
  const box = document.getElementById('bcpWarnBox'); if (!box) return;
  const open = box.getAttribute('data-expanded') === '1';
  box.setAttribute('data-expanded', open ? '0' : '1');
  box.querySelectorAll('.bcp-warn-extra').forEach(el => { el.style.display = open ? 'none' : ''; });
  const moreLabel = btn.getAttribute('data-more') || 'Show more';
  btn.textContent = open ? moreLabel : 'Show less';
}
/* Summary card on the Item tab: tinted status head + four count tiles. Zero counts are muted so the live ones stand out. */
function bcpSummaryHTML(tone, icon, title, sub, chip, stats) {
  return '<div class="bcp-sum ' + tone + '" role="status">' +
    '<div class="bcp-sum-head"><span class="bcp-sum-ic">' + ic(icon, 18) + '</span>' +
    '<div class="bcp-sum-txt"><b>' + title + '</b><span>' + sub + '</span></div>' + (chip || '') + '</div>' +
    '<div class="bcp-sum-stats">' + stats.map(([n, label, dot]) =>
      '<div class="bcp-sum-stat"><div class="bcp-sum-num' + (n ? '' : ' zero') + '">' + n + '</div>' +
      '<div class="bcp-sum-lbl"><span class="bcp-sum-dot" style="background:' + dot + '"></span>' + label + '</div></div>').join('') +
    '</div></div>';
}
function bcpLineIssueBoxHTML(l, rec) {
  const errs = (rec && rec.errors) || [];
  if (!errs.length) return '';
  if (rec.fixed) {
    return '<div style="padding:12px;border:1px solid var(--success-line);border-radius:var(--radius-field);background:var(--success-bg);margin-bottom:14px">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px">' +
      '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b style="font-size:var(--fs-body);color:var(--fg)">' + bcpName(l) + '</b><span class="code">' + copyableHTML(esc(l.code || '—'), l.code, 'item code') + '</span><span class="badge b-approved">' + ic('check', 12) + ' Fixed · ready to send</span></div>' +
      '<button type="button" class="btn btn-sm" onclick="event.stopPropagation();openEditLine(' + rec.lineIndex + ')">Edit</button>' +
      '</div>' +
      '<div style="font-size:var(--fs-sub);color:var(--fg-2);margin-bottom:10px">All ' + errs.length + ' issue' + (errs.length === 1 ? '' : 's') + ' on this line have been updated in ICMS. Click <b>Send data to BC</b> below to push these changes to Business Central.</div>' +
      '<div style="border:1px solid var(--border);border-radius:var(--radius-field);overflow:hidden;background:var(--bg)">' +
      '<table class="bcp-table" style="margin:0"><thead><tr><th style="width:36%">Field</th><th style="width:34%">Previous (rejected)</th><th style="width:30%">Updated (ICMS)</th></tr></thead><tbody>' +
      errs.map(e => {
        const mapped = (typeof BC_PROBLEM_FIELD_MAP !== 'undefined' && BC_PROBLEM_FIELD_MAP[e.field]) ? BC_PROBLEM_FIELD_MAP[e.field][0] : e.field;
        const curVal = (typeof bcFieldValue === 'function') ? bcFieldValue(l, { k: mapped }) : ((l.vals && (l.vals[mapped] || l.vals[e.field])) || '');
        return '<tr style="border-top:1px solid var(--border)"><td>' + esc(e.field) + '</td><td style="color:var(--fg-3)">' + esc(e.problem || 'Rejected') + '</td><td style="font-weight:600;color:var(--success)">' + esc(curVal || 'Updated') + '</td></tr>';
      }).join('') +
      '</tbody></table></div></div>';
  }
  const errList = errs.map((e, idx) => {
    const uid = 'bcpVal_' + rec.lineIndex + '_' + idx;
    const vals = bcpValidValuesFor(e.field);
    return '<div style="padding:10px 12px;border:1px solid var(--border);border-radius:var(--radius-field);background:var(--bg);margin-bottom:8px">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:4px">' +
      '<div style="display:flex;align-items:center;gap:8px;font-weight:600;color:var(--fg);font-size:var(--fs-body)">' +
      '<span style="width:20px;height:20px;border-radius:999px;background:var(--error-bg);color:var(--error);font-size:11px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0">' + (idx + 1) + '</span>' +
      '<span>' + esc(e.field) + '</span>' +
      '</div>' +
      '<button type="button" class="btn btn-sm" onclick="event.stopPropagation();openEditLine(' + rec.lineIndex + ',\'' + esc(e.field).replace(/'/g, '\\\'') + '\')">Fill in details</button>' +
      '</div>' +
      '<div style="font-size:var(--fs-sub);color:var(--fg-2);margin-bottom:6px;padding-left:28px">' + esc(e.problem) + '</div>' +
      '<div style="padding-left:28px">' +
      '<button type="button" onclick="bcpToggleValid(\'' + uid + '\',this)" style="display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border:1px solid var(--primary);border-radius:var(--radius-field);background:var(--bg);color:var(--primary);font-size:var(--fs-label);font-weight:500;cursor:pointer">' + ic('list', 13) + ' <span>Show valid values</span> ' + ic('chev', 13) + '</button>' +
      '<div id="' + uid + '" style="display:none;margin-top:8px;border:1px solid var(--border);border-radius:var(--radius-field);background:var(--bg);overflow:hidden">' +
      '<div style="display:flex;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid var(--border)">' + ic('search', 14) + '<input type="text" placeholder="Search code or name…" oninput="bcpFilterValid(\'' + uid + '\',this.value)" style="border:0;outline:none;width:100%;font-size:var(--fs-sub);background:transparent;color:var(--fg)"></div>' +
      '<div class="bcp-val-cnt" style="padding:6px 12px;font-size:var(--fs-label);color:var(--fg-3)">' + vals.length + ' values</div>' +
      '<div style="max-height:170px;overflow-y:auto;padding:0 12px 8px">' +
      vals.map(([c, nm]) => '<div class="bcp-val-row" data-q="' + esc((c + ' ' + nm).toLowerCase()) + '" style="padding:4px 0;font-size:var(--fs-sub)"><b style="color:var(--fg)">' + esc(c) + '</b>' + (nm ? ' <span style="color:var(--fg-2);margin-left:8px">' + esc(nm) + '</span>' : '') + '</div>').join('') +
      '</div>' +
      '<div style="padding:8px 12px;border-top:1px solid var(--border);font-size:var(--fs-label);color:var(--fg-3)">Use one of these on the item. If the field is a dropdown, a System Admin can correct its options under Admin → Series.</div>' +
      '</div>' +
      '</div>' +
      '</div>';
  }).join('');
  return '<div style="padding:12px;border:1px solid var(--error-line);border-radius:var(--radius-field);background:var(--error-bg);margin-bottom:14px">' +
    '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px">' +
    '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b style="font-size:var(--fs-body);color:var(--fg)">' + bcpName(l) + '</b><span class="code">' + copyableHTML(esc(l.code || '—'), l.code, 'item code') + '</span><span class="badge" style="background:var(--bg);border:1px solid var(--error-line);color:var(--error)">' + errs.length + ' issue to fix</span></div>' +
    '</div>' +
    errList +
    '<div style="font-size:var(--fs-label);color:var(--fg-2);margin:10px 0 8px">Fix the line with Fill in details, save it, then send again. BC kept its previous values for this item.</div>' +
    '<div style="border:1px solid var(--border);border-radius:var(--radius-field);overflow:hidden;background:var(--bg)">' +
    '<table class="bcp-table" style="margin:0"><thead><tr><th style="width:36%">Field</th><th style="width:34%">Previous (last BC sync)</th><th style="width:30%">New</th></tr></thead><tbody>' +
    errs.map(e => {
      const curVal = (typeof bcFieldValue === 'function') ? bcFieldValue(l, { k: e.field }) : ((l.vals && l.vals[e.field]) || '');
      return '<tr style="border-top:1px solid var(--border)"><td>' + esc(e.field) + '</td><td style="color:var(--error);font-style:italic">Empty</td><td style="font-weight:600;color:var(--fg)">' + esc(curVal || '—') + '</td></tr>';
    }).join('') +
    '</tbody></table>' +
    '</div>' +
    '</div>';
}
function bcpUnifiedHeaderHTML(q, qi) {
  const st = bcpState(q);
  const n = st.a.total;
  if (q.status === 'bc_partial' && q.bcIntegration) {
    const rows = q.bcIntegration.lines || [];
    const okCnt = rows.filter(x => x.status === 'success').length;
    const failRows = rows.filter(x => x.status === 'failed');
    const failCnt = failRows.length;
    const fixedCnt = failRows.filter(x => x.fixed).length;
    const unfixedCnt = failCnt - fixedCnt;
    const notYetCnt = Math.max(0, n - okCnt - failCnt);
    if (unfixedCnt === 0 && fixedCnt > 0) {
      return '<div class="bcp" style="margin-bottom:14px">' +
        bcpSummaryHTML('ok', 'checkc', 'All ' + bcPlural(fixedCnt, 'line') + ' fixed — ready to send to Business Central', 'Updated values are saved in ICMS. Click Send data to BC below to push them to Business Central.',
          '<span class="badge b-approved">' + ic('check', 12) + ' Ready to send</span>',
          [[notYetCnt, 'Not sent yet', 'var(--fg-4)'], [okCnt, 'Create in BC', 'var(--success-solid)'], [fixedCnt, 'Ready to send', 'var(--info)'], [0, 'Issue to fix', 'var(--error)']]) +
        '</div>';
    }
    return '<div class="bcp" style="margin-bottom:14px">' +
      bcpSummaryHTML('err', 'alert', bcPlural(unfixedCnt, 'line') + ' ' + (unfixedCnt === 1 ? 'has' : 'have') + ' an issue to fix', 'Business Central rejected some values. Open the flagged line below to fix with Fill in details, then send again.',
        '<span class="badge" style="background:var(--bg);color:var(--error);border:1px solid var(--error-line)">' + unfixedCnt + ' to fix</span>',
        [[notYetCnt, 'Not sent yet', 'var(--fg-4)'], [okCnt, 'Create in BC', 'var(--success-solid)'], [fixedCnt, 'Updated', 'var(--info)'], [unfixedCnt, 'Issue to fix', 'var(--error)']]) +
      '</div>';
  }
  if (st.issued) {
    return '<div class="bcp" style="margin-bottom:14px">' +
      bcpSummaryHTML('ok', 'checkc', 'Every line is in sync with Business Central', 'All ' + bcPlural(n, 'item') + ' are created in BC. Edits are saved in ICMS first, then sent with Send data to BC.',
        '<span class="badge b-approved">' + ic('check', 12) + ' In sync</span>',
        [[0, 'Not sent yet', 'var(--fg-4)'], [n, 'Create in BC', 'var(--success-solid)'], [0, 'Updated', 'var(--info)'], [0, 'Issue to fix', 'var(--error)']]) +
      '</div>';
  }
  return '<div class="bcp" style="margin-bottom:14px">' +
    bcpSummaryHTML('', 'send', bcPlural(n, 'item') + ' will be sent to Business Central', 'ICMS checks each value against BC first. Items that pass are created; anything BC rejects is listed here to fix and send again.',
      st.blocked.length ? '<span class="badge b-wait no-dot">' + st.blocked.length + ' incomplete</span>' : '<span class="badge b-approved">' + ic('check', 12) + ' Ready to send</span>',
      [[n, 'Not sent yet', 'var(--fg-4)'], [0, 'Create in BC', 'var(--success-solid)'], [0, 'Updated', 'var(--info)'], [0, 'Issue to fix', 'var(--error)']]) +
    '</div>';
}
function bcpUnifiedFooterHTML(q, qi) {
  const st = bcpState(q);
  const n = st.a.total;
  const canAct = typeof hasPerm === 'function' ? hasPerm('createInBC') : ['admin', 'superadmin'].includes(ROLE);
  if (!canAct) return '';
  if (q.status === 'bc_partial' && q.bcIntegration) {
    const failRows = (q.bcIntegration.lines || []).filter(x => x.status === 'failed');
    const failCnt = failRows.length;
    const fixedCnt = failRows.filter(x => x.fixed).length;
    const unfixedCnt = failCnt - fixedCnt;
    const footLabel = unfixedCnt > 0
      ? '<span style="font-size:var(--fs-sub);color:var(--error);font-weight:600">' + unfixedCnt + ' to fix</span>'
      : '<span style="font-size:var(--fs-sub);color:var(--success);font-weight:600;display:inline-flex;align-items:center;gap:5px">' + ic('check', 14) + ' ' + fixedCnt + ' ready to send</span>';
    return '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px;padding-top:14px;border-top:1px solid var(--border)">' +
      footLabel +
      '<button type="button" class="btn btn-md btn-success" onclick="bcRetryConfirm(' + qi + ')">' + ic('send', 15) + ' Send ' + failCnt + ' data to BC</button>' +
      '</div>';
  }
  if (st.issued) {
    return '<div style="display:flex;justify-content:flex-end;margin-top:16px;padding-top:14px;border-top:1px solid var(--border)">' +
      '<button type="button" class="btn btn-md" disabled>' + ic('send', 15) + ' Send data to BC</button>' +
      '</div>';
  }
  const can = n > 0 && !st.blocked.length;
  return '<div style="display:flex;justify-content:flex-end;margin-top:16px;padding-top:14px;border-top:1px solid var(--border)">' +
    '<button type="button" class="btn btn-md btn-success"' + (can ? ' onclick="bcPrecheck(' + qi + ')"' : ' disabled') + '>' + ic('send', 15) + ' Create in BC</button>' +
    '</div>';
}
function bcCodePanelHTML(q, qi) {
  const st = bcpState(q);
  const canAct = typeof hasPerm === 'function' ? hasPerm('createInBC') : ['admin', 'superadmin'].includes(ROLE);
  const tab = BCP_TAB[q.no] === 'log' ? 'log' : 'main';
  const firstLabel = st.issued ? 'Update BC data' : 'Create in BC';
  const tabs = '<div class="bcp-tabs" role="tablist">' +
    '<button type="button" role="tab" class="bcp-tab' + (tab === 'main' ? ' active' : '') + '" onclick="bcpTab(' + qi + ',\'main\')">' + firstLabel + '</button>' +
    '<button type="button" role="tab" class="bcp-tab' + (tab === 'log' ? ' active' : '') + '" onclick="bcpTab(' + qi + ',\'log\')">BC log <span class="bcp-cnt">(' + (st.issued ? 1 : 0) + ')</span></button></div>';
  const n = st.a.total;
  let body;
  if (tab === 'log') {
    body = '<p class="bcp-desc">Every push to Business Central and every change to BC data creates a new log entry. Created records are locked and never overwritten; changes are recorded here with previous and new values.</p>' + bcpLogTable(q, st);
  } else if (st.issued) {
    body = '<p class="bcp-desc">Edits to lines that are already in Business Central are saved in ICMS first. Send them from here: ICMS runs the empty fields check and the BC compatibility check again, then sends only the changed fields.</p>' +
      '<div class="bcp-banner ok" role="status">' + ic('checkc', 16) + '<div><b>Every line is in sync with Business Central</b>Editing a line saves it in ICMS only. Send the changes with Send data to BC.</div></div>' +
      '<div class="bcp-stats"><div class="bcp-stat"><b>' + n + '</b>Total items</div><div class="bcp-stat ok"><b>' + n + '</b>In sync with BC</div><div class="bcp-stat"><b>0</b>Updated</div><div class="bcp-stat"><b>0</b>Issue to fix</div></div>' +
      '<div class="bcp-list">' + bcpSyncRows(q) + '</div>' +
      '<div class="bcp-foot"><button type="button" class="btn btn-md" disabled>' + ic('send', 15) + ' Send data to BC</button></div>';
  } else {
    const can = canAct && n > 0 && !st.blocked.length;
    body = '<p class="bcp-desc">ICMS creates these items in Business Central for you, so there\'s no need to enter them in BC by hand. Lines already created can be edited meanwhile; their changes are sent in the same push.</p>' +
      '<div class="bcp-banner" role="status">' + ic('info', 16) + '<div><b>' + bcPlural(n, 'item') + (n === 1 ? ' will' : ' will') + ' be sent to Business Central</b>Each value is checked against Business Central first. Items that pass are created; anything BC rejects is listed here to fix and send again.</div></div>' +
      '<div class="bcp-stats"><div class="bcp-stat"><b>' + n + '</b>Not sent yet</div><div class="bcp-stat"><b>0</b>Created in BC</div><div class="bcp-stat"><b>0</b>Updated</div><div class="bcp-stat"><b>0</b>Issue to fix</div></div>' +
      '<div class="bcp-list">' + bcpCreateRows(q, st) + '</div>' +
      '<div class="bcp-foot"><button type="button" class="btn btn-md btn-success"' + (can ? ' onclick="bcPrecheck(' + qi + ')"' : ' disabled') + '>Create in BC</button></div>';
  }
  return '<section class="block bcp" id="bcCodePanel"><header class="block-h"><div class="block-t"><h3>Code Created in Business Central</h3></div></header><div class="block-b">' + tabs + body + '</div></section>';
}
function bcpTab(qi, tab) {
  const q = QUEUE[qi]; if (!q) return;
  BCP_TAB[q.no] = tab;
  const el = document.getElementById('bcCodePanel'); if (el) el.outerHTML = bcCodePanelHTML(q, qi);
}
function bcpToggle(btn) {
  const row = btn.closest('.bcp-row'); if (!row) return;
  const open = row.classList.toggle('open'); btn.setAttribute('aria-expanded', open);
}
function bcpFilterLog(v) {
  const s = (v || '').trim().toLowerCase();
  document.querySelectorAll('#bcCodePanel .bcp-log-row').forEach(r => { r.style.display = !s || r.dataset.q.includes(s) ? '' : 'none'; });
}
