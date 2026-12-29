/* Product Family Code tab — Expandable 3-col Format Cards + Unified Filter Bar + Separated Series Cards */
let catTab = 'series';
let scFmtExpanded = false;
let scPfQ = '';
let scPfOpenSeries = null;
let pfFilterOpen = false;
let pfFilterCat = 'Series';
let pfApplied = { Series: [], 'BC Status': [], Entity: [] };
let pfDraftF = { Series: [], 'BC Status': [], Entity: [] };
const PF_FILTER_CATS = ['Series', 'BC Status', 'Entity'];

function pfCloneF(f) { const o = {}; PF_FILTER_CATS.forEach(c => o[c] = (f[c] || []).slice()); return o; }
function pfFilterCount(f) { return PF_FILTER_CATS.reduce((n, c) => n + (f[c] ? f[c].length : 0), 0); }

function pfFilterOpts(cat) {
  const activeSite = typeof scSite !== 'undefined' ? scSite : 'Bintan';
  if (cat === 'Series') {
    return SERIES.filter(s => s.itemCats || (s.fields || []).some(f => f.type === 'category'))
      .map(s => [s.id, s.prefix + ' · ' + s.name]);
  }
  if (cat === 'BC Status') {
    return [['active', 'Used at ' + activeSite, 'Active in Business Central at ' + activeSite], ['hidden', 'Hidden', 'Switched off at ' + activeSite]];
  }
  if (cat === 'Entity') {
    return [...new Set(CATEGORIES.map(c => c.entity).filter(Boolean))].sort().map(e => [e, e]);
  }
  return [];
}

function togglePfFilter() {
  pfFilterOpen = !pfFilterOpen;
  if (pfFilterOpen) pfDraftF = pfCloneF(pfApplied);
  renderPfFilterPop();
}
function setPfFilterCat(c) { pfFilterCat = c; renderPfFilterPop(); }
function togglePfFilterVal(cat, val) {
  const arr = pfDraftF[cat] || (pfDraftF[cat] = []);
  const idx = arr.indexOf(val);
  if (idx >= 0) arr.splice(idx, 1); else arr.push(val);
  fpSyncCounts('pfFilterPop', PF_FILTER_CATS, pfDraftF);
}
function applyPfFilter() { pfApplied = pfCloneF(pfDraftF); pfFilterOpen = false; renderPfFilterPop(); refreshPfFilterUI(); }
function resetPfFilter() { PF_FILTER_CATS.forEach(c => { pfDraftF[c] = []; pfApplied[c] = []; }); pfFilterOpen = false; renderPfFilterPop(); refreshPfFilterUI(); }
function removePfApplied(cat, val) { pfApplied[cat] = (pfApplied[cat] || []).filter(v => v !== val); pfDraftF[cat] = pfApplied[cat].slice(); refreshPfFilterUI(); }
function pfChipsHTML() { return fpChipsHTML({ cats: PF_FILTER_CATS, applied: pfApplied, opts: pfFilterOpts, remove: 'removePfApplied', clear: 'resetPfFilter' }); }
function renderPfFilterPop() {
  const pop = document.getElementById('pfFilterPop'); if (!pop) return;
  const btn = document.getElementById('pfFilterBtn');
  if (btn) { btn.classList.toggle('open', pfFilterOpen); btn.setAttribute('aria-expanded', pfFilterOpen); }
  pop.classList.toggle('open', pfFilterOpen);
  if (!pfFilterOpen) { pop.innerHTML = ''; return; }
  pop.innerHTML = fpPopHTML({
    cats: PF_FILTER_CATS, cat: pfFilterCat, draft: pfDraftF, opts: pfFilterOpts,
    fn: { cat: 'setPfFilterCat', toggle: 'togglePfFilterVal', apply: 'applyPfFilter', reset: 'resetPfFilter' }
  });
  if (typeof fpClampPop === 'function') fpClampPop(pop);
}
function refreshPfFilterUI() {
  fpRefresh({ btnId: 'pfFilterBtn', count: pfFilterCount(pfApplied), chipsId: 'pfChips', chipsHTML: pfChipsHTML() });
  refreshPfBody();
}

