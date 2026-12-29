/* New Request page: type/site pickers, flow, item lines, submit */
/* ════════ NEW REQUEST ════════ */
let reqLines = []; let reqTypes = []; let reqSite = ''; let activeTab = null; let reqSellable = false; let reqBulk = false; let reqShot = false; let reqApprover = ''; let reqBulkPIC = ''; let reqTypeLocked = false;
const SITES = [
  { id: 'bintan', name: 'Bintan', tag: 'EM', pm: 'Indra Setiawan', icm: 'Antonitte', editorSellable: 'Indra Setiawan', editorNonSellable: 'Wisnu Aditya Samiadji', bcInput: 'Antonitte' },
  { id: 'tc', name: 'Taicang', tag: 'TC', pm: 'Chen Wei', icm: 'Next (TBD)', editorSellable: 'Next Zuo', editorNonSellable: 'Chua Wira Dirgantara', bcInput: 'Antonitte' },
  { id: 'emt', name: 'EMT', tag: 'EMT', pm: 'Gintautas Jonaitis', icm: 'Gintas', editorSellable: 'Chua Wira Dirgantara', editorNonSellable: 'Gintautas Jonaitis', bcInput: 'Gintas' }
];
function siteById(id) { return SITES.find(s => s.id === id); }
let FLOW = {};
function flowFor(seriesId, siteId) {
  FLOW[seriesId] = FLOW[seriesId] || {};
  if (!FLOW[seriesId][siteId]) {
    const st = siteById(siteId) || {}, clean = v => (v && v !== 'To be assigned') ? v : '';
    FLOW[seriesId][siteId] = { siteApprovalOn: false, siteApproval: clean(st.pm), adminApprovalOn: false, adminApproval: 'Antonitte', bulkOn: false, bulkApprovalOn: false, bulkApproval: '', editorOn: false, editorSellable: clean(st.editorSellable), editorNonSellable: clean(st.editorNonSellable), bcInput: clean(st.bcInput) };
  }
  return FLOW[seriesId][siteId];
}
function seriesByGroup(g) { return SERIES.find(s => s.group === g); }
function flowForGroup(group, siteId) { const s = seriesByGroup(group); return s ? flowFor(s.id, siteId) : null; }
function bulkAvailable(group, siteId) { const f = flowForGroup(group, siteId); return !!(f && f.bulkOn); }
function editorOnFor(group, siteId) { const s = seriesByGroup(group); return !!(s && s.editor); }
function requestSteps(group, siteId, isBulk, approver) {
  const f = flowForGroup(group, siteId), s = seriesByGroup(group); if (!f || !s) return [];
  if (isBulk) return (f.bulkApprovalOn && f.bulkApproval) ? [{ name: f.bulkApproval, role: 'Bulk Request PIC · re-validates offline approval' }] : [];
  if (!s.approval) return [];
  const steps = [];
  if (f.siteApprovalOn) { const nm = approver || f.siteApproval; if (nm) steps.push({ name: nm, role: 'Site manager · chosen by requestor' }); }
  if (f.adminApproval) steps.push({ name: f.adminApproval, role: 'Final approval' });
  return steps;
}
function notifiedFor(group, siteId) { const f = flowForGroup(group, siteId); if (!f) return ''; return f.adminApproval || f.siteApproval || ''; }
function bellLine(name, ctx) { if (!name) return ''; return '<div class="notify-line">' + ic('bell', 13) + ' <span><b>' + esc(name) + '</b> will be notified' + (ctx ? ' ' + ctx : '') + '</span></div>'; }
function seedFlow() {
  SERIES.forEach(s => SITES.forEach(st => {
    const f = flowFor(s.id, st.id);
    f.editorOn = !!s.editor;
    if (s.approval) { f.siteApprovalOn = true; f.adminApprovalOn = true; f.siteApproval = f.siteApproval || st.pm; f.adminApproval = 'Antonitte'; }
    if (s.bulk) { f.bulkOn = true; }
  }));
  const s1 = SERIES.find(x => x.id === 's1');
  if (s1) {
    const set = (id, cfg) => { if (siteById(id)) Object.assign(flowFor(s1.id, id), cfg); };
    set('bintan', { siteApprovalOn: true, siteApproval: 'Indra Setiawan', adminApprovalOn: true, adminApproval: 'Antonitte', bulkOn: true, bulkApprovalOn: true, bulkApproval: 'Antonitte' });
    set('tc', { siteApprovalOn: false, adminApprovalOn: true, adminApproval: 'Antonitte', bulkOn: true, bulkApprovalOn: true, bulkApproval: 'Antonitte' });
    set('emt', { siteApprovalOn: false, adminApprovalOn: false, bulkOn: true, bulkApprovalOn: false });
  }
}
function renderNew() {
  reqLines = []; reqTypes = []; reqSite = ''; activeTab = null; reqSellable = false; reqBulk = false; reqShot = false; reqApprover = ''; reqBulkPIC = '';
  paintNew();
}
function loadRequestToNew(r, isDraft) {
  if (!r) return;
  go('new');
  reqSite = r.site || 'bintan';
  reqTypes = (r.types || []).slice(0, 1);
  activeTab = reqTypes[0] || null;
  reqSellable = !!r.sellable;
  reqBulk = false; reqShot = false;
  reqTypeLocked = !!isDraft;
  reqApprover = defaultApprover();
  reqBulkPIC = defaultEditorPIC();
  reqLines = (r.lines || []).map(l => Object.assign({}, l, {
    code: isDraft ? (l.code || '—') : '—',
    temp: '—',
    booked: false,
    filled: false,
    vals: Object.assign({}, l.vals || {})
  }));
  paintNew();
  if (isDraft) {
    const v = document.getElementById('view');
    if (v) v.insertAdjacentHTML('afterbegin', '<div class="np-back"><button type="button" class="btn btn-sm btn-ghost" onclick="go(\'my\')">' + ic('aleft', 15) + ' Back to my requests</button></div>');
  }
}
function duplicateRequestToNew(r) {
  loadRequestToNew(r, false);
  if (r) toast('Duplicated ' + r.no + ' into New Request');
}
function editDraftInNew(r) {
  loadRequestToNew(r, true);
}
function setBulk(b) { reqBulk = b; reqLines = []; activeTab = reqTypes[0] || null; reqShot = false; reqBulkPIC = defaultEditorPIC(); paintNew(); }
function defaultApprover() { if (!reqTypes[0] || !reqSite) return ''; const f = flowForGroup(reqTypes[0], reqSite); return (f && f.siteApproval) ? f.siteApproval : ''; }
function defaultEditorPIC() { if (!reqTypes[0] || !reqSite) return ''; const f = flowForGroup(reqTypes[0], reqSite); return (f && f.editorNonSellable) ? f.editorNonSellable : ''; }
function setApprover(v) { reqApprover = v; paintNew(); }
function setBulkPIC(v) { reqBulkPIC = v; paintNew(); }
function setShot() { reqShot = true; paintNew(); }
function clearShot() { reqShot = false; paintNew(); }
function setType(v) {
  reqTypes = v ? [v] : [];
  reqLines = [];
  activeTab = reqTypes[0] || null;
  if (!(reqTypes[0] && reqSite && bulkAvailable(reqTypes[0], reqSite))) reqBulk = false;
  reqApprover = defaultApprover(); reqBulkPIC = defaultEditorPIC();
  paintNew();
}
function setSite(id) {
  reqSite = id; reqLines = [];
  if (!(reqTypes[0] && bulkAvailable(reqTypes[0], id))) reqBulk = false;
  reqApprover = defaultApprover(); reqBulkPIC = defaultEditorPIC();
  paintNew();
}
function setSellable(b) { reqSellable = b; paintNew(); }
function setTab(id) { activeTab = id; renderLinesArea(); }
function editorFor(site) { const f = flowForGroup(reqTypes[0], site.id); if (f) return reqSellable ? f.editorSellable : f.editorNonSellable; return reqSellable ? site.editorSellable : site.editorNonSellable; }
function flowNodes(type, opts) {
  opts = opts || {}; const s = seriesByGroup(type) || {}, site = opts.site, isBulk = !!opts.bulk, editor = site ? editorOnFor(type, site.id) : groupEditor(type);
  const nodes = [{ label: 'Submit request', text: 'Submit request', kind: 'start' }];
  if (site) {
    const f = flowFor(s.id, site.id);
    if (isBulk) {
      const appr = requestSteps(type, site.id, true);
      if (appr.length) {
        const nm = esc(appr[0].name);
        nodes.push({ label: 'Bulk PIC · ' + nm, text: 'Bulk PIC · ' + nm, kind: 'step' });
      } else {
        nodes.push({ label: 'Auto-reserved', text: 'Auto-reserved', kind: 'step' });
      }
      nodes.push({ label: 'Item Code Generated', text: 'Item Code Generated', kind: 'step' });
    } else if (s.approval) {
      const hasSiteAppr = !!f.siteApprovalOn;
      if (hasSiteAppr) {
        const pmRaw = opts.approver !== undefined ? opts.approver : f.siteApproval;
        const pmName = esc(pmRaw || 'Approver');
        nodes.push({ label: 'Approval 1 (PM) · ' + pmName, text: 'Approval 1 (PM) · ' + pmName, kind: 'step' });
      }
      if (f.adminApproval) {
        const adm = esc(f.adminApproval);
        if (hasSiteAppr) nodes.push({ label: ic('bell', 13) + ' Notify ' + adm, text: 'Notify ' + adm, kind: 'notify' });
        nodes.push({ label: 'Final Approver · ' + adm, text: 'Final Approver · ' + adm, kind: 'step' });
      }
      if (!hasSiteAppr && !f.adminApproval) nodes.push({ label: 'Auto-approved', text: 'Auto-approved', kind: 'step' });
      nodes.push({ label: 'Item Code Generated', text: 'Item Code Generated', kind: 'step' });
    } else {
      nodes.push({ label: 'Auto-approved', text: 'Auto-approved', kind: 'step' });
      nodes.push({ label: 'Item Code Generated', text: 'Item Code Generated', kind: 'step' });
    }
    if (editor) {
      const ed = esc(opts.editorName || f.editorNonSellable || 'Site editor');
      nodes.push({ label: 'Editor · ' + ed, text: 'Editor · ' + ed, kind: 'step' });
    }
    const bc = esc(f.bcInput || 'BC PIC');
    nodes.push({ label: 'Input in BC · ' + bc, text: 'Input in BC · ' + bc, kind: 'end' });
  } else {
    nodes.push({ label: isBulk ? 'Bulk approval / auto' : 'Approval / auto', text: isBulk ? 'Bulk approval / auto' : 'Approval / auto', kind: 'step' });
    nodes.push({ label: 'Item Code Generated', text: 'Item Code Generated', kind: 'step' });
    if (editor) nodes.push({ label: 'Editor · site editor', text: 'Editor · site editor', kind: 'step' });
    nodes.push({ label: 'Input in BC · BC PIC', text: 'Input in BC · BC PIC', kind: 'end' });
  }
  return nodes;
}
function flowSteps(type, opts) { return flowNodes(type, opts).map(n => n.text); }
function flowChainInner(type, opts) {
  if (!type) return '';
  const nodes = flowNodes(type, opts);
  const chain = nodes.map(n => {
    const cls = n.kind === 'start' ? ' start' : (n.kind === 'end' ? ' end' : (n.kind === 'notify' ? ' notify' : ''));
    return '<span class="flow-pill' + cls + '">' + n.label + '</span>';
  }).join('<span class="flow-arrow">' + ic('aright', 14) + '</span>');
  const head = typeShort(type) + ' · ' + ((opts && opts.site) ? esc(opts.site.name) : 'any site');
  return '<div class="flow-head">' + head + '</div><div class="flow-chain">' + chain + '</div>';
}
function flowChainBlock(type, opts) { const inner = flowChainInner(type, opts); if (!inner) return ''; return '<div class="flow-wrap"><div class="flow-label">' + ic('info', 14) + ' Flow guide</div>' + inner + '</div>'; }
function reqFlowBlock(r) {
  const type = (r.types || [])[0]; if (!type) return '';
  const site = siteById(r.site) || SITES.find(s => s.name === r.entity); if (!site) return '';
  const e = reqEditorName(r);
  return flowChainBlock(type, { site, editorName: e ? e.name : null, bulk: !!r.bulk });
}
function newFormState() {
  const sel = reqTypes[0] || '';
  const bulkOK = (reqSite && sel) ? bulkAvailable(sel, reqSite) : false;
  const isBulk = !!(reqBulk && bulkOK);
  const fcfg = (reqSite && sel) ? (flowForGroup(sel, reqSite) || {}) : {};
  const hasLines = reqLines.length > 0;
  const canDraft = hasLines;
  const canSubmit = hasLines && (isBulk ? !!reqShot : (!fcfg.siteApprovalOn || !!reqApprover));
  return { canDraft, canSubmit };
}
function syncNewFormActions() {
  const st = newFormState();
  const d = document.getElementById('newDraftBtn');
  const s = document.getElementById('newSubmitBtn');
  if (d) d.disabled = !st.canDraft;
  if (s) s.disabled = !st.canSubmit;
}
function newFormActionsHTML(draftMsg) {
  const st = newFormState();
  return '<div class="form-actions"><button type="button" class="btn" onclick="go(\'new\')">Cancel</button>' +
    '<button type="button" class="btn" id="newDraftBtn" onclick="saveNewDraft(\'' + esc(draftMsg) + '\')"' + (st.canDraft ? '' : ' disabled') + '>' + ic('save', 16) + ' Save as draft</button>' +
    '<button type="button" class="btn btn-primary" id="newSubmitBtn" onclick="submitRequest()"' + (st.canSubmit ? '' : ' disabled') + '>' + ic('send', 16) + ' Submit request</button></div>';
}
function nextReqNo() {
  const nums = (typeof MY_REQUESTS !== 'undefined' ? MY_REQUESTS : [])
    .map(r => { const m = String(r.no || '').match(/(\d+)$/); return m ? parseInt(m[1], 10) : 0; });
  const next = Math.max(50, ...nums) + 1;
  return 'REQ-2026-' + String(next).padStart(3, '0');
}
function saveNewDraft(msg) {
  if (!reqLines.length) { toast('Add at least one item line first', false); return; }
  const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const no = nextReqNo();
  const lines = JSON.parse(JSON.stringify(reqLines));
  const types = reqTypes.length ? reqTypes.slice() : [...new Set(lines.map(l => l.type))];
  MY_REQUESTS.unshift({
    no,
    site: reqSite,
    sellable: reqSellable,
    due: '—',
    types,
    items: lines.length,
    status: 'draft',
    submitted: '—',
    requested: today,
    approved: '—',
    issued: '—',
    bulk: !!reqBulk,
    header: {
      ref: (document.getElementById('h_ref') || {}).value || '',
      remarks: (document.getElementById('h_rem') || {}).value || ''
    },
    hierarchy: [],
    lines,
    activity: [{ t: 'Saved as draft', m: today + ' · ' + ((ROLE_INFO[ROLE] || {}).name || 'Requestor'), s: lines.length + ' item line(s)' }]
  });
  reqLines = [];
  toast(msg || 'Saved to drafts');
  go('my');
}
function paintNew() {
  const site = siteById(reqSite);
  const sel = reqTypes[0] || '';
  const bulkOK = (reqSite && sel) ? bulkAvailable(sel, reqSite) : false;
  const needEditor = (reqSite && sel) ? editorOnFor(sel, reqSite) : false;
  const fcfg = (reqSite && sel) ? flowForGroup(sel, reqSite) : null;
  const needApproval = sel ? !!(seriesByGroup(sel) || {}).approval : false;
  const siteCard = block('Site', 'mappin',
    '<div class="field"><select class="select" aria-label="Site" onchange="setSite(this.value)"><option value="" disabled hidden' + (reqSite ? '' : ' selected') + '>Select a site…</option>' + SITES.map(s => '<option value="' + s.id + '"' + (reqSite === s.id ? ' selected' : '') + '>' + s.name + ' (' + s.tag + ')</option>').join('') + '</select></div>',
    { sub: 'Select the requesting site. This sets the approval and editor flow.' });
  const typeCard = block('Request type', 'layers',
    '<div class="field"><select class="select" aria-label="Request type" ' + ((reqSite && !reqTypeLocked) ? '' : 'disabled ') + 'onchange="setType(this.value)"><option value="" disabled hidden' + (sel ? '' : ' selected') + '>' + (reqSite ? 'Select a request type…' : 'Select a site first…') + '</option>' +
    reqTypeOptions().map(g => '<option value="' + esc(g) + '"' + (sel === g ? ' selected' : '') + '>' + esc(typeLabel(g)) + ' (' + esc(typeSeriesText(g)) + ((reqSite && requestSteps(g, reqSite, false).length) ? ' · needs approval' : ' · auto-approved') + ')</option>').join('') + '</select></div>',
    { sub: 'Pick what you\'re requesting. Available options depend on the selected site.' });
  const topRow = '<div class="np-grid np-top">' + siteCard + typeCard + '</div>';
  const reqDateField = '<div class="field"><label>Request date</label><input class="input" value="Not submitted" disabled></div>';
  const headerCard = (isAutoApproved) => block('Request header', 'file',
    '<div class="form-row"><div class="field"><label>Requestor name <span class="req">*</span></label><input class="input" value="' + ME.name + '" disabled></div>' +
    '<div class="field"><label>Email <span class="req">*</span></label><input class="input" value="' + ME.email + '" disabled></div></div>' +
    '<div class="form-row">' + (isAutoApproved ? reqDateField + '<div></div>' : '<div class="field"><label>Due date <span class="req">*</span></label><input class="input" type="date" id="reqDueDate"></div>' + reqDateField) + '</div>' +
    '<div class="field"><label>General remarks</label><textarea class="input" placeholder="Optional notes that apply to the whole request…"></textarea></div>');
  let rest = '';
  if (reqTypes.length) {
    const bulkCard = bulkOK ? block('Bulk request', 'layers',
      '<label class="sellable-row"><div class="stog-txt"><b>To reserve Item Codes when the Requestor does not have the details yet.</b><div class="t-sub">Reserve up to <b>100 running codes</b>. Upload offline approval, re-validated by the Bulk Request PIC, then Editors fill the details afterwards.</div></div>' +
      '<span class="switch' + (reqBulk ? ' on' : '') + '"><input type="checkbox" ' + (reqBulk ? 'checked' : '') + ' onchange="setBulk(this.checked)"><span class="switch-k"></span></span></label>',
      { sub: 'Bulk requests use offline approval (screenshot), re-validated by the Bulk Request PIC. Editors fill in each code\'s details afterwards.' }) : '';
    if (reqBulk && bulkOK) {
      const shotCard = block('Offline approval screenshot <span class="req">*</span>', 'image',
        (reqShot ? '<div class="shot-chip">' + ic('check', 15) + '<span>offline-approval.png</span><button type="button" class="icon-btn" onclick="clearShot()" title="Remove" aria-label="Remove screenshot">' + ic('x', 14) + '</button></div>'
          : '<button type="button" class="btn" onclick="setShot()">' + ic('upload', 16) + ' Attach screenshot</button>'),
        { sub: 'Required. Attach at least one screenshot showing offline approval before this bulk request can be submitted.' });
      const n = reqLines.length;
      const linesCard = block('Item lines', 'list',
        '<div id="bulkLines" class="' + (n > 10 ? 'lines-scroll' : '') + '"></div>' +
        '<button type="button" class="add-line" onclick="openReserveRange()">' + ic('plus', 16) + ' Reserve a range</button>' +
        newFormActionsHTML('Saved to drafts'),
        { actions: '<span class="t-sub">' + n + ' item' + (n !== 1 ? 's' : '') + '</span>' });
      const bs = requestSteps(sel, reqSite, true);
      const stepsHtml = bs.length
        ? '<div class="hier-step"><span class="hier-dot cur">1</span><div class="hier-info"><div class="hier-name">' + esc(bs[0].name) + '</div><div class="hier-role">Bulk Request PIC · re-validates offline approval · ' + esc(site.name) + '</div></div><span class="hier-state">Auto-assigned</span></div>'
        : '<div class="auto-note">' + ic('checkc', 15) + ' Auto-reserved. Codes are booked on submit.</div>';
      const bulkHier = block('Approval hierarchy', 'shield', stepsHtml + flowChainBlock(sel, { site, bulk: true }),
        { sub: 'Bulk requests are approved <b>offline</b> (screenshot) and <b>re-validated in the system</b> by the Bulk Request PIC before codes are reserved.' });
      const edPool = USERS.filter(u => u.roles.some(r => ['editor', 'admin'].includes(r)));
      const picCard = editorOnFor(sel, reqSite) ? block('Editor PIC', 'user',
        '<div class="field np-narrow"><select class="select" aria-label="Editor PIC" onchange="setBulkPIC(this.value)"><option value="">Select a PIC…</option>' + edPool.map(u => '<option' + (reqBulkPIC === u.name ? ' selected' : '') + '>' + esc(u.name) + '</option>').join('') + '</select></div>',
        { sub: 'PIC is the Editor who fills in the details of each code in this bulk request after the codes are reserved.' }) : '';
      rest = bulkCard + bulkHier + picCard + headerCard(true) + shotCard + linesCard;
    } else {
      const sellableCard = needEditor ? block('Sellable classification', 'tags',
        '<div class="field"><div class="np-narrow"><select class="select" aria-label="Sellable classification" onchange="setSellable(this.value===\'sellable\')"><option value="nonsellable"' + (reqSellable ? '' : ' selected') + '>Non-sellable</option><option value="sellable"' + (reqSellable ? ' selected' : '') + '>Sellable</option></select></div>' +
        '<div class="hint"><b>Sellable:</b> Options &amp; Accessories, Spareparts. Product Manager coordinates with Service. <b>Non-sellable:</b> Raw materials. This picks which site Editor (Sellable / Non-sellable) handles the item line after the code is generated.</div></div>') : '';
      let hierBlock = '';
      if (needApproval || needEditor) {
        let steps = '';
        if (needApproval) {
          const apprPool = USERS.filter(u => u.roles.some(r => ['approver', 'admin', 'superadmin'].includes(r)));
          let n = 1;
          if (fcfg.siteApprovalOn) {
            steps += '<div class="hier-step hier-step--top"><span class="hier-dot cur">' + n + '</span><div class="hier-info"><div class="hier-name">Site manager <span class="req">*</span> ' + infoTip('Choose who approves this request. Any user with the Approver role can be selected.') + '</div>' +
              '<select class="select hier-select" aria-label="Site manager" onchange="setApprover(this.value)"><option value="">Select an approver…</option>' + apprPool.map(u => '<option' + (reqApprover === u.name ? ' selected' : '') + '>' + esc(u.name) + '</option>').join('') + '</select>' +
              bellLine(notifiedFor(sel, reqSite), 'once this request is approved') + '</div></div>';
            n++;
          }
          if (fcfg.adminApproval) {
            steps += '<div class="hier-step"><span class="hier-dot">' + n + '</span><div class="hier-info"><div class="hier-name">' + esc(fcfg.adminApproval || 'Antonitte') + '</div><div class="hier-role">Step ' + n + ' · Final approval · ' + esc(site.name) + '</div></div><span class="hier-state">Auto-assigned</span></div>';
            n++;
          }
        } else {
          steps += '<div class="auto-note">' + ic('checkc', 15) + ' Auto-approved. The item code is generated on submit.</div>';
        }
        if (needEditor) {
          steps += '<div class="hier-step"><span class="hier-dot ed">' + ic('pencil', 12) + '</span><div class="hier-info"><div class="hier-name">' + esc(editorFor(site)) + '</div><div class="hier-role">Editor (' + (reqSellable ? 'Sellable' : 'Non-sellable') + ') · ' + esc(site.name) + '</div></div><span class="hier-state ed">Edits only</span></div>';
        }
        hierBlock = block('Approval hierarchy', 'shield', steps + flowChainBlock(sel, { site, editorName: editorFor(site), approver: reqApprover }),
          { sub: (needApproval ? 'Approval routes through the site\'s configured chain.' : 'This site is auto-approved for this series.') + (needEditor ? ' After the code is generated, the <b>Editor</b> can edit the item-line data. <b>Editors cannot approve</b>.' : '') });
      } else {
        hierBlock = block('Auto-approved', 'checkc', flowChainBlock(sel, { site, editorName: editorFor(site) }),
          { cls: 'tone-ok', sub: 'This site is auto-approved for this series. The item code is <b>generated right away</b> on submit.' });
      }
      const linesCard = block('Item lines', 'list',
        '<div id="lineTabs"></div><div id="lines"></div><div id="addLineWrap"></div>' +
        newFormActionsHTML('Saved to drafts. It appears in My Requests as Draft'),
        { actions: '<span class="t-sub" id="lineCount">0 items</span>' });
      rest = bulkCard + sellableCard + hierBlock + headerCard(!needApproval) + linesCard;
    }
  }
  setView(bannerHTML('', 'Pick the <b>site</b> first, then the <b>request type</b>. If the site allows <b>bulk</b> for that series, a Bulk request option appears: reserve up to 100 codes with offline approval.') + topRow + rest);
  if (reqBulk && bulkOK) renderBulkLines(); else if (reqTypes.length) renderLinesArea();
}
function renderBulkLines() {
  const box = document.getElementById('bulkLines'); if (!box) return;
  if (!reqLines.length) { box.innerHTML = emptyHTML('No reserved codes yet. Click “Reserve a range” below.', { sm: true }); return; }
  box.innerHTML = reqLines.map((l, i) => '<div class="line"><div class="line-bar is-static"><span class="line-num">' + (i + 1) + '</span>' +
    '<div class="line-info"><div class="line-title"><span class="mono">' + esc(l.code) + '</span></div>' +
    '<div class="line-meta"><span class="b-type ' + (typeKind(l.type) === 'rm' ? 'b-rm' : 'b-fg') + '">' + typeShort(l.type) + '</span>' + (l.cat && l.cat !== '—' ? '<span class="b-type b-cat">' + esc(l.cat) + '</span>' : '') + '<span class="badge b-wait">Pending details</span></div></div>' +
    '<button type="button" class="icon-btn danger" title="Remove" aria-label="Remove code ' + esc(l.code) + '" onclick="reqLines.splice(' + i + ',1);renderBulkLines();paintNew()">' + ic('trash', 15) + '</button></div></div>').join('');
}
function openReserveRange() {
  const sel = reqTypes[0], s = seriesByGroup(sel);
  if (!s) { toast('Pick a request type first', false); return; }
  openModal('<div class="modal">' + modalHeadHTML('Reserve a range', { icon: 'hash' }) +
    '<div class="modal-body form-stack">' +
    '<div class="field"><label>Series</label><input class="input" value="' + typeShort(s.group) + ' · ' + esc(GROUP_LABEL[s.group] || s.group) + '" disabled></div>' +
    '<div id="rr_catwrap"></div>' +
    '<div class="field"><label for="rr_count">How many codes <span class="req">*</span></label><input class="input" id="rr_count" type="number" min="1" max="100" value="10"><div class="hint">Maximum 100 per bulk request' + (reqLines.length ? ' · ' + reqLines.length + ' already reserved' : '') + '.</div></div>' +
    '</div><div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="button" class="btn btn-primary" onclick="reserveRange()">Reserve</button></div></div>');
  rrCats();
}
function rrCats() {
  const s = seriesByGroup(reqTypes[0]);
  const wrap = document.getElementById('rr_catwrap'); if (!wrap) return;
  if (s && s.itemCats) {
    const cats = typeCatObjs(s.group);
    wrap.innerHTML = '<div class="field"><label>Category <span class="req">*</span></label><select class="select" id="rr_cat" aria-label="Category">' + cats.map(c => '<option value="' + c.code + '">' + c.code + ' - ' + esc(c.name) + '</option>').join('') + '</select></div>';
  } else wrap.innerHTML = '';
}
function reserveRange() {
  const s = seriesByGroup(reqTypes[0]);
  let n = parseInt(document.getElementById('rr_count').value, 10);
  if (!n || n < 1) { toast('Enter how many codes (1–100)', false); return; }
  if (n > 100) n = 100;
  if (reqLines.length + n > 100) { toast('A bulk request can hold at most 100 codes', false); return; }
  const catEl = document.getElementById('rr_cat'); const cat = catEl ? catEl.value : '—';
  for (let k = 0; k < n; k++) reqLines.push({ type: s.group, title: '(pending details)', cat, code: genItemCode(s.group, cat), booked: true, filled: false, vals: {} });
  closeModal(); paintNew(); toast(n + ' code' + (n > 1 ? 's' : '') + ' reserved');
}
function renderLinesArea() {
  const tabsBox = document.getElementById('lineTabs'), linesBox = document.getElementById('lines'), addBox = document.getElementById('addLineWrap');
  if (!tabsBox) return;
  if (!reqTypes.length) {
    tabsBox.innerHTML = ''; addBox.innerHTML = '';
    linesBox.innerHTML = emptyHTML('Tick at least one request type above to start adding item lines.');
    document.getElementById('lineCount').textContent = '0 items'; return;
  }
  if (!activeTab || !reqTypes.includes(activeTab)) activeTab = reqTypes[0];
  tabsBox.innerHTML = reqTypes.length < 2 ? '' : '<div class="tabs" role="tablist">' + reqTypes.map(id => { const n = reqLines.filter(l => l.type === id).length, on = id === activeTab; return '<button type="button" class="tab' + (on ? ' active' : '') + '" role="tab" aria-selected="' + on + '" onclick="setTab(\'' + id + '\')">' + typeShort(id) + (n ? countHTML(n) : '') + '</button>'; }).join('') + '</div>';
  let num = 0, rows = '';
  reqLines.forEach((l, i) => { if (l.type === activeTab) { num++; rows += lineCard(l, i, num, false); } });
  linesBox.innerHTML = rows || emptyHTML('No ' + typeShort(activeTab) + ' lines yet. Click “Add item line” below.');
  addBox.innerHTML = '<button type="button" class="add-line" onclick="openLineForm(\'' + activeTab + '\',null)">' + ic('plus', 16) + ' Add ' + typeShort(activeTab) + ' line</button>';
  const tot = reqLines.length; document.getElementById('lineCount').textContent = tot + ' item' + (tot !== 1 ? 's' : '');
  syncNewFormActions();
}
function lineDetailBody(l) {
  const kind = l.kind || typeKind(l.type), v = l.vals || {}, hasCat = l.cat && l.cat !== '—';
  const codeVal = (l.code && l.code !== '—') ? '<span class="mono">' + esc(l.code) + '</span>' : '<span class="t-sub">Auto-generated</span>';
  // each group is a segmented .fsec card (grey header bar), same as the Item Code Details modal
  let h = '<div class="lspec-secs">' + secCardHTML('Codes', '<div class="kvgrid">' + (l.seriesCat ? kv('Series category', esc(l.seriesCat)) : '') + (hasCat ? kv('SKU category code', esc(catLabel(l.cat))) : '') + kv('Item code', codeVal) + (l.version ? kv('Version suffix', '-' + esc(l.version)) : '') + '</div>');
  FORM_FIELDS[kind].forEach(sec => {
    const fs = sec.fields.filter(f => !f.sub && f.t !== 'cat');
    if (!fs.length) return;
    const rows = fs.map(f => {
      const val = f.k === 'SKU description 1' ? l.title : v[f.k];
      return kv(f.k, (val && val !== '—') ? esc(String(val)) : '');
    }).join('');
    h += secCardHTML(sec.sec, '<div class="kvgrid">' + rows + '</div>');
  });
  return h + '</div>';
}
function toggleLineSpecs(btn) {
  const panel = btn.nextElementSibling;
  const open = panel.hidden;
  panel.hidden = !open;
  btn.setAttribute('aria-expanded', open ? 'true' : 'false'); // chevron rotation is CSS-driven
  const lbl = btn.querySelector('.lspec-lbl');
  if (lbl) lbl.textContent = (open ? 'Hide' : 'Show') + ' item details';
}
function lineCard(l, i, num, ro) {
  const short = typeShort(l.type), kind = l.kind || typeKind(l.type), hasCat = l.cat && l.cat !== '—';
  const pending = l.booked && !l.filled;
  const acts = '';
  const draftActs = ro ? '' : '<span class="line-bar-acts" onclick="event.stopPropagation()">' +
    '<button type="button" class="icon-btn" title="Edit line" aria-label="Edit line ' + num + '" onclick="openLineForm(\'' + l.type + '\',' + i + ')">' + ic('pencil', 15) + '</button>' +
    '<button type="button" class="icon-btn danger" title="Delete line" aria-label="Delete line ' + num + '" onclick="deleteLineConfirm(' + i + ')">' + ic('trash', 15) + '</button></span>';
  const canBC = typeof hasPerm === 'function' ? hasPerm('createInBC') : ['admin', 'superadmin'].includes(ROLE);
  const showBC = ro && canBC && CUR_REQ && ['generated', 'issued', 'bc_partial'].includes(CUR_REQ.status);
  const showMissingInfo = ro && canBC;
  const canEditAfterGen = CUR_REQ && ['generated', 'issued', 'bc_partial'].includes(CUR_REQ.status) && (typeof hasPerm !== 'function' || hasPerm('editItem'));
  const canEditApproval = ROLE === 'approver' && CUR_REQ && CUR_REQ.stage === 'approve';
  const canEdit = ro && CUR_REQ && CUR_REQ.status !== 'rejected' && (canBC || canEditAfterGen || canEditApproval);
  const missFields = (showMissingInfo && typeof bcRequiredFields === 'function' && typeof bcFieldValue === 'function')
    ? bcRequiredFields(l.type, l.kind).filter(f => !String(bcFieldValue(l, f) ?? '').trim())
    : [];
  const hasMiss = missFields.length > 0;
  const bcLineRec = (showBC && CUR_REQ && CUR_REQ.bcIntegration) ? (CUR_REQ.bcIntegration.lines || []).find(rec => rec.lineIndex === i) : null;
  const bcFailRec = bcLineRec && bcLineRec.status === 'failed' ? bcLineRec : null;
  const hasBcFail = !!bcFailRec;
  const firstTargetField = bcFailRec && bcFailRec.errors && bcFailRec.errors[0]
    ? bcFailRec.errors[0].field
    : (missFields[0] ? missFields[0].k : '');
  const isFixedBC = !!(showBC && bcFailRec && bcFailRec.fixed);
  const btnLabel = (showMissingInfo && (pending || hasMiss || (showBC && hasBcFail && !isFixedBC))) ? 'Fill in details' : 'Edit';
  const targetArg = (showMissingInfo && firstTargetField) ? ',\'' + esc(firstTargetField).replace(/'/g, '\\\'') + '\'' : '';
  const editorBtn = canEdit
    ? '<button type="button" class="btn btn-sm" onclick="event.stopPropagation();openEditLine(' + i + targetArg + ')">' + btnLabel + '</button>'
    : (ro ? '<button type="button" class="btn btn-sm" onclick="event.stopPropagation();this.closest(\'.line\').classList.toggle(\'open\')">View</button>' : '');
  const title = pending ? '<span class="mono">' + copyableHTML(esc(l.code), l.code, 'item code') + '</span>' : esc(l.title);
  const codeBadge = (l.code && l.code !== '—') ? '<span class="mono">' + copyableHTML(esc(l.code), l.code, 'item code') + '</span>' : '';
  const compBadge = showMissingInfo
    ? (hasMiss ? '<span class="badge b-wait">Incomplete</span>' : '<span class="badge b-approved">Complete</span>')
    : '';
  const bcStatusBadge = showMissingInfo
    ? ((CUR_REQ && (CUR_REQ.status === 'issued' || (bcLineRec && bcLineRec.status === 'success')))
      ? '<span class="badge b-approved">Create in BC</span>'
      : (bcFailRec
        ? (bcFailRec.fixed
          ? '<span class="badge b-approved">' + ic('check', 12) + ' Fixed · ready to send</span>'
          : '<span class="badge b-rev">' + ((bcFailRec.errors || []).length || 1) + ' issue to fix</span>')
        : '<span class="badge b-draft">Not sent yet</span>'))
    : '';
  const descTxt = (l.vals && (l.vals['Description 2'] || l.vals['SKU description 1'])) || (!pending && l.title && l.title !== '—' ? l.title : '');
  const descLine = descTxt ? '<div class="line-desc">' + esc(descTxt) + '</div>' : '';
  const tags = '<span class="b-type ' + (typeKind(l.type) === 'rm' ? 'b-rm' : 'b-fg') + '">' + short + '</span>' + (l.seriesCat ? '<span class="b-type b-cat">' + esc(l.seriesCat) + '</span>' : '') + (hasCat ? '<span class="b-type b-cat">' + esc(l.cat) + '</span>' : '') + codeBadge;
  const statusGroup = '<span class="line-side"><span class="line-tags">' + tags + '</span>' + (compBadge || bcStatusBadge ? '<span class="line-status">' + compBadge + bcStatusBadge + '</span>' : '') + '</span>';
  const actGroup = editorBtn ? '<span class="line-act">' + editorBtn + '</span>' : '';
  // missing fields = a warning-toned segment, same .fsec shape as the item detail segments below
  const missingDropBox = (showMissingInfo && hasMiss)
    ? '<div class="fsec fsec-warn lspec-miss"><div class="fsec-h"><div class="fsec-head-txt"><div class="fsec-t">' + ic('alert', 15) + missFields.length + ' field' + (missFields.length === 1 ? '' : 's') + ' need' + (missFields.length === 1 ? 's' : '') + ' to be completed</div></div></div>' +
    '<div class="fsec-b"><div class="miss-list">' +
    missFields.map(f => '<span class="miss-item">' + ic('alert', 13) + '<span>' + esc(f.k) + '</span></span>').join('') +
    '</div></div>' +
    '</div>'
    : '';
  const bcIssueBox = (showBC && bcFailRec && typeof bcpLineIssueBoxHTML === 'function') ? bcpLineIssueBoxHTML(l, bcFailRec) : '';
  // framed disclosure bar: users missed the old plain-text row, so it reads as a collapsed section
  // (frame + leading chevron + action label) and previews which sections are inside
  const secNames = ['Codes'].concat((FORM_FIELDS[kind] || []).filter(sec => sec.fields.some(f => !f.sub && f.t !== 'cat')).map(sec => sec.sec));
  const nSecs = secNames.length;
  const specsDrop = '<button type="button" class="lspec-toggle" aria-expanded="false" onclick="toggleLineSpecs(this)">' +
    '<span class="lspec-chev">' + ic('cright', 14) + '</span>' +
    '<span class="lspec-lbl">Show item details</span>' +
    '<span class="lspec-n" title="' + esc(secNames.join(', ')) + '">' + nSecs + ' sections · ' + esc(secNames.join(', ')) + '</span></button>' +
    '<div class="lspec-panel" hidden>' + lineDetailBody(l) + '</div>';
  const lineAccent = (ro && CUR_REQ && (CUR_REQ.status === 'issued' || (bcLineRec && bcLineRec.status === 'success')))
    ? ' is-ok'
    : ((showBC && bcFailRec) ? (bcFailRec.fixed ? ' is-fixed' : ' is-err') : '');
  return '<div class="line' + lineAccent + '"><div class="line-bar" onclick="this.parentElement.classList.toggle(\'open\')">' +
    '<span class="line-num">' + num + '</span><div class="line-info"><div class="line-title">' + title + '</div>' +
    descLine + '</div>' +
    statusGroup + draftActs + actGroup + ic('chev', 18) + '</div><div class="line-body">' + missingDropBox + bcIssueBox + specsDrop + acts + '</div></div>';
}
function deleteLineConfirm(i) {
  openModal('<div class="modal sm">' + modalHeadHTML('Delete this item line?', { icon: 'trash', tone: 'danger' }) +
    '<div class="modal-body"><p class="modal-lead">This item line will be permanently deleted and cannot be recovered.</p></div>' +
    '<div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="button" class="btn btn-danger-solid" onclick="confirmDeleteLine(' + i + ')">Delete</button></div></div>');
}
function confirmDeleteLine(i) {
  reqLines.splice(i, 1);
  closeModal();
  renderLinesArea();
  toast('Item line deleted');
}
function openEditLine(lineIdx, focusField) {
  const r = CUR_REQ; if (!r) return; const ex = r.lines[lineIdx]; const typeId = ex.type;
  const pending = ex.booked && !ex.filled;
  const v = pending ? {} : Object.assign({ __title: ex.title }, ex.vals);
  const scats = typeof seriesCatsFor === 'function' ? seriesCatsFor(typeId) : [];
  const curScat = ex.seriesCat || (scats[0] ? scats[0].id : '');
  const scatSec = scats.length
    ? secCardHTML('Item fields',
      '<div class="field"><label>Series category <span class="req">*</span></label>' +
      '<select class="select" id="f_seriesCat" disabled>' +
      scats.map(c => '<option value="' + esc(c.id) + '"' + (curScat === c.id ? ' selected' : '') + '>' + esc(c.label) + '</option>').join('') +
      '</select></div>')
    : '';
  const canBC = typeof hasPerm === 'function' ? hasPerm('createInBC') : ['admin', 'superadmin'].includes(ROLE);
  const effKind = ex.kind || (curScat ? seriesCatKind(typeId, curScat) : null);
  const serShortTitle = 'Series ' + (typeKind(typeId) === 'rm' ? '1' : '2');
  const modalTitle = (canBC && pending) ? 'Fill in details · ' : 'Edit item line · ';
  const bannerTxt = (canBC && pending)
    ? 'This code was reserved by a bulk request. Fill in its item-line details. The reserved code itself stays the same.'
    : (canBC
      ? 'You\'re editing the item-line data after the code was generated. The item code itself stays the same.'
      : 'Edit item-line details to fix typos or update information. The item code itself stays the same.');
  openModal('<div class="modal wide line-modal" id="lineFormModal">' + modalHeadHTML(modalTitle + serShortTitle, { icon: 'pencil', sub: r.no + ' · as ' + esc((ROLE_INFO[ROLE] || {}).role || 'Editor') + ' · item code <b>' + (ex.code || '—') + '</b>' }) +
    '<div class="modal-body line-split-body" id="lineSplitBody"><div class="line-form-pane line-stack" id="lineFormPane">' + bannerHTML('', bannerTxt) + scatSec + lineFieldHTML(typeId, v, effKind) + '</div></div>' +
    '<div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Discard changes</button><button type="button" class="btn btn-primary" onclick="saveEditLine(' + lineIdx + ')">' + ((canBC && pending) ? 'Save details' : 'Save changes') + '</button></div></div>');
  if (!pending) {
    setSel('f_cat', ex.cat);
    const LEGACY_PREFILL = {
      'ROP (BC: Reorder Point)': 'ROP',
      'Vendor No.': 'Vendor no.',
      'Purch. Unit of Measure': 'Purchase unit of measure',
      'Sales Unit of Measure': 'Sales UOM',
      'Base Unit of Measure': 'Base unit of measure',
      'Product Category': 'Item category code'
    };
    for (const k in ex.vals) setSel('f_' + k, ex.vals[k]);
    Object.keys(LEGACY_PREFILL).forEach(fk => {
      const legacyVal = ex.vals && (ex.vals[fk] !== undefined ? ex.vals[fk] : ex.vals[LEGACY_PREFILL[fk]]);
      if (legacyVal !== undefined) setSel('f_' + fk, legacyVal);
    });
  }
  else if (ex.cat && ex.cat !== '—') setSel('f_cat', ex.cat);
  if (typeof bindFormPaneScroll === 'function') bindFormPaneScroll();
  const pane = document.getElementById('lineFormPane');
  const bcRec = (canBC && r.bcIntegration && r.bcIntegration.lines) ? (r.bcIntegration.lines || []).find(x => x.lineIndex === lineIdx && x.status === 'failed') : null;
  const missFields = (canBC && typeof bcRequiredFields === 'function' && typeof bcFieldValue === 'function')
    ? bcRequiredFields(typeId, effKind).filter(f => !String(bcFieldValue(ex, f) ?? '').trim())
    : [];
  const isFillMode = canBC && !!(pending || focusField || missFields.length || (bcRec && !bcRec.fixed));
  if (pane && canBC) {
    pane.addEventListener('input', () => syncEditLineMissing(typeId, effKind, false, lineIdx));
    pane.addEventListener('change', () => syncEditLineMissing(typeId, effKind, false, lineIdx));
  }
  setTimeout(() => {
    if (isFillMode && pane) {
      const allowed = new Set();
      if (bcRec && !bcRec.fixed && bcRec.errors && bcRec.errors.length) {
        bcRec.errors.forEach(err => editLineProblemFieldEls(err.field).forEach(el => allowed.add(el)));
      } else {
        missFields.forEach(f => { const el = editLineFieldEl(f); if (el) allowed.add(el); });
      }
      if (focusField) editLineProblemFieldEls(focusField).forEach(el => allowed.add(el));
      if (allowed.size > 0) {
        applyEditLineFocusFilter(pane, allowed, false);
        const ban = pane.querySelector('.banner > div');
        if (ban) {
          ban.innerHTML = (bcRec && !bcRec.fixed && bcRec.errors && bcRec.errors.length)
            ? 'Showing only the fields for the <b>' + bcRec.errors.length + ' issue' + (bcRec.errors.length === 1 ? '' : 's') + ' to fix</b> in Business Central.'
            : 'Showing only the <b>' + allowed.size + ' field' + (allowed.size === 1 ? '' : 's') + '</b> that need to be filled for this item.';
        }
        pane.insertAdjacentHTML('beforeend',
          '<div class="line-more">' +
          '<button type="button" class="btn btn-sm" id="toggleAllFieldsBtn" data-show-all="0">' + ic('chev', 14) + ' Show all item fields</button></div>');
        const tbtn = document.getElementById('toggleAllFieldsBtn');
        if (tbtn) {
          tbtn.onclick = () => {
            const next = tbtn.dataset.showAll !== '1';
            tbtn.dataset.showAll = next ? '1' : '0';
            applyEditLineFocusFilter(pane, allowed, next);
            tbtn.innerHTML = ic(next ? 'chevup' : 'chev', 14) + ' ' + (next ? 'Show only fields to fix' : 'Show all item fields');
          };
        }
      }
    }
    if (canBC) syncEditLineMissing(typeId, effKind, !focusField, lineIdx);
    if (focusField) {
      const els = editLineProblemFieldEls(focusField);
      const el = els[0] || null;
      const fd = el ? el.closest('.field') : null;
      if (fd) {
        fd.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      if (el && typeof el.focus === 'function') el.focus();
    }
  }, 40);
}
function applyEditLineFocusFilter(pane, allowed, showAll) {
  pane.querySelectorAll('.fsec').forEach(sec => {
    const fields = sec.querySelectorAll('.field');
    let anyVisible = false;
    fields.forEach(fd => {
      const ctrl = fd.querySelector('[id^="f_"]');
      const keep = showAll || !ctrl || allowed.has(ctrl);
      fd.style.display = keep ? '' : 'none';
      if (keep) anyVisible = true;
    });
    sec.querySelectorAll('.line-subsec, .sec-desc').forEach(el => { el.style.display = showAll ? '' : 'none'; });
    sec.style.display = (showAll || anyVisible) ? '' : 'none';
  });
}
const BC_PROBLEM_FIELD_MAP = {
  'ROP': ['ROP (BC: Reorder Point)'],
  'Vendor no.': ['Vendor No.', 'Vendor no.'],
  'Units of measure': ['Sales Unit of Measure'],
  'Product category': ['Product Category', 'Product category']
};
function editLineProblemFieldEls(fieldName) {
  const names = BC_PROBLEM_FIELD_MAP[fieldName] || [fieldName];
  const out = [];
  names.forEach(n => {
    const el = editLineFieldEl({ k: n });
    if (el && out.indexOf(el) === -1) out.push(el);
  });
  return out;
}
function editLineReqFields(typeId, kind) {
  if (typeof bcRequiredFields === 'function') return bcRequiredFields(typeId, kind);
  const k = kind || typeKind(typeId), hasCats = groupHasCats(typeId), out = [];
  const ser = typeof seriesForType === 'function' ? seriesForType(typeId) : null;
  const secs = (ser && (typeof GROUP_KIND === 'undefined' || !GROUP_KIND[typeId]) && typeof customSeriesSections === 'function')
    ? customSeriesSections(ser) : (FORM_FIELDS[k] || []);
  secs.forEach(sec => sec.fields.forEach(f => { if (!f.sub && f.req && !(f.t === 'cat' && !hasCats)) out.push({ k: f.k, t: f.t }); }));
  return out;
}
function editLineFieldEl(f) {
  if (f.t === 'cat' || f.k === 'SKU category code') return document.getElementById('f_cat');
  if (f.k === 'SKU description 1') return document.getElementById('f_title');
  const exact = document.getElementById('f_' + f.k);
  if (exact) return exact;
  const alias = (typeof BC_FIELD_ALIASES !== 'undefined' && BC_FIELD_ALIASES[f.k]) ? BC_FIELD_ALIASES[f.k] : null;
  if (alias) {
    const aEl = document.getElementById('f_' + alias);
    if (aEl) return aEl;
  }
  const lk = f.k.toLowerCase();
  const pane = document.getElementById('lineFormPane');
  if (!pane) return null;
  const all = pane.querySelectorAll('[id^="f_"]');
  for (let i = 0; i < all.length; i++) {
    if (all[i].id.slice(2).toLowerCase() === lk) return all[i];
  }
  return null;
}
/* Missing / BC-issue fields: shared form state (.field.is-miss + .field-flag helper line under the control) */
function markEditLineField(fd, el, kind, text) {
  fd.setAttribute('data-miss', kind);
  fd.classList.add('is-miss');
  const anchor = (el && (el.closest('.dsel') || el.closest('.input-group'))) || el;
  const flag = '<span class="field-flag edit-req-warn">' + text + '</span>';
  if (anchor && fd.contains(anchor)) anchor.insertAdjacentHTML('afterend', flag); else fd.insertAdjacentHTML('beforeend', flag);
}
function syncEditLineMissing(typeId, kind, doScroll, lineIdx) {
  const pane = document.getElementById('lineFormPane'); if (!pane) return [];
  pane.querySelectorAll('.edit-req-warn').forEach(el => el.remove());
  pane.querySelectorAll('.field[data-miss]').forEach(fd => { fd.removeAttribute('data-miss'); fd.classList.remove('is-miss'); });
  const missing = [];
  let firstField = null;
  editLineReqFields(typeId, kind).forEach(f => {
    const el = editLineFieldEl(f);
    const fd = el ? el.closest('.field') : null;
    if (fd && fd.style.display === 'none') return;
    const val = el ? el.value : '';
    if (!val || !String(val).trim()) {
      missing.push(f.k);
      if (fd) {
        markEditLineField(fd, el, '1', 'Required');
        if (!firstField) firstField = fd;
      }
    }
  });
  if (typeof lineIdx === 'number' && CUR_REQ && CUR_REQ.bcIntegration) {
    const rec = (CUR_REQ.bcIntegration.lines || []).find(x => x.lineIndex === lineIdx && x.status === 'failed');
    if (rec && rec.errors) {
      rec.errors.forEach(err => {
        editLineProblemFieldEls(err.field).forEach(el => {
          const fd = el ? el.closest('.field') : null;
          if (!fd || fd.hasAttribute('data-miss')) return;
          markEditLineField(fd, el, 'bc', 'Issue to fix in Business Central');
          if (!firstField) firstField = fd;
        });
      });
    }
  }
  if (doScroll && firstField) {
    firstField.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  return missing;
}
function saveEditLine(lineIdx) {
  const r = CUR_REQ; const ex = r.lines[lineIdx]; const typeId = ex.type;
  const scEl = document.getElementById('f_seriesCat');
  const kind = ex.kind || (scEl && scEl.value ? seriesCatKind(typeId, scEl.value) : typeKind(typeId));
  const canBC = typeof hasPerm === 'function' ? hasPerm('createInBC') : ['admin', 'superadmin'].includes(ROLE);
  if (canBC) {
    const missing = syncEditLineMissing(typeId, kind, true, lineIdx);
    if (missing.length) { toast('Please fill in required fields (' + missing.length + '): ' + missing.slice(0, 3).join(', ') + (missing.length > 3 ? '…' : ''), false); return; }
  }
  const titleEl = document.getElementById('f_title');
  const title = titleEl ? titleEl.value.trim() : (ex.title || '');
  if (!canBC && !title) { toast('SKU description 1 is required', false); return; }
  const catEl = document.getElementById('f_cat'); const cat = catEl && catEl.value ? catEl.value : ex.cat;
  const vals = Object.assign({}, ex.vals || {});
  document.querySelectorAll('[id^="f_"]').forEach(el => {
    const k = el.id.slice(2);
    if (k !== 'title' && k !== 'cat' && k !== 'seriesCat') {
      if (el.value) vals[k] = el.value;
      else delete vals[k];
    }
  });
  const old = { title: ex.title, cat: ex.cat, vals: Object.assign({}, ex.vals || {}) };
  const newTitle = title.toUpperCase();
  const changes = [];
  if ((old.title || '') !== newTitle) changes.push({ f: 'SKU description 1', from: old.title || '—', to: newTitle || '—' });
  if ((old.cat || '') !== (cat || '')) changes.push({ f: 'SKU category code', from: (old.cat ? catLabel(old.cat) : '—'), to: (cat ? catLabel(cat) : '—') });
  const keys = new Set([].concat(Object.keys(old.vals), Object.keys(vals)));
  keys.forEach(k => { if ((old.vals[k] || '') !== (vals[k] || '')) changes.push({ f: k, from: old.vals[k] || '—', to: vals[k] || '—' }); });
  const wasPending = ex.booked && !ex.filled;
  ex.title = newTitle; ex.cat = cat; ex.vals = vals;
  const bcRec = (r.status === 'bc_partial' && r.bcIntegration && r.bcIntegration.lines)
    ? r.bcIntegration.lines.find(x => x.lineIndex === lineIdx && x.status === 'failed')
    : null;
  if (bcRec && (changes.length || !bcRec.fixed)) {
    bcRec.fixed = true;
    bcRec.fixedAt = 'Just now';
    bcRec.fixedBy = (ROLE_INFO[ROLE] && ROLE_INFO[ROLE].name) || 'Admin';
  }
  if (wasPending) {
    ex.filled = true;
    if (!r.activity) r.activity = [];
    r.activity.unshift({ t: 'Item details filled', m: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' · ' + ROLE_INFO[ROLE].name, s: 'Filled details for reserved code ' + ex.code + ': “' + ex.title + '”' });
    closeModal(); toast('Details saved for ' + ex.code);
    if (CUR_REVIEW_I != null) review(CUR_REVIEW_I); else renderItemDetail();
    return;
  }
  if (!changes.length && !bcRec) { closeModal(); toast('No changes to save'); return; }
  if (!r.activity) r.activity = [];
  r.activity.unshift({ t: bcRec ? 'BC issue fields updated' : 'Item line edited', m: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' · ' + ROLE_INFO[ROLE].name, s: 'Updated “' + ex.title + '” · ' + changes.length + ' field' + (changes.length === 1 ? '' : 's') + ' changed', changes });
  closeModal(); toast(bcRec ? 'Details saved, ready to send to BC' : 'Item line updated: ' + changes.length + ' field' + (changes.length > 1 ? 's' : '') + ' changed');
  if (CUR_REVIEW_I != null) review(CUR_REVIEW_I); else renderItemDetail();
}
let _runseq = 45;
function genItemCode(group, cat) {
  const ser = SERIES.find(s => s.group === group) || SERIES[0];
  _runseq++; const run = String(_runseq).padStart(7, '0');
  if (ser.itemCats && cat && cat !== '—') return cat + run;   // Format A: category(3) + running
  return ser.prefix + run + '-A0';                           // Format B: series + running + -A0
}
function submitRequest() {
  if (!reqSite) { toast('Select a site first', false); return; }
  const site = siteById(reqSite);
  if (reqBulk) {
    if (!reqShot) { toast('Attach the offline approval screenshot first', false); return; }
    if (!reqLines.length) { toast('Reserve at least one code', false); return; }
    const n = reqLines.length;
    const grp = reqLines[0].type;
    const bs = requestSteps(grp, reqSite, true);
    const pic = bs.length ? bs[0].name : '';
    const reqNo = nextReqNo();
    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const lines = JSON.parse(JSON.stringify(reqLines));
    MY_REQUESTS.unshift({
      no: reqNo,
      site: reqSite,
      sellable: reqSellable,
      due: '—',
      types: [grp],
      items: n,
      status: pic ? 'pending' : 'generated',
      submitted: today,
      requested: today,
      approved: pic ? '—' : today,
      issued: '—',
      bulk: true,
      header: { ref: (document.getElementById('h_ref') || {}).value || '', remarks: (document.getElementById('h_rem') || {}).value || '' },
      hierarchy: bs.map((s, idx) => ({ name: s.name, role: s.role || 'Bulk Request PIC', state: idx === 0 ? 'cur' : 'wait' })),
      lines,
      activity: [{ t: pic ? 'Bulk request submitted' : 'Bulk codes reserved', m: today + ' · ' + ((ROLE_INFO[ROLE] || {}).name || 'Requestor'), s: n + ' code(s) · ' + site.name }]
    });
    reqLines = [];
    const msg = pic
      ? 'The offline approval is on file (screenshot attached). It now goes to <b>' + esc(pic) + '</b> (Bulk Request PIC) to <b>re-validate</b> in the system. Once approved, the <b>' + n + ' running codes are reserved</b> and the Editor fills in each item\'s details before <b>' + esc(flowFor(seriesByGroup(grp).id, reqSite).bcInput || 'Business Central PIC') + '</b> issues them in BC.'
      : 'Offline approval is on file and this site is <b>auto-reserved</b>, so the <b>' + n + ' running codes are reserved right away</b>. The Editor now fills in each item\'s details before BC issuance.';
    submitResultDialog(pic ? 'Bulk request submitted' : 'Bulk codes reserved', reqNo + ' · ' + n + ' code' + (n !== 1 ? 's' : '') + ' · ' + site.name + ' (' + site.tag + ')', msg);
    return;
  }
  if (!reqTypes.length) { toast('Select a request type', false); return; }
  const sel = reqTypes[0];
  const fcfg = flowForGroup(sel, reqSite) || {};
  if (fcfg.siteApprovalOn && !reqApprover) { toast('Select an approver first', false); return; }
  const steps = requestSteps(sel, reqSite, false, reqApprover);
  const needApproval = steps.length > 0;
  const needEditor = reqTypes.some(g => groupEditor(g));
  if (!reqLines.length) { toast('Add at least one item line', false); return; }
  const c = reqLines.length;
  const editorNote = needEditor ? ' Editor <b>' + esc(editorFor(site)) + '</b> (' + (reqSellable ? 'Sellable' : 'Non-sellable') + ') can then edit the item line before BC issuance. Editors cannot approve.' : '';
  const chain = steps.map(s => esc(s.name)).join(', then ');
  const notif = notifiedFor(sel, reqSite);
  const notifNote = notif ? (' <b>' + esc(notif) + '</b> will be notified.') : '';
  const flow = needApproval
    ? 'Status is now <b>Pending Approval</b>. It routes through: <b>' + chain + '</b>. The item code is auto-generated once fully approved.' + notifNote + editorNote
    : 'This site is <b>auto-approved</b> for this series. The item code is <b>generated right away</b>. Antonitte reviews it in the daily check.' + editorNote;
  const icm = flowFor(seriesByGroup(sel).id, reqSite).bcInput || site.icm;
  const reqNo = nextReqNo();
  const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const savedLines = JSON.parse(JSON.stringify(reqLines));
  let codesBlock = '';
  if (!needApproval) {
    const rows = savedLines.map(l => {
      l.code = genItemCode(l.type, l.cat);
      return '<div class="gen-code"><span class="t-sub">' + esc(l.title) + '</span><span class="mono">' + esc(l.code) + '</span></div>';
    }).join('');
    codesBlock = '<div class="gen-codes"><div class="line-sec">Generated item codes</div>' + rows + '</div>';
  }
  MY_REQUESTS.unshift({
    no: reqNo,
    site: reqSite,
    sellable: reqSellable,
    due: '—',
    types: reqTypes.slice(),
    items: savedLines.length,
    status: needApproval ? 'pending' : 'generated',
    submitted: today,
    requested: today,
    approved: needApproval ? '—' : today,
    issued: '—',
    header: { ref: (document.getElementById('h_ref') || {}).value || '', remarks: (document.getElementById('h_rem') || {}).value || '' },
    hierarchy: steps.map((s, idx) => ({ name: s.name, role: s.role || '', state: idx === 0 ? 'cur' : 'wait' })),
    lines: savedLines,
    activity: [{ t: needApproval ? 'Submitted' : 'Item code generated', m: today + ' · ' + ((ROLE_INFO[ROLE] || {}).name || 'Requestor'), s: savedLines.length + ' item line(s) · ' + site.name }]
  });
  reqLines = [];
  submitResultDialog(needApproval ? 'Request submitted' : 'Item code generated', reqNo + ' · ' + c + ' item line' + (c !== 1 ? 's' : '') + ' · ' + site.name + ' (' + site.tag + ')',
    flow + '<span class="t-note">Item Code Manager <b>' + icm + '</b> will be notified when the code is generated.</span>' + codesBlock);
}
/* Result after submit: shared resultDialog (View my requests) plus a secondary "New request" button. */
function submitResultDialog(title, meta, body) {
  resultDialog({ title, body: '<span class="dialog-meta">' + meta + '</span>' + body,
    action: { label: 'View my requests', onclick: 'closeModal();go(\'my\')' },
    secondary: { label: 'New request', onclick: 'closeModal();go(\'new\')' } });
}
