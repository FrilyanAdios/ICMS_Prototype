/* Series tab + form field editor + Rich Text Reference Editor (aligned with staging) */
let scSite = 'Bintan';
let scMenuOpen = null;
let scOpenSeriesId = null;

function scSiteObj() {
  return (typeof SITES !== 'undefined' && SITES.find(s => s.name === scSite)) || { id: 'bintan', name: scSite };
}

function scDefaultProdFamRef() {
  return '<table><thead><tr><th>Series</th><th>Product Family Code (Dimension)</th><th>Item Category Code</th></tr></thead><tbody>' +
    '<tr><td>201</td><td>AIRFLOW</td><td><ul><li>BSC</li><li>DUCTLESS FUMEHOOD</li><li>FORMALIN VAPORIZER</li><li>VIVA STATION</li><li>DUCTED FUMEHOOD</li><li>LAMINAR FLOW</li><li>PCR CABINET</li><li>POWDER WEIGHING</li></ul></td></tr>' +
    '<tr><td>202</td><td>CCFIB</td><td><ul><li>AIRSHOWER</li><li>PASSBOX</li><li>HARD CAPSULE</li><li>SOFTCAPSULE</li><li>MODULAR AIRLOCK</li><li>BIOPASS</li></ul></td></tr>' +
    '<tr><td>203</td><td>VENTILATION CONTAINMENT</td><td><ul><li>VBE</li></ul></td></tr>' +
    '<tr><td>206</td><td>ISOLATION CONTAINMENT</td><td><ul><li>ISOLATORS</li></ul></td></tr>' +
    '</tbody></table>';
}