document.addEventListener('click', e => {
  if (pfFilterOpen && !e.target.closest('.sc-pf-fp')) {
    pfFilterOpen = false;
    renderPfFilterPop();
  }
});

function syncSeriesTopbar(isSeries) {
  const expBtn = document.getElementById('tbSeriesExport');
  const addBtn = document.getElementById('tbSeriesAdd');
  const catBtn = document.getElementById('tbCatAdd');
  if (expBtn) {
    expBtn.style.display = isSeries ? '' : 'none';
    const ico = document.getElementById('tbSeriesExpIco');
    if (ico && !ico.innerHTML) ico.innerHTML = ic('download', 15);
  }
  if (addBtn) {
    addBtn.style.display = isSeries ? '' : 'none';
    const ico = document.getElementById('tbSeriesAddIco');
    if (ico && !ico.innerHTML) ico.innerHTML = ic('plus', 15);
  }
  if (catBtn) {
    catBtn.style.display = isSeries ? 'none' : '';
    const ico = document.getElementById('tbCatAddIco');
    if (ico && !ico.innerHTML) ico.innerHTML = ic('plus', 15);
  }
}

function renderCategories() {
  syncSeriesTopbar(catTab === 'series');
  setView('<div class="sc-tabs-bar"><div class="tabs" role="tablist" aria-label="Series &amp; Category view">' +
    '<button type="button" role="tab" aria-selected="' + (catTab === 'series') + '" class="tab' + (catTab === 'series' ? ' active' : '') + '" onclick="catTab=\'series\';renderCategories()">Series &amp; forms ' + countHTML(SERIES.length) + '</button>' +
    '<button type="button" role="tab" aria-selected="' + (catTab === 'categories') + '" class="tab' + (catTab === 'categories' ? ' active' : '') + '" onclick="catTab=\'categories\';renderCategories()">Category</button>' +
    '</div></div>' +
    (catTab === 'categories' ? catsView() : seriesView()));
  if (catTab === 'categories') renderPfFilterPop();
}

/* "N-series" tag: the shared .b-type tag, same colour rule everywhere (1 = raw materials, 8 = software, else finished goods) */
function seriesTagHTML(prefix, group) {
  const p = String(prefix);
  const kind = p === '1' ? 'b-rm' : p === '8' ? 'b-sw' : (group && typeof typeKind === 'function' && typeKind(group) === 'rm' ? 'b-rm' : 'b-fg');
  return '<span class="b-type ' + kind + '">' + esc(p) + '-series</span>';
}
function scFmtAllCards() {
  const cards = [
    '<div class="fmt-card"><div class="fmt-h">' + seriesTagHTML('1') + ' Raw Materials, Accessories &amp; Semi-Finished</div>' +
    '<div class="fmt-row"><span class="fmt-k">Format</span><span>starts with 1, fixed version</span></div>' +
    '<div class="fmt-row"><span class="fmt-k">Structure</span><code>1 + XXXXXXX-A0</code></div>' +
    '<div class="fmt-row"><span class="fmt-k">Example</span><code>10011111-A0</code></div>' +
    '<div class="fmt-row"><span class="fmt-k"></span><span class="t-sub">A0 is the default version. Change the digits behind it if needed.</span></div></div>',

    '<div class="fmt-card"><div class="fmt-h">' + seriesTagHTML('2') + ' Finished Goods (Main Cabinets)</div>' +
    '<div class="fmt-row"><span class="fmt-k">Format</span><span>11-digit, starts with 2</span></div>' +
    '<div class="fmt-row"><span class="fmt-k">Structure</span><code>2 + XXX (Category) + XXXXXXX</code></div>' +
    '<div class="fmt-row"><span class="fmt-k">Example</span><code>22011111111</code></div></div>',

    '<div class="fmt-card"><div class="fmt-h">' + seriesTagHTML('8') + ' Software</div>' +
    '<div class="fmt-row"><span class="fmt-k">Format</span><span>starts with 8, fixed version</span></div>' +
    '<div class="fmt-row"><span class="fmt-k">Structure</span><code>8XXXXXXXXX-A0</code></div>' +
    '<div class="fmt-row"><span class="fmt-k">Example</span><code>80011111-A0</code></div>' +
    '<div class="fmt-row"><span class="fmt-k"></span><span class="t-sub">A0 is the default version. Change the digits behind it if needed.</span></div></div>'
  ];
  SERIES.forEach(s => {
    if (['1', '2', '8'].includes(String(s.prefix))) return;
    const hasPF = !!s.itemCats || (s.fields || []).some(f => f.type === 'category');
    cards.push('<div class="fmt-card sc-fmt-extra"><div class="fmt-h">' + seriesTagHTML(s.prefix, s.group) + ' ' + esc(s.name) + '</div>' +
      '<div class="fmt-row"><span class="fmt-k">Format</span><span>' + (hasPF ? ('11-digit, starts with ' + esc(s.prefix)) : ('starts with ' + esc(s.prefix) + ', fixed version')) + '</span></div>' +
      '<div class="fmt-row"><span class="fmt-k">Structure</span><code>' + (hasPF ? (esc(s.prefix) + ' + XXX (Category) + XXXXXXX') : (esc(s.prefix) + ' + XXXXXXX-A0')) + '</code></div>' +
      '<div class="fmt-row"><span class="fmt-k">Example</span><code>' + (hasPF ? (esc(s.prefix) + esc(s.prefix) + '011111111') : (esc(s.prefix) + '0011111-A0')) + '</code></div></div>');
  });
  return cards;
}

