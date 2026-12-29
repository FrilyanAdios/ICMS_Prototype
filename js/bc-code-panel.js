/* "Code Created in Business Central" panel — Request Queue detail (Admin / System Admin).
   State follows the request: not yet sent (Create in BC · BC log) → issued (Update BC data · BC log).
   Series follows the lines: 1-series (rm) vs 2-series (fg); lines with empty required fields are blocked.
   Built from the shared pieces: block(), .tabs, bannerHTML(), .kpi-strip (bcKpiHTML in bc-precheck.js),
   .badge + b-*, .ic-tile, .reg-table.compact. */
const BCP_TAB = {};

function bcpState(q) {
  const a = bcAudit(q);
  const issued = q.status === 'issued';
  const blocked = a.lines.filter(o => o.missing.length);
  const blockedIdx = new Set(blocked.map(o => o.idx));
  return { a, issued, blocked, blockedIdx, ready: a.total - blocked.length };
}
function bcpCanAct() { return typeof hasPerm === 'function' ? hasPerm('createInBC') : ['admin', 'superadmin'].includes(ROLE); }
function bcpName(l) {
  const named = l.title && l.title !== '(pending details)';
  return esc(named ? l.title : typeLabel(l.type));
}
function bcpSeries(l) { return '<span class="b-type ' + (typeKind(l.type) === 'rm' ? 'b-rm' : 'b-fg') + '">' + esc(typeShort(l.type)) + '</span>'; }
function bcpCode(l) { return '<span class="bc-code">' + copyableHTML(esc(l.code || '—'), l.code, 'item code') + '</span>'; }
const bcpLock = () => '<span class="bcp-lock">' + ic('lock', 12) + ' Blocked in BC</span>';
const BCP_DESC_EDIT = 'Edits to lines that are already in Business Central are saved in ICMS first. Send them from here: ICMS runs the empty fields check and the BC compatibility check again, then sends only the changed fields.';
const BCP_DESC_LOG = 'Every push to Business Central and every change to BC data creates a new log entry. Created records are locked and never overwritten; changes are recorded here with previous and new values.';
const bcpDesc = t => '<p class="bcp-desc">' + t + '</p>';

/* One BC line card (same geometry as the pre-check .bc-item and the integration .bc-result).
   o: {l, icon, tone, meta: [html], badges, more, moreCls, open}. With `more`, the bar toggles the detail. */
function bcpRowHTML(o) {
  const tile = '<span class="ic-tile md' + (o.tone ? ' ' + o.tone : '') + '" aria-hidden="true">' + ic(o.icon, 16) + '</span>';
  const main = '<div class="bcp-main"><div class="bcp-title">' + bcpName(o.l) + '</div><div class="bcp-sub">' + bcpSeries(o.l) + bcpCode(o.l) + (o.meta || []).join('') + '</div></div>';
  if (!o.more) return '<div class="bcp-row"><div class="bcp-bar">' + tile + main + o.badges + '</div></div>';
  return '<div class="bcp-row has-more' + (o.open ? ' open' : '') + '"><div class="bcp-bar" onclick="bcpToggle(this)">' + tile + main + o.badges +
    '<button type="button" class="icon-btn ghost sm bcp-chev" aria-expanded="' + !!o.open + '" aria-label="Show details">' + ic('chev', 15) + '</button></div>' +
    '<div class="bcp-more' + (o.moreCls ? ' ' + o.moreCls : '') + '">' + o.more + '</div></div>';
}
/* The four BC counts, one design for the panel and the Item tab summary. */
function bcpKpisHTML(notYet, created, updated, issues, updLabel) {
  return bcKpiHTML([[notYet, 'Not sent yet'], [created, 'Create in BC', 'ok'], [updated, updLabel || 'Updated'], [issues, 'Issue to fix', 'error']]);
}

