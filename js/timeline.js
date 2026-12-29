/* Activity log timeline + change diffs (shared) */
let actGid = 0;
function changesHTML(x) { if (!x.changes || !x.changes.length) return ''; return '<div class="tl-changes">' + x.changes.map(c => '<div class="tl-chg"><span class="tl-chg-f">' + esc(c.f) + '</span><span class="tl-chg-v"><span class="tl-old">' + esc(c.from) + '</span> ' + ic('aright', 12) + ' <span class="tl-new">' + esc(c.to) + '</span></span></div>').join('') + '</div>'; }
function activityHTML(a, limit, filter) {
  let list = Array.isArray(a) ? a : [];
  if (filter) {
    const f = filter.toLowerCase();
    list = list.filter(x => {
      const t = (x.t || '').toLowerCase();
      if (f === 'status') return t.includes('archiv') || t.includes('approv') || t.includes('submit') || t.includes('creat') || t.includes('revis') || t.includes('return') || t.includes('revert');
      if (f === 'code') return t.includes('code') || t.includes('issu') || t.includes('generat') || t.includes('bc');
      if (f === 'email') return t.includes('email') || t.includes('mail');
      if (f === 'edit') return t.includes('edit') || t.includes('fill');
      return t.includes(f);
    });
  }
  if (limit && list.length > limit) list = list.slice(0, limit);
  let out = '', i = 0;
  while (i < list.length) {
    const t = list[i]; let j = i; while (j < list.length && list[j].t === t.t) j++;
    const run = list.slice(i, j);
    if (run.length >= 2) {
      const gid = 'ag' + (actGid++);
      out += '<div class="tl-item tl-group"><span class="tl-dot"></span>' +
        '<button type="button" class="tl-ghead" aria-expanded="false" aria-controls="' + gid + '" onclick="actToggle(\'' + gid + '\')">' +
        '<span class="tl-title">' + t.t + ' ' + countHTML(run.length, 'on') + '</span>' +
        '<span class="tl-meta">Latest · ' + run[0].m + '</span>' +
        '<span class="tl-chev" aria-hidden="true">' + ic('chev', 15) + '</span></button>' +
        '<div class="tl-children" id="' + gid + '" hidden>' +
        run.map(x => '<div class="tl-sub"><span class="tl-subdot"></span><div class="tl-sub-b"><div class="tl-subt">' + (x.s || x.t) + '</div><div class="tl-meta">' + x.m + '</div>' + changesHTML(x) + '</div></div>').join('') +
        '</div></div>';
    } else {
      out += '<div class="tl-item' + (t.tone ? ' ' + esc(t.tone) : '') + '"><span class="tl-dot"></span><div class="tl-title">' + t.t + '</div><div class="tl-meta">' + t.m + '</div>' + (t.s ? '<div class="tl-meta">' + t.s + '</div>' : '') + changesHTML(t) + '</div>';
    }
    i = j;
  }
  return out || emptyHTML('No matching activities.', { sm: true, left: true });
}
/* Activity log card: collapsed by default. The whole header toggles it (click delegated below);
   the filter dropdown and the chevron button sit in the block actions. */
function toggleActCard(btn, forceOpen) {
  const card = document.getElementById('actCard'); if (!card) return;
  const open = forceOpen !== undefined ? !!forceOpen : card.classList.contains('is-collapsed');
  card.classList.toggle('is-collapsed', !open);
  const chev = document.getElementById('actCardChev');
  if (chev) { chev.setAttribute('aria-expanded', open ? 'true' : 'false'); chev.setAttribute('aria-label', (open ? 'Collapse' : 'Expand') + ' activity log'); }
}
function filterActivity(v) {
  const box = document.getElementById('qTimelineBox'); if (box) box.innerHTML = activityHTML(CUR_REQ.activity, null, v);
  toggleActCard(null, true);
}
function activityLogCard(a) {
  const list = Array.isArray(a) ? a : [];
  return block('Activity log', 'history',
    '<div class="timeline" id="qTimelineBox">' + activityHTML(list, null, 'status') + '</div>',
    { id: 'actCard', cls: 'act-card is-collapsed', actions:
      '<span class="act-filter"><select class="select" id="actFilterSel" aria-label="Filter activities" onchange="filterActivity(this.value)"><option value="status">Archived &amp; Status</option><option value="code">Code updates</option><option value="email">Emails</option><option value="edit">Item edits</option></select></span>' +
      '<button type="button" class="icon-btn ghost sm act-chev" id="actCardChev" aria-expanded="false" aria-controls="actCard" aria-label="Expand activity log" title="Expand / collapse" onclick="toggleActCard(this)">' + ic('chev', 16) + '</button>' });
}
document.addEventListener('click', e => {
  const h = e.target.closest('.act-card > .block-h');
  if (h && !e.target.closest('.block-a')) toggleActCard();
});
function actToggle(id) {
  const el = document.getElementById(id); if (!el) return;
  const open = el.hidden; el.hidden = !open;
  const head = el.previousElementSibling; if (head) head.setAttribute('aria-expanded', open ? 'true' : 'false');
}
