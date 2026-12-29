/* Type chips + register filter popover (shared) */
function typeChips(types) { return (types || []).map(g => '<span class="b-type ' + (typeKind(g) === 'rm' ? 'b-rm' : 'b-fg') + '">' + typeShort(g) + '</span>').join(' '); }
function bulkPill(q) { if (!q || !q.bulk) return ''; const n = q.lines ? q.lines.length : 0; return '<span class="b-bulk" title="Bulk request: reserved code range">Bulk' + (n ? ' · ' + n : '') + '</span>'; }
/* Register type cell: same tag row as every other register (series tags + Bulk tag). */
function typeCell(q) { return typeTagsHTML(q); }
/* Legacy multi-select state; nav.js still clears these arrays on role switch. */
const FB = { myStatus: [], myType: [], qStatus: [], qType: [], qSite: [], aType: [], aSite: [] };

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
