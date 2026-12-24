/* Request detail header + item detail panel (shared) */
/* ── shared request-detail building blocks (used by My Requests, Approver & Admin queues) ── */
let CUR_REQ = null, detailTab = null, ITEM_VIEW_TAB = 'item', ITEM_VIEW_QI = null;
/* Status + request-kind badges; shown beside the request number in the detail topbar. */
function detailBadgesHTML(r) {
  const bulkBadge = r.bulk ? ' <span class="badge" style="background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe">Bulk Request — approved offline</span>' : '';
  const sellBadge = (r.types || []).some(g => groupEditor(g)) ? ' <span class="badge" style="background:#f1f5f9;color:#475569;border:1px solid #cbd5e1">' + (r.sellable ? 'Sellable' : 'Non-Sellable') + '</span>' : '';
  return statusBadge(r.status) + bulkBadge + sellBadge;
}
/* Detail topbar: Back · request number · badges. Page-level actions (Report / Suggest / New) are hidden on
   detail pages; go() restores them. */
function detailTopbar(r, backPage) {
  const pt = document.getElementById('pageTitle'); if (!pt) return;
  pt.innerHTML = '<span class="dt-head"><button type="button" class="btn btn-sm btn-ghost" onclick="go(\'' + backPage + '\')">' + ic('aleft', 15) + ' Back</button>' +
    '<span class="dt-sep" aria-hidden="true"></span><span class="req-no">' + copyableHTML(esc(r.no), r.no, 'request no.') + '</span><span class="dt-badges">' + detailBadgesHTML(r) + '</span></span>';
  const tb = document.querySelector('.topbar'); if (tb) tb.classList.add('is-detail');
}
/* Quick jump: pill tabs under the topbar, one per top-level section of the detail view. Sticky, with scrollspy. */
function mountDetailJump() {
  const v = document.getElementById('view'), sc = document.querySelector('.content'); if (!v || !sc) return;
  const secs = [...v.querySelectorAll('section.block')].filter(s => !s.parentElement.closest('.block'));
  if (secs.length < 2) return;
  const items = secs.map((s, i) => {
    if (!s.id) s.id = 'dj-' + i;
    const h = s.querySelector('.block-h h3');
    // title only: the info tip (.itip) lives inside the h3, so drop it before reading the text
    const hc = h ? h.cloneNode(true) : null; if (hc) hc.querySelectorAll('.itip').forEach(t => t.remove());
    const label = s.dataset.jump || (hc ? hc.textContent.trim() : 'Section ' + (i + 1));
    return '<button type="button" class="djump-btn" data-target="' + s.id + '" onclick="detailJumpTo(\'' + s.id + '\')">' + esc(label) + '</button>';
  }).join('');
  v.insertAdjacentHTML('afterbegin', '<nav class="djump" aria-label="Jump to section">' + items + '</nav>');
  v.classList.add('has-djump');
  if (window._djScroll) sc.removeEventListener('scroll', window._djScroll);
  window._djScroll = () => {
    const nav = v.querySelector('.djump'); if (!nav) { sc.removeEventListener('scroll', window._djScroll); window._djScroll = null; return; }
    const top = sc.getBoundingClientRect().top + nav.offsetHeight + 24;
    const btns = [...nav.querySelectorAll('.djump-btn')];
    let cur = btns[0];
    btns.forEach(b => { const el = document.getElementById(b.dataset.target); if (el && el.getBoundingClientRect().top <= top) cur = b; });
    if (sc.scrollTop > 0 && sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4) cur = btns[btns.length - 1];
    nav.classList.toggle('stuck', sc.scrollTop > 0);
    btns.forEach(b => { const on = b === cur; b.classList.toggle('active', on); b.toggleAttribute('aria-current', on); });
  };
  sc.addEventListener('scroll', window._djScroll, { passive: true });
  window._djScroll();
}
function detailJumpTo(id) {
  const el = document.getElementById(id); if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  /* Brief focus ring on the target card so the eye lands on it after the scroll */
  document.querySelectorAll('.dj-flash').forEach(x => x.classList.remove('dj-flash'));
  void el.offsetWidth;
  el.classList.add('dj-flash');
  clearTimeout(window._djFlashT);
  window._djFlashT = setTimeout(() => el.classList.remove('dj-flash'), 1800);
}
function detailHeaderHTML(r) {
  const hdr = r.header || {};
  const st = r.site ? siteById(r.site) : null;
  const siteName = (st && st.name) || r.site || '—';
  return block('Request details', 'file',
    '<div class="kvgrid">' +
    kv('Requestor name', r.requestor || ME.name) +
    kv('Email', r.email || ME.email) +
    kv('Due date', r.due || '—') +
    kv('Request date', r.requested || '—') +
    kv('ESCO entity', (r.entity || reqEntities(r.types))) +
    kv('Site', esc(siteName)) +
    kv('Request type', '<div style="display:flex;gap:6px;flex-wrap:wrap">' + typeChips(r.types) + '</div>') +
    kv('Items', r.lines.length + ' lines') +
    kv('General remarks', esc(hdr.remarks || 'No supplementary remarks provided.'), 'long') +
    '</div>', { cls: 'req-block' });
}
function itemDetailCard(opts) {
  opts = opts || {};
  const hasBC = opts.withBC && CUR_REQ && typeof bcCodeInnerHTML === 'function';
  if (!hasBC || ITEM_VIEW_TAB === 'create') ITEM_VIEW_TAB = 'item';
  ITEM_VIEW_QI = hasBC ? opts.qi : null;
  const issued = CUR_REQ && CUR_REQ.status === 'issued';
  const logCnt = (CUR_REQ && CUR_REQ.bcIntegration && CUR_REQ.bcIntegration.log) ? CUR_REQ.bcIntegration.log.length : (issued ? 1 : 0);
  const bcBtns = hasBC
    ? '<div class="viewsw" style="margin-right:4px">' +
    '<button type="button" class="' + (ITEM_VIEW_TAB === 'item' ? 'active' : '') + '" style="' + (ITEM_VIEW_TAB === 'item' ? 'background:var(--bg);color:var(--primary);box-shadow:var(--shadow-sm)' : '') + '" onclick="setItemViewTab(\'item\')">Item</button>' +
    '<button type="button" class="' + (ITEM_VIEW_TAB === 'log' ? 'active' : '') + '" style="' + (ITEM_VIEW_TAB === 'log' ? 'background:var(--bg);color:var(--primary);box-shadow:var(--shadow-sm)' : '') + '" onclick="setItemViewTab(\'log\')">BC log (' + logCnt + ')</button>' +
    '</div>'
    : '';
  const cardTitle = ITEM_VIEW_TAB === 'log' ? 'BC log' : 'Item';
  const canCoEd = typeof hasPerm !== 'function' || hasPerm('assignCoEditor');
  const coEdBtn = canCoEd ? '<button type="button" class="btn btn-sm" onclick="openAssignCoEditors()">' + ic('users', 14) + ' Assign editor</button>' : '';
  return block(cardTitle, 'list', '<div id="itemDetailBox" style="flex:1;display:flex;flex-direction:column;min-height:0"></div>', {
    id: 'unifiedItemCard',
    style: 'width:100%;display:flex;flex-direction:column',
    actions: (bcBtns || coEdBtn) ? '<div style="display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap">' + bcBtns + coEdBtn + '</div>' : ''
  });
}
function setItemViewTab(tab) {
  ITEM_VIEW_TAB = tab;
  const card = document.getElementById('unifiedItemCard');
  if (card) card.outerHTML = itemDetailCard({ withBC: ITEM_VIEW_QI != null, qi: ITEM_VIEW_QI });
  renderItemDetail();
}
const CO_EDITOR_OPTS = [
  'Adinda Melati Putri · Requestor',
  'Alvian Irfan Ramadhan · Requestor',
  'Andreas Simanullang · Requestor',
  'Antonitte Nolasco · BC Admin',
  'Chua Wira Dirgantara · Editor',
  'Wisnu Aditya Samiadji · Editor'
];
function openAssignCoEditors() {
  if (typeof hasPerm === 'function' && !hasPerm('assignCoEditor')) { toast('You do not have permission to assign co-editors', false); return; }
  const r = CUR_REQ; if (!r) return;
  r.coEditors = r.coEditors || [];
  renderCoEditorModal();
}
function renderCoEditorModal() {
  const r = CUR_REQ; if (!r) return;
  const list = r.coEditors || [];
  const rows = list.map((val, idx) =>
    '<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">' +
    '<select class="select" style="flex:1" onchange="CUR_REQ.coEditors[' + idx + ']=this.value">' +
    '<option value="">— Select an editor —</option>' +
    CO_EDITOR_OPTS.map(o => '<option value="' + esc(o) + '"' + (val === o ? ' selected' : '') + '>' + esc(o) + '</option>').join('') +
    '</select>' +
    '<button type="button" class="x-btn" title="Remove" onclick="CUR_REQ.coEditors.splice(' + idx + ',1);renderCoEditorModal()">' + ic('x', 16) + '</button>' +
    '</div>'
  ).join('');
  openModal('<div class="modal" style="max-width:480px"><div class="modal-head">' + mhIc('users') + '<div><div class="mt">Assign co-editors</div></div><button type="button" class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body"><div style="font-size:13px;font-weight:600;margin-bottom:8px">Co-editors</div>' +
    rows +
    '<button type="button" class="btn btn-sm" style="border:1px dashed var(--border-input);color:var(--primary);background:var(--bg);margin-bottom:8px" onclick="CUR_REQ.coEditors.push(\'\');renderCoEditorModal()">+ Add editor</button>' +
    (!list.length ? '<div style="font-size:12.5px;color:var(--fg-2)">No co-editors yet — only you and the primary editor can edit.</div>' : '') +
    '</div>' +
    '<div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="button" class="btn btn-primary" onclick="CUR_REQ.coEditors=CUR_REQ.coEditors.filter(Boolean);closeModal();toast(\'Co-editors updated\')">Save changes</button></div></div>');
}
function renderItemDetail() {
  const r = CUR_REQ, box = document.getElementById('itemDetailBox'); if (!r || !box) return;
  if (ITEM_VIEW_QI != null && ITEM_VIEW_TAB !== 'item' && typeof bcCodeInnerHTML === 'function') {
    box.innerHTML = '<div id="bcCodePanel" class="bcp">' + bcCodeInnerHTML(r, ITEM_VIEW_QI, ITEM_VIEW_TAB === 'log' ? 'log' : 'main') + '</div>';
    return;
  }
  const types = r.types || [];
  if (!detailTab || !types.includes(detailTab)) detailTab = types[0];
  /* Create in BC is merged into the Item tab: BC status header (desc, banner, stats, issues) above the lines, push action below. */
  const withBC = ITEM_VIEW_QI != null && typeof bcpUnifiedHeaderHTML === 'function';
  let html = withBC ? bcpUnifiedHeaderHTML(r, ITEM_VIEW_QI) : '';
  if (types.length > 1) html += '<div class="tabs">' + types.map(t => { const n = r.lines.filter(l => l.type === t).length; return '<div class="tab ' + (t === detailTab ? 'active' : '') + '" onclick="setDetailTab(\'' + t + '\')">' + typeShort(t) + (n ? ' (' + n + ')' : '') + '</div>'; }).join('') + '</div>';
  let num = 0, rows = '';
  r.lines.forEach((l, j) => { if (l.type === detailTab) { num++; rows += lineCard(l, j, num, true); } });
  const body = rows || '<div class="empty">No item lines for this type.</div>';
  html += rows ? '<div class="lines-scroll" style="max-height:655px;overflow-y:auto;padding:0 6px 0 0;border:0;border-radius:0;background:transparent;display:flex;flex-direction:column;gap:8px">' + body + '</div>' : body;
  if (withBC) html += bcpUnifiedFooterHTML(r, ITEM_VIEW_QI);
  box.innerHTML = html;
}
function setDetailTab(t) { detailTab = t; renderItemDetail(); }
