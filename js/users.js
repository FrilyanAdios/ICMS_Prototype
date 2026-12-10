/* User management, series setup, site assignment (System Admin) */
/* ════════ USER MANAGEMENT (System Admin) ════════ */
const ALL_ROLES = [['requestor', 'Requestor'], ['approver', 'Approver'], ['editor', 'Editor'], ['entity', 'Entity Admin'], ['admin', 'BC Admin'], ['superadmin', 'System Admin']];
let USERS = [
  { name: 'Hussein Maulana', email: 'husein.maulana@escolifesciences.com', entity: 'Esco Bintan Indonesia', roles: ['requestor'] },
  { name: 'Dewi Lestari', email: 'dewi.lestari@escolifesciences.com', entity: 'Esco Bintan Indonesia', roles: ['approver'] },
  { name: 'Tomi Hartono', email: 'tomi.hartono@escolifesciences.com', entity: 'Esco Bintan Indonesia', roles: ['approver'] },
  { name: 'Rahmat Subagja', email: 'rahmat.subagja@escolifesciences.com', entity: 'Esco Micro', roles: ['approver'] },
  { name: 'Sari Wulandari', email: 'sari.wulandari@escolifesciences.com', entity: 'Esco Micro', roles: ['approver'] },
  { name: 'Antonitte', email: 'antonitte@escolifesciences.com', entity: 'Esco Micro', roles: ['admin'] },
  { name: 'Inggit Pramudya', email: 'inggit.pramudya@escolifesciences.com', entity: 'Esco Bintan Indonesia', roles: ['admin'] },
  { name: 'Rina Tanggara', email: 'rina.tanggara@escolifesciences.com', entity: 'Esco Utama', roles: ['requestor'] },
  { name: 'Budi Prakoso', email: 'budi.prakoso@escolifesciences.com', entity: 'Esco Bintan Indonesia', roles: ['requestor'] },
  { name: 'Dani Saputra', email: 'dani.saputra@escolifesciences.com', entity: 'Esco Malaysia', roles: ['requestor'] },
  { name: 'Maya Iskandar', email: 'maya.iskandar@escolifesciences.com', entity: 'Esco Lifesciences (HQ)', roles: ['superadmin'] },
  { name: 'Indra Setiawan', email: 'indra.setiawan@escolifesciences.com', entity: 'Esco Bintan Indonesia', roles: ['approver'] },
  { name: 'Gintautas Jonaitis', email: 'gintautas.j@escolifesciences.com', entity: 'Esco Lifesciences (HQ)', roles: ['approver'] },
  { name: 'Chen Wei', email: 'chen.wei@escolifesciences.com', entity: 'Esco Lifesciences (HQ)', roles: ['approver'] },
  { name: 'Gintas Petrauskas', email: 'gintas.p@escolifesciences.com', entity: 'Esco Lifesciences (HQ)', roles: ['admin'] },
  { name: 'Chua Wira Dirgantara', email: 'chua.wira@escolifesciences.com', entity: 'Esco Micro', roles: ['editor'] },
  { name: 'Nur Aisyah', email: 'nur.aisyah@escolifesciences.com', entity: 'Esco Malaysia', roles: ['entity'] },
  { name: 'Somchai Prasert', email: 'somchai.prasert@escolifesciences.com', entity: 'Esco Thailand', roles: ['entity'] }
];
let userTab = 'roles';
function renderUsers() {
  setView('<div class="banner">' + ic('info', 16) + '<div><b>System Admin only.</b> Assign who can access the system and in what role, and set the approval chain per series.</div></div>' +
    '<div class="tabs"><div class="tab ' + (userTab === 'roles' ? 'active' : '') + '" onclick="userTab=\'roles\';renderUsers()">Users &amp; roles</div>' +
    '<div class="tab ' + (userTab === 'approval' ? 'active' : '') + '" onclick="userTab=\'approval\';renderUsers()">Request flow setup</div></div>' +
    (userTab === 'roles' ? usersRolesView() : approvalSetupView()));
}
function hasUserOverrides(u) {
  return !!(u && u.permOverrides && Object.keys(u.permOverrides).length);
}
function userEffectivePerm(u, key) {
  const role = (u && u.roles && u.roles[0]) || 'requestor';
  if (typeof isPermLocked === 'function' && isPermLocked(role, key)) return false;
  if (u && u.permOverrides && Object.prototype.hasOwnProperty.call(u.permOverrides, key)) {
    return !!u.permOverrides[key];
  }
  return typeof roleDefaultPerm === 'function' ? roleDefaultPerm(role, key) : false;
}
function usersRolesView() {
  return block('Users &amp; roles', 'users',
    '<table><thead><tr><th>Name</th><th>Email</th><th>ESCO entity</th><th>Roles — click to toggle</th><th></th></tr></thead><tbody>' +
    USERS.map((u, i) => '<tr><td><div class="t-desc" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><span>' + esc(u.name) + '</span>' + (hasUserOverrides(u) ? '<span class="badge b-wait">Override</span>' : '') + '</div></td><td class="t-sub">' + esc(u.email) + '</td><td>' + esc(u.entity || '—') + '</td>' +
      '<td><div style="display:flex;gap:6px;flex-wrap:wrap">' + ALL_ROLES.map(([rid, rl]) => '<button class="role-chip' + (u.roles[0] === rid ? ' on' : '') + '" onclick="setUserRole(' + i + ',\'' + rid + '\')">' + rl + '</button>').join('') + '</div></td>' +
      '<td style="text-align:right;white-space:nowrap"><div style="display:inline-flex;gap:4px">' +
      '<button class="icon-btn" title="Permissions" aria-label="Permissions for ' + esc(u.name) + '" onclick="openUserPermsModal(' + i + ')">' + ic('shield', 15) + '</button>' +
      '<button class="icon-btn danger" title="Remove user" onclick="removeUser(' + i + ')">' + ic('trash', 15) + '</button></div></td></tr>').join('') +
    '</tbody></table>', {
      sub: 'Click a role to grant or revoke it (resets permission overrides to that role\'s defaults). Use the shield icon to customize individual permissions.',
    actions: '<button class="btn btn-primary" onclick="openUserForm()">' + ic('plus', 16) + ' Add user</button>'
  });
}
function setUserRole(i, r) { USERS[i].roles = [r]; USERS[i].permOverrides = {}; renderUsers(); if (typeof buildNav === 'function') buildNav(); toast('Role updated — permissions reset to role defaults'); }
function openUserPermsModal(i) {
  const u = USERS[i]; if (!u) return;
  const role = u.roles[0] || 'requestor';
  const roleLabel = (ALL_ROLES.find(x => x[0] === role) || [role, role])[1];
  const hasOvr = hasUserOverrides(u);
  let lastGroup = '';
  const body = (typeof PERMS_CATALOG !== 'undefined' ? PERMS_CATALOG : []).map(sec => {
    let h = '';
    if (sec.group !== lastGroup) {
      lastGroup = sec.group;
      h += '<div style="font-size:var(--fs-label);font-weight:700;letter-spacing:.04em;color:var(--fg-2);margin:14px 0 6px;padding-bottom:4px;border-bottom:1px solid var(--border)">' + esc(sec.group) + '</div>';
    }
    if (sec.sub) h += '<div style="font-size:var(--fs-sub);font-weight:600;color:var(--fg-2);margin:8px 0 4px">' + esc(sec.sub) + '</div>';
    h += sec.items.map(([key, label]) => {
      const locked = typeof isPermLocked === 'function' && isPermLocked(role, key);
      const on = userEffectivePerm(u, key);
      const def = typeof roleDefaultPerm === 'function' ? roleDefaultPerm(role, key) : false;
      const isOvr = !locked && on !== def;
      return '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:7px 0;border-bottom:1px solid var(--border-2, var(--border))">' +
        '<div style="display:flex;align-items:center;gap:8px;min-width:0"><span style="font-size:var(--fs-body);color:' + (locked ? 'var(--fg-3)' : 'var(--fg)') + '">' + esc(label) + '</span>' +
        (isOvr ? '<span class="badge b-wait">Override</span>' : '') + '</div>' +
        (locked
          ? '<span class="badge" style="color:var(--fg-3)">Locked</span>'
          : '<label class="switch' + (on ? ' on' : '') + '"><input type="checkbox" ' + (on ? 'checked' : '') + ' onchange="toggleUserPerm(' + i + ',\'' + key + '\',this.checked)"><span class="switch-k"></span></label>') +
        '</div>';
    }).join('');
    return h;
  }).join('');
  openModal('<div class="modal wide"><div class="modal-head"><div><div class="mt" style="display:flex;align-items:center;gap:8px">' + ic('shield', 18) + ' Permissions — ' + esc(u.name) + (hasOvr ? ' <span class="badge b-wait">Override</span>' : '') + '</div>' +
    '<div class="ms">Role: <b>' + esc(roleLabel) + '</b> · Locked permissions are unavailable to this role.</div></div><button class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body" style="max-height:62vh;overflow-y:auto">' + body + '</div>' +
    '<div class="modal-foot" style="justify-content:space-between">' +
      '<button type="button" class="btn" ' + (hasOvr ? '' : 'disabled ') + 'onclick="resetUserPerms(' + i + ')">Reset to role defaults</button>' +
      '<button type="button" class="btn btn-primary" onclick="closeModal()">Done</button>' +
    '</div></div>');
}
function toggleUserPerm(i, key, checked) {
  const u = USERS[i]; if (!u) return;
  const role = u.roles[0] || 'requestor';
  if (typeof isPermLocked === 'function' && isPermLocked(role, key)) return;
  u.permOverrides = u.permOverrides || {};
  const def = typeof roleDefaultPerm === 'function' ? roleDefaultPerm(role, key) : false;
  if (checked === def) delete u.permOverrides[key];
  else u.permOverrides[key] = checked;
  openUserPermsModal(i);
  renderUsers();
  if (typeof buildNav === 'function') buildNav();
}
function resetUserPerms(i) {
  const u = USERS[i]; if (!u) return;
  u.permOverrides = {};
  openUserPermsModal(i);
  renderUsers();
  if (typeof buildNav === 'function') buildNav();
  toast('Permissions reset to role defaults');
}
function removeUser(i) { const u = USERS[i]; confirmModal('Remove user?', '“' + u.name + '” will lose all access to the system.', 'Remove user', () => { USERS.splice(i, 1); renderUsers(); toast('User removed'); }); }
function openUserForm() {
  openModal('<div class="modal"><div class="modal-head"><div class="mt">Add user</div><button class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body"><div class="form-row"><div class="field"><label>Full name <span class="req">*</span></label><input class="input" id="uf_name" placeholder="e.g. Andi Wijaya"></div>' +
    '<div class="field"><label>Email <span class="req">*</span></label><input class="input" id="uf_email" placeholder="name@escolifesciences.com"></div></div>' +
    '<div class="form-row"><div class="field"><label>ESCO entity <span class="req">*</span></label><select class="select" id="uf_entity">' + escoOpts('') + '</select></div>' +
    '<div class="field"><label>Role <span class="req">*</span></label><select class="select" id="uf_role">' + ALL_ROLES.map(([rid, rl]) => '<option value="' + rid + '">' + rl + '</option>').join('') + '</select><div class="hint">Each person has exactly one role.</div></div></div></div>' +
    '<div class="modal-foot"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="saveUser()">Add user</button></div></div>');
}
function saveUser() {
  const name = (document.getElementById('uf_name').value || '').trim();
  const email = (document.getElementById('uf_email').value || '').trim();
  if (!name || !email) { toast('Name and email are required', false); return; }
  USERS.push({ name, email, entity: document.getElementById('uf_entity').value, roles: [document.getElementById('uf_role').value] });
  closeModal(); renderUsers(); toast('User added');
}
let siteSeriesActive = {};
function siteActive(siteId, seriesId) { if (!siteSeriesActive[siteId]) siteSeriesActive[siteId] = {}; if (siteSeriesActive[siteId][seriesId] === undefined) siteSeriesActive[siteId][seriesId] = true; return siteSeriesActive[siteId][seriesId]; }
function setSiteSeries(siteId, seriesId, on) { if (!siteSeriesActive[siteId]) siteSeriesActive[siteId] = {}; siteSeriesActive[siteId][seriesId] = on; }
function removeSiteFromSeries(seriesId, siteId) {
  const st = siteById(siteId), s = SERIES.find(x => x.id === seriesId);
  confirmModal('Remove site from this series?', '“' + st.name + '” will no longer be available for ' + s.name + '. You can re-enable it from Site-Series Activation.', 'Remove', function () { setSiteSeries(siteId, seriesId, false); renderUsers(); toast('Site removed from ' + s.name); });
}
function approvalSetupView() {
  // the collapsible site/series panels are the body of the one titled section
  let h = siteActivationCard();
  SERIES.forEach(s => { h += seriesSetupCard(s); });
  return block('Request flow setup', 'settings', h, {
    cls: 'flow-setup',
    sub: 'Activate which series each site can use, then per series toggle <b>approval</b> and <b>editor</b>, and set who does what <b>per site</b>.<br><br>Per series: toggle Requires approval / Requires editor. Per site: tick Site manager, set Final approval, Bulk &amp; Bulk approval, Editor, and Input in BC. Tap a series to expand.',
    actions: '<button class="btn btn-sm" onclick="setupAll(true)">Expand all</button><button class="btn btn-sm" onclick="setupAll(false)">Collapse all</button>'
  });
}
function setSeriesFlag(seriesId, key, val) { const s = SERIES.find(x => x.id === seriesId); if (!s) return; s[key] = val; renderUsers(); toast((key === 'approval' ? 'Approval ' : 'Editor ') + (val ? 'enabled' : 'disabled') + ' — ' + s.name); }
function seriesTog(seriesId, key, on, title, desc) {
  return '<label class="stog"><div class="stog-txt"><b>' + title + '</b><div class="t-sub">' + desc + '</div></div>' +
    '<span class="switch' + (on ? ' on' : '') + '"><input type="checkbox" ' + (on ? 'checked' : '') + ' onchange="setSeriesFlag(\'' + seriesId + '\',\'' + key + '\',this.checked)"><span class="switch-k"></span></span></label>';
}
function seriesSetupCard(s) {
  const bid = 'sb_' + s.id, open = !!openSetup[bid], appr = !!s.approval, ed = !!s.editor;
  const active = SITES.filter(st => siteActive(st.id, s.id));
  const cols = ['<th>Site</th>'];
  if (appr) cols.push('<th>Site manager</th>', '<th>Final approval</th>');
  cols.push('<th>Bulk</th>', '<th>Bulk approval</th>');
  if (ed) cols.push('<th>Editor</th>');
  cols.push('<th>Input in BC</th>', '<th style="text-align:right">Actions</th>');
  const rows = active.map(st => {
    const f = flowFor(s.id, st.id), sid = s.id, stid = st.id;
    const open2 = 'onclick="openSiteAssign(\'' + sid + '\',\'' + stid + '\')"';
    const nameSpan = (v) => '<span class="fname clk" title="Click to edit" ' + open2 + '>' + fName(v) + '</span>';
    const edName = (f.editorSellable && f.editorSellable !== 'To be assigned' ? esc(f.editorSellable) : 'S?') + ' / ' + (f.editorNonSellable && f.editorNonSellable !== 'To be assigned' ? esc(f.editorNonSellable) : 'NS?');
    let tds = '<td><div class="t-desc">' + esc(st.name) + '</div><div class="t-sub">' + esc(st.tag) + '</div></td>';
    if (appr) {
      tds += '<td><div class="fcell' + (f.siteApprovalOn ? '' : ' cell-off') + '">' + fChk(sid, stid, 'siteApprovalOn') + (f.siteApprovalOn ? nameSpan(f.siteApproval) : '') + '</div></td>';
      tds += '<td>' + nameSpan(f.adminApproval) + '</td>';
    }
    tds += '<td><div class="fcell' + (f.bulkOn ? '' : ' cell-off') + '">' + fChk(sid, stid, 'bulkOn') + '</div></td>';
    tds += '<td><div class="fcell' + (f.bulkOn && f.bulkApprovalOn ? '' : ' cell-off') + '">' + fChk(sid, stid, 'bulkApprovalOn', !f.bulkOn) + (f.bulkOn && f.bulkApprovalOn ? nameSpan(f.bulkApproval) : '') + '</div></td>';
    if (ed) tds += '<td>' + nameSpan(edName) + '</td>';
    tds += '<td><span class="clk" title="Click to edit" ' + open2 + '>' + (f.bcInput && f.bcInput !== 'To be assigned' ? esc(f.bcInput) : '<span class="t-sub">set…</span>') + '</span>' + (f.bcInput && f.bcInput !== 'To be assigned' ? '<div class="notify-line" style="margin-top:4px"><span>notified on BC input</span></div>' : '') + '</td>';
    tds += '<td style="text-align:right"><div style="display:inline-flex;gap:6px"><button class="icon-btn" title="Edit request flow" ' + open2 + '>' + ic('pencil', 15) + '</button><button class="icon-btn danger" title="Remove from this series" onclick="removeSiteFromSeries(\'' + sid + '\',\'' + stid + '\')">' + ic('x', 15) + '</button></div></td>';
    return '<tr>' + tds + '</tr>';
  }).join('');
  const table = '<div class="tbl-scroll"><table class="setup-tbl"><thead><tr>' + cols.join('') + '</tr></thead><tbody>' + (active.length ? rows : '<tr><td colspan="' + cols.length + '"><div class="empty">No sites activated — enable them in Site-Series Activation above.</div></td></tr>') + '</tbody></table></div>';
  const toggles = '<div class="series-toggles">' +
    seriesTog(s.id, 'approval', appr, 'Requires approval', 'Requests route through Site manager, then Final approval, before the code is generated.') +
    seriesTog(s.id, 'editor', ed, 'Requires editor', 'An Editor edits the item-line data after the code is generated — Editors cannot approve.') + '</div>';
  let legendTxt;
  if (appr && ed) legendTxt = 'Tick <b>Site manager</b> per site (Final approval always applies). Striped = off. Editor &amp; Final approval names are set via the pencil.';
  else if (appr) legendTxt = 'Tick <b>Site manager</b> per site — Final approval always applies when approval is on. Striped = off.';
  else if (ed) legendTxt = 'This series is <b>auto-approved</b>. Set the Editor and Input-in-BC names via the pencil.';
  else legendTxt = 'This series is <b>auto-approved</b> with no editor. Only Bulk and Input in BC apply.';
  const legend = '<div class="section-sub" style="margin-bottom:12px;display:flex;align-items:center;gap:6px">' + legendTxt + ' ' + infoTip('Series toggles above control whether approval / editor apply to the whole series. Per site you set who: Site manager (tick to require), Bulk & Bulk approval, and Input in BC. Click a name or the pencil to assign people.') + '</div>';
  const anyBulk = active.some(st => flowFor(s.id, st.id).bulkOn);
  const badges = '<span class="sb-badge ' + (appr ? 'on' : 'off') + '">Approval ' + (appr ? 'on' : 'off') + '</span>' +
    '<span class="sb-badge ' + (ed ? 'ed' : 'off') + '">Editor ' + (ed ? 'on' : 'off') + '</span>' +
    (anyBulk ? '<span class="sb-badge on">Bulk</span>' : '');
  return '<div class="setup-block">' +
    '<div class="sb-toggle" onclick="toggleSetup(\'' + bid + '\')"><div class="sb-ttl">' + esc(s.name) + ' <span class="t-sub">' + esc(GROUP_LABEL[s.group] || s.group) + '</span></div>' +
    '<div class="sb-badges">' + badges + '</div><span class="sb-chev" id="chev_' + bid + '"' + (open ? ' style="transform:rotate(180deg)"' : '') + '>' + ic('chev', 16) + '</span></div>' +
    '<div class="sb-content" id="' + bid + '" style="display:' + (open ? 'block' : 'none') + '"><div class="sb-sites">' + toggles + legend + table + '</div></div></div>';
}
function assignTgl(cb, ids) { ids.forEach(id => { const e = document.getElementById(id); if (e) e.disabled = !cb.checked; }); }
function assignBulkOn(cb) { const ba = document.getElementById('ck_bulkappr'); if (ba) { ba.disabled = !cb.checked; if (!cb.checked) ba.checked = false; } const sb = document.getElementById('sa_bulk'); if (sb) sb.disabled = !(cb.checked && ba && ba.checked); }
function openSiteAssign(seriesId, siteId) {
  const s = SERIES.find(x => x.id === seriesId), st = siteById(siteId), f = flowFor(seriesId, siteId);
  const apprPool = USERS.filter(u => u.roles.some(r => ['approver', 'admin', 'superadmin'].includes(r)));
  const adminPool = USERS.filter(u => u.roles.some(r => ['admin', 'superadmin'].includes(r)));
  const edPool = USERS.filter(u => u.roles.some(r => ['editor', 'admin'].includes(r)));
  const tog = (ckId, on, title, tip, onchange) => '<label class="assign-tog"><input type="checkbox" class="ck" id="' + ckId + '" ' + (on ? 'checked' : '') + ' onchange="' + onchange + '"> <span>' + title + '</span>' + (tip ? ' ' + infoTip(tip) : '') + '</label>';
  let body = '';
  if (s.approval) {
    body += '<div class="line-sec" style="margin-bottom:10px">Approval ' + infoTip('Tick Site manager if this site needs a first approver. Final approval always applies while approval is on for this series.') + '</div>' +
      '<div class="field" style="margin-bottom:14px">' + tog('ck_site', f.siteApprovalOn, 'Site manager', 'Default approver announced to requestors — they can pick a different Approver in New Request. Notified of the request.', "assignTgl(this,['sa_site'])") +
      '<select class="select" id="sa_site" style="margin-top:6px" ' + (f.siteApprovalOn ? '' : 'disabled') + '>' + selOpts(apprPool, f.siteApproval) + '</select></div>' +
      '<div class="field" style="margin-bottom:18px"><label>Final approval</label><select class="select" id="sa_admin">' + selOpts(adminPool, f.adminApproval) + '</select><div class="hint">Mandatory approver for this series. This person is notified of the request.</div></div>';
  }
  body += '<div class="line-sec" style="margin-bottom:10px">Bulk request</div>' +
    '<div class="field" style="margin-bottom:12px">' + tog('ck_bulkon', f.bulkOn, 'Enable bulk requests', 'Requestors can reserve a range of running codes (up to 50) for this site.', "assignBulkOn(this)") + '</div>' +
    '<div class="field" style="margin-bottom:18px">' + tog('ck_bulkappr', f.bulkApprovalOn, 'Bulk Request approval', 'A Bulk Request PIC (Approver or Admin) re-validates the offline approval before codes are reserved. Off = auto-reserved on submit.', "assignTgl(this,['sa_bulk'])") +
    '<select class="select" id="sa_bulk" style="margin-top:6px" ' + (f.bulkOn && f.bulkApprovalOn ? '' : 'disabled') + '>' + selOpts(apprPool, f.bulkApproval) + '</select></div>';
  if (s.editor) {
    body += '<div class="line-sec" style="margin-bottom:10px">Editor ' + infoTip('Editor edits the item-line data after the code is generated. Editors cannot approve.') + '</div>' +
      '<div class="form-row"><div class="field"><label>Editor (Sellable)</label><select class="select" id="sa_eds">' + selOpts(edPool, f.editorSellable) + '</select></div>' +
      '<div class="field"><label>Editor (Non-sellable)</label><select class="select" id="sa_edn">' + selOpts(edPool, f.editorNonSellable) + '</select></div></div>';
  }
  body += '<div class="field" style="margin-top:18px"><label>Input in BC ' + infoTip('Business Central PIC who creates the item records once codes are generated.') + '</label><select class="select" id="sa_bc">' + selOpts(adminPool, f.bcInput) + '</select>' + bellLine(f.bcInput, 'when codes are issued in BC') + '</div>';
  openModal2('<div class="modal" style="max-width:560px"><div class="modal-head"><div><div class="mt">Request flow — ' + esc(st.name) + ' (' + esc(st.tag) + ')</div><div class="ms">' + esc(s.name) + ' · ' + esc(GROUP_LABEL[s.group] || s.group) + '</div></div><button class="x-btn" onclick="closeModal2()">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body">' + body + '</div><div class="modal-foot"><button class="btn" onclick="closeModal2()">Cancel</button><button class="btn btn-primary" onclick="saveSiteAssign(\'' + seriesId + '\',\'' + siteId + '\')">Save</button></div></div>');
}
function saveSiteAssign(seriesId, siteId) {
  const f = flowFor(seriesId, siteId), chk = id => { const e = document.getElementById(id); return e ? e.checked : undefined; }, val = id => { const e = document.getElementById(id); return e ? e.value : undefined; };
  const s = SERIES.find(x => x.id === seriesId);
  if (s.approval) { f.siteApprovalOn = !!chk('ck_site'); if (val('sa_site') !== undefined) f.siteApproval = val('sa_site'); if (val('sa_admin') !== undefined) f.adminApproval = val('sa_admin'); }
  f.bulkOn = !!chk('ck_bulkon'); f.bulkApprovalOn = f.bulkOn && !!chk('ck_bulkappr'); if (val('sa_bulk') !== undefined) f.bulkApproval = val('sa_bulk');
  if (s.editor) { if (val('sa_eds') !== undefined) f.editorSellable = val('sa_eds'); if (val('sa_edn') !== undefined) f.editorNonSellable = val('sa_edn'); }
  if (val('sa_bc') !== undefined) f.bcInput = val('sa_bc');
  closeModal2(); renderUsers(); toast('Request flow updated');
}
function siteActivationCard() {
  const bid = 'sb_activation';
  const cols = '<th>Site</th>' + SERIES.map(s => '<th style="text-align:center">Series ' + esc(s.prefix) + '</th>').join('') + '<th style="text-align:right">Actions</th>';
  const rows = SITES.map((st, k) => {
    let tds = '<td><div class="t-desc">' + esc(st.name) + '</div><div class="t-sub">' + esc(st.tag) + '</div></td>';
    tds += SERIES.map(se => '<td style="text-align:center"><input type="checkbox" class="ck" ' + (siteActive(st.id, se.id) ? 'checked' : '') + ' onchange="setSiteSeries(\'' + st.id + '\',\'' + se.id + '\',this.checked)"></td>').join('');
    tds += '<td style="text-align:right"><div style="display:inline-flex;gap:6px"><button class="icon-btn" title="Rename site" onclick="openSiteForm(' + k + ')">' + ic('pencil', 15) + '</button><button class="icon-btn danger" title="Remove site" onclick="removeSite(' + k + ')">' + ic('x', 15) + '</button></div></td>';
    return '<tr>' + tds + '</tr>';
  }).join('');
  return '<div class="setup-block">' +
    '<div class="sb-toggle" onclick="toggleSetup(\'' + bid + '\')"><div class="sb-ttl">Site-Series Activation <span class="t-sub">Control which series are available at each site · sites are shared across all series</span></div>' +
    '<span class="sb-chev" id="chev_' + bid + '" style="transform:rotate(180deg)">' + ic('chev', 16) + '</span></div>' +
    '<div class="sb-content" id="' + bid + '" style="display:block"><div class="sb-sites">' +
    '<div class="tbl-scroll"><table><thead><tr>' + cols + '</tr></thead><tbody>' + (SITES.length ? rows : '<tr><td colspan="' + (SERIES.length + 2) + '"><div class="empty">No sites yet — add one.</div></td></tr>') + '</tbody></table></div>' +
    '<div style="display:flex;justify-content:center;margin-top:14px"><button class="btn" onclick="openSiteForm(null)">' + ic('plus', 15) + ' Add site</button></div>' +
    '</div></div></div>';
}
let openSetup = { sb_activation: true };
function setupAll(open) { openSetup['sb_activation'] = open; SERIES.forEach(s => openSetup['sb_' + s.id] = open); document.querySelectorAll('.sb-content').forEach(el => { el.style.display = open ? 'block' : 'none'; }); document.querySelectorAll('.sb-chev').forEach(c => { c.style.transform = open ? 'rotate(180deg)' : ''; }); }
function toggleSetup(id) { const el = document.getElementById(id); if (!el) return; const open = el.style.display === 'none'; openSetup[id] = open; el.style.display = open ? 'block' : 'none'; const c = document.getElementById('chev_' + id); if (c) c.style.transform = open ? 'rotate(180deg)' : ''; }
function setFlowFlag(sid, stid, key, on) { const f = flowFor(sid, stid); f[key] = on; if (key === 'bulkOn' && !on) f.bulkApprovalOn = false; renderUsers(); }
function fName(v) { return (v && v !== 'To be assigned') ? esc(v) : '<span class="t-sub">set…</span>'; }
function fChk(sid, stid, onKey, dis) { return '<input type="checkbox" class="ck" ' + (flowFor(sid, stid)[onKey] ? 'checked' : '') + ' ' + (dis ? 'disabled' : '') + ' onchange="setFlowFlag(\'' + sid + '\',\'' + stid + '\',\'' + onKey + '\',this.checked)">'; }
function selOpts(pool, val) { return '<option value="">Select…</option>' + pool.map(u => '<option' + (val === u.name ? ' selected' : '') + '>' + esc(u.name) + '</option>').join('') + ((val && !pool.some(u => u.name === val)) ? '<option selected>' + esc(val) + '</option>' : ''); }
function openSiteForm(idx) {
  const isEdit = idx !== null && idx !== 'null', s = isEdit ? SITES[idx] : {};
  openModal('<div class="modal"><div class="modal-head"><div class="mt">' + (isEdit ? 'Edit site' : 'Add site') + '</div><button class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body">' +
    '<div class="form-row"><div class="field"><label>Site name <span class="req">*</span></label><input class="input" id="st_name" value="' + esc(s.name || '') + '" placeholder="e.g. Jakarta"></div>' +
    '<div class="field"><label>Site tag <span class="req">*</span></label><input class="input" id="st_tag" value="' + esc(s.tag || '') + '" placeholder="e.g. JKT"></div></div>' +
    '<div class="hint" style="margin-top:-4px">' + (isEdit ? 'Only the name and tag are edited here. Assign people per series from each series block.' : 'New sites are activated for every series by default — adjust in Site-Series Activation. Assign people per series afterwards.') + '</div>' +
    '</div><div class="modal-foot"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="saveSite(' + (isEdit ? idx : 'null') + ')">' + (isEdit ? 'Save site' : 'Add site') + '</button></div></div>');
}
function saveSite(idx) {
  const name = document.getElementById('st_name').value.trim();
  const tag = document.getElementById('st_tag').value.trim().toUpperCase();
  if (!name || !tag) { toast('Site name and tag are required', false); return; }
  if (idx === null || idx === 'null') SITES.push({ id: 'site' + Date.now(), name, tag, pm: 'To be assigned', icm: 'To be assigned', editorSellable: 'To be assigned', editorNonSellable: 'To be assigned', bcInput: 'To be assigned' });
  else Object.assign(SITES[idx], { name, tag });
  closeModal(); renderUsers(); toast('Site saved');
}
function removeSite(idx) {
  const s = SITES[idx];
  confirmModal('Remove site?', '“' + s.name + '” will be removed from every series. Existing requests keep their data; new requests won\'t be able to select it.', 'Remove site', function () { delete siteSeriesActive[s.id]; SITES.splice(idx, 1); renderUsers(); toast('Site removed'); });
}
