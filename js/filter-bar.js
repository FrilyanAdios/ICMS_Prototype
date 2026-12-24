/* Type chips + multi-select filter bar (shared) */
function typeChips(types) { return (types || []).map(g => '<span class="b-type ' + (typeKind(g) === 'rm' ? 'b-rm' : 'b-fg') + '">' + typeShort(g) + '</span>').join(' '); }
function bulkPill(q) { if (!q || !q.bulk) return ''; const n = q.lines ? q.lines.length : 0; return '<span class="b-bulk" title="Bulk request — reserved code range">Bulk' + (n ? ' · ' + n : '') + '</span>'; }
function typeCell(q) { return '<div style="display:flex;flex-direction:column;gap:4px;align-items:flex-start"><div style="display:flex;flex-wrap:wrap;gap:4px">' + typeChips(q.types) + '</div>' + bulkPill(q) + '</div>'; }
const FB = { myStatus: [], myType: [], qStatus: [], qType: [], qSite: [], aType: [], aSite: [] };
const FB_PREFIX = { myStatus: 'Status', myType: 'Type', qStatus: 'Status', qType: 'Type', qSite: 'Site', aType: 'Type', aSite: 'Site' };
/* key prefix picks the table to repaint: m = My Requests, a = Archive, q = Request Queue */
function FB_RENDER(key) { const p = key.charAt(0); if (p === 'm') renderMyTable(); else if (p === 'a') renderArchiveTable(); else renderQueueTable(); }
function fbLabel(key) { const a = FB[key]; return FB_PREFIX[key] + (a.length ? ': ' + a.length + ' selected' : ': All'); }
function fbToggle(key, val) { const a = FB[key], i = a.indexOf(val); if (i >= 0) a.splice(i, 1); else a.push(val); FB_RENDER(key); const b = document.getElementById('fbbtn_' + key); if (b) { b.classList.toggle('on', a.length > 0); const l = b.querySelector('.fb-lbl'); if (l) l.textContent = fbLabel(key); } }
function fbClearKey(key) { FB[key].length = 0; FB_RENDER(key); const p = document.getElementById('pop_' + key); if (p) p.querySelectorAll('input').forEach(c => c.checked = false); const b = document.getElementById('fbbtn_' + key); if (b) { b.classList.remove('on'); const l = b.querySelector('.fb-lbl'); if (l) l.textContent = fbLabel(key); } }
function closeFbPops() { document.querySelectorAll('.fb-pop.open').forEach(p => { p.classList.remove('open'); const m = p.closest('.fb-multi'); if (m) m.classList.remove('open'); }); }
function fbPop(key, e) { e.stopPropagation(); if (typeof closeDSelect === 'function') closeDSelect(); const p = document.getElementById('pop_' + key); const willOpen = !p.classList.contains('open'); closeFbPops(); if (willOpen) { p.classList.add('open'); const m = p.closest('.fb-multi'); if (m) m.classList.add('open'); } }
function fbControl(key, options) {
  const a = FB[key];
  const items = options.map(o => '<label class="fb-opt"><input type="checkbox" ' + (a.indexOf(o[0]) >= 0 ? 'checked' : '') + ' onchange="fbToggle(\'' + key + '\',this.value)" value="' + esc(o[0]) + '"><span>' + esc(o[1]) + '</span></label>').join('');
  return '<div class="fb-multi"><button type="button" class="fb-sel' + (a.length ? ' on' : '') + '" id="fbbtn_' + key + '" onclick="fbPop(\'' + key + '\',event)"><span class="fb-lbl">' + fbLabel(key) + '</span><span class="dsel-chev" aria-hidden="true">' + ic('chev', 14) + '</span></button>' +
    '<div class="fb-pop" id="pop_' + key + '" onclick="event.stopPropagation()">' + (items || '<div class="t-sub" style="padding:8px">No options</div>') + '<div class="fb-pop-foot"><button type="button" class="btn btn-sm" onclick="fbClearKey(\'' + key + '\')">Clear</button></div></div></div>';
}
document.addEventListener('click', closeFbPops);

/* ── Register filter (SMS style): "Filters n" button · popover with category rail + option list · Apply/Reset ·
   applied-filter chips row under the toolbar. Pages keep their own draft/applied state and pass handler names. ── */
