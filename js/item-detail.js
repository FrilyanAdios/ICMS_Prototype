/* Line forms (shared) */
function fieldHTML(f, v, cats) {
  const val = esc(f.fixed !== undefined ? f.fixed : (v[f.k] || ''));
  const reqMark = f.req ? ' <span class="req">*</span>' : '';
  const mx = f.max ? ' maxlength="' + f.max + '"' : '';
  const dis = f.fixed !== undefined ? ' disabled' : '';
  let inner;
  if (f.t === 'cat') { inner = '<select class="select" id="f_cat"><option value="">Select…</option>' + (cats || []).map(c => '<option value="' + esc(c.code) + '">' + esc(c.code + ' - ' + (c.name || c.desc)) + '</option>').join('') + '</select>'; }
  else if (f.k === 'SKU description 1') { inner = '<input class="input" id="f_title"' + mx + ' value="' + esc(v.__title || '') + '" placeholder="' + (f.ph || '') + '">'; }
  else if (f.t === 'sel') { inner = '<select class="select" id="f_' + f.k + '"' + dis + '>' + (f.fixed !== undefined ? '' : '<option value="">Select…</option>') + f.opts.map(o => '<option' + (f.fixed === o ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select>'; }
  else if (f.t === 'area') { inner = '<textarea class="input" id="f_' + f.k + '" placeholder="' + (f.ph || '') + '">' + val + '</textarea>'; }
  else { inner = '<input class="input" ' + (f.t === 'number' ? 'type="number" ' : '') + 'id="f_' + f.k + '"' + mx + ' value="' + val + '" placeholder="' + (f.ph || '') + '"' + dis + '>'; }
  const refBtn = f.refBtn === 'leadTime' ? '<button type="button" class="btn btn-sm inline-ref-btn" data-refkey="leadTime" onclick="openLeadTimeRef()">' + ic('book', 13) + ' See Reference</button>' : '';
  const labelHtml = refBtn ? '<div class="field-head"><label>' + f.k + reqMark + '</label>' + refBtn + '</div>' : '<label>' + f.k + reqMark + '</label>';
  return '<div class="field">' + labelHtml + inner + (f.desc ? '<div class="fld-desc">' + esc(f.desc) + '</div>' : '') + '</div>';
}
function secCardHTML(title, bodyHTML, desc, actions) {
  return '<div class="fsec"><div class="fsec-h"><div class="fsec-head-txt"><div class="fsec-t">' + esc(title) + '</div>' +
    (desc ? '<div class="fsec-desc">' + esc(desc) + '</div>' : '') + '</div>' +
    (actions ? '<div class="fsec-acts">' + actions + '</div>' : '') +
    '</div><div class="fsec-b">' + bodyHTML + '</div></div>';
}

function lineFieldHTML(typeId, v, kindOverride, firstActs) {
  v = v || {}; const kind = kindOverride || typeKind(typeId), cats = typeCatObjs(typeId), hasCats = groupHasCats(typeId);
  let h = '', isFirst = true;
  FORM_FIELDS[kind].forEach(sec => {
    const fs = sec.fields.filter(f => f.sub || !(f.t === 'cat' && !hasCats));
    if (!fs.some(f => !f.sub)) return;
    let inner = '';
    fs.forEach(f => {
      if (f.sub) {
        inner += '<div class="line-subsec">' + esc(f.sub) + '</div>' + (f.desc ? '<div class="sec-desc">' + esc(f.desc) + '</div>' : '');
      } else {
        inner += fieldHTML(f, v, cats);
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
let _activeSideRefTitle = '', _activeSideRefBody = '';
function toggleRefExpand() {
  if (typeof openModal2 !== 'function' || !_activeSideRefBody) return;
  openModal2(
    '<div class="modal wide" style="max-width:1080px;width:92vw">' +
    '<div class="modal-head"><div style="display:flex;align-items:center;gap:10px">' +
    '<span style="width:32px;height:32px;border-radius:var(--radius-control);background:var(--primary-50);color:var(--primary);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0">' + ic('book', 16) + '</span>' +
    '<div><div class="mt">' + _activeSideRefTitle + '</div><div class="ms">Full reference table — your item form stays open underneath.</div></div></div>' +
    '<button type="button" class="x-btn" onclick="closeModal2()" aria-label="Close reference">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body" style="max-height:72vh;overflow-y:auto;display:flex;flex-direction:column;gap:12px">' +
    '<div class="fb-search" style="max-width:340px"><span class="fb-ic">' + ic('search', 15) + '</span>' +
    '<input type="text" placeholder="Search reference table…" aria-label="Search reference table" oninput="filterFullRefRows(this)"></div>' +
    '<div id="fullRefTableBox">' + _activeSideRefBody + '</div>' +
    '</div>' +
    '<div class="modal-foot"><button type="button" class="btn" onclick="closeModal2()">Back to split view</button><button type="button" class="btn btn-primary" onclick="closeModal2()">Close</button></div>' +
    '</div>'
  );
}
function filterFullRefRows(inp) {
  const q = inp.value.trim().toLowerCase();
  const box = document.getElementById('fullRefTableBox'); if (!box) return;
  box.querySelectorAll('tbody tr').forEach(tr => {
    tr.style.display = (!q || tr.textContent.toLowerCase().includes(q)) ? '' : 'none';
  });
}
function openSideRef(key, title, bodyHTML) {
  const modal = document.getElementById('lineFormModal');
  const split = document.getElementById('lineSplitBody');
  if (!modal || !split) return;
  if (_activeSideRefKey === key && document.getElementById('lineRefPane')) {
    closeSideRef();
    return;
  }
  const prevPane = document.getElementById('lineRefPane');
  if (prevPane) prevPane.remove();
  _activeSideRefKey = key;
  _activeSideRefTitle = title;
  _activeSideRefBody = bodyHTML;
  modal.classList.add('has-ref');
  document.querySelectorAll('[data-refkey]').forEach(b => b.classList.toggle('on', b.dataset.refkey === key));
  const pane = document.createElement('div');
  pane.className = 'line-ref-pane';
  pane.id = 'lineRefPane';
  pane.innerHTML =
    '<div class="ref-pane-h"><div class="ref-pane-t">' + title + '</div>' +
    '<div class="ref-pane-acts">' +
    '<button type="button" class="ref-icon-btn" id="refExpandBtn" title="Open full reference modal" aria-label="Open full reference modal" onclick="toggleRefExpand()">' + ic('expand', 15) + '</button>' +
    '<button type="button" class="ref-icon-btn" title="Close reference" aria-label="Close reference" onclick="closeSideRef()">' + ic('x', 16) + '</button>' +
    '</div></div>' +
    '<div class="ref-pane-b">' + bodyHTML + '</div>';
  split.appendChild(pane);
  if (window.innerWidth <= 860 && pane.scrollIntoView) pane.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
function openLeadTimeRef() {
  const tbl = '<div class="ref-table-wrap"><table><thead><tr><th>Supply Source</th><th>Typical Lead Time</th><th>Notes</th></tr></thead><tbody>' +
    '<tr><td>Local supplier</td><td>1 – 2 weeks</td><td class="t-sub">Standard stocked raw materials</td></tr>' +
    '<tr><td>Regional / Sea freight</td><td>4 – 6 weeks</td><td class="t-sub">Imported standard components</td></tr>' +
    '<tr><td>Air / Custom OEM</td><td>6 – 10 weeks</td><td class="t-sub">Custom specification or overseas OEM</td></tr>' +
    '</tbody></table></div>';
  openSideRef('leadTime', 'Reference — Lead Time Calculation (Weeks)', tbl);
}
function versionFieldHTML() {
  return secCardHTML('Version',
    '<div class="field"><label>Version suffix <span class="req">*</span></label>' +
    '<div class="input-group"><span class="input-prefix">-</span><input class="input" id="f_version" value="A0" disabled></div>' +
    '<div class="hint">Fixed at A0 for new requests.</div></div>');
}
function openSeriesRef(typeId) {
  const cats = typeCatObjs(typeId);
  const rows = cats.map(c => '<tr><td class="mono">' + esc(c.code) + '</td><td>' + esc(c.name || '—') + '</td><td>' + esc(c.desc || '—') + '</td><td>' + esc(c.entity || '—') + '</td></tr>').join('');
  const body = cats.length ? '<div class="ref-table-wrap"><table><thead><tr><th>Code</th><th>Label</th><th>Description</th><th>Entity</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
    : '<div class="empty">No category codes configured for this series.</div>';
  openSideRef('series:' + typeId, 'Reference — ' + esc(typeShort(typeId)), body);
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
  const scats = seriesCatsFor(typeId), hasSeriesCats = scats.length > 0, hasVer = typeKind(typeId) === 'rm', hasRef = groupHasCats(typeId);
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
