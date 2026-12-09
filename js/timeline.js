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
        '<div class="tl-ghead" onclick="actToggle(\'' + gid + '\')">' +
        '<div class="tl-title">' + t.t + ' <span class="tl-count">' + run.length + '</span></div>' +
        '<div class="tl-meta">Latest · ' + run[0].m + '</div>' +
        '<span class="tl-chev" id="chev_' + gid + '">' + ic('chev', 15) + '</span></div>' +
        '<div class="tl-children" id="' + gid + '" style="display:none">' +
        run.map(x => '<div class="tl-sub"><span class="tl-subdot"></span><div style="flex:1;min-width:0"><div class="tl-subt">' + (x.s || x.t) + '</div><div class="tl-meta">' + x.m + '</div>' + changesHTML(x) + '</div></div>').join('') +
        '</div></div>';
    } else {
      out += '<div class="tl-item' + (t.tone ? ' ' + esc(t.tone) : '') + '"><span class="tl-dot"></span><div class="tl-title">' + t.t + '</div><div class="tl-meta">' + t.m + '</div>' + (t.s ? '<div class="tl-meta">' + t.s + '</div>' : '') + changesHTML(t) + '</div>';
    }
    i = j;
  }
  return out || '<div style="font-size:12.5px;color:var(--fg-2);padding:8px 0">No matching activities.</div>';
}
function toggleActCard(btn, forceOpen) {
  const body = document.getElementById('qActBody'); if (!body) return;
  const open = forceOpen !== undefined ? forceOpen : (body.style.display === 'none');
  body.style.display = open ? 'block' : 'none';
  const bb = body.closest('.block-b'); if (bb) bb.style.display = open ? '' : 'none';
  if (btn) btn.style.transform = open ? 'rotate(0deg)' : 'rotate(-90deg)';
}
function activityLogCard(a) {
  const list = Array.isArray(a) ? a : [];
  return block('<span style="white-space:nowrap">Activity log</span>', 'history',
    '<div id="qActBody" style="display:none">' +
      '<div class="timeline" id="qTimelineBox">' + activityHTML(list, null, 'status') + '</div>' +
    '</div>',
    { bodyCls: 'act-collapsed-b', actions: '<div style="display:inline-flex;align-items:center;gap:6px;flex-shrink:0">' +
      '<select id="actFilterSel" onchange="document.getElementById(\'qTimelineBox\').innerHTML=activityHTML(CUR_REQ.activity, null, this.value);toggleActCard(document.getElementById(\'actCardChev\'), true)" style="height:30px;border:1px solid var(--border);border-radius:var(--radius-field);background:var(--bg);color:var(--fg);font-family:var(--font);font-size:var(--fs-label);padding:0 10px;cursor:pointer;width:auto"><option value="status">Archived &amp; Status</option><option value="code">Code updates</option><option value="email">Emails</option><option value="edit">Item edits</option></select>' +
      '<button type="button" id="actCardChev" aria-label="Expand activity log" title="Expand / collapse" onclick="toggleActCard(this)" style="border:0;background:transparent;padding:4px;display:inline-flex;align-items:center;justify-content:center;color:var(--fg-2);cursor:pointer;transition:transform .15s;transform:rotate(-90deg);flex-shrink:0">' + ic('chev', 16) + '</button>' +
    '</div>' }
  ).replace('class="block-b act-collapsed-b"', 'class="block-b" style="display:none"');
}
function actToggle(id) { const el = document.getElementById(id); if (!el) return; const open = el.style.display === 'none'; el.style.display = open ? 'block' : 'none'; const c = document.getElementById('chev_' + id); if (c) c.style.transform = open ? 'rotate(180deg)' : ''; }