const FP_IC = ic('filter', 15);
function fpBtnHTML(o) {
  return '<button type="button" id="' + o.id + '" class="btn btn-md fp-btn' + (o.count ? ' on' : '') + '" onclick="event.stopPropagation();' + o.onclick + '" aria-haspopup="dialog" aria-label="' + esc(o.label || 'Filters') + '">' +
    FP_IC + '<span>Filters</span>' + (o.count ? '<span class="fp-btn-cnt">' + o.count + '</span>' : '') + '</button>';
}
function fpPopHTML(o) {
  const opts = o.opts(o.cat), sel = o.draft[o.cat] || [];
  const rail = o.cats.map(c => {
    const n = (o.draft[c] || []).length, act = c === o.cat;
    return '<button type="button" class="fp-cat' + (act ? ' active' : '') + '"' + (act ? ' aria-current="true"' : '') + ' onclick="' + o.fn.cat + '(\'' + c + '\')"><span>' + esc(c) + '</span>' + (n ? '<span class="fp-cnt">' + n + '</span>' : '') + '</button>';
  }).join('');
  const search = opts.length
    ? '<div class="fp-search"><input type="text" placeholder="Search" aria-label="Search ' + esc(o.cat) + ' options" autocomplete="off" oninput="fpFilterOpts(this)">' + ic('search', 16) + '</div>'
    : '';
  const list = opts.length ? opts.map(([val, lbl, desc]) =>
    '<label class="fp-opt' + (lbl.length > 48 ? ' wrap' : '') + '" data-q="' + esc((lbl + ' ' + (desc || '')).toLowerCase()) + '"><input type="checkbox"' + (sel.includes(val) ? ' checked' : '') + ' onchange="' + o.fn.toggle + '(\'' + o.cat + '\',\'' + esc(val) + '\')">' +
    '<span><span class="fp-opt-t">' + esc(lbl) + '</span>' + (desc ? '<span class="fp-opt-d">' + esc(desc) + '</span>' : '') + '</span></label>').join('')
    : '<div class="fp-empty">No options</div>';
  return '<div class="fp-body"><nav class="fp-rail" aria-label="Filter categories">' + rail + '</nav>' +
    '<div class="fp-main">' + search + '<div class="fp-opts">' + list + '</div></div></div>' +
    '<div class="fp-foot"><button type="button" class="btn btn-sm btn-primary" onclick="' + o.fn.apply + '()">Apply</button>' +
    '<button type="button" class="btn btn-sm btn-ghost" onclick="' + o.fn.reset + '()">Reset</button></div>';
}
function fpFilterOpts(inp) {
  const s = inp.value.trim().toLowerCase(), box = inp.closest('.fp-main'); if (!box) return;
  let vis = 0;
  box.querySelectorAll('.fp-opt').forEach(l => { const on = !s || l.dataset.q.includes(s); l.style.display = on ? '' : 'none'; if (on) vis++; });
  let em = box.querySelector('.fp-none');
  if (!vis && !em) box.querySelector('.fp-opts').insertAdjacentHTML('beforeend', '<div class="fp-empty fp-none">No matching options</div>');
  else if (vis && em) em.remove();
}
function fpChipsHTML(o) {
  const chips = [];
  o.cats.forEach(c => (o.applied[c] || []).forEach(v => {
    const opt = o.opts(c).find(x => x[0] === v);
    chips.push('<span class="fchip">' + esc(c) + ': ' + esc(opt ? opt[1] : v) + '<button type="button" aria-label="Remove filter ' + esc(c) + ': ' + esc(opt ? opt[1] : v) + '" onclick="' + o.remove + '(\'' + c + '\',\'' + esc(v) + '\')">' + ic('x', 12) + '</button></span>');
  }));
  if (!chips.length) return '';
  return '<div class="reg-chips" role="group" aria-label="Applied filters"><span class="lbl">Filters:</span>' + chips.join('') +
    (chips.length > 1 ? '<button type="button" class="fchip-clear" onclick="' + o.clear + '()">Clear all</button>' : '') + '</div>';
}
/* close any open register filter popover on outside click */
document.addEventListener('click', e => {
  if (e.target.closest('.fp-pop')) return;
  if (typeof qFilterOpen !== 'undefined' && qFilterOpen) { qFilterOpen = false; renderQFilterPop(); }
  if (typeof myFilterOpen !== 'undefined' && myFilterOpen) { myFilterOpen = false; renderMyFilterPop(); }
  if (typeof aFilterOpen !== 'undefined' && aFilterOpen) { aFilterOpen = false; renderAFilterPop(); }
  if (typeof p3SumFilterOpen !== 'undefined' && p3SumFilterOpen) { p3SumFilterOpen = false; renderP3SumFilterPop(); }
  if (typeof p3ChkFilterOpen !== 'undefined' && p3ChkFilterOpen) { p3ChkFilterOpen = false; renderP3ChkFilterPop(); }
  if (typeof p3RegFilterOpen !== 'undefined' && p3RegFilterOpen) { p3RegFilterOpen = false; renderP3RegFilterPop(); }
  if (typeof p3s6 !== 'undefined' && p3s6.filterOpen && !e.target.closest('#p3FlFilterBtn')) { p3s6.filterOpen = false; if (typeof p3RenderFlFilterPop === 'function') p3RenderFlFilterPop(); }
});

/* In-place updates so selecting, applying or removing a filter never re-renders the page (no flicker). */
function fpSetCount(el, cls, n) {
  let c = el.querySelector('.' + cls);
  if (n) { if (!c) { el.insertAdjacentHTML('beforeend', '<span class="' + cls + '"></span>'); c = el.querySelector('.' + cls); } c.textContent = n; }
  else if (c) c.remove();
}
function fpSyncCounts(popId, cats, draft) {
  const pop = document.getElementById(popId); if (!pop) return;
  pop.querySelectorAll('.fp-cat').forEach((b, i) => fpSetCount(b, 'fp-cnt', (draft[cats[i]] || []).length));
}
function fpRefresh(o) {
  const b = document.getElementById(o.btnId);
  if (b) { b.classList.toggle('on', o.count > 0); fpSetCount(b, 'fp-btn-cnt', o.count); }
  const w = document.getElementById(o.chipsId); if (w) w.innerHTML = o.chipsHTML;
}

/* Keep an open filter popover inside the page: when the Filters button sits near the right edge,
   slide the popover left so its right side lines up with the visible content instead of being cut off. */
function fpClampPop(pop) {
  pop.style.left = '';
  if (!pop.classList.contains('open') || getComputedStyle(pop).position === 'fixed') return;
  const box = (pop.closest('.content') || document.documentElement).getBoundingClientRect();
  const r = pop.getBoundingClientRect();
  const over = r.right - (box.right - 16);
  if (over > 0) pop.style.left = -Math.min(over, Math.max(0, r.left - box.left - 16)) + 'px';
}
new MutationObserver(list => list.forEach(m => {
  if (m.target.classList && m.target.classList.contains('fp-pop')) fpClampPop(m.target);
})).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
window.addEventListener('resize', () => document.querySelectorAll('.fp-pop.open').forEach(fpClampPop));