function bcpCreateRows(q, st) {
  return st.a.lines.map(o => {
    const l = o.line, isBlocked = st.blockedIdx.has(o.idx);
    let more, moreCls = '';
    if (isBlocked) {
      const mCnt = o.missing.length;
      more = '<div class="bcp-miss-h">' + ic('alert', 16) + '<span>' + bcPlural(mCnt, 'field') + ' need' + (mCnt === 1 ? 's' : '') + ' to be completed</span></div>' +
        '<div class="bcp-miss-grid">' + o.missing.map(f => '<span class="bcp-miss-f">' + ic('alert', 13) + '<span>' + esc(f.k) + '</span></span>').join('') + '</div>' +
        '<div class="bcp-more-a"><button type="button" class="btn btn-sm" onclick="event.stopPropagation();openEditLine(' + o.idx + ')">Fill in details</button></div>';
    } else if (l.booked && !l.filled) more = 'Reserved code. The Editor fills in the item details after it is created in Business Central.';
    else { more = 'All required fields are complete, ready to be created in Business Central.'; moreCls = 'ok'; }
    return bcpRowHTML({
      l, icon: 'clock', more, moreCls,
      badges: (isBlocked ? '<span class="badge b-wait no-dot">Incomplete</span>' : '') + '<span class="badge b-draft">Not sent yet</span>'
    });
  }).join('');
}
function bcpSyncRows(q) {
  const when = q.issued ? q.issued + ', 14:03' : '02 Dec 2026, 14:03';
  return (q.lines || []).map(l => bcpRowHTML({
    l, icon: 'checkc', tone: 'ok', meta: ['<span>Created ' + esc(when) + '</span>', bcpLock()],
    badges: '<span class="badge b-approved">In sync with BC</span>'
  })).join('');
}

/* In-card table: shared .reg-table.compact inside a bordered frame */
const bcpTable = (cols, body, after) => '<div class="p3-tframe"><table class="reg-table compact bcp-table"><colgroup>' +
  cols.map(c => '<col' + (c[1] ? ' style="width:' + c[1] + '"' : '') + '>').join('') + '</colgroup><thead><tr>' + cols.map(c => '<th>' + c[0] + '</th>').join('') + '</tr></thead>' + body + '</table>' + (after || '') + '</div>';
const bcpLinesLabel = n => n === 1 ? 'Line 1' : 'Lines 1–' + n;
function bcpResultBadge(text) {
  const isFail = /fail|partial|error/i.test(text || '');
  const isOk = /creat|success|complet/i.test(text || '') && !isFail;
  return '<span class="badge ' + (isFail ? 'b-rev' : isOk ? 'b-approved' : 'b-draft') + '">' + esc(text) + '</span>';
}

