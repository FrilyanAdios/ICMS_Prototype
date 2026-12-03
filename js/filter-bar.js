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
