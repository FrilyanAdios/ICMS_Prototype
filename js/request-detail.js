/* Request detail header + item detail panel (shared) */
/* ── shared request-detail building blocks (used by My Requests, Approver & Admin queues) ── */
let CUR_REQ = null, detailTab = null, ITEM_VIEW_TAB = 'item', ITEM_VIEW_QI = null;
/* Status + request-kind badges; shown beside the request number in the detail topbar. */
function detailBadgesHTML(r) {
  const bulkBadge = r.bulk ? '<span class="b-bulk" title="Bulk request: approved offline">Bulk request · approved offline</span>' : '';
  const sellBadge = (r.types || []).some(g => groupEditor(g)) ? '<span class="b-sell">' + (r.sellable ? 'Sellable' : 'Non-sellable') + '</span>' : '';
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
    kv('Request type', '<div class="tag-row">' + typeChips(r.types) + '</div>') +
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
  const vbtn = (tab, label) => '<button type="button" class="' + (ITEM_VIEW_TAB === tab ? 'on' : '') + '" aria-pressed="' + (ITEM_VIEW_TAB === tab) + '" onclick="setItemViewTab(\'' + tab + '\')">' + label + '</button>';
  const bcBtns = hasBC ? '<div class="viewsw sm" role="group" aria-label="Item view">' + vbtn('item', 'Item') + vbtn('log', 'BC log ' + countHTML(logCnt)) + '</div>' : '';
  const cardTitle = ITEM_VIEW_TAB === 'log' ? 'BC log' : 'Item';
  const canCoEd = typeof hasPerm !== 'function' || hasPerm('assignCoEditor');
  const coEdBtn = canCoEd ? '<button type="button" class="btn btn-sm" onclick="openAssignCoEditors()">' + ic('users', 14) + ' Assign editor</button>' : '';
  return block(cardTitle, 'list', '<div id="itemDetailBox" class="rd-item-box"></div>', {
    id: 'unifiedItemCard',
    cls: 'rd-item-card',
    actions: bcBtns + coEdBtn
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
    '<div class="coed-row">' +
    '<select class="select" aria-label="Co-editor ' + (idx + 1) + '" onchange="CUR_REQ.coEditors[' + idx + ']=this.value">' +
    '<option value="">Select an editor</option>' +
    CO_EDITOR_OPTS.map(o => '<option value="' + esc(o) + '"' + (val === o ? ' selected' : '') + '>' + esc(o) + '</option>').join('') +
    '</select>' +
    '<button type="button" class="icon-btn ghost" title="Remove" aria-label="Remove co-editor ' + (idx + 1) + '" onclick="CUR_REQ.coEditors.splice(' + idx + ',1);renderCoEditorModal()">' + ic('x', 16) + '</button>' +
    '</div>'
  ).join('');
  openModal('<div class="modal sm">' + modalHeadHTML('Assign co-editors', { icon: 'users' }) +
    '<div class="modal-body"><div class="line-sec">Co-editors</div>' +
    rows +
    (!list.length ? emptyHTML('No co-editors yet. Only you and the primary editor can edit.', { sm: true, left: true }) : '') +
    '<button type="button" class="btn btn-sm" onclick="CUR_REQ.coEditors.push(\'\');renderCoEditorModal()">' + ic('plus', 14) + ' Add editor</button>' +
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
  if (types.length > 1) html += '<div class="tabs" role="tablist">' + types.map(t => { const n = r.lines.filter(l => l.type === t).length, on = t === detailTab; return '<button type="button" class="tab' + (on ? ' active' : '') + '" role="tab" aria-selected="' + on + '" onclick="setDetailTab(\'' + t + '\')">' + typeShort(t) + (n ? countHTML(n) : '') + '</button>'; }).join('') + '</div>';
  let num = 0, rows = '';
  r.lines.forEach((l, j) => { if (l.type === detailTab) { num++; rows += lineCard(l, j, num, true); } });
  html += rows ? '<div class="lines-scroll rd-lines">' + rows + '</div>' : emptyHTML('No item lines for this type.');
  if (withBC) html += bcpUnifiedFooterHTML(r, ITEM_VIEW_QI);
  box.innerHTML = html;
}
function setDetailTab(t) { detailTab = t; renderItemDetail(); }