function bcpLogTable(q, st) {
  const n = st.a.total;
  const tools = '<div class="bcp-tools"><div class="fb-search"><span class="fb-ic">' + ic('search', 15) + '</span><input type="text" aria-label="Search item code or name" placeholder="Search item code or name" oninput="bcpFilterLog(this.value)"></div><div class="sp"></div>' +
    '<select class="select" aria-label="Filter by status"><option>All statuses</option><option>' + (st.issued ? 'Created' : 'Next') + '</option></select>' +
    '<button type="button" class="btn btn-md" onclick="toast(\'BC log exported (prototype)\')">' + ic('download', 14) + ' Export</button></div>';
  const cols = [['Status', '13%'], ['Changed by', '27%'], ['Date &amp; time', '20%'], ['Item lines', '16%'], ['Result', '17%'], ['<span class="sr-only">Details</span>', '7%']];
  const go = '<td class="bcp-go">' + ic('chev', 15) + '</td>';
  const rowAttrs = (detId, q) => ' class="bcp-log-row clickable" tabindex="0" aria-expanded="false" onclick="bcpLogToggle(this,\'' + detId + '\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();this.click()}" data-q="' + q + '"';
  if (q.status === 'bc_partial' && q.bcIntegration && (q.bcIntegration.log || []).length) {
    const bi = q.bcIntegration;
    const failedLines = (bi.lines || []).filter(x => x.status === 'failed');
    const nextNotes = failedLines.map(x => {
      const l = q.lines[x.lineIndex] || {};
      return '<div class="bc-code">' + esc(l.code || '—') + ': issue to fix, fix and send again</div>';
    }).join('');
    const nextRow = '<tr class="next bcp-log-row" data-q="next not yet sent issue to fix">' +
      '<td><span class="badge b-draft">Next</span></td>' +
      '<td class="wrap-cell"><div class="bcp-who">Not yet sent</div>' + nextNotes + '</td>' +
      '<td></td><td>' + bcpLinesLabel(n) + '</td><td>' + failedLines.length + ' to fix</td><td></td></tr>';
    const rows = bi.log.map((e, idx) => {
      const detId = 'bcpPartLog_' + idx;
      return '<tr' + rowAttrs(detId, esc((e.result + ' ' + e.detail + ' ' + e.actor).toLowerCase())) + '>' +
        '<td>' + bcpResultBadge(e.result) + '</td>' +
        '<td class="bcp-who">' + esc(e.actor) + '</td><td>' + esc(e.time) + '</td>' +
        '<td><span class="bcp-lines">' + bcpLinesLabel(n) + '</span></td>' +
        '<td class="wrap-cell">' + esc(e.detail) + '</td>' + go + '</tr>' +
        '<tr id="' + detId + '" class="bcp-log-det" hidden><td colspan="6">' + esc(e.detail) + ' · ' + esc(e.time) + ' · ' + esc(e.actor) + '</td></tr>';
    }).join('');
    return tools + bcpTable(cols, '<tbody>' + nextRow + rows + '</tbody>');
  }
  if (!st.issued) {
    return tools + bcpTable(cols, '<tbody><tr><td colspan="6">' + emptyHTML('No BC log entries yet.', { sm: true }) + '</td></tr></tbody>');
  }
  const who = q.attemptedBy || 'Erland Faturrahman';
  const when = q.issued ? q.issued + ', 14:03' : '02 Dec 2026, 14:03';
  const resText = n + ' created';
  const allLines = q.lines || [];
  const mkLineTr = (l, idx) => {
    const isBlk = !st.issued && st.blockedIdx.has(idx);
    const lPill = st.issued ? '<span class="badge b-approved">Create in BC</span>' : (isBlk ? '<span class="badge b-wait no-dot">Incomplete</span>' : '<span class="badge b-draft">Not sent yet</span>');
    const bcRef = st.issued ? esc(l.code || '—') : '—';
    return '<tr><td>' + (idx + 1) + '</td><td class="wrap-cell">' + esc((l.title && l.title !== '(pending details)') ? l.title : '—') + '</td><td>' + bcpCode(l) + '</td><td>' + lPill + '</td><td class="bc-code">' + bcRef + '</td></tr>';
  };
  const first2 = allLines.slice(0, 2).map(mkLineTr).join('');
  const restRows = allLines.slice(2).map((l, idx) => mkLineTr(l, idx + 2)).join('');
  const moreLink = allLines.length > 2
    ? '<div class="bcp-morelines"><button type="button" class="btn-link" onclick="bcpMoreLines(this)">' + ic('plus', 13) + ' ' + (allLines.length - 2) + ' more ' + (st.issued ? 'created' : 'items') + ' (Lines 3–' + allLines.length + ')</button></div>'
    : '';
  const detailTitle = st.issued ? 'Created' : 'Not yet sent';
  const detailSub = st.issued
    ? ('Pushed by <b>' + esc(who) + '</b> · ' + esc(when) + ' · ' + n + ' lines sent (1–' + n + ')')
    : ('Pending push to Business Central · ' + n + ' lines (1–' + n + ')');
  const footTimeline = st.issued
    ? ('<span><span class="badge b-draft">Started</span> ' + esc(when) + ' · ' + esc(who) + '</span>' + ic('aright', 12) + '<span><span class="badge b-approved">Created</span> ' + esc(when) + ' · ' + esc(who) + '</span>')
    : ('<span><span class="badge b-draft">Queued</span> for Business Central · ' + n + ' lines</span>');
  const footLock = st.issued ? 'Snapshot of the data as first created. Locked.' : 'Ready for review before sending to Business Central.';
  const lineCols = [['Line', '10%'], ['Item', '20%'], ['Item code', '24%'], ['Status', '22%'], ['BC reference', '24%']];
  return tools +
    bcpTable(cols, '<tbody><tr' + rowAttrs('bcpLogDetail', esc(allLines.map(l => (l.code || '') + ' ' + (l.title || '')).join(' ').toLowerCase())) + '>' +
      '<td><span class="badge b-approved">Created</span></td><td class="bcp-who">' + esc(who) + '</td><td>' + esc(when) + '</td>' +
      '<td><span class="bcp-lines">' + bcpLinesLabel(n) + '</span></td><td class="bcp-res-ok">' + esc(resText) + '</td>' + go + '</tr></tbody>') +
    '<div id="bcpLogDetail" class="bcp-logdet" hidden>' +
    '<div class="bcp-logdet-h"><b>' + detailTitle + '</b><span class="badge ' + (st.issued ? 'b-approved' : 'b-draft') + '">' + esc(resText) + '</span></div>' +
    '<div class="t-sub bcp-logdet-sub">' + detailSub + '</div>' +
    bcpTable(lineCols, '<tbody>' + first2 + '</tbody>' + (restRows ? '<tbody id="bcpRestLines" hidden>' + restRows + '</tbody>' : ''), moreLink) +
    '<div class="bcp-logdet-tl">' + footTimeline + '</div>' +
    '<div class="bcp-logdet-lock t-sub">' + ic('lock', 13) + '<span>' + footLock + '</span></div>' +
    '</div>';
}
function bcpLogToggle(tr, detId) {
  const d = document.getElementById(detId); if (!d) return;
  const open = d.hidden;
  d.hidden = !open;
  tr.classList.toggle('open', open);
  tr.setAttribute('aria-expanded', open);
}
function bcpMoreLines(btn) {
  const rest = document.getElementById('bcpRestLines'); if (rest) rest.hidden = false;
  btn.parentElement.hidden = true;
}