function scFmtCardsHTML() {
  const all = scFmtAllCards();
  const shown = scFmtExpanded ? all : all.slice(0, 3);
  return '<div class="fmt-grid">' + shown.join('') + '</div>';
}

function toggleFmtExpand() {
  scFmtExpanded = !scFmtExpanded;
  const box = document.getElementById('scFmtWrap');
  if (box) box.innerHTML = scFmtCardsHTML();
  const btn = document.getElementById('scFmtToggleBtn');
  if (btn) {
    const moreN = Math.max(0, scFmtAllCards().length - 3);
    const lbl = scFmtExpanded ? 'Show less' : ('Show ' + moreN + ' more format' + (moreN > 1 ? 's' : ''));
    btn.innerHTML = ic(scFmtExpanded ? 'chevup' : 'chev', 16);
    btn.title = lbl;
    btn.setAttribute('aria-label', lbl);
    btn.setAttribute('aria-expanded', scFmtExpanded ? 'true' : 'false');
  }
}

function scPfBodyHTML() {
  const activeSite = typeof scSite !== 'undefined' ? scSite : 'Bintan';
  const catSeries = SERIES.filter(s => s.itemCats || (s.fields || []).some(f => f.type === 'category'));
  if (!catSeries.length) {
    return emptyHTML('Go to <b>Series &amp; forms</b>, create or edit a series, and turn on <b>Product Family</b> to manage its codes here.', { title: 'No series has Product Family enabled yet', icon: 'tags' });
  }
  const q = scPfQ.trim().toLowerCase();
  const visibleSeries = pfApplied.Series.length ? catSeries.filter(s => pfApplied.Series.includes(s.id)) : catSeries;
  if (scPfOpenSeries === null && visibleSeries.length) {
    const withItems = visibleSeries.find(s => CATEGORIES.some(c => c.series === s.id));
    scPfOpenSeries = (withItems || visibleSeries[0]).id;
  }

  let totalShown = 0;
  const html = visibleSeries.map(s => {
    const allRows = CATEGORIES.map((c, idx) => ({ c, idx })).filter(({ c }) => c.series === s.id);
    const filtered = allRows.filter(({ c }) => {
      const usedOn = !c.hiddenSites || !c.hiddenSites.includes(activeSite);
      if (pfApplied['BC Status'].length && !pfApplied['BC Status'].includes(usedOn ? 'active' : 'hidden')) return false;
      if (pfApplied.Entity.length && !pfApplied.Entity.includes(c.entity)) return false;
      if (q) {
        const hay = [c.code, c.name, c.desc, c.entity, c.label, c.note].filter(Boolean).join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    totalShown += filtered.length;
    const isOpen = (q || pfFilterCount(pfApplied)) ? filtered.length > 0 : (scPfOpenSeries === s.id);

    const cardsHTML = filtered.length ? '<div class="sc-cat-grid">' + filtered.map(({ c, idx }) => {
      const main = c.name || c.desc;
      const bcLbl = c.label || main;
      const usedOn = !c.hiddenSites || !c.hiddenSites.includes(activeSite);
      return '<div class="sc-cat-card">' +
        '<div class="sc-cat-top">' +
          '<div class="sc-cat-badges">' +
            '<span class="sc-cat-code mono">' + esc(c.code) + '</span>' +
            (c.entity ? '<span class="sc-cat-meta">' + ic('building', 12) + '<span>' + esc(c.entity) + '</span></span>' : '') +
          '</div>' +
          '<div class="cat-acts">' +
            '<button type="button" class="icon-btn" title="Edit" aria-label="Edit ' + esc(c.code) + '" onclick="openCatForm(' + idx + ')">' + ic('pencil', 15) + '</button>' +
            '<button type="button" class="icon-btn danger" title="Delete" aria-label="Delete ' + esc(c.code) + '" onclick="deleteCat(' + idx + ')">' + ic('trash', 15) + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="sc-cat-body">' +
          '<div class="sc-cat-name">' + esc(main) + '</div>' +
          (c.name && c.desc ? '<div class="sc-cat-desc">' + ic('list', 13) + '<span>' + esc(c.desc) + '</span></div>' : '') +
          (bcLbl ? '<div class="sc-cat-bc">BC: ' + esc(bcLbl) + '</div>' : '') +
          (c.note ? '<div class="sc-cat-note">' + esc(c.note) + '</div>' : '') +
        '</div>' +
        '<div class="sc-cat-foot">' +
          '<label class="sc-cat-used"><span class="switch' + (usedOn ? ' on' : '') + '"><input type="checkbox" aria-label="Used at ' + esc(activeSite) + '"' + (usedOn ? ' checked' : '') + ' onchange="toggleCatSite(' + idx + ',this.checked)"><span class="switch-k"></span></span><span>Used at ' + esc(activeSite) + '</span></label>' +
          '<span class="badge ' + (usedOn ? 'b-approved' : 'b-draft') + '">' + (usedOn ? 'Active' : 'Hidden') + '</span>' +
        '</div>' +
      '</div>';
    }).join('') + '</div>' : emptyHTML('No Product Family Codes match the current filter in this series.', { sm: true });

    return '<div class="sc-cat-grp' + (isOpen ? ' is-open' : '') + '">' +
      '<div class="sc-cat-grp-h" role="button" tabindex="0" aria-expanded="' + isOpen + '" onclick="togglePfSeries(\'' + esc(s.id) + '\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();togglePfSeries(\'' + esc(s.id) + '\');}">' +
        '<span class="ic-tile md">' + ic('tags', 15) + '</span>' +
        '<span>' + esc(s.name) + '</span>' +
        seriesTagHTML(s.prefix, s.group) +
        '<span class="sc-cat-grp-cnt">' + filtered.length + ' code' + (filtered.length === 1 ? '' : 's') + '</span>' +
        '<span class="sc-chev-btn" aria-hidden="true">' + ic(isOpen ? 'chevup' : 'chev', 16) + '</span>' +
      '</div>' +
      (isOpen ? '<div class="sc-cat-grp-b">' + cardsHTML + '</div>' : '') +
    '</div>';
  }).join('');

  return ((q || pfFilterCount(pfApplied)) && !totalShown)
    ? emptyHTML('No Product Family Codes match the current search or filters.', { sm: true })
    : html;
}

function togglePfSeries(id) {
  scPfOpenSeries = scPfOpenSeries === id ? '' : id;
  refreshPfBody();
}

function refreshPfBody() {
  const box = document.getElementById('scPfBody');
  if (box) box.innerHTML = scPfBodyHTML();
}

function catsView() {
  const activeSite = typeof scSite !== 'undefined' ? scSite : 'Bintan';
  const siteCard = typeof scSiteCardHTML === 'function'
    ? scSiteCardHTML('Showing the Product Family Codes used at <b>' + esc(activeSite) + '</b>.')
    : '';

  const moreN = Math.max(0, scFmtAllCards().length - 3);
  const fmtToggleLbl = scFmtExpanded ? 'Show less' : ('Show ' + moreN + ' more format' + (moreN > 1 ? 's' : ''));
  const fmtBlock = block('Item code format', 'hash', '<div id="scFmtWrap">' + scFmtCardsHTML() + '</div>', {
    sub: 'Reference for how codes are structured per family.',
    actions: moreN > 0 ? '<button type="button" class="icon-btn" id="scFmtToggleBtn" title="' + esc(fmtToggleLbl) + '" aria-label="' + esc(fmtToggleLbl) + '" aria-expanded="' + scFmtExpanded + '" onclick="toggleFmtExpand()">' + ic(scFmtExpanded ? 'chevup' : 'chev', 16) + '</button>' : ''
  });

  const pfTools = '<div class="sc-pf-tools">' +
    '<div class="fb-search sc-pf-search"><span class="fb-ic">' + ic('search', 14) + '</span><input type="text" placeholder="Search code, name, description…" value="' + esc(scPfQ) + '" aria-label="Search product family codes" oninput="scPfQ=this.value;refreshPfBody()"></div>' +
    '<div class="sc-pf-fp fp-anchor">' +
      fpBtnHTML({ id: 'pfFilterBtn', count: pfFilterCount(pfApplied), onclick: 'togglePfFilter()', label: 'Filter Product Family Codes' }) +
      '<div class="fp-pop" id="pfFilterPop" role="dialog" onclick="event.stopPropagation()" aria-label="Filter Product Family Codes"></div>' +
    '</div>' +
    '</div>' +
    '<div id="pfChips" class="fp-chips-slot sc-pf-chips">' + pfChipsHTML() + '</div>';

  const pfBlock = block('Product Family Codes', 'tags',
    pfTools + '<div id="scPfBody">' + scPfBodyHTML() + '</div>',
    {
      bodyCls: 'sc-series-body',
      sub: 'Only series with <b>Product Family</b> enabled appear here. The 3-digit code is combined with the series digit (e.g. 2 + 201 + XXXXXXX = <b>2201XXXXXXX</b>).'
    });

  return siteCard + fmtBlock + pfBlock;
}

const ESCO_ENTITIES = ['Esco Bintan Indonesia', 'Esco Micro', 'Esco Utama', 'Esco Malaysia', 'Esco Thailand', 'Esco Philippines', 'Esco Vietnam', 'Esco Korea', 'Esco Lifesciences (HQ)'];
const escoOpts = sel => ESCO_ENTITIES.map(e => '<option ' + (sel === e ? 'selected' : '') + '>' + e + '</option>').join('');

function toggleCatSite(idx, on) {
  const c = CATEGORIES[idx]; if (!c) return;
  const site = typeof scSite !== 'undefined' ? scSite : 'Bintan';
  if (!c.hiddenSites) c.hiddenSites = [];
  if (on) c.hiddenSites = c.hiddenSites.filter(s => s !== site);
  else if (!c.hiddenSites.includes(site)) c.hiddenSites.push(site);
  refreshPfBody();
}

function openCatForm(idx) {
  const isEdit = idx !== null, c = isEdit ? CATEGORIES[idx] : {};
  const pfSeries = SERIES.filter(s => s.itemCats || (s.fields || []).some(f => f.type === 'category'));
  const selSerId = c.series || (pfSeries[0] ? pfSeries[0].id : '');
  const serOpts = pfSeries.map(s => '<option value="' + esc(s.id) + '"' + (s.id === selSerId ? ' selected' : '') + '>' + esc(s.prefix + ' · ' + s.name) + '</option>').join('');
  const serObj = SERIES.find(s => s.id === selSerId) || { prefix: '2' };
  const previewCode = c.code ? (serObj.prefix + c.code + '0000001') : (serObj.prefix + 'XXX0000001');
  openModal('<div class="modal">' + modalHeadHTML((isEdit ? 'Edit' : 'Add') + ' Product Family Code', { icon: 'tags', sub: 'Generates item codes as Series + 3-digit code + 7-digit running number.' }) +
    '<div class="modal-body form-stack">' + bannerHTML('', 'Product Family Codes are permanent once used in a request. Choosing <b>201</b> in 2-series generates <b>2201XXXXXXX</b>.') +
    '<div class="field"><label>Series <span class="req">*</span></label><select class="select" id="cf_series" aria-label="Series" onchange="catPreview()">' + serOpts + '</select></div>' +
    '<div class="field"><label>ESCO entity <span class="req">*</span></label><select class="select" id="cf_entity" aria-label="ESCO entity">' + escoOpts(c.entity) + '</select><div class="hint">Which Esco office this code belongs to.</div></div>' +
    '<div class="field"><label for="cf_code">Product Family Code <span class="req">*</span></label><input class="input" id="cf_code" value="' + esc(c.code || '') + '" placeholder="e.g. 201" oninput="catPreview()"><div class="hint">3-digit code shown in the item-line dropdown.</div></div>' +
    '<div class="field"><label for="cf_name">Product Family Name <span class="req">*</span></label><input class="input" id="cf_name" value="' + esc(c.name || c.desc || '') + '" placeholder="e.g. AIRFLOW CONTAINMENT (A/FLOW CONTAINMENT)" oninput="catPreview()"></div>' +
    '<div class="field"><label for="cf_desc">Included Items / Description</label><textarea class="input" id="cf_desc" placeholder="e.g. BIOBOOTH, GARMENT STORAGE, DOWNFLOW BOOTH...">' + esc(c.name ? (c.desc || '') : '') + '</textarea><div class="hint">Full list of product types under this family.</div></div>' +
    '<div class="field"><label for="cf_label">BC display label</label><input class="input" id="cf_label" value="' + esc(c.label || '') + '" placeholder="e.g. AIRFLOW CONTAINMENT (A/FLOW CONTAINMENT)"></div>' +
    '<div class="field"><label for="cf_note">Personal note</label><textarea class="input" id="cf_note" placeholder="Private note for admins…">' + esc(c.note || '') + '</textarea></div>' +
    '<div class="line-sec">Live item code preview</div><div class="preview-box"><div class="pc mono" id="cf_pvc">' + esc(previewCode) + '</div><div class="cat-desc" id="cf_pvd">' + esc(c.name || c.desc || '—') + '</div></div></div>' +
    '<div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="button" class="btn btn-primary" onclick="saveCat(' + (isEdit ? idx : 'null') + ')">' + (isEdit ? 'Save changes' : 'Add Product Family Code') + '</button></div></div>');
}

function catPreview() {
  const serId = (document.getElementById('cf_series') || {}).value;
  const ser = SERIES.find(s => s.id === serId) || { prefix: '2' };
  const code = (document.getElementById('cf_code').value || '').trim().toUpperCase();
  document.getElementById('cf_pvc').textContent = (ser.prefix || '') + (code || 'XXX') + '0000001';
  document.getElementById('cf_pvd').textContent = (document.getElementById('cf_name').value || '').trim() || '—';
}

function saveCat(idx) {
  const code = (document.getElementById('cf_code').value || '').trim().toUpperCase();
  const name = (document.getElementById('cf_name').value || '').trim();
  const desc = (document.getElementById('cf_desc').value || '').trim();
  const serId = (document.getElementById('cf_series') || {}).value;
  if (!code || !name) { toast('Code and Product Family Name are required', false); return; }
  const ser = SERIES.find(s => s.id === serId) || SERIES.find(s => s.prefix === code[0]);
  if (!ser) { toast('Select a valid series first.', false); return; }
  const obj = { code, name, desc, series: ser.id, entity: document.getElementById('cf_entity').value, label: document.getElementById('cf_label').value.trim() || name, note: document.getElementById('cf_note').value.trim() };
  if (idx === null || idx === 'null') CATEGORIES.push(obj); else CATEGORIES[idx] = obj;
  closeModal(); renderCategories(); toast('Product Family Code saved and added to ' + ser.name);
}

function deleteCat(idx) {
  const c = CATEGORIES[idx];
  confirmModal('Delete Product Family Code?', '“' + c.code + ' · ' + (c.name || c.desc) + '” will be removed. This cannot be undone.', 'Delete code', () => { CATEGORIES.splice(idx, 1); renderCategories(); toast('Product Family Code deleted'); });
}
