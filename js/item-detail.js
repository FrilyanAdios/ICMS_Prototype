/* Line forms (shared) */
function seriesForType(typeId) {
  return (typeof SERIES !== 'undefined') ? SERIES.find(s => s.group === typeId || s.id === typeId || s.name === typeId) : null;
}
function hasHtmlContent(html) {
  return !!(html && String(html).replace(/<[^>]*>/g, '').replace(/&nbsp;/g, '').trim());
}
function seriesFieldMatch(ser, f) {
  if (!ser || !ser.fields) return null;
  if (f.t === 'cat') return ser.fields.find(sf => sf.type === 'category');
  const fk = (f.k || '').toLowerCase();
  return ser.fields.find(sf => !sf.section && (sf.label || '').toLowerCase() === fk);
}
function fieldHTML(f, v, cats, typeId) {
  const ser = seriesForType(typeId);
  const sf = seriesFieldMatch(ser, f);
  const isSeries2 = (typeId && typeKind(typeId) === 'fg') || (f.t === 'cat' && ser && ser.itemCats);
  const val = esc(f.fixed !== undefined ? f.fixed : (v[f.k] || ''));
  const reqMark = f.req ? ' <span class="req">*</span>' : '';
  const mx = f.max ? ' maxlength="' + f.max + '"' : '';
  const dis = f.fixed !== undefined ? ' disabled' : '';
  const fieldLabel = (f.t === 'cat' && isSeries2) ? 'Product Family Code' : f.k;
  let inner;
  if (f.t === 'cat') { inner = '<select class="select" id="f_cat"><option value="">Select category…</option>' + (cats || []).map(c => '<option value="' + esc(c.code) + '">' + esc(c.code + ' - ' + (c.name || c.desc)) + '</option>').join('') + '</select>'; }
  else if (f.k === 'SKU description 1') { inner = '<input class="input" id="f_title"' + mx + ' value="' + esc(v.__title || '') + '" placeholder="' + (f.ph || '') + '">'; }
  else if (f.t === 'sel') { inner = '<select class="select" id="f_' + f.k + '"' + dis + '>' + (f.fixed !== undefined ? '' : '<option value="">Select…</option>') + (f.opts || []).map(o => '<option' + (f.fixed === o ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select>'; }
  else if (f.t === 'area') { inner = '<textarea class="input" id="f_' + f.k + '" placeholder="' + (f.ph || '') + '">' + val + '</textarea>'; }
  else { inner = '<input class="input" ' + (f.t === 'number' ? 'type="number" ' : '') + 'id="f_' + f.k + '"' + mx + ' value="' + val + '" placeholder="' + (f.ph || '') + '"' + dis + '>'; }
  const customHasRef = (sf && hasHtmlContent(sf.refHtml)) || hasHtmlContent(f.refHtml);
  const refBtn = customHasRef
    ? '<button type="button" class="btn btn-sm inline-ref-btn" data-refkey="fldRef:' + esc(typeId) + ':' + esc(fieldLabel) + '" onclick="openFieldCustomRef(\'' + esc(typeId) + '\',\'' + esc(fieldLabel) + '\')">' + ic('book', 13) + ' See Reference</button>'
    : f.refBtn === 'leadTime'
      ? '<button type="button" class="btn btn-sm inline-ref-btn" data-refkey="leadTime" onclick="openLeadTimeRef()">' + ic('book', 13) + ' See Reference</button>'
      : (f.t === 'cat' && isSeries2
        ? '<button type="button" class="btn btn-sm inline-ref-btn" data-refkey="prodFam:' + esc(typeId) + '" onclick="openProductFamilyRef(\'' + esc(typeId) + '\')">' + ic('book', 13) + ' See Reference</button>'
        : '');
  const labelHtml = refBtn ? '<div class="field-head"><label>' + fieldLabel + reqMark + '</label>' + refBtn + '</div>' : '<label>' + fieldLabel + reqMark + '</label>';
  return '<div class="field">' + labelHtml + inner + (f.desc ? '<div class="fld-desc">' + esc(f.desc) + '</div>' : '') + '</div>';
}
function secCardHTML(title, bodyHTML, desc, actions) {
  return '<div class="fsec"><div class="fsec-h"><div class="fsec-head-txt"><div class="fsec-t">' + esc(title) + '</div>' +
    (desc ? '<div class="fsec-desc">' + esc(desc) + '</div>' : '') + '</div>' +
    (actions ? '<div class="fsec-acts">' + actions + '</div>' : '') +
    '</div><div class="fsec-b">' + bodyHTML + '</div></div>';
}

function customSeriesSections(ser) {
  const mapT = t => t === 'category' ? 'cat' : t === 'select' ? 'sel' : t === 'number' ? 'number' : 'text';
  const secs = [];
  let cur = { sec: 'Item', desc: '', fields: [] };
  (ser.fields || []).forEach(f => {
    if (f.section && !f.sub) {
      if (cur.fields.length) secs.push(cur);
      cur = { sec: f.name || 'Section', desc: f.desc || '', fields: [] };
    } else if (f.section && f.sub) {
      cur.fields.push({ sub: f.name || 'Sub-section', desc: f.desc || '' });
    } else {
      cur.fields.push({
        k: f.label, t: mapT(f.type), req: !!f.req, max: f.maxLen ? parseInt(f.maxLen, 10) : undefined,
        desc: f.desc || '', opts: f.options || [], refHtml: f.refHtml || '', refSearch: f.refSearch
      });
    }
  });
  if (cur.fields.length) secs.push(cur);
  return secs;
}
function lineFieldHTML(typeId, v, kindOverride, firstActs) {
  v = v || {}; const ser = seriesForType(typeId);
  const isCustomSeries = ser && (typeof GROUP_KIND === 'undefined' || !GROUP_KIND[typeId]);
  const kind = kindOverride || typeKind(typeId), cats = typeCatObjs(typeId), hasCats = groupHasCats(typeId);
  const secs = isCustomSeries ? customSeriesSections(ser) : FORM_FIELDS[kind];
  let h = '', isFirst = true;
  secs.forEach(sec => {
    const fs = sec.fields.filter(f => f.sub || !(f.t === 'cat' && !hasCats));
    if (!fs.some(f => !f.sub)) return;
    let inner = '';
    fs.forEach(f => {
      if (f.sub) {
        inner += '<div class="line-subsec">' + esc(f.sub) + '</div>' + (f.desc ? '<div class="sec-desc">' + esc(f.desc) + '</div>' : '');
      } else {
        inner += fieldHTML(f, v, cats, typeId);
      }
    });
    h += secCardHTML(sec.sec, inner, sec.desc, isFirst && firstActs ? firstActs : '');
    isFirst = false;
  });
  return h;
}
let _activeSideRefKey = null;
function closeSideRef() {
  const modal = document.getElementById('lineFormModal');
  const pane = document.getElementById('lineRefPane');
  if (!pane) { _activeSideRefKey = null; return false; }
  pane.remove();
  if (modal) modal.classList.remove('has-ref', 'ref-expanded');
  document.querySelectorAll('[data-refkey].on').forEach(b => b.classList.remove('on'));
  _activeSideRefKey = null;
  return true;
}
let _activeSideRefTitle = '', _activeSideRefBody = '', _activeSideRefSearch = true;
function bindRefScrollAutoHide(root) {
  if (!root) return;
  const wrap = root.querySelector('.ref-table-wrap');
  const tbl = wrap && wrap.querySelector('table');
  if (!wrap || !tbl || wrap.dataset.sb) return;
  wrap.dataset.sb = '1';
  const headBox = document.createElement('div');
  headBox.className = 'ref-tbl-head';
  const bodyBox = document.createElement('div');
  bodyBox.className = 'ref-tbl-body';
  wrap.innerHTML = '';
  bodyBox.appendChild(tbl);
  wrap.appendChild(headBox);
  wrap.appendChild(bodyBox);
  requestAnimationFrame(() => {
    const ths = [...tbl.querySelectorAll('thead th')];
    const thead = tbl.querySelector('thead');
    if (ths.length && thead) {
      const widths = ths.map(th => Math.ceil(th.getBoundingClientRect().width));
      const totalW = widths.reduce((a, b) => a + b, 0);
      const cgHTML = '<colgroup>' + widths.map(w => '<col style="width:' + w + 'px">').join('') + '</colgroup>';
      const headTbl = document.createElement('table');
      headTbl.innerHTML = cgHTML;
      headTbl.appendChild(thead);
      headTbl.style.tableLayout = 'fixed';
      headTbl.style.width = totalW + 'px';
      headBox.appendChild(headTbl);
      tbl.insertAdjacentHTML('afterbegin', cgHTML);
      tbl.style.tableLayout = 'fixed';
      tbl.style.width = totalW + 'px';
    }
  });
  let t = null;
  bodyBox.addEventListener('scroll', () => {
    headBox.scrollLeft = bodyBox.scrollLeft;
    bodyBox.classList.add('is-scrolling');
    clearTimeout(t);
    t = setTimeout(() => bodyBox.classList.remove('is-scrolling'), 900);
  }, { passive: true });
}
function filterRefTableRows(inp, boxId, countId) {
  const q = inp.value.trim().toLowerCase();
  const box = document.getElementById(boxId); if (!box) return;
  let vis = 0, total = 0;
  box.querySelectorAll('tbody tr').forEach(tr => {
    total++;
    const on = !q || tr.textContent.toLowerCase().includes(q);
    tr.style.display = on ? '' : 'none';
    if (on) vis++;
  });
  const cnt = document.getElementById(countId);
  if (cnt) cnt.textContent = q ? (vis + ' of ' + total) : (total + ' rows');
}
function bcHierTableHTML() {
  const rows = typeof BC_HIERARCHY_REF !== 'undefined' ? BC_HIERARCHY_REF : [];
  if (!rows.length) return '<div class="empty">No product hierarchy reference configured.</div>';
  const cell = (v, idx) => {
    const val = v || '—';
    if (val === '—') return '<td class="t-mute">—</td>';
    if (idx === 0) return '<td><span class="badge b-cat">' + esc(val) + '</span></td>';
    if (idx === 4) return '<td><span class="b-type b-rm">' + esc(val) + '</span></td>';
    if (idx === 7) return '<td style="font-weight:600;color:var(--fg)">' + esc(val) + '</td>';
    return '<td>' + esc(val) + '</td>';
  };
  return '<div class="ref-table-wrap"><table><thead><tr>' +
    '<th>Inventory Posting Group</th><th>Business Unit Code</th><th>Product Type</th><th>Product Family</th><th>Item Category Code</th><th>Product Category</th><th>Product Group</th><th>Product Class</th><th>Svc BU Code</th><th>Service Item Group</th><th>Product Source</th>' +
    '</tr></thead><tbody>' + rows.map(r =>
      '<tr>' + r.map(cell).join('') + '</tr>'
    ).join('') + '</tbody></table></div>';
}
function openBcHierarchyRef() {
  openSideRef('bcHierarchy', 'Reference — Product Hierarchy & BC Dimensions', bcHierTableHTML());
}
function toggleRefExpand() {
  const modal = document.getElementById('lineFormModal');
  if (!modal) return;
  const expanded = modal.classList.toggle('ref-expanded');
  if (!expanded) modal.classList.remove('ref-form-hidden');
  const btn = document.getElementById('refExpandBtn');
  if (btn) {
    btn.innerHTML = ic(expanded ? 'shrink' : 'expand', 15);
    btn.title = expanded ? 'Restore split' : 'Expand';
    btn.setAttribute('aria-label', expanded ? 'Restore split' : 'Expand');
  }
  syncRefFormToggleBtn(modal);
}
function toggleRefFormPane() {
  const modal = document.getElementById('lineFormModal');
  if (!modal) return;
  modal.classList.toggle('ref-form-hidden');
  syncRefFormToggleBtn(modal);
}
function syncRefFormToggleBtn(modal) {
  const fbtn = document.getElementById('refToggleFormBtn');
  if (!fbtn || !modal) return;
  const expanded = modal.classList.contains('ref-expanded');
  const hidden = modal.classList.contains('ref-form-hidden');
  fbtn.style.display = expanded ? '' : 'none';
  fbtn.innerHTML = ic(hidden ? 'chevright' : 'chevleft', 15);
  fbtn.title = hidden ? 'Show form' : 'Hide form';
  fbtn.setAttribute('aria-label', hidden ? 'Show form' : 'Hide form');
}
function openSideRef(key, title, bodyHTML, opts) {
  const modal = document.getElementById('lineFormModal');
  const split = document.getElementById('lineSplitBody');
  if (!modal || !split) return;
  if (_activeSideRefKey === key && document.getElementById('lineRefPane')) {
    closeSideRef();
    return;
  }
  const prevPane = document.getElementById('lineRefPane');
  if (prevPane) prevPane.remove();
  const hasTbl = /<table[\s>]/i.test(bodyHTML || '');
  const showSearch = opts && opts.showSearch !== undefined ? (!!opts.showSearch && hasTbl) : hasTbl;
  _activeSideRefKey = key;
  _activeSideRefTitle = title;
  _activeSideRefBody = bodyHTML;
  _activeSideRefSearch = showSearch;
  modal.classList.add('has-ref');
  document.querySelectorAll('[data-refkey]').forEach(b => b.classList.toggle('on', b.dataset.refkey === key));
  const pane = document.createElement('div');
  pane.className = 'line-ref-pane';
  pane.id = 'lineRefPane';
  pane.innerHTML =
    '<div class="ref-pane-h"><div class="ref-pane-l">' +
    '<button type="button" class="ref-icon-btn" id="refToggleFormBtn" style="display:none" onclick="toggleRefFormPane()"></button>' +
    '<div class="ref-pane-t">' + title + '</div></div>' +
    '<div class="ref-pane-acts">' +
    '<button type="button" class="ref-icon-btn" id="refExpandBtn" title="Expand" aria-label="Expand" onclick="toggleRefExpand()">' + ic('expand', 15) + '</button>' +
    '<button type="button" class="ref-icon-btn" title="Close reference" aria-label="Close reference" onclick="closeSideRef()">' + ic('x', 16) + '</button>' +
    '</div></div>' +
    '<div class="ref-pane-b">' +
    (showSearch ? '<div class="ref-search-row"><div class="fb-search"><span class="fb-ic">' + ic('search', 14) + '</span>' +
    '<input type="text" placeholder="Search in table…" aria-label="Search reference table" oninput="filterRefTableRows(this,\'sideRefTableBox\',\'sideRefCount\')"></div>' +
    '<span class="ref-count" id="sideRefCount"></span></div>' : '') +
    '<div id="sideRefTableBox">' + bodyHTML + '</div>' +
    '</div>';
  split.appendChild(pane);
  const sideInp = pane.querySelector('.ref-search-row input');
  if (sideInp) filterRefTableRows(sideInp, 'sideRefTableBox', 'sideRefCount');
  bindRefScrollAutoHide(pane);
  if (window.innerWidth <= 860 && pane.scrollIntoView) pane.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
function openLeadTimeRef() {
  const rows = [
    ['BSC', '4 Weeks'],
    ['BSC (AC3)', '5 weeks'],
    ['Laminar Flow', '4 Weeks'],
    ['Fumehood', '4 Weeks'],
    ['Ductless Fumehood', '4 Weeks'],
    ['Thermal Cycler', '2 Weeks'],
    ['CO2 Incubators', '4-6 Weeks upon PO receipt'],
    ['CO2 Incubators(-IVF, Trigas, Peltier, SS)', '6-7 Weeks upon PO Receipt'],
    ['CO2 Incubators(Trigas,-IVF, HHS)', '7-8 Weeks Upon PO Receipt'],
    ['ULTF', '6-7 Weeks upon PO Receipt']
  ].map(([m, t]) => '<tr><td style="font-weight:600;color:var(--fg)">' + esc(m) + '</td><td style="font-variant-numeric:tabular-nums">' + esc(t) + '</td></tr>').join('');
  const tbl = '<div class="ref-table-wrap"><table><thead><tr><th>MODEL</th><th>Production Lead Time</th></tr></thead><tbody>' +
    '<tr class="ref-grp-row"><td colspan="2">Scientific - Standard Models</td></tr>' +
    rows +
    '</tbody></table></div>';
  openSideRef('leadTime', 'Reference — Lead Time Calculation (Weeks)', tbl);
}
function versionFieldHTML() {
  return secCardHTML('Version',
    '<div class="field"><label>Version suffix <span class="req">*</span></label>' +
    '<div class="input-group"><span class="input-prefix">-</span><input class="input" id="f_version" value="A0" disabled></div>' +
    '<div class="hint">Fixed at A0 for new requests.</div></div>');
}
function openFieldCustomRef(typeId, fieldLabel) {
  const ser = seriesForType(typeId);
  const sf = ser && (ser.fields || []).find(f => !f.section && ((f.label || '').toLowerCase() === (fieldLabel || '').toLowerCase() || (f.type === 'category' && fieldLabel === 'Product Family Code')));
  if (!sf || !hasHtmlContent(sf.refHtml)) return;
  const html = '<div class="ref-table-wrap ref-custom-html">' + sf.refHtml + '</div>';
  openSideRef('fldRef:' + typeId + ':' + fieldLabel, 'Reference — ' + esc(fieldLabel), html, { showSearch: sf.refSearch !== false });
}
function openProductFamilyRef(typeId) {
  const ser = seriesForType(typeId);
  const pf = ser && (ser.fields || []).find(f => f.type === 'category');
  if (pf && hasHtmlContent(pf.refHtml)) {
    openSideRef('prodFam:' + typeId, 'Reference — Product Family Code', '<div class="ref-table-wrap ref-custom-html">' + pf.refHtml + '</div>', { showSearch: pf.refSearch !== false });
    return;
  }
  const pfRows = [
    ['201', 'AIRFLOW', ['BSC', 'DUCTLESS FUMEHOOD', 'FORMALIN VAPORIZER', 'VIVA STATION', 'DUCTED FUMEHOOD', 'LAMINAR FLOW', 'PCR CABINET', 'POWDER WEIGHING']],
    ['202', 'CCFIB', ['AIRSHOWER', 'PASSBOX', 'HARD CAPSULE', 'SOFTCAPSULE', 'MODULAR AIRLOCK', 'BIOPASS']],
    ['203', 'VENTILATION CONTAINMENT', ['VBE']],
    ['204', 'ISOLATORS', ['CBI', 'CPI', 'GPPI', 'HPI', 'ORABS', 'SCI', 'WDCI']],
    ['205', 'BIOPROCESSING', ['ASTERFLOW', 'BIOXCELL', 'CELCRADLE', 'MINITIDE', 'TIDECELL', 'TIDEXCELL']],
    ['206', 'COLD STORAGE', ['ULT FREEZER', 'LAB REFRIGERATOR', 'LAB FREEZER', 'LN2 TANK']],
    ['207', 'INCUBATION & SHAKERS', ['CO2 INCUBATOR', 'LAB INCUBATOR', 'LAB OVEN', 'SHAKER']],
    ['208', 'CENTRIFUGE & THERMAL', ['BENCHTOP CENTRIFUGE', 'MICROCENTRIFUGE', 'THERMAL CYCLER', 'CELL COUNTER']]
  ];
  const body = '<div class="ref-table-wrap"><table><thead><tr><th>Series</th><th>Product Family Code (Dimension)</th><th>Item Category Code</th></tr></thead><tbody>' +
    pfRows.map(([ser, fam, cats]) =>
      '<tr><td><span class="b-type b-rm">' + esc(ser) + '</span></td><td style="font-weight:600;color:var(--fg)">' + esc(fam) + '</td><td style="white-space:normal"><ul style="margin:0;padding-left:16px;line-height:1.65">' +
      cats.map(c => '<li>' + esc(c) + '</li>').join('') + '</ul></td></tr>'
    ).join('') +
    '</tbody></table></div>';
  openSideRef('prodFam:' + typeId, 'Reference — Product Family Code', body);
}
function openSeriesRef(typeId) {
  const ser = seriesForType(typeId);
  if (ser && hasHtmlContent(ser.seriesRefHtml)) {
    openSideRef('series:' + typeId, 'Reference — ' + esc(typeLabel(typeId)), '<div class="ref-table-wrap ref-custom-html">' + ser.seriesRefHtml + '</div>', { showSearch: !!ser.seriesRefSearch });
    return;
  }
  openSideRef('series:' + typeId, 'Reference — ' + esc(typeLabel(typeId)), bcHierTableHTML());
}
let _scrollFadeT = null;
function bindFormPaneScroll() {
  const pane = document.getElementById('lineFormPane');
  if (!pane || pane.dataset.sb) return;
  pane.dataset.sb = '1';
  pane.addEventListener('scroll', () => {
    pane.classList.add('is-scrolling');
    clearTimeout(_scrollFadeT);
    _scrollFadeT = setTimeout(() => pane.classList.remove('is-scrolling'), 800);
  }, { passive: true });
}
let _curLineVals = {};
function onSeriesCatChange(typeId, catVal) {
  const box = document.getElementById('lineDynFields');
  const btn = document.getElementById('lineSubmitBtn');
  if (!catVal) {
    if (box) box.innerHTML = '';
    if (btn) btn.disabled = true;
    closeSideRef();
    return;
  }
  const kind = seriesCatKind(typeId, catVal);
  if (box) { box.innerHTML = lineFieldHTML(typeId, _curLineVals, kind); if (typeof initSelects === 'function') initSelects(box); }
  if (btn) btn.disabled = false;
  for (const k in _curLineVals) setSel('f_' + k, _curLineVals[k]);
}
function openLineForm(typeId, idx) {
  const isEdit = idx !== null;
  const ex = isEdit ? reqLines[idx] : null;
  const v = isEdit ? Object.assign({ __title: ex.title }, ex.vals) : {};
  _curLineVals = v;
  _activeSideRefKey = null;
  const scats = seriesCatsFor(typeId), hasSeriesCats = scats.length > 0, hasVer = typeKind(typeId) === 'rm';
  const ser = seriesForType(typeId);
  const hasRef = groupHasCats(typeId) || !!(ser && hasHtmlContent(ser.seriesRefHtml));
  const curScat = isEdit ? (ex.seriesCat || '') : '';
  const refBtn = hasRef ? '<button type="button" class="btn btn-sm series-ref-btn" data-refkey="series:' + esc(typeId) + '" onclick="openSeriesRef(\'' + typeId + '\')">' + ic('book', 14) + ' Series reference</button>' : '';
  const body = hasSeriesCats
    ? secCardHTML('Item fields',
      '<div class="field"><label>Series category <span class="req">*</span></label>' +
      '<select class="select" id="f_seriesCat" onchange="onSeriesCatChange(\'' + typeId + '\',this.value)"><option value="">Select series category…</option>' +
      scats.map(c => '<option value="' + esc(c.id) + '"' + (curScat === c.id ? ' selected' : '') + '>' + esc(c.label) + '</option>').join('') +
      '</select><div class="hint">Pick a series category to see its fields.</div></div>',
      '', refBtn) +
    '<div id="lineDynFields">' + (curScat ? lineFieldHTML(typeId, v, seriesCatKind(typeId, curScat)) : '') + '</div>' +
    (hasVer ? versionFieldHTML() : '')
    : lineFieldHTML(typeId, v, null, refBtn);
  const dis = (hasSeriesCats && !curScat) ? ' disabled' : '';
  openModal('<div class="modal line-modal" id="lineFormModal"><div class="modal-head"><div class="mh-title"><span class="mh-ic">' + ic(isEdit ? 'pencil' : 'pluscircle', 18) + '</span><div class="mh-txt"><div class="mt">' + (isEdit ? 'Edit' : 'Add') + ' line</div><div class="ms">' + esc(typeLabel(typeId)) + '</div></div></div></div>' +
    '<div class="modal-body line-split-body" id="lineSplitBody"><div class="line-form-pane line-stack" id="lineFormPane">' + body + '</div></div>' +
    '<div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="button" class="btn btn-primary" id="lineSubmitBtn"' + dis + ' onclick="saveLine(\'' + typeId + '\',' + (isEdit ? idx : 'null') + ')">' + (isEdit ? 'Save changes' : 'Add Line') + '</button></div></div>');
  if (isEdit) { setSel('f_cat', ex.cat); for (const k in ex.vals) setSel('f_' + k, ex.vals[k]); }
  bindFormPaneScroll();
  const pane = document.getElementById('lineFormPane');
  if (pane) {
    pane.addEventListener('input', () => syncLineSubmitBtn(typeId));
    pane.addEventListener('change', () => syncLineSubmitBtn(typeId));
  }
  syncLineSubmitBtn(typeId);
}
function syncLineSubmitBtn(typeId) {
  const btn = document.getElementById('lineSubmitBtn'); if (!btn) return;
  const scEl = document.getElementById('f_seriesCat');
  if (scEl && !scEl.value) { btn.disabled = true; return; }
  const seriesCat = scEl ? scEl.value : '';
  const kind = seriesCat ? seriesCatKind(typeId, seriesCat) : typeKind(typeId), hasCats = groupHasCats(typeId);
  let missing = false;
  (FORM_FIELDS[kind] || []).forEach(sec => sec.fields.forEach(f => {
    if (missing || f.sub || !f.req) return;
    if (f.t === 'cat' && !hasCats) return;
    let v;
    if (f.t === 'cat') v = (document.getElementById('f_cat') || {}).value;
    else if (f.k === 'SKU description 1') v = (document.getElementById('f_title') || {}).value;
    else v = (document.getElementById('f_' + f.k) || {}).value;
    if (!v || !String(v).trim()) missing = true;
  }));
  btn.disabled = missing;
}
function setSel(id, val) { const el = document.getElementById(id); if (el && el.tagName === 'SELECT') { el.value = val; if (typeof syncSelect === 'function') syncSelect(el); } }
function saveLine(typeId, idx) {
  const scEl = document.getElementById('f_seriesCat');
  const seriesCat = scEl ? scEl.value : '';
  if (scEl && !seriesCat) { toast('Select a series category first', false); return; }
  const kind = seriesCat ? seriesCatKind(typeId, seriesCat) : typeKind(typeId), hasCats = groupHasCats(typeId);
  const missing = [];
  FORM_FIELDS[kind].forEach(sec => sec.fields.forEach(f => {
    if (f.sub || !f.req) return;
    if (f.t === 'cat' && !hasCats) return;
    let v;
    if (f.t === 'cat') v = (document.getElementById('f_cat') || {}).value;
    else if (f.k === 'SKU description 1') v = (document.getElementById('f_title') || {}).value;
    else v = (document.getElementById('f_' + f.k) || {}).value;
    if (!v || !String(v).trim()) missing.push(f.k);
  }));
  if (missing.length) { toast('Please fill in required fields (' + missing.length + '): ' + missing.slice(0, 3).join(', ') + (missing.length > 3 ? '…' : ''), false); return; }
  const title = document.getElementById('f_title').value.trim();
  const catEl = document.getElementById('f_cat'); const cat = catEl && catEl.value ? catEl.value : '—';
  const verEl = document.getElementById('f_version'); const version = verEl ? verEl.value : '';
  const vals = {};
  document.querySelectorAll('[id^="f_"]').forEach(el => { const k = el.id.slice(2); if (!['title', 'cat', 'seriesCat', 'version'].includes(k) && el.value) vals[k] = el.value; });
  const obj = { type: typeId, title: title.toUpperCase(), cat, temp: '—', code: '—', vals };
  if (seriesCat) { obj.seriesCat = seriesCat; obj.kind = kind; }
  if (version) obj.version = version;
  if (idx === null || idx === 'null') reqLines.push(obj); else reqLines[idx] = obj;
  activeTab = typeId; closeModal(); renderLinesArea();
  toast(idx === null || idx === 'null' ? 'Item line added' : 'Item line updated');
}