function bcpValidValuesFor(field) {
  const f = (field || '').toLowerCase();
  if (f.includes('unit') || f.includes('uom')) return [['BOX', ''], ['CAN', ''], ['CTN', 'Carton'], ['DAY', ''], ['HOUR', ''], ['JOB', ''], ['KG', 'Kilogram'], ['KM', 'Kilometer'], ['METER', 'Meter'], ['PCS', 'Pieces'], ['ROLL', ''], ['SET', '']];
  if (f.includes('vendor')) return [['VE00012', 'Esco Lifesciences'], ['VE00045', 'Surya Makmur'], ['VE00088', 'Matrix Industrial'], ['VE00104', 'Delta Elektronik']];
  if (f.includes('category') || f.includes('posting')) return [['01BSC', 'Biosafety Cabinet'], ['02LF', 'Laminar Flow'], ['03LAB', 'Lab Equipment'], ['RM-MFG', 'Raw Material Mfg'], ['CLEAN-STD', 'Cleanroom Standard']];
  return [['10', 'Numeric example'], ['20', 'Numeric example'], ['50', 'Numeric example'], ['100', 'Numeric example']];
}
function bcpValidBtnHTML(open) { return ic('list', 13) + ' <span>' + (open ? 'Hide valid values' : 'Show valid values') + '</span> ' + ic(open ? 'chevup' : 'chev', 13); }
function bcpToggleValid(uid, btn) {
  const box = document.getElementById(uid); if (!box) return;
  const open = box.classList.toggle('open');
  btn.setAttribute('aria-expanded', open);
  btn.innerHTML = bcpValidBtnHTML(open);
}
function bcpFilterValid(uid, q) {
  const s = (q || '').trim().toLowerCase();
  const box = document.getElementById(uid); if (!box) return;
  let vis = 0;
  box.querySelectorAll('.bcp-val-row').forEach(r => {
    const show = !s || r.dataset.q.includes(s);
    r.hidden = !show;
    if (show) vis++;
  });
  const cnt = box.querySelector('.bcp-val-cnt');
  if (cnt) cnt.textContent = vis + ' values';
}
/* Problems BC reported for one line: numbered cards with Fill in details and the field's valid values.
   One version for the code panel and the line issue box on the Item tab. */
