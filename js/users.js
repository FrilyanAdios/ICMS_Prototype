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
  const tab = (id, label) => '<button type="button" role="tab" class="tab' + (userTab === id ? ' active' : '') + '" aria-selected="' + (userTab === id) + '" onclick="userTab=\'' + id + '\';renderUsers()">' + label + '</button>';
  setView(bannerHTML('', 'Assign who can access the system and in what role, and set the approval chain per series.', { title: 'System Admin only.' }) +
    '<div class="tabs" role="tablist" aria-label="User management view">' + tab('roles', 'Users &amp; roles') + tab('approval', 'Request flow setup') + '</div>' +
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
    '<div class="tbl-scroll"><table class="reg-table compact"><thead><tr><th>Name</th><th>Email</th><th>ESCO entity</th><th>Role</th><th class="ta-r">Actions</th></tr></thead><tbody>' +
    USERS.map((u, i) => '<tr><td><div class="tag-row"><span class="t-desc">' + esc(u.name) + '</span>' + (hasUserOverrides(u) ? '<span class="badge b-wait">Override</span>' : '') + '</div></td><td>' + esc(u.email) + '</td><td>' + esc(u.entity || '—') + '</td>' +
      // one role per person: a select, same control as the Add user form
      '<td class="user-role"><select class="select" aria-label="Role for ' + esc(u.name) + '" onchange="setUserRole(' + i + ',this.value)">' + ALL_ROLES.map(([rid, rl]) => '<option value="' + rid + '"' + (u.roles[0] === rid ? ' selected' : '') + '>' + rl + '</option>').join('') + '</select></td>' +
      '<td class="ta-r"><div class="tbl-acts">' +
      '<button type="button" class="icon-btn" title="Permissions" aria-label="Permissions for ' + esc(u.name) + '" onclick="openUserPermsModal(' + i + ')">' + ic('shield', 15) + '</button>' +
      '<button type="button" class="icon-btn danger" title="Remove user" aria-label="Remove ' + esc(u.name) + '" onclick="removeUser(' + i + ')">' + ic('trash', 15) + '</button></div></td></tr>').join('') +
    '</tbody></table></div>', {
      sub: 'Change a role to grant or revoke access (this resets permission overrides to that role\'s defaults). Use the shield icon to customize individual permissions.',
    actions: '<button type="button" class="btn btn-primary" onclick="openUserForm()">' + ic('plus', 16) + ' Add user</button>'
  });
}
function setUserRole(i, r) { USERS[i].roles = [r]; USERS[i].permOverrides = {}; renderUsers(); if (typeof buildNav === 'function') buildNav(); toast('Role updated. Permissions reset to role defaults'); }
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
      h += '<div class="line-sec">' + esc(sec.group) + '</div>';
    }
    if (sec.sub) h += '<div class="perm-sub">' + esc(sec.sub) + '</div>';
    h += sec.items.map(([key, label]) => {
      const locked = typeof isPermLocked === 'function' && isPermLocked(role, key);
      const on = userEffectivePerm(u, key);
      const def = typeof roleDefaultPerm === 'function' ? roleDefaultPerm(role, key) : false;
      const isOvr = !locked && on !== def;
      return '<div class="perm-row' + (locked ? ' locked' : '') + '">' +
        '<div class="tag-row"><span class="perm-l">' + esc(label) + '</span>' + (isOvr ? '<span class="badge b-wait">Override</span>' : '') + '</div>' +
        (locked
          ? '<span class="badge b-draft no-dot">Locked</span>'
          : '<label class="switch' + (on ? ' on' : '') + '"><input type="checkbox" aria-label="' + esc(label) + '" ' + (on ? 'checked' : '') + ' onchange="toggleUserPerm(' + i + ',\'' + key + '\',this.checked)"><span class="switch-k"></span></label>') +
        '</div>';
    }).join('');
    return h;
  }).join('');
  openModal('<div class="modal wide">' + modalHeadHTML('Permissions for ' + esc(u.name) + (hasOvr ? ' <span class="badge b-wait">Override</span>' : ''), { icon: 'shield', sub: 'Role: <b>' + esc(roleLabel) + '</b>' }) +
    '<div class="modal-body">' + body + '</div>' +
    '<div class="modal-foot">' +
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
  openModal('<div class="modal">' + modalHeadHTML('Add user', { icon: 'user' }) +
    '<div class="modal-body"><div class="form-row"><div class="field"><label for="uf_name">Full name <span class="req">*</span></label><input class="input" id="uf_name" placeholder="e.g. Andi Wijaya"></div>' +
    '<div class="field"><label for="uf_email">Email <span class="req">*</span></label><input class="input" id="uf_email" placeholder="name@escolifesciences.com"></div></div>' +
    '<div class="form-row"><div class="field"><label>ESCO entity <span class="req">*</span></label><select class="select" id="uf_entity" aria-label="ESCO entity">' + escoOpts('') + '</select></div>' +
    '<div class="field"><label>Role <span class="req">*</span></label><select class="select" id="uf_role" aria-label="Role">' + ALL_ROLES.map(([rid, rl]) => '<option value="' + rid + '">' + rl + '</option>').join('') + '</select><div class="hint">Each person has exactly one role.</div></div></div></div>' +
    '<div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="button" class="btn btn-primary" onclick="saveUser()">Add user</button></div></div>');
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
    actions: '<button type="button" class="btn btn-sm" onclick="setupAll(true)">Expand all</button><button type="button" class="btn btn-sm" onclick="setupAll(false)">Collapse all</button>'
  });
}
function setSeriesFlag(seriesId, key, val) { const s = SERIES.find(x => x.id === seriesId); if (!s) return; s[key] = val; renderUsers(); toast((key === 'approval' ? 'Approval ' : 'Editor ') + (val ? 'enabled' : 'disabled') + ' for ' + s.name); }
function seriesTog(seriesId, key, on, title, desc) {
  return '<label class="stog"><div class="stog-txt"><b>' + title + '</b><div class="t-sub">' + desc + '</div></div>' +
    '<span class="switch' + (on ? ' on' : '') + '"><input type="checkbox" ' + (on ? 'checked' : '') + ' onchange="setSeriesFlag(\'' + seriesId + '\',\'' + key + '\',this.checked)"><span class="switch-k"></span></span></label>';
}
/* Collapsible setup panel: a real button with aria-expanded; open state is the .open class (look lives in admin.css) */
function setupBlockHTML(bid, title, sub, badges, body) {
  const open = !!openSetup[bid];
  return '<div class="setup-block' + (open ? ' open' : '') + '">' +
    '<button type="button" class="sb-toggle" aria-expanded="' + open + '" aria-controls="' + bid + '" onclick="toggleSetup(\'' + bid + '\')"><span class="sb-ttl">' + title + ' <span class="t-sub">' + sub + '</span></span>' +
    (badges ? '<span class="sb-badges">' + badges + '</span>' : '') + '<span class="sb-chev" aria-hidden="true">' + ic('chev', 16) + '</span></button>' +
    '<div class="sb-content" id="' + bid + '"><div class="sb-sites">' + body + '</div></div></div>';
}
function seriesSetupCard(s) {
  const bid = 'sb_' + s.id, appr = !!s.approval, ed = !!s.editor;
  const active = SITES.filter(st => siteActive(st.id, s.id));
  const cols = ['<th>Site</th>'];
  if (appr) cols.push('<th>Site manager</th>', '<th>Final approval</th>');
  cols.push('<th>Bulk</th>', '<th>Bulk approval</th>');
  if (ed) cols.push('<th>Editor</th>');
  cols.push('<th>Input in BC</th>', '<th class="ta-r">Actions</th>');
  const rows = active.map(st => {
    const f = flowFor(s.id, st.id), sid = s.id, stid = st.id;
    const open2 = 'onclick="openSiteAssign(\'' + sid + '\',\'' + stid + '\')"';
    const nameSpan = (v) => '<span class="fname clk" title="Click to edit" ' + open2 + '>' + fName(v) + '</span>';
    const edName = (f.editorSellable && f.editorSellable !== 'To be assigned' ? esc(f.editorSellable) : 'S?') + ' / ' + (f.editorNonSellable && f.editorNonSellable !== 'To be assigned' ? esc(f.editorNonSellable) : 'NS?');
    let tds = '<td><div class="t-desc">' + esc(st.name) + '</div><div class="t-sub">' + esc(st.tag) + '</div></td>';
    if (appr) {
      tds += '<td><div class="fcell' + (f.siteApprovalOn ? '' : ' cell-off') + '">' + fChk(sid, stid, 'siteApprovalOn', false, 'Site manager approval at ' + st.name) + (f.siteApprovalOn ? nameSpan(f.siteApproval) : '') + '</div></td>';
      tds += '<td>' + nameSpan(f.adminApproval) + '</td>';
    }
    tds += '<td><div class="fcell' + (f.bulkOn ? '' : ' cell-off') + '">' + fChk(sid, stid, 'bulkOn', false, 'Bulk requests at ' + st.name) + '</div></td>';
    tds += '<td><div class="fcell' + (f.bulkOn && f.bulkApprovalOn ? '' : ' cell-off') + '">' + fChk(sid, stid, 'bulkApprovalOn', !f.bulkOn, 'Bulk approval at ' + st.name) + (f.bulkOn && f.bulkApprovalOn ? nameSpan(f.bulkApproval) : '') + '</div></td>';
    if (ed) tds += '<td>' + nameSpan(edName) + '</td>';
    tds += '<td><span class="clk" title="Click to edit" ' + open2 + '>' + (f.bcInput && f.bcInput !== 'To be assigned' ? esc(f.bcInput) : '<span class="t-sub">set…</span>') + '</span>' + (f.bcInput && f.bcInput !== 'To be assigned' ? '<div class="notify-line"><span>notified on BC input</span></div>' : '') + '</td>';
    tds += '<td class="ta-r"><div class="tbl-acts"><button type="button" class="icon-btn" title="Edit request flow" aria-label="Edit request flow for ' + esc(st.name) + '" ' + open2 + '>' + ic('pencil', 15) + '</button><button type="button" class="icon-btn danger" title="Remove from this series" aria-label="Remove ' + esc(st.name) + ' from this series" onclick="removeSiteFromSeries(\'' + sid + '\',\'' + stid + '\')">' + ic('x', 15) + '</button></div></td>';
    return '<tr>' + tds + '</tr>';
  }).join('');
  const table = '<div class="tbl-scroll"><table class="reg-table compact setup-tbl"><thead><tr>' + cols.join('') + '</tr></thead><tbody>' + (active.length ? rows : '<tr><td colspan="' + cols.length + '">' + emptyHTML('No sites activated. Enable them in Site-Series Activation above.', { sm: true }) + '</td></tr>') + '</tbody></table></div>';
  const toggles = '<div class="series-toggles">' +
    seriesTog(s.id, 'approval', appr, 'Requires approval', 'Requests route through Site manager, then Final approval, before the code is generated.') +
    seriesTog(s.id, 'editor', ed, 'Requires editor', 'An Editor edits the item-line data after the code is generated. Editors cannot approve.') + '</div>';
  let legendTxt;
  if (appr && ed) legendTxt = 'Tick <b>Site manager</b> per site (Final approval always applies). Striped = off. Editor &amp; Final approval names are set via the pencil.';
  else if (appr) legendTxt = 'Tick <b>Site manager</b> per site. Final approval always applies when approval is on. Striped = off.';
  else if (ed) legendTxt = 'This series is <b>auto-approved</b>. Set the Editor and Input-in-BC names via the pencil.';
  else legendTxt = 'This series is <b>auto-approved</b> with no editor. Only Bulk and Input in BC apply.';
  const legend = '<div class="section-sub setup-legend"><span>' + legendTxt + '</span>' + infoTip('Series toggles above control whether approval / editor apply to the whole series. Per site you set who: Site manager (tick to require), Bulk & Bulk approval, and Input in BC. Click a name or the pencil to assign people.') + '</div>';
  const anyBulk = active.some(st => flowFor(s.id, st.id).bulkOn);
  // same on/off badges as the Series & Category cards (seriesFlagBadge in series.js)
  const badges = seriesFlagBadge(appr, 'Approval') + seriesFlagBadge(ed, 'Editor') + (anyBulk ? seriesFlagBadge(true, 'Bulk') : '');
  return setupBlockHTML(bid, esc(s.name), esc(GROUP_LABEL[s.group] || s.group), badges, toggles + legend + table);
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
    body += '<div class="line-sec">Approval ' + infoTip('Tick Site manager if this site needs a first approver. Final approval always applies while approval is on for this series.') + '</div>' +
      '<div class="field">' + tog('ck_site', f.siteApprovalOn, 'Site manager', 'Default approver announced to requestors. They can pick a different Approver in New Request. Notified of the request.', "assignTgl(this,['sa_site'])") +
      '<select class="select" id="sa_site" aria-label="Site manager" ' + (f.siteApprovalOn ? '' : 'disabled') + '>' + selOpts(apprPool, f.siteApproval) + '</select></div>' +
      '<div class="field"><label>Final approval</label><select class="select" id="sa_admin" aria-label="Final approval">' + selOpts(adminPool, f.adminApproval) + '</select><div class="hint">Mandatory approver for this series. This person is notified of the request.</div></div>';
  }
  body += '<div class="line-sec">Bulk request</div>' +
    '<div class="field">' + tog('ck_bulkon', f.bulkOn, 'Enable bulk requests', 'Requestors can reserve a range of running codes (up to 50) for this site.', "assignBulkOn(this)") + '</div>' +
    '<div class="field">' + tog('ck_bulkappr', f.bulkApprovalOn, 'Bulk Request approval', 'A Bulk Request PIC (Approver or Admin) re-validates the offline approval before codes are reserved. Off = auto-reserved on submit.', "assignTgl(this,['sa_bulk'])") +
    '<select class="select" id="sa_bulk" aria-label="Bulk Request approval" ' + (f.bulkOn && f.bulkApprovalOn ? '' : 'disabled') + '>' + selOpts(apprPool, f.bulkApproval) + '</select></div>';
  if (s.editor) {
    body += '<div class="line-sec">Editor ' + infoTip('Editor edits the item-line data after the code is generated. Editors cannot approve.') + '</div>' +
      '<div class="form-row"><div class="field"><label>Editor (Sellable)</label><select class="select" id="sa_eds" aria-label="Editor (Sellable)">' + selOpts(edPool, f.editorSellable) + '</select></div>' +
      '<div class="field"><label>Editor (Non-sellable)</label><select class="select" id="sa_edn" aria-label="Editor (Non-sellable)">' + selOpts(edPool, f.editorNonSellable) + '</select></div></div>';
  }
  body += '<div class="line-sec">Business Central</div>' +
    '<div class="field"><label>Input in BC ' + infoTip('Business Central PIC who creates the item records once codes are generated.') + '</label><select class="select" id="sa_bc" aria-label="Input in BC">' + selOpts(adminPool, f.bcInput) + '</select>' + bellLine(f.bcInput, 'when codes are issued in BC') + '</div>';
  openModal2('<div class="modal md">' + modalHeadHTML('Request flow for ' + esc(st.name) + ' (' + esc(st.tag) + ')', { icon: 'route', sub: esc(s.name) + ' · ' + esc(GROUP_LABEL[s.group] || s.group), close: 'closeModal2()' }) +
    '<div class="modal-body form-stack">' + body + '</div><div class="modal-foot"><button type="button" class="btn" onclick="closeModal2()">Cancel</button><button type="button" class="btn btn-primary" onclick="saveSiteAssign(\'' + seriesId + '\',\'' + siteId + '\')">Save</button></div></div>');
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
  const cols = '<th>Site</th>' + SERIES.map(s => '<th class="ta-c">Series ' + esc(s.prefix) + '</th>').join('') + '<th class="ta-r">Actions</th>';
  const rows = SITES.map((st, k) => {
    let tds = '<td><div class="t-desc">' + esc(st.name) + '</div><div class="t-sub">' + esc(st.tag) + '</div></td>';
    tds += SERIES.map(se => '<td class="ta-c"><input type="checkbox" class="ck" aria-label="Series ' + esc(se.prefix) + ' at ' + esc(st.name) + '" ' + (siteActive(st.id, se.id) ? 'checked' : '') + ' onchange="setSiteSeries(\'' + st.id + '\',\'' + se.id + '\',this.checked)"></td>').join('');
    tds += '<td class="ta-r"><div class="tbl-acts"><button type="button" class="icon-btn" title="Rename site" aria-label="Rename ' + esc(st.name) + '" onclick="openSiteForm(' + k + ')">' + ic('pencil', 15) + '</button><button type="button" class="icon-btn danger" title="Remove site" aria-label="Remove ' + esc(st.name) + '" onclick="removeSite(' + k + ')">' + ic('x', 15) + '</button></div></td>';
    return '<tr>' + tds + '</tr>';
  }).join('');
  return setupBlockHTML(bid, 'Site-Series Activation', 'Control which series are available at each site · sites are shared across all series', '',
    '<div class="tbl-scroll"><table class="reg-table compact"><thead><tr>' + cols + '</tr></thead><tbody>' + (SITES.length ? rows : '<tr><td colspan="' + (SERIES.length + 2) + '">' + emptyHTML('No sites yet. Add one.', { sm: true }) + '</td></tr>') + '</tbody></table></div>' +
    '<div class="setup-add"><button type="button" class="btn" onclick="openSiteForm(null)">' + ic('plus', 15) + ' Add site</button></div>');
}
let openSetup = { sb_activation: true };
function setSetupOpen(blk, open) {
  if (!blk) return;
  blk.classList.toggle('open', open);
  const btn = blk.querySelector('.sb-toggle'); if (btn) btn.setAttribute('aria-expanded', open);
}
function setupAll(open) { openSetup['sb_activation'] = open; SERIES.forEach(s => openSetup['sb_' + s.id] = open); document.querySelectorAll('.setup-block').forEach(b => setSetupOpen(b, open)); }
function toggleSetup(id) { const el = document.getElementById(id); if (!el) return; const blk = el.closest('.setup-block'), open = !blk.classList.contains('open'); openSetup[id] = open; setSetupOpen(blk, open); }
function setFlowFlag(sid, stid, key, on) { const f = flowFor(sid, stid); f[key] = on; if (key === 'bulkOn' && !on) f.bulkApprovalOn = false; renderUsers(); }
function fName(v) { return (v && v !== 'To be assigned') ? esc(v) : '<span class="t-sub">set…</span>'; }
function fChk(sid, stid, onKey, dis, label) { return '<input type="checkbox" class="ck"' + (label ? ' aria-label="' + esc(label) + '"' : '') + ' ' + (flowFor(sid, stid)[onKey] ? 'checked' : '') + ' ' + (dis ? 'disabled' : '') + ' onchange="setFlowFlag(\'' + sid + '\',\'' + stid + '\',\'' + onKey + '\',this.checked)">'; }
function selOpts(pool, val) { return '<option value="">Select…</option>' + pool.map(u => '<option' + (val === u.name ? ' selected' : '') + '>' + esc(u.name) + '</option>').join('') + ((val && !pool.some(u => u.name === val)) ? '<option selected>' + esc(val) + '</option>' : ''); }
function openSiteForm(idx) {
  const isEdit = idx !== null && idx !== 'null', s = isEdit ? SITES[idx] : {};
  openModal('<div class="modal">' + modalHeadHTML(isEdit ? 'Edit site' : 'Add site', { icon: 'mappin' }) +
    '<div class="modal-body">' +
    '<div class="form-row"><div class="field"><label for="st_name">Site name <span class="req">*</span></label><input class="input" id="st_name" value="' + esc(s.name || '') + '" placeholder="e.g. Jakarta"></div>' +
    '<div class="field"><label for="st_tag">Site tag <span class="req">*</span></label><input class="input" id="st_tag" value="' + esc(s.tag || '') + '" placeholder="e.g. JKT"></div></div>' +
    '<div class="hint">' + (isEdit ? 'Only the name and tag are edited here. Assign people per series from each series block.' : 'New sites are activated for every series by default; adjust in Site-Series Activation. Assign people per series afterwards.') + '</div>' +
    '</div><div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="button" class="btn btn-primary" onclick="saveSite(' + (isEdit ? idx : 'null') + ')">' + (isEdit ? 'Save site' : 'Add site') + '</button></div></div>');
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