function scSiteCardHTML(hintHtml) {
  const siteOpts = (typeof SITES !== 'undefined' ? SITES : [{ name: 'Bintan' }, { name: 'Taicang' }, { name: 'EMT' }])
    .map(s => '<option value="' + esc(s.name) + '"' + (s.name === scSite ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('');
  return block('Site', 'mappin',
    '<div class="sc-site-inline">' +
    '<div class="sc-site-ctrl"><select class="select" id="scSiteSel" aria-label="Site" onchange="scSite=this.value;scMenuOpen=null;renderCategories()">' + siteOpts + '</select></div>' +
    '<span class="sc-site-hint">' + (hintHtml || ('Showing the series used at <b>' + esc(scSite) + '</b> and how their forms look there.')) + '</span>' +
    '</div>');
}

function seriesView() {
  if (scOpenSeriesId === null && SERIES.length) scOpenSeriesId = SERIES[0].id;
  if (scOpenSeriesId && !SERIES.some(s => s.id === scOpenSeriesId)) scOpenSeriesId = SERIES.length ? SERIES[0].id : '';

  const topSiteCard = scSiteCardHTML('Showing the series used at <b>' + esc(scSite) + '</b> and how their forms look there.');

  const cards = SERIES.map(s => {
    const ff = s.fields.filter(f => !f.section);
    const hasPF = !!s.itemCats || ff.some(f => f.type === 'category');
    const isOpen = scOpenSeriesId === s.id;
    const menuOpen = scMenuOpen === s.id;
    const chipHtml = ff.slice(0, 8).map(f => {
      const isCat = f.type === 'category';
      return '<span class="chip' + (isCat ? ' sc-chip-cat' : '') + '">' + esc(f.label) + (f.req || isCat ? '<span class="star">*</span>' : '') + '</span>';
    }).join('') + (ff.length > 8 ? '<span class="chip sc-chip-more">+' + (ff.length - 8) + ' more</span>' : '');

    return '<div class="series-card sc-card' + (isOpen ? ' is-open' : '') + '" data-sid="' + esc(s.id) + '">' +
      '<div class="series-top sc-card-toggle" role="button" tabindex="0" aria-expanded="' + isOpen + '" onclick="toggleSeriesCard(\'' + s.id + '\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();toggleSeriesCard(\'' + s.id + '\');}">' +
      '<div class="sc-card-head">' +
      '<span class="sc-ic-tile">' + ic('layers', 15) + '</span>' +
      '<div class="sc-card-info">' +
      '<div class="sc-title-row">' +
      '<span class="series-name">' + esc(s.name) + '</span>' +
      '<span class="series-meta">Prefix <b>' + esc(s.prefix) + '*</b> · ' + ff.length + ' form fields</span>' +
      '</div>' +
      '<div class="sc-pills">' +
      '<span class="badge ' + (hasPF ? 'b-issued' : 'b-draft') + '">' + ic(hasPF ? 'checkc' : 'x', 11) + ' Product Family ' + (hasPF ? 'on' : 'off') + '</span>' +
      '<span class="badge ' + (s.approval ? 'b-wait' : 'b-approved') + '">' + ic(s.approval ? 'clock' : 'checkc', 11) + ' Approval ' + (s.approval ? 'on' : 'auto') + '</span>' +
      '<span class="badge ' + (s.editor ? 'sc-ed-on' : 'b-draft') + '">' + ic('pencil', 11) + ' Editor ' + (s.editor ? 'on' : 'off') + '</span>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '<div class="cat-acts sc-card-acts" data-sacts="' + esc(s.id) + '" style="position:relative" onclick="event.stopPropagation()" onkeydown="event.stopPropagation()">' +
      '<button type="button" class="btn btn-sm" onclick="closeSeriesMenus();openSeriesForm(\'' + s.id + '\')">' + ic('pencil', 14) + ' Edit series</button>' +
      '<button type="button" class="icon-btn" title="More actions" aria-label="More actions" onclick="toggleSeriesMenu(\'' + s.id + '\')">' + ic('dots', 16) + '</button>' +
      '<span class="sc-chev-btn" aria-hidden="true" onclick="toggleSeriesCard(\'' + s.id + '\')">' + ic(isOpen ? 'chevup' : 'chev', 16) + '</span>' +
      (menuOpen ? scCardMenuHTML(s.id) : '') +
      '</div>' +
      '</div>' +
      (isOpen ? '<div class="sc-forms-box">' +
        '<div class="sc-forms-lbl">Forms in this series</div>' +
        '<div class="chips">' + chipHtml + '</div>' +
        '</div>' : '') +
      '</div>';
  }).join('');

  return topSiteCard + block('Series &amp; request forms', 'layers', cards, {
    bodyCls: 'sc-series-body',
    sub: 'Each series defines the form fields used when requesting its categories.'
  });
}

function scCardMenuHTML(id) {
  return '<div class="sc-menu" onclick="event.stopPropagation()">' +
    '<button type="button" onclick="closeSeriesMenus();openSeriesRefModal(\'' + id + '\')">' + ic('book', 14) + ' Series reference</button>' +
    '<button type="button" onclick="closeSeriesMenus();duplicateSeries(\'' + id + '\')">' + ic('copy', 14) + ' Duplicate series</button>' +
    '<button type="button" class="danger" onclick="closeSeriesMenus();deleteSeries(\'' + id + '\')">' + ic('trash', 14) + ' Delete series</button>' +
    '</div>';
}

function closeSeriesMenus() {
  scMenuOpen = null;
  document.querySelectorAll('.sc-card-acts .sc-menu').forEach(m => m.remove());
}

function toggleSeriesMenu(id) {
  const wasOpen = scMenuOpen === id;
  closeSeriesMenus();
  if (wasOpen) return;
  scMenuOpen = id;
  const acts = document.querySelector('.sc-card-acts[data-sacts="' + id + '"]');
  if (acts) acts.insertAdjacentHTML('beforeend', scCardMenuHTML(id));
}

function toggleSeriesCard(id) {
  closeSeriesMenus();
  const prevId = scOpenSeriesId;
  scOpenSeriesId = (scOpenSeriesId === id) ? '' : id;
  const updateCard = (sid, open) => {
    const card = document.querySelector('.series-card[data-sid="' + sid + '"]');
    if (!card) return;
    card.classList.toggle('is-open', open);
    const top = card.querySelector('.sc-card-toggle');
    if (top) top.setAttribute('aria-expanded', open ? 'true' : 'false');
    const chev = card.querySelector('.sc-chev-btn');
    if (chev) chev.innerHTML = ic(open ? 'chevup' : 'chev', 16);
    const oldBox = card.querySelector('.sc-forms-box');
    if (!open && oldBox) oldBox.remove();
    if (open && !oldBox) {
      const s = SERIES.find(x => x.id === sid);
      if (!s) return;
      const ff = s.fields.filter(f => !f.section);
      const chipHtml = ff.slice(0, 8).map(f => {
        const isCat = f.type === 'category';
        return '<span class="chip' + (isCat ? ' sc-chip-cat' : '') + '">' + esc(f.label) + (f.req || isCat ? '<span class="star">*</span>' : '') + '</span>';
      }).join('') + (ff.length > 8 ? '<span class="chip sc-chip-more">+' + (ff.length - 8) + ' more</span>' : '');
      card.insertAdjacentHTML('beforeend', '<div class="sc-forms-box"><div class="sc-forms-lbl">Forms in this series</div><div class="chips">' + chipHtml + '</div></div>');
    }
  };
  if (prevId && prevId !== id) updateCard(prevId, false);
  updateCard(id, scOpenSeriesId === id);
}

document.addEventListener('click', () => {
  if (scMenuOpen) closeSeriesMenus();
  if (efFieldMenu !== null) { efFieldMenu = null; renderFieldEditor(); }
});

let scExpSite = '';
let scExpDropOpen = false;
let scExpSel = new Set();

function exportSeriesFields() {
  scExpSite = '';
  scExpDropOpen = false;
  scExpSel = new Set(SERIES.map(s => s.id));
  openModal('<div class="modal sc-exp-dlg">' +
    '<div class="modal-head">' + mhIc('download') +
      '<div class="mh-txt"><div class="mt">Export fields</div><div class="ms">Download series form fields as an Excel workbook</div></div>' +
      '<button type="button" class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button>' +
    '</div>' +
    '<div class="modal-body" id="scExpBody"></div>' +
    '<div class="modal-foot" id="scExpFoot"></div>' +
    '</div>');
  renderExportFieldsModal();
}

function toggleExportSiteDrop() {
  scExpDropOpen = !scExpDropOpen;
  renderExportFieldsModal();
}

function pickExportSite(name) {
  scExpSite = name;
  scExpDropOpen = false;
  if (scExpSite && !scExpSel.size) scExpSel = new Set(SERIES.map(s => s.id));
  renderExportFieldsModal();
}

function renderExportFieldsModal() {
  const bodyEl = document.getElementById('scExpBody');
  const footEl = document.getElementById('scExpFoot');
  if (!bodyEl || !footEl) return;

  const sites = typeof SITES !== 'undefined' ? SITES : [{ name: 'Bintan' }, { name: 'Taicang' }, { name: 'EMT' }];
  const hasSite = !!scExpSite;
  const picked = hasSite ? SERIES.filter(s => scExpSel.has(s.id)) : [];
  const totalFields = picked.reduce((n, s) => n + s.fields.filter(f => !f.section).length, 0);
  const allChecked = SERIES.length > 0 && picked.length === SERIES.length;

  const customChk = on => '<span class="sc-chk' + (on ? ' on' : '') + '" aria-hidden="true">' + (on ? ic('check', 12) : '') + '</span>';

  const siteDrop = '<div class="sc-exp-dd' + (scExpDropOpen ? ' open' : '') + '">' +
    '<button type="button" class="sc-exp-dd-btn' + (hasSite ? ' has-val' : '') + '" aria-expanded="' + scExpDropOpen + '" onclick="toggleExportSiteDrop()">' +
      '<span>' + (hasSite ? esc(scExpSite) : 'Select a site...') + '</span>' +
      ic('chev', 15) +
    '</button>' +
    (scExpDropOpen ? '<div class="sc-exp-dd-menu" role="listbox">' +
      sites.map(s => {
        const on = s.name === scExpSite;
        return '<button type="button" role="option" aria-selected="' + on + '" class="sc-exp-dd-opt' + (on ? ' on' : '') + '" onclick="pickExportSite(\'' + esc(s.name) + '\')">' +
          '<span>' + esc(s.name) + '</span>' +
          (on ? ic('check', 14) : '') +
          '</button>';
      }).join('') +
    '</div>' : '') +
    '</div>';

  const seriesSection = hasSite ? '<div class="sc-exp-sec">' +
    '<div class="sc-exp-sh">' +
      '<span>Series</span>' +
      '<label class="sc-exp-all"><input type="checkbox"' + (allChecked ? ' checked' : '') + ' onchange="toggleExportAllSeries(this.checked)">' + customChk(allChecked) + '<span>Select all</span></label>' +
    '</div>' +
    '<div class="sc-exp-list">' +
      SERIES.map(s => {
        const cnt = s.fields.filter(f => !f.section).length;
        const on = scExpSel.has(s.id);
        return '<label class="sc-exp-row' + (on ? ' is-on' : '') + '">' +
          '<input type="checkbox"' + (on ? ' checked' : '') + ' onchange="toggleExportSeries(\'' + esc(s.id) + '\',this.checked)">' +
          customChk(on) +
          '<span class="sc-exp-name"><b>' + esc(s.prefix) + '</b> — ' + esc(s.name) + '</span>' +
          '<span class="sc-exp-cnt">' + cnt + ' field' + (cnt === 1 ? '' : 's') + '</span>' +
          '</label>';
      }).join('') +
    '</div>' +
    '</div>' : '';

  bodyEl.innerHTML =
    '<div class="banner">' + ic('info', 16) + '<div>Downloads one Excel file with a tab per series, listing every field under its section and sub section, with dropdown values as shown at the chosen site.</div></div>' +
    '<div class="field"><label>Site</label>' + siteDrop +
    '<div class="hint">Fields switched off for a site are left out of its export.</div></div>' +
    seriesSection;

  const footInfo = (hasSite && picked.length)
    ? picked.length + ' series · ' + totalFields + ' fields · 1 file, ' + picked.length + ' tab' + (picked.length === 1 ? '' : 's')
    : 'Nothing selected';

  footEl.innerHTML =
    '<span class="sc-exp-foot-info">' + footInfo + '</span>' +
    '<div class="sp"></div>' +
    '<button type="button" class="btn" onclick="closeModal()">Cancel</button>' +
    '<button type="button" class="btn btn-primary"' + (hasSite && picked.length ? '' : ' disabled') + ' onclick="confirmExportSeriesFields()">' + ic('table', 15) + ' Export</button>';
}

function toggleExportAllSeries(on) {
  scExpSel = on ? new Set(SERIES.map(s => s.id)) : new Set();
  renderExportFieldsModal();
}

function toggleExportSeries(id, on) {
  if (on) scExpSel.add(id); else scExpSel.delete(id);
  renderExportFieldsModal();
}

function confirmExportSeriesFields() {
  if (!scExpSite || !scExpSel.size) return;
  const picked = SERIES.filter(s => scExpSel.has(s.id));
  const totalFields = picked.reduce((n, s) => n + s.fields.filter(f => !f.section).length, 0);
  closeModal();
  toast('Exported ' + scExpSite.replace(/\s+/g, '_') + '_fields.xlsx (' + picked.length + ' series, ' + totalFields + ' fields)', true);
}

function duplicateSeries(id) {
  const s = SERIES.find(x => x.id === id); if (!s) return;
  const copy = JSON.parse(JSON.stringify(s));
  copy.id = 's' + Date.now();
  copy.name = s.name + ' (Copy)';
  copy.group = copy.name;
  if (typeof GROUP_SHORT !== 'undefined') GROUP_SHORT[copy.group] = copy.prefix + ' Series';
  if (typeof GROUP_LABEL !== 'undefined') GROUP_LABEL[copy.group] = copy.prefix + ' Series — ' + copy.name;
  SERIES.push(copy);
  if (typeof seedFlow === 'function') seedFlow();
  persistSeries();
  renderCategories();
  toast('Series duplicated', true);
}

let efFields = [], efCats = [], efProdFam = true, efActive = null, efRefIdx = null, efRefExpanded = false, efRefHideForm = false, efFieldMenu = null, efOpen = null, efName = '', efPrefix = '', scFocusFieldIdx = null, efSnapshot = null;

function scSeriesStateJson() {
  return JSON.stringify({
    name: efName,
    prefix: efPrefix,
    prodFam: efProdFam,
    cats: efCats,
    fields: efFields
  });
}

function scHasChanges() {
  if (!efSnapshot) return !!(efPrefix.trim() && efName.trim());
  return scSeriesStateJson() !== efSnapshot;
}

function syncSeriesSaveBtn() {
  const btn = document.getElementById('sf_saveBtn');
  if (btn) btn.disabled = !scHasChanges();
}

function defaultFields() {
  return [
    { label: 'Product Family Code', type: 'category', req: true, refHtml: '' },
    { label: 'SKU description 1', type: 'text', req: true, maxLen: '', desc: '' }
  ];
}

function openSeriesForm(id) {
  const isEdit = !!id, s = isEdit ? SERIES.find(x => x.id === id) : null;
  efFields = isEdit ? JSON.parse(JSON.stringify(s.fields)) : [];
  efCats = isEdit && s.seriesCats ? s.seriesCats.slice() : [];
  efProdFam = isEdit ? (!!s.itemCats || efFields.some(f => f.type === 'category')) : false;
  efName = isEdit ? (s.name || '') : '';
  efPrefix = isEdit ? (s.prefix || '') : '';
  efActive = null;
  efRefIdx = null;
  efRefExpanded = false;
  efRefHideForm = false;
  efFieldMenu = null;
  efOpen = null;
  efSnapshot = isEdit ? scSeriesStateJson() : null;
  renderSeriesModal(id);
}

function renderSeriesModal(id) {
  const prevScroller = document.querySelector('.sc-split .sc-left') || document.querySelector('.sc-modal-body');
  const prevScroll = prevScroller ? prevScroller.scrollTop : 0;
  const isEdit = !!id, s = isEdit ? SERIES.find(x => x.id === id) : null;
  const prevName = efName;
  const prevPrefix = efPrefix;
  const hasRef = efRefIdx !== null && efFields[efRefIdx];
  const refField = hasRef ? efFields[efRefIdx] : null;
  const modalCls = hasRef ? (efRefExpanded ? 'modal sc-modal-full' : 'modal sc-modal-split') : 'modal wide sc-modal-std';

  const detailsBody = '<div class="sc-form-grid">' +
    '<div class="field"><label>Series Number <span class="req">*</span></label><input class="input" id="sf_prefix" value="' + esc(prevPrefix) + '" placeholder="e.g. 3" oninput="efPrefix=this.value;syncSeriesSaveBtn()"><div class="hint">Single digit 1–9 (first digit of item code).</div></div>' +
    '<div class="field"><label>Name' + (isEdit ? '' : ' <span class="req">*</span>') + '</label><input class="input" id="sf_name" value="' + esc(prevName) + '" placeholder="e.g. Raw Materials..." oninput="efName=this.value;syncSeriesSaveBtn()"><div class="hint">' + (isEdit ? 'Blank uses default name.' : 'Shown in Request form.') + '</div></div>' +
    '</div>';

  const moduleBody = '<label class="sc-mod-row"><input type="checkbox" id="sf_itemcats"' + (efProdFam ? ' checked' : '') + ' onchange="toggleEfProdFam(this.checked)"><span><b>Product Family</b><small>Adds a "Product Family Code" field to the request form</small></span></label>';

  const catsBody = (efCats.length ? '<div class="sc-cats-list">' + efCats.map((c, ci) => '<div class="sc-cat-item"><input class="input" value="' + esc(c) + '" placeholder="Category name…" oninput="efCats[' + ci + ']=this.value;syncSeriesSaveBtn()"><button type="button" class="icon-btn danger" onclick="efCats.splice(' + ci + ',1);renderSeriesModal(' + (isEdit ? '\'' + id + '\'' : 'null') + ')">' + ic('x', 14) + '</button></div>').join('') + '</div>' : '') +
    '<button type="button" class="sc-link-btn" onclick="efCats.push(\'\');renderSeriesModal(' + (isEdit ? '\'' + id + '\'' : 'null') + ')">' + ic('plus', 14) + ' Add series category</button>';

  const fieldsBody = '<div id="fieldList"></div>' +
    '<div class="sc-add-row">' +
    '<button type="button" class="add-line" onclick="addField()">' + ic('plus', 15) + ' Add Field</button>' +
    '<button type="button" class="add-line" onclick="addSection()">' + ic('layers', 15) + ' Add Section</button>' +
    '<button type="button" class="add-line" onclick="addSubSection()">' + ic('list', 15) + ' Add Sub Section</button>' +
    '</div>';

  const leftPane = '<div class="sc-left">' +
    secCardHTML('Series details', detailsBody) +
    secCardHTML('Module integration', moduleBody, 'Approval and Editor are configured per series in Admin → User Management → Approval setup.') +
    secCardHTML('Series categories', catsBody, 'The requestor picks one per line. With none at ' + scSite + ', its fields follow Hint & wording there.',
      '<button type="button" class="btn btn-sm" ' + (efCats.length ? 'onclick="toast(\'Per-category fields configured\', \'info\')"' : 'disabled') + '>Set fields per category</button>') +
    secCardHTML('Form fields (' + efFields.filter(f => !f.section).length + ')', fieldsBody, '',
      '<button type="button" class="btn btn-sm" onclick="toast(\'Drag fields with the grip handle to arrange for ' + esc(scSite) + '\', \'info\')">' + ic('list', 14) + ' Arrange for ' + esc(scSite) + '</button>') +
    '</div>';

  const splitHandle = '<button type="button" class="sc-split-handle" title="' + (efRefHideForm ? 'Show form' : 'Hide form') + '" aria-label="' + (efRefHideForm ? 'Show form' : 'Hide form') + '" onclick="efRefHideForm=!efRefHideForm;syncRichRefToField();renderSeriesModal(' + (isEdit ? '\'' + id + '\'' : 'null') + ')">' + ic(efRefHideForm ? 'chevright' : 'chevleft', 13) + '</button>';

  const rightPane = hasRef ? '<div class="sc-right">' + splitHandle +
    '<div class="sc-ref-head"><div class="sc-ref-l">' +
    '<div><b>Reference: ' + esc(refField.label || 'Field') + '</b><div class="t-sub">Shown to requestors via an info icon next to this field.</div></div></div>' +
    '<div class="sc-ref-acts">' +
    '<button type="button" class="icon-btn danger" title="Clear reference" onclick="clearFieldRef()">' + ic('trash', 15) + '</button>' +
    '<button type="button" class="icon-btn" title="' + (efRefExpanded ? 'Restore split' : 'Expand') + '" onclick="efRefExpanded=!efRefExpanded;if(!efRefExpanded)efRefHideForm=false;syncRichRefToField();renderSeriesModal(' + (isEdit ? '\'' + id + '\'' : 'null') + ')">' + ic(efRefExpanded ? 'shrink' : 'expand', 15) + '</button>' +
    '<button type="button" class="btn btn-sm" title="Close reference" onclick="syncRichRefToField();scFocusFieldIdx=efRefIdx;efActive=efRefIdx;efRefIdx=null;efRefExpanded=false;efRefHideForm=false;renderSeriesModal(' + (isEdit ? '\'' + id + '\'' : 'null') + ')">Close</button>' +
    '</div></div>' +
    richEditorHTML('scFieldRefEd', refField.refHtml || (isEdit && refField.type === 'category' ? scDefaultProdFamRef() : ''), {
      searchEnabled: refField.refSearch !== undefined ? !!refField.refSearch : (isEdit && refField.type === 'category'),
      onToggleSearch: 'toggleFieldRefSearch(this.checked,' + (isEdit ? '\'' + id + '\'' : 'null') + ')'
    }) +
    '</div>' : '';

  openModal('<div class="' + modalCls + '"><div class="modal-head">' + mhIc(isEdit ? 'layers' : 'plus') + '<div class="mh-txt"><div class="mt">' + (isEdit ? 'Edit series' : 'Add series') + '</div><div class="ms">' + esc(scSite) + ' — Changes here apply to this site only.</div></div><button type="button" class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body sc-modal-body">' +
    (hasRef ? '<div class="sc-split' + (efRefExpanded ? ' is-wide' : '') + (efRefHideForm ? ' is-full' : '') + '">' + (efRefHideForm ? '' : leftPane) + rightPane + '</div>' : leftPane) +
    '</div>' +
    '<div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="button" class="btn btn-primary" id="sf_saveBtn"' + (!scHasChanges() ? ' disabled' : '') + ' onclick="saveSeries(' + (isEdit ? '\'' + id + '\'' : 'null') + ')">' + (isEdit ? 'Save Changes' : 'Add Series') + '</button></div></div>');
  renderFieldEditor(id);
  const scroller = document.querySelector('.sc-split .sc-left') || document.querySelector('.sc-modal-body');
  if (scroller && prevScroll) scroller.scrollTop = prevScroll;
  if (scFocusFieldIdx !== null) {
    const targetCard = document.querySelector('.sc-fcard[data-fi="' + scFocusFieldIdx + '"]');
    scFocusFieldIdx = null;
    if (targetCard) {
      requestAnimationFrame(() => {
        targetCard.scrollIntoView({ block: 'center', behavior: 'smooth' });
      });
    }
  }
  const mb = document.querySelector('.sc-modal-body');
  const lp = document.querySelector('.sc-split .sc-left');
  const collapseActive = () => {
    if (efActive !== null || efFieldMenu !== null) {
      efActive = null;
      efFieldMenu = null;
      renderFieldEditor(id);
    }
  };
  if (mb) {
    mb.onclick = e => {
      if (!e.target.closest('.sc-fcard, .sc-float-acts, .sc-field-menu')) collapseActive();
    };
    mb.addEventListener('scroll', collapseActive, { passive: true });
  }
  if (lp) lp.addEventListener('scroll', collapseActive, { passive: true });
  const refEd = document.getElementById('scFieldRefEd');
  if (refEd) refEd.addEventListener('input', () => { syncRichRefToField(); syncSeriesSaveBtn(); });
  syncSeriesSaveBtn();
}

function toggleEfProdFam(on) {
  efProdFam = on;
  const idx = efFields.findIndex(f => f.type === 'category');
  if (on && idx < 0) efFields.unshift({ label: 'Product Family Code', type: 'category', req: true, refHtml: '' });
  if (!on && idx >= 0) {
    efFields.splice(idx, 1);
    if (efRefIdx === idx) efRefIdx = null;
  }
  renderFieldEditor();
}

function toggleFieldRefSearch(on, id) {
  syncRichRefToField();
  if (efRefIdx !== null && efFields[efRefIdx]) efFields[efRefIdx].refSearch = !!on;
  renderSeriesModal(id);
}

function toggleSeriesRefSearch(on, id) {
  const s = SERIES.find(x => x.id === id);
  const ed = document.getElementById('scSeriesRefEd');
  if (s && ed) s.seriesRefHtml = scCleanRteHtml(ed);
  if (s) s.seriesRefSearch = !!on;
  openSeriesRefModal(id);
}

function richEditorHTML(edId, html, opts) {
  const o = opts || {};
  const hasToggle = typeof o.onToggleSearch === 'string';
  const showSearch = !!o.searchEnabled;
  return '<div class="sc-rte" onclick="scCloseRtePops(event)">' +
    '<div class="sc-rte-bar">' +
    '<button type="button" class="sc-rte-btn" title="Undo" onclick="scRteCmd(\'' + edId + '\',\'undo\')">' + ic('undo', 14) + '</button>' +
    '<button type="button" class="sc-rte-btn" title="Redo" onclick="scRteCmd(\'' + edId + '\',\'redo\')">' + ic('redo', 14) + '</button>' +
    '<span class="sc-rte-sep"></span>' +
    '<button type="button" class="sc-rte-btn" title="Bold" onclick="scRteCmd(\'' + edId + '\',\'bold\')">' + ic('bold', 14) + '</button>' +
    '<button type="button" class="sc-rte-btn" title="Italic" onclick="scRteCmd(\'' + edId + '\',\'italic\')">' + ic('italic', 14) + '</button>' +
    '<button type="button" class="sc-rte-btn" title="Bullet list" onclick="scRteCmd(\'' + edId + '\',\'insertUnorderedList\')">' + ic('list', 14) + '</button>' +
    '<button type="button" class="sc-rte-btn" title="Numbered list" onclick="scRteCmd(\'' + edId + '\',\'insertOrderedList\')">' + ic('olist', 14) + '</button>' +
    '<div class="sc-rte-dd" onclick="event.stopPropagation()">' +
    '<button type="button" class="sc-rte-fmt" id="' + edId + '_fmtBtn" onclick="scToggleRtePop(\'' + edId + '_fmtPop\')"><span>Paragraph</span>' + ic('chevdown', 13) + '</button>' +
    '<div class="sc-rte-pop" id="' + edId + '_fmtPop" hidden>' +
    '<button type="button" class="is-on" data-tag="P" onclick="scSetBlockFmt(\'' + edId + '\',\'P\',\'Paragraph\',this)"><span>Paragraph</span>' + ic('check', 13) + '</button>' +
    '<button type="button" data-tag="H3" onclick="scSetBlockFmt(\'' + edId + '\',\'H3\',\'Heading\',this)"><span>Heading</span></button>' +
    '<button type="button" data-tag="H4" onclick="scSetBlockFmt(\'' + edId + '\',\'H4\',\'Subheading\',this)"><span>Subheading</span></button>' +
    '</div>' +
    '</div>' +
    '<span class="sc-rte-sep"></span>' +
    '<div class="sc-rte-dd" onclick="event.stopPropagation()">' +
    '<button type="button" class="sc-rte-btn" title="Insert table" onclick="scToggleRtePop(\'' + edId + '_tblPop\')">' + ic('table', 14) + '</button>' +
    '<div class="sc-rte-tblpop" id="' + edId + '_tblPop" hidden>' +
    '<div class="sc-rte-tbltitle">INSERT TABLE</div>' +
    '<div class="sc-rte-tblgrid">' +
    '<label><span>Rows</span><input type="number" class="input" id="' + edId + '_trows" value="2" min="1" max="500"></label>' +
    '<label><span>Columns</span><input type="number" class="input" id="' + edId + '_tcols" value="2" min="1" max="50"></label>' +
    '</div>' +
    '<label class="sc-rte-tblhdr"><input type="checkbox" id="' + edId + '_thdr" checked><span>Header row</span></label>' +
    '<button type="button" class="btn btn-primary btn-sm" style="width:100%" onclick="scInsertCustomTable(\'' + edId + '\')">Insert</button>' +
    '</div>' +
    '</div>' +
    '<button type="button" class="sc-rte-btn" title="Add row to table" onclick="scRteAddRow(\'' + edId + '\')">' + ic('tbladd', 14) + '</button>' +
    '<button type="button" class="sc-rte-btn" title="Remove table" onclick="scRteDelTable(\'' + edId + '\')">' + ic('tbldel', 14) + '</button>' +
    (hasToggle ? '<label class="sc-rte-toggle" title="Optional: show search bar to users viewing this reference"><input type="checkbox"' + (showSearch ? ' checked' : '') + ' onchange="' + o.onToggleSearch + '"><span>Include search</span></label>' : '') +
    '</div>' +
    (showSearch ? '<div class="sc-rte-searchbar">' + ic('search', 14) +
      '<input type="text" class="sc-rte-search-inp" placeholder="Search in table…" aria-label="Search in reference table" oninput="scFilterRteTable(\'' + edId + '\',this.value)">' +
      '<span class="sc-rte-search-cnt" id="' + edId + '_cnt"></span>' +
      '</div>' : '') +
    '<div class="sc-rte-body" id="' + edId + '" contenteditable="true">' + (html || '<p></p>') + '</div>' +
    '</div>';
}

function scRteCmd(edId, cmd) {
  const ed = document.getElementById(edId); if (!ed) return;
  ed.focus();
  document.execCommand(cmd, false, null);
}

function scCloseRtePops(e) {
  document.querySelectorAll('.sc-rte-pop, .sc-rte-tblpop').forEach(p => { p.hidden = true; });
}

function scToggleRtePop(popId) {
  const el = document.getElementById(popId); if (!el) return;
  const wasHidden = el.hidden;
  scCloseRtePops();
  el.hidden = !wasHidden;
}

function scSetBlockFmt(edId, tag, label, btn) {
  const ed = document.getElementById(edId); if (!ed) return;
  ed.focus();
  document.execCommand('formatBlock', false, tag);
  const fmtBtn = document.getElementById(edId + '_fmtBtn');
  if (fmtBtn) fmtBtn.querySelector('span').textContent = label;
  const pop = document.getElementById(edId + '_fmtPop');
  if (pop) {
    pop.querySelectorAll('button').forEach(b => {
      const on = b === btn;
      b.classList.toggle('is-on', on);
      const chk = b.querySelector('.ic');
      if (on && !chk) b.insertAdjacentHTML('beforeend', ic('check', 13));
      if (!on && chk) chk.remove();
    });
    pop.hidden = true;
  }
}

function scInsertCustomTable(edId) {
  const ed = document.getElementById(edId); if (!ed) return;
  const rows = Math.max(1, Math.min(500, parseInt(document.getElementById(edId + '_trows').value, 10) || 2));
  const cols = Math.max(1, Math.min(50, parseInt(document.getElementById(edId + '_tcols').value, 10) || 2));
  const hasHdr = !!document.getElementById(edId + '_thdr').checked;
  let html = '<table>';
  if (hasHdr) {
    html += '<thead><tr>';
    for (let c = 1; c <= cols; c++) html += '<th>Header ' + c + '</th>';
    html += '</tr></thead>';
  }
  const bodyRows = hasHdr ? Math.max(1, rows - 1) : rows;
  html += '<tbody>';
  for (let r = 0; r < bodyRows; r++) {
    html += '<tr>';
    for (let c = 0; c < cols; c++) html += '<td>&nbsp;</td>';
    html += '</tr>';
  }
  html += '</tbody></table><p></p>';
  scCloseRtePops();
  ed.focus();
  document.execCommand('insertHTML', false, html);
}

function scRteAddRow(edId) {
  const ed = document.getElementById(edId); if (!ed) return;
  const tbl = ed.querySelector('table'); if (!tbl) return;
  const tbody = tbl.querySelector('tbody') || tbl;
  const colCount = (tbl.querySelector('tr') && tbl.querySelector('tr').children.length) || 2;
  const tr = document.createElement('tr');
  for (let c = 0; c < colCount; c++) { const td = document.createElement('td'); td.innerHTML = '&nbsp;'; tr.appendChild(td); }
  tbody.appendChild(tr);
}

function scRteDelTable(edId) {
  const ed = document.getElementById(edId); if (!ed) return;
  const tbl = ed.querySelector('table'); if (tbl) tbl.remove();
}

function scFilterRteTable(edId, query) {
  const ed = document.getElementById(edId); if (!ed) return;
  const q = (query || '').trim().toLowerCase();
  const rows = ed.querySelectorAll('table tbody tr');
  let shown = 0;
  rows.forEach(tr => {
    const match = !q || tr.textContent.toLowerCase().includes(q);
    tr.style.display = match ? '' : 'none';
    if (match) shown++;
  });
  const cnt = document.getElementById(edId + '_cnt');
  if (cnt) cnt.textContent = rows.length && q ? (shown + '/' + rows.length) : '';
}

function scCleanRteHtml(ed) {
  if (!ed) return '';
  const clone = ed.cloneNode(true);
  clone.querySelectorAll('table tbody tr').forEach(tr => { tr.style.display = ''; });
  return clone.innerHTML;
}

function scInsertTable(edId) {
  const ed = document.getElementById(edId); if (!ed) return;
  ed.focus();
  const tbl = '<table><thead><tr><th>Column 1</th><th>Column 2</th><th>Column 3</th></tr></thead><tbody><tr><td>Value 1</td><td>Value 2</td><td>Value 3</td></tr></tbody></table><p></p>';
  document.execCommand('insertHTML', false, tbl);
}

function syncRichRefToField() {
  const ed = document.getElementById('scFieldRefEd');
  if (ed && efRefIdx !== null && efFields[efRefIdx]) efFields[efRefIdx].refHtml = scCleanRteHtml(ed);
}

function clearFieldRef() {
  if (efRefIdx !== null && efFields[efRefIdx]) efFields[efRefIdx].refHtml = '';
  const ed = document.getElementById('scFieldRefEd');
  if (ed) ed.innerHTML = '<p></p>';
  renderFieldEditor();
}

function openFieldRef(i, id) {
  syncRichRefToField();
  efRefIdx = (efRefIdx === i) ? null : i;
  efRefExpanded = false;
  efActive = i;
  scFocusFieldIdx = i;
  renderSeriesModal(id);
}

function openSeriesRefModal(id) {
  const s = SERIES.find(x => x.id === id); if (!s) return;
  openModal('<div class="modal wide sc-modal-std"><div class="modal-head"><div><div class="mt">Series reference — ' + esc(s.name) + '</div><div class="t-sub">Shown and saved at ' + esc(scSite) + ' only.</div></div><button type="button" class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body">' + richEditorHTML('scSeriesRefEd', s.seriesRefHtml || '', {
      searchEnabled: !!s.seriesRefSearch,
      onToggleSearch: 'toggleSeriesRefSearch(this.checked,\'' + s.id + '\')'
    }) + '</div>' +
    '<div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="button" class="btn btn-primary" onclick="saveSeriesRef(\'' + s.id + '\')">' + ic('check', 15) + ' Save</button></div></div>');
}

function saveSeriesRef(id) {
  const s = SERIES.find(x => x.id === id);
  const ed = document.getElementById('scSeriesRefEd');
  if (s && ed) s.seriesRefHtml = scCleanRteHtml(ed);
  persistSeries();
  closeModal();
  toast('Series reference saved for ' + scSite, true);
}

function renderFieldEditor(modalId) {
  const box = document.getElementById('fieldList'); if (!box) return;
  const types = ['text', 'number', 'select', 'date', 'category'];
  const idArg = modalId ? '\'' + modalId + '\'' : 'null';

  box.innerHTML = efFields.map((f, i) => {
    const grip = '<span class="fe-grip" draggable="true" ondragstart="efDragStart(' + i + ',event)" ondragend="efDragEnd()" title="Drag to reorder">' + gripIcon() + '</span>';
    const dnd = 'ondragover="efDragOver(' + i + ',event)" ondrop="efDrop(' + i + ',event)"';
    if (f.section) {
      return '<div class="sc-fsec" ' + dnd + '>' +
        '<div class="sc-fsec-top">' + grip + '<span class="sc-stag">' + (f.sub ? 'sub' : 's') + '</span>' +
        '<input class="input fe-secname" value="' + esc(f.name || '') + '" placeholder="' + (f.sub ? 'Sub-section title…' : 'Section title…') + '" oninput="efFields[' + i + '].name=this.value">' +
        '<button type="button" class="icon-btn danger" title="Remove" onclick="efFields.splice(' + i + ',1);renderFieldEditor(' + idArg + ')">' + ic('trash', 14) + '</button></div>' +
        '<input class="input sc-secdesc" value="' + esc(f.desc || '') + '" placeholder="Section description (optional)…" oninput="efFields[' + i + '].desc=this.value">' +
        '</div>';
    }
    if (f.type === 'select' && !f.options) f.options = [];
    const isCat = f.type === 'category';
    const isReqBuiltIn = i === 1 && /sku description 1/i.test(f.label || '');
    const isActive = efActive === i;
    const hasRefVal = !!(f.refHtml && f.refHtml.replace(/<[^>]*>/g, '').trim()) || isCat;
    const typeCtrl = isCat
      ? '<span class="sc-type-pill">category</span><span class="sc-auto-pill">auto from Categories</span>'
      : isReqBuiltIn
        ? '<span class="sc-type-pill">text</span><span class="sc-req-pill">always required</span>'
        : '<select class="select fe-type" onchange="setFieldType(' + i + ',this.value)">' + types.map(t => '<option value="' + t + '"' + (f.type === t ? ' selected' : '') + '>' + t[0].toUpperCase() + t.slice(1) + '</option>').join('') + '</select>';

    const refBtn = '<button type="button" class="icon-btn sc-ref-btn' + (efRefIdx === i ? ' on' : '') + '" title="Field reference" onclick="event.stopPropagation();openFieldRef(' + i + ',' + idArg + ')">' + ic('book', 15) + '</button>';
    const moreBtn = (!isCat && !isReqBuiltIn)
      ? '<div style="position:relative"><button type="button" class="icon-btn" title="More options" onclick="event.stopPropagation();efFieldMenu=efFieldMenu===' + i + '?null:' + i + ';renderFieldEditor(' + idArg + ')">' + ic('dots', 15) + '</button>' +
      (efFieldMenu === i ? '<div class="sc-menu" onclick="event.stopPropagation()">' +
        '<button type="button" onclick="efFields[' + i + '].req=!efFields[' + i + '].req;efFieldMenu=null;renderFieldEditor(' + idArg + ')">' + ic('check', 14) + (f.req ? ' Make optional' : ' Make required') + '</button>' +
        '<button type="button" onclick="efFieldMenu=null;openFieldMore(' + i + ')">' + ic('settings', 14) + ' Per-site options</button>' +
        '<button type="button" class="danger" onclick="efFieldMenu=null;efFields.splice(' + i + ',1);if(efActive===' + i + ')efActive=null;renderFieldEditor(' + idArg + ')">' + ic('trash', 14) + ' Delete field</button>' +
        '</div>' : '') + '</div>'
      : '';

    const floatActs = isActive ? '<div class="sc-float-acts" onclick="event.stopPropagation()">' +
      '<button type="button" class="icon-btn" title="Add field below" onclick="efFields.splice(' + (i + 1) + ',0,{label:\'New field\',type:\'text\',req:false});efActive=' + (i + 1) + ';renderFieldEditor(' + idArg + ')">' + ic('pluscircle', 15) + '</button>' +
      '<button type="button" class="icon-btn" title="Add section below" onclick="efFields.splice(' + (i + 1) + ',0,{section:true,name:\'\',desc:\'\'});renderFieldEditor(' + idArg + ')">' + ic('layers', 15) + '</button>' +
      '<button type="button" class="icon-btn" title="Add sub-section below" onclick="efFields.splice(' + (i + 1) + ',0,{section:true,sub:true,name:\'\',desc:\'\'});renderFieldEditor(' + idArg + ')">' + ic('list', 15) + '</button>' +
      '</div>' : '';

    const subInputs = isActive ? '<div class="sc-fcard-sub">' +
      '<input class="input sc-hint-inp" value="' + esc(f.desc || '') + '" placeholder="Field hint, shown under the field on the request form (optional)…" oninput="efFields[' + i + '].desc=this.value">' +
      (f.type === 'text' ? '<div class="sc-maxlen"><span>Max length</span><input class="input" value="' + esc(f.maxLen || '') + '" placeholder="e.g. 100" oninput="efFields[' + i + '].maxLen=this.value"></div>' : '') +
      '</div>' : '';

    const panel = (f.type === 'select' && efOpen === i) ? optionsPanel(i, f) : '';

    return '<div class="sc-fcard' + (isCat ? ' is-cat' : '') + (isReqBuiltIn ? ' is-req' : '') + (isActive ? ' active' : '') + '" data-fi="' + i + '" ' + dnd + ' onclick="efActive=' + i + ';renderFieldEditor(' + idArg + ')">' +
      '<div class="sc-fcard-row">' + grip +
      '<input class="input fe-label" value="' + esc(f.label) + '" onclick="event.stopPropagation()" oninput="efFields[' + i + '].label=this.value">' +
      typeCtrl + refBtn + moreBtn +
      '</div>' + subInputs + panel + floatActs + '</div>';
  }).join('');

  const cc = document.getElementById('ffCount');
  if (cc) cc.textContent = '(' + efFields.filter(f => !f.section).length + ')';
  syncSeriesSaveBtn();
}

let efDragIdx = null;
function efDragStart(i, e) { efDragIdx = i; try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text', ''); } catch (_) { } }
function efDragOver(i, e) { e.preventDefault(); try { e.dataTransfer.dropEffect = 'move'; } catch (_) { } }
function efDrop(i, e) { e.preventDefault(); if (efDragIdx === null || efDragIdx === i) { efDragIdx = null; return; } const it = efFields.splice(efDragIdx, 1)[0]; const t = efDragIdx < i ? i - 1 : i; efFields.splice(t, 0, it); efDragIdx = null; if (efOpen !== null) efOpen = null; renderFieldEditor(); }
function efDragEnd() { efDragIdx = null; }

function siteCfg(f, id) { const v = f && f.sites && f.sites[id]; if (v === undefined || v === null) return { applies: true, req: !!(f && f.req) }; if (typeof v === 'boolean') return { applies: true, req: v }; return { applies: v.applies !== false, req: !!v.req }; }
function fmSync(id) { const a = document.getElementById('fm_app_' + id), r = document.getElementById('fm_req_' + id); if (!a || !r) return; r.disabled = !a.checked; if (!a.checked) r.checked = false; }
function openFieldMore(i) {
  const f = efFields[i];
  const rows = SITES.map(s => {
    const c = siteCfg(f, s.id);
    return '<div class="fm-row"><span class="fm-site"><b>' + esc(s.name) + '</b> <span class="t-sub">' + esc(s.tag) + '</span></span>' +
      '<div class="fm-toggles"><label class="fm-toggle"><input type="checkbox" id="fm_app_' + s.id + '" ' + (c.applies ? 'checked' : '') + ' onchange="fmSync(\'' + s.id + '\')"> <span>Applies here</span></label>' +
      '<label class="fm-toggle"><input type="checkbox" id="fm_req_' + s.id + '" ' + (c.req ? 'checked' : '') + ' ' + (c.applies ? '' : 'disabled') + '> <span>Required</span></label></div></div>';
  }).join('');
  openModal2('<div class="modal" style="max-width:560px"><div class="modal-head">' + mhIc('settings') + '<div><div class="mt">Field options — ' + esc(f.label || 'Field') + '</div></div><button class="x-btn" onclick="closeModal2()">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body">' +
    '<div class="field" style="margin-bottom:18px"><label>Field description</label><input class="input" id="fm_desc" value="' + esc(f.desc || '') + '" placeholder="e.g. Use the exact dimension and grade, no symbols"><div class="hint">Shows as a small hint under the field in the request form.</div></div>' +
    '<div class="line-sec" style="margin-bottom:6px">Per-site configuration</div>' +
    '<div class="t-sub" style="margin-bottom:10px"><b>Applies here</b> = this field/addition shows up at that site. <b>Required</b> = it must be filled there.</div>' +
    '<div class="fm-head"><span>Site</span><span class="fm-toggles" style="color:var(--fg-3);font-size:var(--fs-help);text-transform:uppercase;letter-spacing:.04em"><span style="width:110px">Applies</span><span style="width:90px">Required</span></span></div>' +
    '<div class="fm-list">' + rows + '</div>' +
    '</div><div class="modal-foot"><button class="btn" onclick="closeModal2()">Cancel</button><button class="btn btn-primary" onclick="saveFieldMore(' + i + ')">Save</button></div></div>');
}
function saveFieldMore(i) {
  const f = efFields[i];
  f.desc = document.getElementById('fm_desc').value.trim();
  const sites = {}; SITES.forEach(s => { const a = document.getElementById('fm_app_' + s.id), r = document.getElementById('fm_req_' + s.id); if (a) sites[s.id] = { applies: a.checked, req: !!(r && r.checked && a.checked) }; });
  f.sites = sites;
  closeModal2(); renderFieldEditor(); toast('Field options saved');
}
function addField() { efFields.push({ label: 'New field', type: 'text', req: false }); efActive = efFields.length - 1; renderFieldEditor(); }
function addSection() { efFields.push({ section: true, name: '', desc: '' }); renderFieldEditor(); }
function addSubSection() { efFields.push({ section: true, sub: true, name: '', desc: '' }); renderFieldEditor(); }
function setFieldType(i, val) { efFields[i].type = val; if (val === 'select') { if (!efFields[i].options) efFields[i].options = []; efOpen = i; } else if (efOpen === i) { efOpen = null; } renderFieldEditor(); }
function toggleOpts(i) { efOpen = efOpen === i ? null : i; renderFieldEditor(); }
function optionsPanel(i, f) {
  return '<div class="opts-panel" onclick="event.stopPropagation()"><div class="opts-head">Dropdown values for “' + esc(f.label) + '” <span class="t-sub">' + f.options.length + ' value' + (f.options.length !== 1 ? 's' : '') + '</span></div>' +
    '<div class="opts-list">' + (f.options.length ? f.options.map((o, k) => '<div class="opt-row"><span class="opt-n">' + (k + 1) + '</span><input class="input" value="' + esc(o) + '" oninput="efFields[' + i + '].options[' + k + ']=this.value" placeholder="Value ' + (k + 1) + '"><button class="icon-btn danger" title="Remove" onclick="efFields[' + i + '].options.splice(' + k + ',1);renderFieldEditor()">' + ic('trash', 14) + '</button></div>').join('')
      : '<div class="empty" style="padding:12px">No values yet — add one, or paste a list below.</div>') + '</div>' +
    '<button class="add-line" style="margin-top:8px" onclick="efFields[' + i + '].options.push(\'\');renderFieldEditor()">' + ic('plus', 15) + ' Add value</button>' +
    '<div class="opts-bulk"><label class="meta-label" style="display:block;margin-bottom:6px">Bulk add — paste one value per line</label>' +
    '<textarea class="input" id="bulkOpts" placeholder="ACTIVE&#10;SLOW MOVING&#10;NON-MOVING"></textarea>' +
    '<div style="display:flex;justify-content:flex-end;margin-top:8px"><button class="btn btn-sm" onclick="bulkAddOpts(' + i + ')">' + ic('plus', 14) + ' Add these</button></div></div></div>';
}
function bulkAddOpts(i) {
  const t = document.getElementById('bulkOpts').value || '';
  const vals = t.split('\n').map(x => x.trim()).filter(Boolean);
  if (!vals.length) { toast('Paste at least one value', false); return; }
  efFields[i].options = efFields[i].options.concat(vals);
  renderFieldEditor(); toast(vals.length + ' value' + (vals.length !== 1 ? 's' : '') + ' added');
}
function saveSeries(id) {
  syncRichRefToField();
  const nameEl = document.getElementById('sf_name');
  const prefixEl = document.getElementById('sf_prefix');
  if (nameEl) efName = nameEl.value;
  if (prefixEl) efPrefix = prefixEl.value;
  const name = (efName || '').trim();
  const prefix = (efPrefix || '').trim();
  if (!name || !prefix) {
    if (efRefExpanded) { efRefExpanded = false; renderSeriesModal(id); }
    toast('Series name and series number are required', false);
    return;
  }
  if (!efFields.filter(f => !f.section).length) { toast('Add at least one form field', false); return; }
  const itemCats = efProdFam;
  const existing = (id === null || id === 'null') ? null : SERIES.find(x => x.id === id);
  const bulk = existing ? !!existing.bulk : false;
  const editor = existing ? !!existing.editor : true;
  const fields = efFields.map(f => { const o = Object.assign({}, f); delete o._open; return o; });
  const seriesCats = efCats.map(c => c.trim()).filter(Boolean);
  if (id === null || id === 'null') {
    SERIES.push({ id: 's' + Date.now(), name, prefix, group: name, reviewer: 'Antonitte', entity: ESCO_ENTITIES[1], itemCats, approval: false, bulk, editor, seriesCats, seriesRefHtml: '', seriesRefSearch: false, fields });
    if (typeof GROUP_SHORT !== 'undefined') GROUP_SHORT[name] = prefix + ' Series';
    if (typeof GROUP_LABEL !== 'undefined') GROUP_LABEL[name] = prefix + ' Series — ' + name;
  }
  else {
    const s = SERIES.find(x => x.id === id);
    const oldGroup = s.group;
    s.name = name; s.prefix = prefix; s.itemCats = itemCats; s.bulk = bulk; s.editor = editor; s.seriesCats = seriesCats; s.fields = fields;
    if (oldGroup && !GROUP_KIND[oldGroup]) {
      s.group = name;
      if (typeof GROUP_SHORT !== 'undefined') GROUP_SHORT[name] = prefix + ' Series';
      if (typeof GROUP_LABEL !== 'undefined') GROUP_LABEL[name] = prefix + ' Series — ' + name;
    }
  }
  if (typeof seedFlow === 'function') seedFlow();
  persistSeries();
  closeModal(); catTab = 'series'; renderCategories(); toast('Series saved — now available in New Request', true);
}
function deleteSeries(id) {
  const s = SERIES.find(x => x.id === id);
  const used = CATEGORIES.filter(c => c.series === id).length;
  if (used) { toast('Cannot delete — ' + used + ' categories still use this series', false); return; }
  confirmModal('Delete series?', '“' + s.name + '” and its form will be removed.', 'Delete series', () => { SERIES = SERIES.filter(x => x.id !== id); persistSeries(); renderCategories(); toast('Series deleted'); });
}

const SC_STORAGE_KEY = 'icms.series.v1';
function persistSeries() {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(SC_STORAGE_KEY, JSON.stringify(SERIES));
  } catch (_) { }
}
function loadPersistedSeries() {
  try {
    if (typeof localStorage === 'undefined') return;
    const raw = localStorage.getItem(SC_STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (Array.isArray(saved) && saved.length) {
      SERIES = saved;
      SERIES.forEach(s => {
        if (s.group && (typeof GROUP_KIND === 'undefined' || !GROUP_KIND[s.group])) {
          if (typeof GROUP_SHORT !== 'undefined') GROUP_SHORT[s.group] = (s.prefix || '') + ' Series';
          if (typeof GROUP_LABEL !== 'undefined') GROUP_LABEL[s.group] = (s.prefix || '') + ' Series — ' + s.name;
        }
      });
      if (typeof seedFlow === 'function') seedFlow();
    }
  } catch (_) { }
}
loadPersistedSeries();
function confirmModal(title, sub, btn, onYes) {
  window._confirmYes = onYes;
  openModal('<div class="modal" style="max-width:420px"><div class="modal-body" style="padding:26px 24px;text-align:center">' +
    '<div class="center-icon" style="background:var(--error-bg);color:var(--error)">' + ic('alert', 24) + '</div>' +
    '<div style="font-size:var(--fs-section);font-weight:700;margin-bottom:6px">' + title + '</div>' +
    '<div style="font-size:var(--fs-body);color:var(--fg-2)">' + sub + '</div></div>' +
    '<div class="modal-foot" style="justify-content:center"><button class="btn" onclick="closeModal()">Cancel</button>' +
    '<button class="btn btn-danger" onclick="closeModal();window._confirmYes&&window._confirmYes()">' + btn + '</button></div></div>');
}