function bcpErrListHTML(rec, errs) {
  return errs.map((e, idx) => {
    const uid = 'bcpVal_' + rec.lineIndex + '_' + idx;
    const vals = bcpValidValuesFor(e.field);
    return '<div class="bcp-err">' +
      '<div class="bcp-err-h"><span class="count bcp-err-n">' + (idx + 1) + '</span><b>' + esc(e.field) + '</b>' +
      '<button type="button" class="btn btn-sm" onclick="event.stopPropagation();openEditLine(' + rec.lineIndex + ',\'' + esc(e.field).replace(/'/g, '\\\'') + '\')">Fill in details</button></div>' +
      '<div class="bcp-err-b"><div class="bcp-err-p">' + esc(e.problem) + '</div>' +
      '<button type="button" class="btn btn-sm" aria-expanded="false" aria-controls="' + uid + '" onclick="bcpToggleValid(\'' + uid + '\',this)">' + bcpValidBtnHTML(false) + '</button>' +
      '<div id="' + uid + '" class="bcp-vals">' +
      '<div class="dsel-search"><span class="dsel-sic">' + ic('search', 15) + '</span><input type="text" class="dsel-sinput" placeholder="Search code or name…" aria-label="Search valid values" oninput="bcpFilterValid(\'' + uid + '\',this.value)"></div>' +
      '<div class="bcp-val-cnt t-sub">' + vals.length + ' values</div>' +
      '<div class="bcp-val-list">' + vals.map(([c, nm]) => '<div class="bcp-val-row" data-q="' + esc((c + ' ' + nm).toLowerCase()) + '"><b>' + esc(c) + '</b>' + (nm ? '<span>' + esc(nm) + '</span>' : '') + '</div>').join('') + '</div>' +
      '<div class="bcp-val-foot t-sub">Use one of these on the item. If the field is a dropdown, a System Admin can correct its options in Series &amp; Category.</div>' +
      '</div></div></div>';
  }).join('');
}
/* Field / previous / new table for a line BC rejected. fixed: the issue box after the line was updated in ICMS. */
function bcpDiffTableHTML(l, errs, fixed) {
  const cols = fixed ? [['Field', '36%'], ['Previous (rejected)', '34%'], ['Updated (ICMS)', '30%']] : [['Field', '36%'], ['Previous (last BC sync)', '34%'], ['New', '30%']];
  return bcpTable(cols, '<tbody>' + errs.map(e => {
    if (fixed) {
      const mapped = (typeof BC_PROBLEM_FIELD_MAP !== 'undefined' && BC_PROBLEM_FIELD_MAP[e.field]) ? BC_PROBLEM_FIELD_MAP[e.field][0] : e.field;
      const curVal = (typeof bcFieldValue === 'function') ? bcFieldValue(l, { k: mapped }) : ((l.vals && (l.vals[mapped] || l.vals[e.field])) || '');
      return '<tr><td class="wrap-cell">' + esc(e.field) + '</td><td class="wrap-cell bcp-prev">' + esc(e.problem || 'Rejected') + '</td><td class="wrap-cell bcp-new ok">' + esc(curVal || 'Updated') + '</td></tr>';
    }
    const curVal = (typeof bcFieldValue === 'function') ? bcFieldValue(l, { k: e.field }) : ((l.vals && l.vals[e.field]) || '');
    return '<tr><td class="wrap-cell">' + esc(e.field) + '</td><td class="bcp-empty">Empty</td><td class="wrap-cell bcp-new">' + esc(curVal || '—') + '</td></tr>';
  }).join('') + '</tbody>');
}
const BCP_FIX_NOTE = '<p class="bcp-fix-note">Fix the line with Fill in details, save it, then send again. BC kept its previous values for this item.</p>';

function bcpPartialRows(q) {
  const bi = q.bcIntegration || {};
  return (bi.lines || []).map(rec => {
    const l = q.lines[rec.lineIndex] || {};
    const at = esc(rec.completedAt || bi.lastAttempt || '—');
    if (rec.status === 'success') {
      return bcpRowHTML({ l, icon: 'checkc', tone: 'ok', meta: ['<span>Created ' + at + '</span>', bcpLock()], badges: '<span class="badge b-approved">In sync with BC</span>' });
    }
    const errs = rec.errors || [];
    return bcpRowHTML({
      l, icon: 'xc', tone: 'error', open: true,
      meta: ['<span>Edited by ' + esc(q.requestor || 'Editor') + ' · ' + at + '</span>', bcpLock()],
      badges: '<span class="badge b-rev">' + errs.length + ' issue to fix</span>',
      more: '<div class="bcp-more-t">Last update: ' + bcPlural(errs.length, 'problem') + ' to fix</div>' + bcpErrListHTML(rec, errs) + BCP_FIX_NOTE + bcpDiffTableHTML(l, errs, false)
    });
  }).join('');
}
function bcpFootHTML(note, btn) { return '<div class="bcp-foot">' + (note || '') + btn + '</div>'; }

/* Body of the panel for one tab ('main' | 'log'). Used by the standalone panel (bcCodePanelHTML)
   and by the Item card's BC log view (bcCodeInnerHTML). */
function bcpBodyHTML(q, qi, tab) {
  const st = bcpState(q);
  const n = st.a.total;
  if (tab === 'log') return bcpDesc(BCP_DESC_LOG) + bcpLogTable(q, st);
  if (q.status === 'bc_partial' && q.bcIntegration) {
    const rows = q.bcIntegration.lines || [];
    const okCnt = rows.filter(x => x.status === 'success').length;
    const failCnt = rows.filter(x => x.status === 'failed').length;
    return bcpDesc(BCP_DESC_EDIT) +
      bannerHTML('error', 'Open it below to see what to fix.', { title: bcPlural(failCnt, 'line') + ' has an issue to fix' }) +
      bcpKpisHTML(Math.max(0, n - okCnt - failCnt), okCnt, 0, failCnt) +
      '<div class="bcp-list">' + bcpPartialRows(q) + '</div>' +
      bcpFootHTML('<span class="bcp-foot-note err">' + failCnt + ' to fix</span>', '<button type="button" class="btn btn-md btn-success" onclick="bcRetryConfirm(' + qi + ')">' + ic('send', 15) + ' Send ' + failCnt + ' data to BC</button>');
  }
  if (st.issued) {
    return bcpDesc(BCP_DESC_EDIT) +
      bannerHTML('ok', 'Editing a line saves it in ICMS only. Send the changes with Send data to BC.', { title: 'Every line is in sync with Business Central' }) +
      bcpKpisHTML(0, n, 0, 0) +
      '<div class="bcp-list">' + bcpSyncRows(q) + '</div>' +
      bcpFootHTML('', '<button type="button" class="btn btn-md" disabled>' + ic('send', 15) + ' Send data to BC</button>');
  }
  const can = bcpCanAct() && n > 0 && !st.blocked.length;
  return bcpDesc('ICMS creates these items in Business Central for you, so there\'s no need to enter them in BC by hand. Lines already created can be edited meanwhile; their changes are sent in the same push.') +
    bannerHTML('', 'Each value is checked against Business Central first. Items that pass are created; anything BC rejects is listed here to fix and send again.', { title: bcPlural(n, 'item') + ' will be sent to Business Central' }) +
    bcpKpisHTML(n, 0, 0, 0) +
    '<div class="bcp-list">' + bcpCreateRows(q, st) + '</div>' +
    bcpFootHTML('', '<button type="button" class="btn btn-md btn-success"' + (can ? ' onclick="bcPrecheck(' + qi + ')"' : ' disabled') + '>' + ic('send', 15) + ' Create in BC</button>');
}
function bcCodeInnerHTML(q, qi, tab) { return bcpBodyHTML(q, qi, tab === 'log' ? 'log' : 'main'); }

/* Summary on the Item tab: status banner + the four BC counts */
function bcpSummaryHTML(tone, title, sub, chip, kpis) {
  return '<div class="bcp-sum">' + bannerHTML(tone, sub, { title, action: chip, cls: 'flush' }) + kpis + '</div>';
}
function bcpLineIssueBoxHTML(l, rec) {
  const errs = (rec && rec.errors) || [];
  if (!errs.length) return '';
  const head = (badge, btn) => '<div class="bcp-issue-h"><b>' + bcpName(l) + '</b>' + bcpCode(l) + badge + (btn || '') + '</div>';
  if (rec.fixed) {
    return '<div class="bcp-issue ok">' +
      head('<span class="badge b-approved">' + ic('check', 12) + ' Fixed · ready to send</span>', '<button type="button" class="btn btn-sm" onclick="event.stopPropagation();openEditLine(' + rec.lineIndex + ')">Edit</button>') +
      '<p class="bcp-fix-note">All ' + errs.length + ' issue' + (errs.length === 1 ? '' : 's') + ' on this line have been updated in ICMS. Click <b>Send data to BC</b> below to push these changes to Business Central.</p>' +
      bcpDiffTableHTML(l, errs, true) + '</div>';
  }
  return '<div class="bcp-issue">' +
    head('<span class="badge b-rev">' + errs.length + ' issue to fix</span>') +
    bcpErrListHTML(rec, errs) + BCP_FIX_NOTE + bcpDiffTableHTML(l, errs, false) +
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
      return bcpSummaryHTML('ok', 'All ' + bcPlural(fixedCnt, 'line') + ' fixed, ready to send to Business Central', 'Updated values are saved in ICMS. Click Send data to BC below to push them to Business Central.',
        '<span class="badge b-approved">' + ic('check', 12) + ' Ready to send</span>', bcpKpisHTML(notYetCnt, okCnt, fixedCnt, 0, 'Ready to send'));
    }
    return bcpSummaryHTML('error', bcPlural(unfixedCnt, 'line') + ' ' + (unfixedCnt === 1 ? 'has' : 'have') + ' an issue to fix', 'Business Central rejected some values. Open the flagged line below to fix with Fill in details, then send again.',
      '<span class="badge b-rev no-dot">' + unfixedCnt + ' to fix</span>', bcpKpisHTML(notYetCnt, okCnt, fixedCnt, unfixedCnt));
  }
  if (st.issued) {
    return bcpSummaryHTML('ok', 'Every line is in sync with Business Central', 'All ' + bcPlural(n, 'item') + ' are created in BC. Edits are saved in ICMS first, then sent with Send data to BC.',
      '<span class="badge b-approved">' + ic('check', 12) + ' In sync</span>', bcpKpisHTML(0, n, 0, 0));
  }
  return bcpSummaryHTML('', bcPlural(n, 'item') + ' will be sent to Business Central', 'ICMS checks each value against BC first. Items that pass are created; anything BC rejects is listed here to fix and send again.',
    st.blocked.length ? '<span class="badge b-wait no-dot">' + st.blocked.length + ' incomplete</span>' : '<span class="badge b-approved">' + ic('check', 12) + ' Ready to send</span>',
    bcpKpisHTML(n, 0, 0, 0));
}
function bcpUnifiedFooterHTML(q, qi) {
  const st = bcpState(q);
  const n = st.a.total;
  if (!bcpCanAct()) return '';
  if (q.status === 'bc_partial' && q.bcIntegration) {
    const failRows = (q.bcIntegration.lines || []).filter(x => x.status === 'failed');
    const failCnt = failRows.length;
    const fixedCnt = failRows.filter(x => x.fixed).length;
    const unfixedCnt = failCnt - fixedCnt;
    const footLabel = unfixedCnt > 0
      ? '<span class="bcp-foot-note err">' + unfixedCnt + ' to fix</span>'
      : '<span class="bcp-foot-note ok">' + ic('check', 14) + ' ' + fixedCnt + ' ready to send</span>';
    return bcpFootHTML(footLabel, '<button type="button" class="btn btn-md btn-success" onclick="bcRetryConfirm(' + qi + ')">' + ic('send', 15) + ' Send ' + failCnt + ' data to BC</button>');
  }
  if (st.issued) return bcpFootHTML('', '<button type="button" class="btn btn-md" disabled>' + ic('send', 15) + ' Send data to BC</button>');
  const can = n > 0 && !st.blocked.length;
  return bcpFootHTML('', '<button type="button" class="btn btn-md btn-success"' + (can ? ' onclick="bcPrecheck(' + qi + ')"' : ' disabled') + '>' + ic('send', 15) + ' Create in BC</button>');
}
function bcCodePanelHTML(q, qi) {
  const st = bcpState(q);
  const tab = BCP_TAB[q.no] === 'log' ? 'log' : 'main';
  const tabBtn = (k, label) => '<button type="button" role="tab" class="tab' + (tab === k ? ' active' : '') + '" aria-selected="' + (tab === k) + '" onclick="bcpTab(' + qi + ',\'' + k + '\')">' + label + '</button>';
  const tabs = '<div class="tabs" role="tablist" aria-label="Business Central">' +
    tabBtn('main', st.issued ? 'Update BC data' : 'Create in BC') +
    tabBtn('log', 'BC log ' + countHTML(st.issued ? 1 : 0)) + '</div>';
  return block('Code Created in Business Central', 'database', tabs + bcpBodyHTML(q, qi, tab), { id: 'bcCodePanel', cls: 'bcp' });
}
function bcpTab(qi, tab) {
  const q = QUEUE[qi]; if (!q) return;
  BCP_TAB[q.no] = tab;
  const el = document.getElementById('bcCodePanel'); if (el) el.outerHTML = bcCodePanelHTML(q, qi);
}
function bcpToggle(el) {
  const row = el.closest('.bcp-row'); if (!row) return;
  const open = row.classList.toggle('open');
  const b = row.querySelector('.bcp-chev'); if (b) b.setAttribute('aria-expanded', open);
}
function bcpFilterLog(v) {
  const s = (v || '').trim().toLowerCase();
  document.querySelectorAll('#bcCodePanel .bcp-log-row').forEach(r => { r.hidden = !(!s || r.dataset.q.includes(s)); });
}
