/* Dashboards per role, matching ICMS Role Dashboards: Technical Requirements (v1.0).
   Computed from prototype data (QUEUE, MY_REQUESTS, FLOW, P3_REGS, P3_ITEMS). */

/* ════════ DATA ════════ */
const DASH_DAY = 864e5;
const DASH_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DASH_BASE = Date.UTC(2026, 6, 3);
const DASH_BASE_REG = Date.UTC(2026, 11, 10);
const DASH_LATE = 3;
const DASH_CAP = 5;

function dashParse(s, year) {
  const m = /(\d{1,2}) ([A-Z][a-z]{2})(?:[a-z]*)(?: (\d{4}))?/.exec(s || '');
  const mo = m ? DASH_MONTHS.indexOf(m[2]) : -1;
  return mo < 0 ? null : Date.UTC(+(m[3] || year || 2026), mo, +m[1]);
}
function dashFmt(t, y) { const d = new Date(t); return d.getUTCDate() + ' ' + DASH_MONTHS[d.getUTCMonth()] + (y === false ? '' : ' ' + d.getUTCFullYear()); }
function dashIso(t) { return new Date(t).toISOString().slice(0, 10); }
function dashPlural(n, w) { return n.toLocaleString('en-US') + ' ' + w + (n === 1 ? '' : 's'); }

const DASH_HIST = (function () {
  let a = 20260703; const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = w => { let r = rnd() * w.reduce((s, x) => s + x, 0); for (let i = 0; i < w.length; i++) { if ((r -= w[i]) < 0) return i; } return w.length - 1; };
  const people = ['Hussein Maulana', 'Rina Tanggara', 'Budi Prakoso', 'Wisnu Aditya Samiadji', 'Sari Lestari', 'Dani Saputra'];
  const items = ['CABLE GLAND M20', 'HEPA FILTER 610X610', 'LED LAMP 24V', 'DOOR HINGE, SS', 'SS304 SHEET 1.2MM', 'FAN MOTOR 230V', 'CASTER WHEEL 4 INCH', 'GASKET, SILICONE'];
  const out = [];
  while (out.length < 142) {
    const age = 7 + Math.floor(Math.pow(rnd(), 1.6) * 358), at = DASH_BASE - age * DASH_DAY, wd = new Date(at).getUTCDay();
    if (wd === 0 || wd === 6) continue;
    const fg = rnd() < .55, bulk = !fg && rnd() < .12;
    const site = pick([50, 24, 26]), days = 1 + pick([5, 4, 2, 1]);
    out.push({
      at, site: ['bintan', 'tc', 'emt'][site], who: people[pick([16, 22, 20, 18, 12, 12])], fg,
      n: bulk ? 8 + Math.floor(rnd() * 13) : 1 + pick([5, 4, 3, 2, 1, 1]),
      days, returned: fg && rnd() < .2, issued: Math.min(DASH_BASE, at + (days + 1 + pick([4, 3, 2])) * DASH_DAY),
      code: '1000' + (4000 + out.length * 3) + '-A0', title: items[pick([1, 1, 1, 1, 1, 1, 1, 1])]
    });
  }
  return out;
})();

function dashReal() {
  const seen = {}, out = [], today = dashToday();
  QUEUE.forEach((q, i) => { if (q.seed) return; seen[q.no] = 1; out.push({ r: q, qi: i }); });
  MY_REQUESTS.forEach((q, i) => { if (!q.seed && !seen[q.no]) out.push({ r: q, mi: i }); });
  return out.map(o => {
    const r = o.r;
    o.at = dashParse(r.requested) || dashParse(r.submitted) || DASH_BASE;
    o.who = r.requestor || ME.name; o.site = r.site; o.n = (r.lines || []).length;
    o.issued = dashIssuedOf(r);
    o.since = dashSinceOf(r, today);
    return o;
  });
}
function dashIssuedOf(r) {
  if (r.status !== 'issued') return null;
  const act = (r.activity || []).find(x => /Issued in BC|Create in BC/i.test(x.t));
  return dashParse(r.issued) || dashParse(act && act.m) || dashParse(r.requested);
}
function dashSinceOf(r, today) {
  const at = dashParse(r.requested) || dashParse(r.submitted) || DASH_BASE, last = (r.activity || []).map(x => dashParse(x.m)).find(x => x);
  return last && last >= at && last <= today ? last : at;
}
function dashInDates(r, vals) { const t = dashIssuedOf(r); return t != null && vals.some(v => { const [a, b] = v.split('|').map(Number); return t >= a && t <= b; }); }
function dashDateOpts(vals) { return (vals || []).map(v => { const [a, b] = v.split('|').map(Number); return [v, dashSpan(a, b)]; }); }

function dashSeedHistory() {
  const pad = t => { const s = dashFmt(t); return s.length < 11 ? '0' + s : s; }, seq = {};
  let code = 2000;
  DASH_HIST.slice().sort((a, b) => a.at - b.at).forEach(h => {
    const y = new Date(h.at).getUTCFullYear(), n = seq[y] = (seq[y] || 100) + 1, type = h.fg ? 'Finished goods' : 'Raw materials', pm = siteById(h.site).pm;
    const lines = Array.from({ length: h.n }, () => ({ type, title: h.title, cat: '—', temp: '—', code: '1000' + (++code) + '-A0', vals: { 'Item status': 'ACTIVE', 'Base unit of measure': 'PCS' } }));
    h.code = lines[0].code;
    const r = {
      no: 'REQ-' + y + '-' + n, site: h.site, requestor: h.who, email: '', due: '—', entity: reqEntities([type]), types: [type], items: h.n, bulk: h.n > 7 && !h.fg,
      submitted: pad(h.at), requested: pad(h.at), approved: h.fg ? pad(h.at + h.days * DASH_DAY) : '—', issued: pad(h.issued), stage: 'issue', status: 'issued', history: true, seed: true, header: { ref: '', remarks: '' },
      hierarchy: h.fg ? [{ name: pm, role: 'Plant Manager, ' + siteById(h.site).name, state: 'done' }, { name: 'Antonitte', role: 'Final approver (Admin)', state: 'done' }] : [{ name: 'Auto-approved (1-series)', role: 'No approval workflow', state: 'done' }],
      lines, activity: [{ t: 'Create in BC', m: pad(h.issued) + ' · Antonitte', s: dashPlural(h.n, 'record') + ' created in Business Central' }, { t: 'Submitted', m: pad(h.at) + ' · ' + h.who }]
    };
    QUEUE.push(r); if (h.who === ME.name) MY_REQUESTS.push(r);
  });
  MY_REQUESTS.forEach(r => { if (r.status === 'issued' && !r.seed && !QUEUE.some(q => q.no === r.no)) QUEUE.push(Object.assign(r, { stage: 'issue', requestor: ME.name, email: ME.email, entity: reqEntities(r.types), history: true })); });
}
function dashToday() {
  let t = DASH_BASE;
  MY_REQUESTS.concat(QUEUE).forEach(r => { t = Math.max(t, dashParse(r.requested) || 0, dashParse(r.issued) || 0); });
  return t;
}
function dashAge(t) { return Math.max(0, Math.round((dashToday() - t) / DASH_DAY)); }

function dashSitesOf(role, name) {
  const keys = { approver: ['siteApproval'], editor: ['editorSellable', 'editorNonSellable'], admin: ['adminApproval', 'bcInput'] }[role] || [];
  const mine = SITES.filter(st => SERIES.some(s => (role !== 'editor' || s.editor) && keys.some(k => flowFor(s.id, st.id)[k] === name)));
  if (mine.length) return mine.map(s => s.id);
  const u = USERS.find(x => x.name === name), byEnt = u && SITES.find(s => (u.entity || '').includes(s.name));
  return [byEnt ? byEnt.id : SITES[0].id];
}

/* ════════ STATE + CONTEXT ════════ */
const dashF = { key: 'all', a: null, b: null, open: false, cus: false, pa: null, pb: null, view: null };
const DASH_PRESETS = [['all', 'All time'], ['today', 'Today'], ['d7', 'Last 7 days'], ['d30', 'Last 30 days'], ['d90', 'Last 90 days'], ['cus', 'Custom range']];
const dashV = { site: 'all', tab: 'all', appTab: 'mine', edTab: 'fill', entTab: 'all', as: 'admin', person: ME.name, ent: 'all' };
let DASH = null;

function dashContext() {
  const pov = ROLE === 'superadmin', role = pov ? dashV.as : ROLE;
  const name = pov ? '' : ROLE_INFO[ROLE].name;
  const c = { role, pov, name, today: role === 'entity' ? DASH_BASE_REG : dashToday() };
  if (role === 'requestor') c.person = pov ? dashV.person : name;
  else if (role === 'entity') {
    c.all = pov ? P3_ENTITIES.map(e => e.code) : p3MyBCs();
    if (!c.all.includes(dashV.ent)) dashV.ent = 'all';
    c.bcs = dashV.ent === 'all' ? c.all : [dashV.ent];
  } else {
    c.all = pov ? SITES.map(s => s.id) : dashSitesOf(role, name);
    if (!c.all.includes(dashV.site)) dashV.site = 'all';
    c.sites = dashV.site === 'all' ? c.all : [dashV.site];
  }
  const real = dashReal(), mineOnly = o => role === 'requestor' ? o.who === c.person : role === 'entity' ? false : c.sites.includes(o.site);
  c.real = real.filter(mineOnly); c.hist = DASH_HIST.filter(mineOnly);
  c.active = c.real.filter(o => !o.r.archived);
  const first = role === 'entity' ? Date.UTC(2026, 10, 29) : Math.min(...DASH_HIST.map(h => h.at));
  const R = { today: [c.today, c.today], d7: [c.today - 6 * DASH_DAY, c.today], d30: [c.today - 29 * DASH_DAY, c.today], d90: [c.today - 89 * DASH_DAY, c.today], cus: [dashF.a, dashF.b] }[dashF.key] || [first, c.today];
  c.a = R[0]; c.b = R[1];
  c.label = dashF.key === 'cus' ? dashSpan(c.a, c.b) : DASH_PRESETS.find(p => p[0] === dashF.key)[1];
  c.inR = t => t >= c.a && t <= c.b;
  return c;
}
function dashSpan(a, b) { return a === b ? dashFmt(a) : dashFmt(a, new Date(a).getUTCFullYear() !== new Date(b).getUTCFullYear()) + ' – ' + dashFmt(b); }

/* ════════ SHARED PIECES ════════ */
function dashRange() { return '<span class="dash-rg">' + ic('calendar', 13) + esc(DASH.label) + '</span>'; }
function dashBtn(label, click, primary) { return '<button type="button" class="btn btn-sm' + (primary ? ' btn-primary' : '') + '" onclick="event.stopPropagation();' + click + '">' + label + '</button>'; }
function dashLink(label, to) { return to ? '<button type="button" class="dash-link" onclick="event.stopPropagation();' + to + '">' + label + ic('aright', 14) + '</button>' : ''; }
function dashMore(shown, total, unit, to) {
  return total > shown ? '<div class="dash-more"><span>Showing ' + shown + ' of ' + total.toLocaleString('en-US') + ' ' + unit + '</span>' + (to ? dashLink('View all', to) : '') + '</div>' : '';
}
function dashSub(text, to) { return to ? '<button type="button" class="dash-sub" onclick="event.stopPropagation();' + to + '">' + text + '</button>' : text; }

function dashStats(tiles) {
  const layout = DASH ? dashGetLayout(DASH.role, [], tiles.map((t, i) => t.k || String(i))) : null;
  const byK = {};
  tiles.forEach((t, i) => { byK[t.k || String(i)] = Object.assign({ _k: t.k || String(i) }, t); });
  const ordered = layout && layout.stats ? layout.stats.map(k => byK[k]).filter(Boolean) : tiles.map((t, i) => Object.assign({ _k: t.k || String(i) }, t));
  return '<div class="stat-grid">' + ordered.map(o => {
    const click = o.to || '';
    const toneCls = (o.accent ? ' is-accent' : '') + (o.tone ? ' tone-' + o.tone : '');
    return '<div class="stat' + (click ? ' is-link' : '') + toneCls + '" data-stat-id="' + esc(o._k) + '">' +
      (click ? '<button type="button" class="dash-hit" onclick="' + click + '" aria-label="' + esc(o.l) + ': ' + o.v + '"></button>' : '') +
      '<span class="dash-drag dash-stat-drag" title="Drag to reorder" aria-label="Drag to reorder" onmousedown="dashArmDrag(this)">' + gripIcon() + '</span>' +
      '<div class="dash-stat-head"><div class="stat-label">' + o.l + '</div>' + (o.ic ? '<span class="dash-stat-ic" aria-hidden="true">' + ic(o.ic, 15) + '</span>' : '') + '</div>' +
      '<div class="stat-num' + (o.accent ? ' accent' : '') + '">' + o.v + '</div>' +
      '<div class="stat-foot"><span>' + (o.f || '') + '</span>' + (o.btn ? '<span class="dash-stat-act">' + o.btn + '</span>' : click ? '<span class="dash-stat-act">' + dashBtn('View', click) + '</span>' : '') + '</div>' +
      '</div>';
  }).join('') + '</div>';
}

/* ════════ CUSTOMIZABLE DRAG & DROP LAYOUT ════════ */
let dashEditing = false;
const DASH_LAYOUT_DEFS = {
  requestor: { stats: ['need', 'wait', 'gen', 'done'], zones: { top: ['req-where'], bottom: ['req-finish', 'req-recent'] } },
  approver: { stats: ['main', 'late', 'ret', 'dec'], zones: { top: ['app-queue'], bottom: ['app-decisions', 'app-time', 'app-returned'] } },
  editor: { stats: ['edit', 'bulk', 'pend', 'done'], zones: { top: ['ed-work'], bottom: ['ed-missing', 'ed-upcoming'] } },
  admin: { stats: [], zones: { top: ['adm-pipe'], left: ['adm-work', 'adm-missing'], right: ['adm-refused', 'adm-volume'] } },
  entity: { stats: ['fix', 'sync', 'can', 'conn'], zones: { left: ['ent-fix', 'ent-bcs'], right: ['ent-skips', 'ent-new'] } }
};
function dashLayoutKey(role) { return 'icms.dash.layout.v2.' + role; }
function dashToggleEdit() { dashEditing = !dashEditing; dashRefresh(); }
function dashHasCustomLayout(role) { try { return !!localStorage.getItem(dashLayoutKey(role)); } catch (e) { return false; } }
function dashResetLayout() {
  if (!DASH) return;
  try { localStorage.removeItem(dashLayoutKey(DASH.role)); } catch (e) { }
  dashRefresh();
  if (typeof toast === 'function') toast('Dashboard layout reset to default', true);
}
function dashGetLayout(role, availWidgets, availStats) {
  const def = DASH_LAYOUT_DEFS[role] || { stats: [], zones: {} };
  let saved = null;
  try { const raw = localStorage.getItem(dashLayoutKey(role)); if (raw) saved = JSON.parse(raw); } catch (e) { }
  const defZones = Object.keys(def.zones);
  const zones = {};
  defZones.forEach(z => { zones[z] = []; });
  if (availWidgets && availWidgets.length) {
    const used = new Set();
    if (saved && saved.zones) {
      defZones.forEach(z => {
        (saved.zones[z] || []).forEach(id => {
          if (availWidgets.includes(id) && !used.has(id)) { zones[z].push(id); used.add(id); }
        });
      });
    }
    defZones.forEach(z => {
      (def.zones[z] || []).forEach(id => {
        if (availWidgets.includes(id) && !used.has(id)) { zones[z].push(id); used.add(id); }
      });
    });
    availWidgets.forEach(id => { if (!used.has(id) && defZones[0]) { zones[defZones[0]].push(id); used.add(id); } });
  }
  const stats = [];
  if (availStats && availStats.length) {
    const usedS = new Set();
    ((saved && saved.stats) || def.stats || []).forEach(id => {
      if (availStats.includes(id) && !usedS.has(id)) { stats.push(id); usedS.add(id); }
    });
    availStats.forEach(id => { if (!usedS.has(id)) { stats.push(id); usedS.add(id); } });
  }
  return { stats, zones };
}
function dashSaveLayout(role, layout) {
  try { localStorage.setItem(dashLayoutKey(role), JSON.stringify(layout)); } catch (e) { }
}
function dashWidget(id, title, icon, body, o) {
  const html = block(title, icon, body, Object.assign({}, o, { cls: ((o && o.cls ? o.cls + ' ' : '') + 'dash-widget') }));
  return html.replace('<section ', '<section data-widget="' + esc(id) + '" ')
    .replace('<header class="block-h">', '<header class="block-h"><span class="dash-drag" title="Drag to move" aria-label="Drag to move" onmousedown="dashArmDrag(this)">' + gripIcon() + '</span>');
}
function dashZone(name, cls, ids, widgets) {
  const content = ids.map(id => widgets[id] || '').join('');
  return '<div class="dash-zone ' + cls + (ids.length ? '' : ' is-empty') + '" data-zone="' + esc(name) + '">' +
    content + '<div class="dash-drop-empty">Drop section here</div></div>';
}
function dashGrid21(leftIds, rightIds, widgets) {
  return '<div class="dash-grid g21' + (!leftIds.length || !rightIds.length ? ' is-single' : '') + '">' +
    dashZone('left', 'dash-col', leftIds, widgets) +
    dashZone('right', 'dash-col', rightIds, widgets) + '</div>';
}
function dashArmDrag(handle) {
  if (!dashEditing) return;
  const el = handle.closest('.dash-widget, .stat');
  if (el) el.setAttribute('draggable', 'true');
}
function dashBindDrag(role) {
  const root = document.querySelector('.dash');
  if (!root) return;
  let dragKind = null, dragId = null;
  const clearOver = () => root.querySelectorAll('.is-drag-over').forEach(x => x.classList.remove('is-drag-over'));
  const disarmAll = () => root.querySelectorAll('[draggable="true"]').forEach(x => x.removeAttribute('draggable'));

  root.addEventListener('mouseup', disarmAll);
  root.addEventListener('dragstart', e => {
    const w = e.target.closest('.dash-widget'), s = e.target.closest('.stat');
    if (w) { dragKind = 'widget'; dragId = w.dataset.widget; w.classList.add('is-dragging'); }
    else if (s) { dragKind = 'stat'; dragId = s.dataset.statId; s.classList.add('is-dragging'); }
    else return;
    if (e.dataTransfer) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragId); }
    setTimeout(() => root.classList.add('dash-is-dragging'), 0);
  });
  root.addEventListener('dragend', () => {
    dragKind = null; dragId = null;
    root.classList.remove('dash-is-dragging');
    root.querySelectorAll('.is-dragging').forEach(x => x.classList.remove('is-dragging'));
    clearOver(); disarmAll();
  });
  root.addEventListener('dragover', e => {
    if (!dragKind) return;
    if (dragKind === 'stat') {
      const t = e.target.closest('.stat');
      if (!t || t.dataset.statId === dragId) return;
      e.preventDefault(); clearOver(); t.classList.add('is-drag-over');
    } else {
      const tw = e.target.closest('.dash-widget'), tz = e.target.closest('.dash-zone');
      if (tw && tw.dataset.widget !== dragId) { e.preventDefault(); clearOver(); tw.classList.add('is-drag-over'); }
      else if (tz && !tw) { e.preventDefault(); clearOver(); tz.classList.add('is-drag-over'); }
    }
  });
  root.addEventListener('drop', e => {
    if (!dragKind) return;
    e.preventDefault();
    const availW = [...root.querySelectorAll('.dash-widget')].map(x => x.dataset.widget);
    const availS = [...root.querySelectorAll('.stat[data-stat-id]')].map(x => x.dataset.statId);
    const layout = dashGetLayout(role, availW, availS);
    if (dragKind === 'stat') {
      const t = e.target.closest('.stat');
      if (!t || t.dataset.statId === dragId) return;
      const from = layout.stats.indexOf(dragId), to = layout.stats.indexOf(t.dataset.statId);
      if (from < 0 || to < 0) return;
      layout.stats.splice(from, 1);
      layout.stats.splice(to, 0, dragId);
      dashSaveLayout(role, layout);
      dashRefresh();
      return;
    }
    const tw = e.target.closest('.dash-widget'), tz = e.target.closest('.dash-zone');
    const targetZone = tw ? tw.closest('.dash-zone') : tz;
    if (!targetZone) return;
    const zName = targetZone.dataset.zone;
    if (!layout.zones[zName]) return;
    Object.keys(layout.zones).forEach(z => { layout.zones[z] = layout.zones[z].filter(id => id !== dragId); });
    if (tw && tw.dataset.widget !== dragId) {
      const rect = tw.getBoundingClientRect();
      const after = targetZone.classList.contains('g3') || targetZone.classList.contains('g2')
        ? e.clientX > rect.left + rect.width / 2
        : e.clientY > rect.top + rect.height / 2;
      let idx = layout.zones[zName].indexOf(tw.dataset.widget);
      if (idx < 0) layout.zones[zName].push(dragId);
      else layout.zones[zName].splice(after ? idx + 1 : idx, 0, dragId);
    } else {
      layout.zones[zName].push(dragId);
    }
    dashSaveLayout(role, layout);
    dashRefresh();
  });
}

/* ════════ FROM THE DASHBOARD TO A FILTERED LIST ════════ */
let DASH_LINKS = [], dashView = null;
function dashTo(page, title, f, o) { return canAccessPage(page) ? 'dashGo(' + (DASH_LINKS.push(Object.assign({ page, title, f: f || {} }, o)) - 1) + ')' : ''; }
function dashReq(title, f, o) {
  const c = DASH, g = Object.assign({}, f);
  if (c.role === 'requestor' && !c.pov) { if (g.Status) g.Status = g.Status.map(s => s === 'issued' ? 'created_bc' : s); return dashTo('my', title, g, o); }
  if (c.role === 'requestor') { if (g.Status && g.Status.includes('generated')) g.Status = g.Status.concat('bc_partial'); g.Requestor = [c.person]; }
  else if (c.sites.length < SITES.length) g.Site = c.sites.slice();
  return dashTo('pending', title, g, o);
}
function dashOne(o) {
  const f = ROLE === 'editor' && o.r.status !== 'generated' ? { Status: [/^pending/.test(o.r.status) ? 'pending' : o.r.status] } : {};
  return dashTo(DASH.role === 'requestor' && !DASH.pov ? 'my' : 'pending', o.r.no, f, { q: o.r.no });
}
function dashDone(title) { const c = DASH, f = { Status: ['issued'] }; if (dashF.key !== 'all') f['Created date'] = [c.a + '|' + c.b]; return dashReq(title, f, { sort: 'newest' }); }
function dashRegs(title, st, to, q) {
  const c = DASH, f = { Status: st }; if (to) f.To = [to]; else if (c.bcs.length < P3_ENTITIES.length) f.To = c.bcs.slice();
  return dashTo('registrations', title, f, { q });
}
function dashGo(n) {
  const v = DASH_LINKS[n]; if (!v) return;
  dashViewClear(true);
  const set = (cats, applied, draft) => cats.forEach(k => { applied[k] = (v.f[k] || []).slice(); draft[k] = applied[k].slice(); });
  if (v.page === 'my') { set(MY_ALL_CATS, myApplied, myDraftF); myQuery = v.q || ''; mySort = v.sort || ''; myPage = 1; }
  else if (v.page === 'pending') { set(Q_ALL_CATS, qApplied, qDraftF); queueQuery = v.q || ''; qSort = v.sort || ''; queuePage = 1; }
  else if (v.page === 'registrations') { set(P3_REG_CATS, p3RegApplied, p3RegDraftF); p3s3.q = v.q || ''; p3s3.page = 1; }
  else if (v.page === 'summary') { p3v5.tab = 'icms'; p3s2.q = v.q || ''; p3s2.notIn = v.notIn || ''; p3s2.page = 1; }
  dashView = { page: v.page, title: v.title, sort: v.sort }; dashView.key = dashViewKey();
  go(v.page);
}
function dashViewKey() { return JSON.stringify(dashView.page === 'my' ? [myApplied, myQuery] : dashView.page === 'pending' ? [qApplied, queueQuery] : [p3RegApplied, p3s3.q]); }
function dashViewClear(all) {
  const p = dashView && dashView.page; if (!p && !all) return;
  dashView = null;
  const wipe = (cats, a, d) => cats.forEach(k => { a[k] = []; d[k] = []; });
  if (all || p === 'my') { wipe(MY_ALL_CATS, myApplied, myDraftF); myQuery = ''; mySort = ''; myPage = 1; }
  if (all || p === 'pending') { wipe(Q_ALL_CATS, qApplied, qDraftF); queueQuery = ''; qSort = ''; queuePage = 1; }
  if (all || p === 'registrations') { wipe(P3_REG_CATS, p3RegApplied, p3RegDraftF); p3s3.q = ''; p3s3.page = 1; }
  if (all || p === 'summary') { p3s2.q = ''; p3s2.notIn = ''; p3s2.page = 1; }
}
function dashCame(page) { return !!dashView && dashView.page === page; }
function dashCameText() {
  const s = { oldest: ' · longest waiting first', newest: ' · newest first' }[dashView.sort] || '';
  return 'Opened from your dashboard' + (dashViewKey() === dashView.key ? ': <b>' + esc(dashView.title) + '</b>' + s : '');
}
function dashCameHTML(page) {
  return dashCame(page) ? '<div class="banner reg-banner dash-came" role="status">' + ic('dashboard', 16) + '<div id="dashCameT">' + dashCameText() + '</div><button type="button" class="dash-link" onclick="dashViewClear();go(\'dashboard\')">' + ic('aleft', 14) + 'Back to dashboard</button></div>' : '';
}
function dashCameSync() { const t = document.getElementById('dashCameT'); if (t && dashView) t.innerHTML = dashCameText(); }
function dashAgeCell(n) {
  const t = dashPlural(n, 'day');
  return n > DASH_LATE ? '<span class="badge b-wait" title="Waiting more than ' + DASH_LATE + ' days in this step">' + t + '</span>' : t;
}
function dashType(r) {
  return '<span class="dash-types">' + (r.types || []).map(g => '<span class="b-type ' + (typeKind(g) === 'rm' ? 'b-rm' : 'b-fg') + '">' + typeShort(g) + '</span>').join('') + (r.bulk ? '<span class="b-bulk">Bulk · ' + r.lines.length + '</span>' : '') + '</span>';
}
function dashTable(cols, rows, empty) {
  const cls = c => c.c ? ' class="center"' : c.r ? ' class="num"' : '';
  return '<div class="dash-tw"><table class="reg-table dash-t"><thead><tr>' + cols.map(c => '<th' + cls(c) + '>' + c.t + '</th>').join('') + '</tr></thead><tbody>' +
    (rows.length ? rows.map(r => '<tr>' + r.map((x, i) => '<td' + cls(cols[i]) + '>' + x + '</td>').join('') + '</tr>').join('')
      : '<tr><td colspan="' + cols.length + '"><div class="empty">' + empty + '</div></td></tr>') + '</tbody></table></div>';
}
function dashBars(list, unit) {
  if (!list.length) return '<div class="empty">Nothing to show.</div>';
  const m = Math.max(...list.map(x => x[1])) || 1;
  return '<div class="dash-bars">' + list.map(x => '<div class="dash-bar"><span class="dash-bar-l" title="' + esc(x[0]) + '">' + (x[2] ? dashSub(esc(x[0]), x[2]) : esc(x[0])) + '</span><span class="dash-bar-t"><i style="width:' + (x[1] / m * 100) + '%"></i></span><b>' + x[1].toLocaleString('en-US') + (unit || '') + '</b></div>').join('') + '</div>';
}
function dashList(rows, empty) {
  return rows.length ? '<div class="dash-list">' + rows.map(x => '<div class="dash-li">' + (x.ic || '') + '<div><b>' + x.t + '</b><span>' + x.s + '</span></div>' + (x.r || '') + '</div>').join('') + '</div>' : '<div class="empty">' + empty + '</div>';
}
function dashOpen(o) { return o.qi != null ? 'review(' + o.qi + ",'dashboard')" : 'viewMy(' + o.mi + ')'; }
function dashMine(o) { const mi = MY_REQUESTS.findIndex(r => r.no === o.r.no); return mi >= 0 ? 'viewMy(' + mi + ')' : dashOpen(o); }
function dashNo(o, mine) { return '<button type="button" class="dash-no" onclick="event.stopPropagation();' + (mine ? dashMine(o) : dashOpen(o)) + '">' + esc(o.r.no) + '</button>'; }
function dashMedian(v) { if (!v.length) return null; const s = v.slice().sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
function dashCurStep(r) { return (r.hierarchy || []).find(s => s.state === 'cur'); }
function dashIsFinal(r) { const s = dashCurStep(r); return !!(s && /final/i.test(s.role)); }
function dashCharts() { return hasPerm('viewDashboardCharts'); }
function dashSearch(q) { DASH_LINKS = [{ page: 'summary', title: '', f: {}, q: q.trim() }]; dashGo(0); }

/* ════════ PAGE ════════ */
function renderDashboard() {
  const tbDash = document.getElementById('tbDashActions');
  if (tbDash) { tbDash.style.display = 'none'; tbDash.innerHTML = ''; }
  const c = DASH = dashContext();
  DASH_CHARTS = {}; DASH_LINKS = [];
  const body = { requestor: dashRequestor, approver: dashApprover, editor: dashEditor, admin: dashAdmin, entity: dashEntity }[c.role](c);
  setView('<div class="dash dash-role-' + esc(c.role) + (dashEditing ? ' is-editing' : '') + '">' + dashBarHTML(c) + body + '</div>');
  document.querySelectorAll('.dash-grid>:last-child .itip').forEach(t => t.classList.add('right'));
  if (dashEditing) dashBindDrag(c.role);
  dashDrawCharts();
}
function dashRefresh() { const sc = document.querySelector('.content'), y = sc.scrollTop; renderDashboard(); sc.scrollTop = y; }

function dashBarHTML(c) {
  const siteName = id => (siteById(id) || {}).name || id;
  const chips = l => l.map(x => '<span class="badge b-upd dash-chip">' + esc(x) + '</span>').join('');
  const sel = (id, label, val, opts, key) => '<select class="fb-sel" id="' + id + '" aria-label="' + label + '" onchange="dashV.' + key + '=this.value;dashV.tab=\'all\';dashV.appTab=\'mine\';dashV.edTab=\'fill\';dashV.entTab=\'all\';dashRefresh()">' +
    opts.map(o => '<option value="' + esc(o[0]) + '"' + (o[0] === val ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>';
  let left, siteCtrl = '';
  const siteSel = () => sel('dashSite', 'Site', dashV.site, [['all', c.pov ? 'All sites' : 'All my sites']].concat(c.all.map(i => [i, siteName(i)])), 'site');
  const entSel = () => sel('dashEnt', 'Entity', dashV.ent, [['all', c.pov ? 'All entities' : 'All my BCs']].concat(c.all.map(i => [i, i])), 'ent');
  if (c.pov) {
    const people = [...new Set(dashReal().map(o => o.who))].sort();
    left = ic('eye', 15) + '<span>View dashboard as</span>' +
      sel('dashAs', 'View dashboard as', dashV.as, [['requestor', 'Requestor'], ['approver', 'Approver'], ['editor', 'Editor'], ['admin', 'BC Admin'], ['entity', 'Entity Admin']], 'as') +
      (c.role === 'requestor' ? '<span>for</span>' + sel('dashPerson', 'Requestor', dashV.person, people.map(p => [p, p]), 'person') : c.role === 'entity' ? '<span>at</span>' + entSel() : '<span>at</span>' + siteSel());
  } else if (c.role === 'requestor') {
    left = ic('user', 15) + '<span>Showing</span>' + chips(['Your own requests']);
  } else if (c.role === 'entity') {
    left = ic('building', 15) + '<span>BCs you manage</span>' + chips(c.all);
    if (c.all.length > 1) siteCtrl = entSel();
  } else {
    left = ic('mappin', 15) + '<span>' + (c.all.length > 1 ? 'Sites you\'re registered in' : 'Site you\'re registered in') + '</span>' + chips(c.all.map(siteName));
    if (c.all.length > 1) siteCtrl = siteSel();
  }

  const resetBtn = dashEditing && dashHasCustomLayout(c.role) ? '<button type="button" class="btn btn-sm dash-reset-btn" onclick="dashResetLayout()" title="Restore default dashboard layout">' + ic('rotate', 13) + 'Reset layout</button>' : '';
  const editBtn = '<button type="button" class="btn btn-sm' + (dashEditing ? ' btn-primary' : '') + ' dash-edit-btn" onclick="dashToggleEdit()">' + ic(dashEditing ? 'check' : 'pencil', 13) + (dashEditing ? 'Done' : 'Edit dashboard') + '</button>';
  const tbDash = document.getElementById('tbDashActions');
  if (tbDash) {
    tbDash.style.display = 'flex';
    tbDash.innerHTML = resetBtn + editBtn + siteCtrl + dashDateHTML(c);
  }
  if (c.role === 'requestor' && !c.pov) return '';
  return '<div class="dash-bar"><div class="dash-who">' + left + '</div></div>';
}

/* ── Requestor ── */
function dashRequestor(c) {
  const me = c.pov ? 'their' : 'your';
  const by = s => c.active.filter(o => s.includes(o.r.status));
  const drafts = by(['draft']), rev = by(['revision']), pend = by(['pending', 'pendingfinal']), gen = by(['generated', 'bc_partial']);
  const done = c.real.filter(o => o.r.status === 'issued').map(o => ({ at: o.issued, n: o.n, code: o.r.lines[0].code, title: o.r.lines[0].title }))
    .concat(c.hist.map(h => ({ at: h.issued, n: h.n, code: h.code, title: h.title }))).filter(d => c.inR(d.at)).sort((a, b) => b.at - a.at);
  const pov = c.pov;
  const needTo = pov ? (rev.length ? dashReq('Returned to the requestor', { Status: ['revision'] }, { sort: 'oldest' }) : '') : (rev.length + drafts.length ? dashReq('Needs your action', { Status: ['revision', 'draft'] }, { sort: 'oldest' }) : '');
  const pendTo = pend.length ? dashReq('Waiting for approval', { Status: ['pending'] }, { sort: 'oldest' }) : '';
  const genTo = gen.length ? dashReq('Code generated, not in BC yet', { Status: ['generated'] }, { sort: 'oldest' }) : '';
  const doneTo = done.length ? dashDone('Created in BC') : '';

  const stats = dashStats([
    { k: 'need', ic: 'alert', l: 'Needs ' + me + ' action', v: rev.length + drafts.length, tone: 'danger', f: rev.length + ' to revise · ' + dashPlural(drafts.length, 'draft'), to: needTo, btn: needTo && !pov ? dashBtn('Continue', needTo) : '' },
    { k: 'wait', ic: 'clock', l: 'Waiting for approval', v: pend.length, tone: 'warning', to: pendTo, f: pend.length ? 'Longest wait: ' + dashPlural(Math.max(...pend.map(o => dashAge(o.since))), 'day') : 'None waiting' },
    { k: 'gen', ic: 'barcode', l: 'Code generated, not in BC yet', v: gen.length, tone: 'info', to: genTo, f: gen.filter(o => o.r.status === 'generated').length + ' checking details · ' + dashPlural(gen.filter(o => o.r.status === 'bc_partial').length, 'BC issue') },
    { k: 'done', ic: 'checkc', l: 'Created in BC', v: done.length, tone: 'success', to: doneTo, f: dashRange() }
  ]);

  const openAll = rev.concat(pend, gen).sort((a, b) => a.r.status === 'revision' ? -1 : b.r.status === 'revision' ? 1 : a.since - b.since);
  const now = o => {
    const s = o.r.status, cur = dashCurStep(o.r);
    if (s === 'revision') return '<span class="badge b-wait" title="Returned to you — click Revise to update and resubmit">' + (pov ? 'Requestor: revise' : 'You: revise') + '</span>';
    if (s === 'pending' || s === 'pendingfinal') return '<span class="dash-now-who">' + esc(cur ? cur.name : 'Approver') + '</span><span class="t-sub">' + (s === 'pendingfinal' ? 'Final approver' : 'Plant Manager') + '</span>';
    return '<span class="dash-now-who">BC Admin</span><span class="t-sub">' + (s === 'bc_partial' ? 'Fixing BC issue' : 'Checking details') + '</span>';
  };
  const stepNames = ['Submitted', 'Approval', 'Code', 'Checking', 'In BC'];
  const track = o => {
    const s = o.r.status, h = o.r.hierarchy || [];
    const app1 = (h[0] && h[0].name) || 'Plant Manager';
    const appFinal = (h[1] && h[1].name) || 'Final approver';
    const retStep = h.find(x => x.state === 'cur') || h[0];
    const retBy = (o.r.returnedBy) || (retStep && retStep.name) || app1;
    const isAuto = h.length === 1 && /auto-approved/i.test(h[0].name || '');
    const appDoneTip = isAuto ? 'Auto-approved (1-series).' : 'Approved by ' + app1 + ' and ' + appFinal + '.';

    const steps = [
      { lbl: stepNames[0], st: 'done', stLbl: 'Done', tip: 'Your request has been submitted.' },
      s === 'revision'
        ? { lbl: stepNames[1], st: 'warn', stLbl: 'Returned', tip: 'Returned by ' + retBy + '. Please revise and resubmit.' }
        : s === 'pending'
          ? { lbl: stepNames[1], st: 'cur', stLbl: 'Current', tip: 'Waiting for approval from ' + app1 + '.' }
          : s === 'pendingfinal'
            ? { lbl: stepNames[1], st: 'cur', stLbl: 'Current', tip: 'Approved by ' + app1 + '. Waiting for ' + appFinal + '.' }
            : { lbl: stepNames[1], st: 'done', stLbl: 'Done', tip: appDoneTip },
      ['generated', 'bc_partial', 'issued'].includes(s)
        ? { lbl: stepNames[2], st: 'done', stLbl: 'Done', tip: 'Item code(s) generated.' }
        : { lbl: stepNames[2], st: 'todo', stLbl: 'Not done', tip: 'Item code(s) not generated yet.' },
      ['bc_partial', 'issued'].includes(s)
        ? { lbl: stepNames[3], st: 'done', stLbl: 'Done', tip: 'Details completed and checked.' }
        : { lbl: stepNames[3], st: 'todo', stLbl: 'Not done', tip: 'BC Admin will complete and check the details.' },
      s === 'issued'
        ? { lbl: stepNames[4], st: 'done', stLbl: 'Done', tip: 'Your item(s) have been created in BC.' }
        : s === 'bc_partial'
          ? { lbl: stepNames[4], st: 'warn', stLbl: 'Issue', tip: 'BC found an issue. BC Admin is fixing it.' }
          : { lbl: stepNames[4], st: 'todo', stLbl: 'Not done', tip: 'Not created in BC yet.' }
    ];
    const curIdx = steps.findIndex(x => x.st === 'warn' || x.st === 'cur');
    const activeIdx = curIdx >= 0 ? curIdx : 4;
    const activeStep = steps[activeIdx];

    return '<div class="dash-stepper" role="img" aria-label="Step ' + (activeIdx + 1) + ' of ' + steps.length + ': ' + activeStep.lbl + ' — ' + activeStep.tip + '">' +
      steps.map(x => {
        const cls = 'is-' + x.st;
        const inner = x.st === 'done' ? ic('check', 10) : x.st === 'warn' ? ic('alert', 10) : x.st === 'cur' ? '<span class="dash-step-dot"></span>' : '';
        return '<div class="dash-step-item ' + cls + '" tabindex="0" aria-label="' + esc(x.lbl + ' (' + x.stLbl + '): ' + x.tip) + '">' +
          '<div class="dash-step-circle">' + inner + '</div>' +
          '<div class="dash-step-lbl">' + esc(x.lbl) + '</div>' +
          '<div class="dash-step-tip" role="tooltip"><b>' + esc(x.lbl) + ' · ' + esc(x.stLbl) + '</b><span>' + esc(x.tip) + '</span></div>' +
          '</div>';
      }).join('') +
      '</div>';
  };

  const reqCodeCell = o => {
    const code = (o.r.lines && o.r.lines[0] && o.r.lines[0].code) || '';
    return code && code !== '—'
      ? '<span class="dash-code-val">' + esc(code) + '</span>'
      : '<span class="dash-code-empty">—</span>';
  };
  const reqItemCell = o => {
    const title = (o.r.lines && o.r.lines[0] && o.r.lines[0].title) || '—';
    const more = o.n > 1 ? '<span class="dash-req-more">+' + (o.n - 1) + ' more</span>' : '';
    return '<div class="dash-item-cell"><div class="dash-item-name" title="' + esc(title) + '">' + esc(title) + '</div>' + more + '</div>';
  };
  const openTo = openAll.length ? dashReq('Open requests', { Status: ['revision', 'pending', 'generated'] }, { sort: 'oldest' }) : '';
  const trackLegendPills = '<div class="dash-legend-pills" aria-label="Progress legend">' +
    '<span class="dash-leg-pill"><i class="is-done"></i>Done</span>' +
    '<span class="dash-leg-pill"><i class="is-on"></i>Current</span>' +
    '<span class="dash-leg-pill"><i class="is-warn"></i>Returned / Issue</span>' +
    '<span class="dash-leg-pill"><i class="is-todo"></i>Not done</span>' +
    '</div>';
  const reqCols = [{ t: 'Request no.' }, { t: 'Item code' }, { t: 'Item' }, { t: 'Progress' }, { t: 'Now with' }, { t: 'Waiting', c: 1 }];
  const reqRows = openAll.slice(0, DASH_CAP).map(o => [dashNo(o, !pov), reqCodeCell(o), reqItemCell(o), track(o), '<div class="dash-now">' + now(o) + '</div>', dashAgeCell(dashAge(o.since))]);
  const reqTable = '<div class="dash-tw"><table class="reg-table dash-t dash-req-table"><thead><tr>' +
    reqCols.map(c => '<th' + (c.c ? ' class="center"' : '') + '>' + c.t + '</th>').join('') + '</tr></thead><tbody>' +
    (reqRows.length ? reqRows.map(r => '<tr>' + r.map((x, i) => '<td data-label="' + esc(reqCols[i].t) + '"' + (reqCols[i].c ? ' class="center"' : '') + '>' + x + '</td>').join('') + '</tr>').join('')
      : '<tr><td colspan="' + reqCols.length + '"><div class="empty">No active requests.</div></td></tr>') +
    '</tbody></table></div>' +
    dashMore(Math.min(DASH_CAP, openAll.length), openAll.length, 'active requests', openTo);

  const finishItem = (o, isRev) => {
    const badge = isRev ? '<span class="badge b-wait">Returned</span>' : '<span class="badge b-draft">Draft</span>';
    const desc = isRev
      ? '“' + esc(o.r.reason || 'See the comments and revise your request.') + '”'
      : esc(o.r.lines[0] ? o.r.lines[0].title : 'No items added yet') + (o.n > 1 ? ' · +' + (o.n - 1) + ' more' : '');
    const btn = pov ? '' : dashBtn(isRev ? 'Revise' : 'Open', dashOne(o));
    return '<div class="dash-finish-card">' +
      '<div class="dash-finish-head">' +
      '<button type="button" class="dash-no" onclick="' + dashOne(o) + '">' + esc(o.r.no) + '</button>' +
      '<div class="dash-finish-meta">' + badge + btn + '</div>' +
      '</div>' +
      '<div class="dash-finish-desc">' + desc + '</div>' +
      '</div>';
  };
  const todoHtml = rev.map(o => finishItem(o, true)).concat(drafts.map(o => finishItem(o, false)));
  const finishBody = (todoHtml.length ? '<div class="dash-finish-list">' + todoHtml.slice(0, DASH_CAP).join('') + '</div>' : '<div class="empty">All caught up — no returned requests or drafts.</div>') +
    dashMore(Math.min(DASH_CAP, todoHtml.length), todoHtml.length, 'items', needTo);

  const heroSearch = '<section class="dash-hero" aria-label="Search existing item codes">' +
    '<div class="dash-hero-info"><span class="dash-hero-ic" aria-hidden="true">' + ic('search', 18) + '</span><div><h2 class="dash-hero-title">Search before you request</h2><p class="dash-hero-sub">Check if an item code already exists in Item Code Summary to avoid duplicate requests.</p></div></div>' +
    '<form class="dash-hero-form" onsubmit="event.preventDefault();dashSearch(this.q.value)"><div class="fb-search"><span class="fb-ic">' + ic('search', 15) + '</span><input type="text" name="q" aria-label="Search item code or description" placeholder="Search by item code (e.g. 10004000-A0) or description..."></div><button type="submit" class="btn btn-primary btn-md dash-hero-btn">Search</button></form>' +
    '</section>';

  const recentRows = done.slice(0, 5).map(d => ({
    t: '<span class="dash-code-val">' + esc(d.code) + '</span>',
    s: '<span class="dash-recent-title">' + esc(d.title) + '</span>' + (d.n > 1 ? ' <span class="dash-req-more">· +' + (d.n - 1) + ' more</span>' : ''),
    r: '<span class="dash-recent-date">' + dashFmt(d.at) + '</span>'
  }));

  const widgets = {
    'req-where': dashWidget('req-where', pov ? 'Where their requests are' : 'Where my requests are', 'route', reqTable, { bodyCls: 'flush', actions: trackLegendPills, sub: 'Active requests excluding drafts. Hover any stage icon for status details: Done, Current, Returned / Issue, or Not done.' }),
    'req-finish': dashWidget('req-finish', pov ? 'Waiting for the requestor' : 'Finish these', 'pencil', finishBody, { sub: 'Returned requests to revise and saved drafts ready to complete.' }),
    'req-recent': dashWidget('req-recent', 'Recently created in BC', 'checkc', dashList(recentRows, 'No item codes created in BC in this period.'), { sub: 'Latest 5 item codes created in Business Central.', actions: done.length ? dashLink('View all', doneTo) : '' })
  };
  const lay = dashGetLayout('requestor', Object.keys(widgets));
  const botN = lay.zones.bottom.length, botCls = 'dash-grid ' + (botN >= 2 ? 'g2' : '');
  return heroSearch + stats +
    dashZone('top', 'dash-col', lay.zones.top, widgets) +
    '<div style="margin-top:var(--sp-4)">' + dashZone('bottom', botCls, lay.zones.bottom, widgets) + '</div>';
}

/* ── Approver, and Editor ── */
function dashDecisions(c) {
  const out = [];
  c.hist.filter(h => h.fg).forEach(h => { if (h.returned) out.push({ at: h.at + DASH_DAY, site: h.site, ok: false, days: 1 }); out.push({ at: h.at + h.days * DASH_DAY, site: h.site, ok: true, days: h.days }); });
  c.real.forEach(o => {
    const s = (o.r.hierarchy || [])[0]; if (!s || /auto-approved/i.test(s.name) || (o.r.hierarchy || []).length < 2) return;
    const act = re => dashParse(((o.r.activity || []).find(x => re.test(x.t)) || {}).m);
    if (o.r.status === 'revision') { const t = act(/revision/i) || o.at; out.push({ at: t, site: o.site, ok: false, days: (t - o.at) / DASH_DAY }); }
    else if (s.state === 'done') { const t = act(/approved/i) || o.at + DASH_DAY; out.push({ at: t, site: o.site, ok: true, days: Math.max(0, (t - o.at) / DASH_DAY) }); }
  });
  return out;
}
function dashApprover(c) {
  const you = !c.pov;
  const pend = c.active.filter(o => o.r.stage === 'approve' || ['pending', 'pendingfinal'].includes(o.r.status)).sort((a, b) => a.since - b.since);
  const site = pend.filter(o => !dashIsFinal(o.r)), fin = pend.filter(o => dashIsFinal(o.r));
  const ret = c.active.filter(o => o.r.status === 'revision').sort((a, b) => a.since - b.since);
  const late = site.filter(o => dashAge(o.since) > DASH_LATE);
  const all = dashDecisions(c), dec = all.filter(d => c.inR(d.at)), ok = dec.filter(d => d.ok).length;
  const sName = id => (siteById(id) || {}).name || id;
  const mainT = you ? 'Waiting for your approval' : 'Waiting for site approval';
  const mainTo = site.length ? dashReq(mainT, { 'Next step': ['site'] }, { sort: 'oldest' }) : '';
  const lateTo = late.length ? dashReq('Waiting over ' + DASH_LATE + ' days', { Waiting: ['over3'], 'Next step': ['site'] }, { sort: 'oldest' }) : '';
  const retTo = ret.length ? dashReq('Returned to requestor', { Status: ['revision'] }, { sort: 'oldest' }) : '';

  const stats = dashStats([
    { k: 'main', ic: 'clock', l: mainT, v: site.length, tone: site.length ? 'info' : 'success', f: site.length ? 'Longest: ' + dashPlural(dashAge(site[0].since), 'day') : 'All caught up', to: mainTo, btn: you && site.length ? dashBtn('Review', mainTo, true) : '' },
    { k: 'late', ic: 'alert', l: 'Overdue (>' + DASH_LATE + ' days)', v: late.length, tone: late.length ? 'warning' : '', to: lateTo, f: late.length ? c.sites.filter(s => late.some(o => o.site === s)).map(s => late.filter(o => o.site === s).length + ' ' + sName(s)).join(' · ') : 'None overdue' },
    { k: 'ret', ic: 'rotate', l: 'Returned to requestor', v: ret.length, tone: ret.length ? 'info' : '', to: retTo, f: ret.length ? 'Waiting for resubmission' : 'None returned' },
    { k: 'dec', ic: 'checkc', l: you ? 'You decided' : 'Decided by site approvers', v: dec.length, tone: 'success', f: ok + ' approved · ' + (dec.length - ok) + ' returned' }
  ]);

  const validAppTabs = ['mine', 'final', 'all'];
  if (!validAppTabs.includes(dashV.appTab)) dashV.appTab = 'mine';
  const appTabs = [['mine', you ? 'Needs your approval' : 'Site approval', site.length], ['final', 'Final approval', fin.length], ['all', 'All pending', pend.length]];
  const shownPend = { mine: site, final: fin, all: pend }[dashV.appTab] || site;
  const appTabBar = '<div class="dash-fils" role="group" aria-label="Filter approval queue">' + appTabs.map(t =>
    '<button type="button" class="dash-fil' + (dashV.appTab === t[0] ? ' on' : '') + '" aria-pressed="' + (dashV.appTab === t[0]) + '" onclick="dashV.appTab=\'' + t[0] + '\';dashRefresh()">' + esc(t[1]) + '<span class="dash-fil-n">' + t[2] + '</span></button>'
  ).join('') + '</div>';
  const qToFilter = dashV.appTab === 'mine' ? { 'Next step': ['site'] } : dashV.appTab === 'final' ? { 'Next step': ['final'] } : { Status: ['pending'] };
  const qToTitle = dashV.appTab === 'mine' ? mainT : dashV.appTab === 'final' ? 'Waiting for final approval' : 'Approval queue';
  const qTo = shownPend.length ? dashReq(qToTitle, qToFilter, { sort: 'oldest' }) : '';
  const itemCell = o => {
    const title = (o.r.lines && o.r.lines[0] && o.r.lines[0].title) || '—';
    const more = o.n > 1 ? '<span class="dash-req-more">+' + (o.n - 1) + ' more</span>' : '';
    return '<div class="dash-item-cell"><div class="dash-item-name" title="' + esc(title) + '">' + esc(title) + '</div>' + more + '</div>';
  };
  const qTable = appTabBar + dashTable(
    [{ t: 'Request no.' }, { t: 'Item' }, { t: 'Requestor' }, { t: 'Type' }, { t: 'Waiting for' }, { t: 'Waiting', r: 1 }, { t: '', r: 1 }],
    shownPend.slice(0, DASH_CAP).map(o => {
      const f = dashIsFinal(o.r), s = dashCurStep(o.r), mine = you && !f;
      return [dashNo(o), itemCell(o), '<div class="dash-now">' + esc(o.who) + '<span class="t-sub">' + esc(sName(o.site)) + '</span></div>', dashType(o.r), mine ? '<span class="badge b-wait">Your approval</span>' : '<div class="dash-now">' + esc(s ? s.name : 'Approver') + '<span class="t-sub">' + (f ? 'Final approver' : 'Plant Manager') + '</span></div>', dashAgeCell(dashAge(o.since)), dashBtn(!f ? 'Review' : 'View', dashOne(o))];
    }),
    dashV.appTab === 'mine' ? 'Nothing waiting for your approval.' : 'Nothing waiting in this view.'
  ) + dashMore(Math.min(DASH_CAP, shownPend.length), shownPend.length, 'pending requests', qTo);

  const med = dashMedian(dec.map(d => d.days)), num = v => (Math.round(v * 10) / 10) + '';
  const bySite = c.sites.map(s => [sName(s), dashMedian(dec.filter(d => d.site === s).map(d => d.days))]).filter(x => x[1] != null).map(x => [x[0], Math.round(x[1] * 10) / 10]);
  const time = med == null ? '<div class="empty">No decisions in this period.</div>' : '<div class="dash-big">' + num(med) + ' <span>' + (med === 1 ? 'day' : 'days') + '</span></div><div class="t-sub" style="margin-bottom:var(--sp-3)">Target: ≤ ' + DASH_LATE + ' days · ' + dashPlural(dec.length, 'decision') + '</div>' + dashBars(bySite, ' d');

  const retCards = ret.length ? '<div class="dash-finish-list">' + ret.slice(0, 5).map(o =>
    '<div class="dash-finish-card">' +
      '<div class="dash-finish-head">' + dashNo(o) + '<div class="dash-finish-meta">' + dashAgeCell(dashAge(o.since)) + dashBtn('View', dashOne(o)) + '</div></div>' +
      '<div class="dash-finish-desc"><b>' + esc(o.who) + '</b> · ' + esc(sName(o.site)) + (o.r.reason ? ' — “' + esc(o.r.reason) + '”' : '') + '</div>' +
    '</div>'
  ).join('') + '</div>' : '<div class="empty">Nothing is waiting for a requestor.</div>';

  const widgets = {
    'app-queue': dashWidget('app-queue', 'Approval queue', 'list', qTable, { bodyCls: 'flush', actions: pend.length ? dashLink('Request Queue', dashReq('Approval queue', { Status: ['pending'] }, { sort: 'oldest' })) : '', sub: 'Needs your approval first, longest waiting at the top' }),
    'app-time': dashWidget('app-time', you ? 'Your time to decide' : 'Time to decide', 'clock', time, { sub: 'Median days from submitted to the site decision' }),
    'app-returned': dashWidget('app-returned', 'Returned, waiting for requestor', 'rotate', retCards, { actions: ret.length ? dashLink('View all', retTo) : '', sub: 'Returned requests not resubmitted yet' })
  };
  if (dashCharts()) {
    widgets['app-decisions'] = dashWidget('app-decisions', you ? 'Your decisions' : 'Decisions by site approvers', 'chart', dashChartHTML('dec', [{ n: 'Approved', d: all.filter(d => d.ok).map((d, i) => [d.at, 1, dashHour(i)]) }, { n: 'Returned', d: all.filter(d => !d.ok).map((d, i) => [d.at, 1, dashHour(i)]) }], { one: ['approved', 'returned'] }));
  }
  const lay = dashGetLayout(c.role, Object.keys(widgets));
  const botN = lay.zones.bottom.length, botCls = 'dash-grid ' + (botN >= 3 ? 'g3' : botN === 2 ? 'g2' : '');
  return stats +
    dashZone('top', 'dash-col', lay.zones.top, widgets) +
    '<div style="margin-top:var(--sp-4)">' + dashZone('bottom', botCls, lay.zones.bottom, widgets) + '</div>';
}

/* ── Editor ── */
function dashEditor(c) {
  const sName = id => (siteById(id) || {}).name || id;
  const editable = c.active.filter(o => ['generated', 'bc_partial'].includes(o.r.status))
    .map(o => Object.assign({ a: bcAudit(o.r) }, o))
    .sort((x, y) => x.since - y.since);
  const needFill = editable.filter(o => o.a.incomplete.length > 0 || !o.a.total);
  const readyEd = editable.filter(o => o.a.incomplete.length === 0 && o.a.total > 0);
  const emptyLines = needFill.reduce((n, o) => n + (o.a.incomplete.length || o.n), 0);
  const pend = c.active.filter(o => o.r.stage === 'approve' || ['pending', 'pendingfinal'].includes(o.r.status)).sort((a, b) => a.since - b.since);
  const done = c.real.filter(o => o.r.status === 'issued').concat(c.hist).filter(o => o.issued && c.inR(o.issued));

  const editTo = editable.length ? dashReq('Lines you can edit', { Status: ['generated'] }, { sort: 'oldest' }) : '';
  const fillTo = needFill.length ? dashReq('Lines needing details', { 'Next step': ['fill'] }, { sort: 'oldest' }) : '';
  const pendTo = pend.length ? dashReq('In approval', { Status: ['pending'] }, { sort: 'oldest' }) : '';
  const doneTo = done.length ? dashDone('Created in BC') : '';

  const stats = dashStats([
    { k: 'edit', ic: 'pencil', l: 'Ready to edit', v: editable.length, tone: editable.length ? 'info' : 'success', f: editable.length ? needFill.length + ' need details · ' + readyEd.length + ' complete' : 'No open lines to edit', to: editTo, btn: editTo ? dashBtn('Edit lines', editTo, true) : '' },
    { k: 'bulk', ic: 'barcode', l: 'Lines needing details', v: emptyLines, tone: emptyLines ? 'warning' : 'success', f: needFill.length ? 'Across ' + dashPlural(needFill.length, 'request') : 'All editable lines complete', to: fillTo },
    { k: 'pend', ic: 'clock', l: 'In approval (upcoming)', v: pend.length, tone: pend.length ? 'info' : '', f: pend.length ? 'Editing opens after code generation' : 'None in approval', to: pendTo },
    { k: 'done', ic: 'checkc', l: 'Created in BC', v: done.length, tone: 'success', f: 'Editing closed', to: doneTo }
  ]);

  const validEdTabs = ['fill', 'all', 'ready'];
  if (!validEdTabs.includes(dashV.edTab)) dashV.edTab = 'fill';
  const edTabs = [['fill', 'Needs details', needFill.length], ['all', 'All editable', editable.length], ['ready', 'Complete', readyEd.length]];
  const shownEd = { fill: needFill, all: editable, ready: readyEd }[dashV.edTab] || needFill;
  const edTabBar = '<div class="dash-fils" role="group" aria-label="Filter editable requests">' + edTabs.map(t =>
    '<button type="button" class="dash-fil' + (dashV.edTab === t[0] ? ' on' : '') + '" aria-pressed="' + (dashV.edTab === t[0]) + '" onclick="dashV.edTab=\'' + t[0] + '\';dashRefresh()">' + esc(t[1]) + '<span class="dash-fil-n">' + t[2] + '</span></button>'
  ).join('') + '</div>';
  const itemCell = o => {
    const title = (o.r.lines && o.r.lines[0] && o.r.lines[0].title) || (o.r.bulk ? 'Reserved bulk codes' : '—');
    const more = o.n > 1 ? '<span class="dash-req-more">+' + (o.n - 1) + ' more</span>' : '';
    return '<div class="dash-item-cell"><div class="dash-item-name" title="' + esc(title) + '">' + esc(title) + '</div>' + more + '</div>';
  };
  const workTo = shownEd.length ? (dashV.edTab === 'fill' ? fillTo : editTo) : '';
  const workTable = edTabBar + dashTable(
    [{ t: 'Request no.' }, { t: 'Item' }, { t: 'Requestor' }, { t: 'Type' }, { t: 'Lines complete' }, { t: 'Waiting', r: 1 }, { t: '', r: 1 }],
    shownEd.slice(0, DASH_CAP).map(o => [
      dashNo(o),
      itemCell(o),
      '<div class="dash-now">' + esc(o.who) + '<span class="t-sub">' + esc(sName(o.site)) + '</span></div>',
      '<div class="dash-stack">' + dashType(o.r) + '</div>',
      '<div class="dash-prog"><span><i style="width:' + (o.a.total ? o.a.ready.length / o.a.total * 100 : 0) + '%"></i></span>' + o.a.ready.length + ' / ' + o.a.total + '</div>',
      dashAgeCell(dashAge(o.since)),
      dashBtn(o.a.incomplete.length || !o.a.total ? 'Fill in' : 'Edit', dashOne(o))
    ]),
    dashV.edTab === 'fill' ? 'All generated item lines are complete.' : 'No editable requests in this view.'
  ) + dashMore(Math.min(DASH_CAP, shownEd.length), shownEd.length, 'requests', workTo);

  const miss = {};
  editable.forEach(o => o.a.incomplete.forEach(l => l.missing.forEach(f => { miss[f.k] = (miss[f.k] || 0) + 1; })));
  const missTop = Object.entries(miss).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 6);

  const upCards = pend.length ? '<div class="dash-finish-list">' + pend.slice(0, 5).map(o =>
    '<div class="dash-finish-card">' +
      '<div class="dash-finish-head">' + dashNo(o) + '<div class="dash-finish-meta">' + dashType(o.r) + dashAgeCell(dashAge(o.since)) + '</div></div>' +
      '<div class="dash-finish-desc"><b>' + esc(o.who) + '</b> · ' + esc(sName(o.site)) + ' · ' + (dashIsFinal(o.r) ? 'Waiting for final approval' : 'Waiting for site approval') + '</div>' +
    '</div>'
  ).join('') + '</div>' : '<div class="empty">No requests waiting for approval.</div>';

  const widgets = {
    'ed-work': dashWidget('ed-work', 'Lines you can edit', 'pencil', workTable, { bodyCls: 'flush', actions: editable.length ? dashLink('Request Queue', editTo) : '', sub: 'Editing opens once item codes are generated and closes when created in BC' }),
    'ed-missing': dashWidget('ed-missing', 'Fields missing most often', 'list', dashBars(missTop), { sub: 'Top 6 required fields across open editable lines' }),
    'ed-upcoming': dashWidget('ed-upcoming', 'Upcoming from approval', 'clock', upCards, { actions: pend.length ? dashLink('View all', pendTo) : '', sub: 'Pending requests that will open for editing after code generation' })
  };
  const lay = dashGetLayout('editor', Object.keys(widgets));
  const botN = lay.zones.bottom.length, botCls = 'dash-grid ' + (botN >= 2 ? 'g2' : '');
  return stats +
    dashZone('top', 'dash-col', lay.zones.top, widgets) +
    '<div style="margin-top:var(--sp-4)">' + dashZone('bottom', botCls, lay.zones.bottom, widgets) + '</div>';
}

/* ── BC Admin ── */
function dashAdmin(c) {
  const you = !c.pov, by = s => c.active.filter(o => s.includes(o.r.status));
  const pend = c.active.filter(o => o.r.stage === 'approve' || ['pending', 'pendingfinal'].includes(o.r.status)), fin = pend.filter(o => dashIsFinal(o.r)).sort((a, b) => a.since - b.since);
  const ret = by(['revision']), gen = by(['generated']), iss = by(['bc_partial']);
  const work = gen.concat(iss).map(o => {
    const a = bcAudit(o.r), failed = ((o.r.bcIntegration || {}).lines || []).filter(l => l.status === 'failed' && !l.fixed);
    const st = o.r.status === 'bc_partial' ? 'issue' : a.incomplete.length || !a.total ? 'fill' : 'ready';
    return Object.assign({ a, failed, st }, o);
  }).sort((x, y) => x.since - y.since);
  const fill = work.filter(o => o.st === 'fill'), ready = work.filter(o => o.st === 'ready'), bad = work.filter(o => o.st === 'issue');
  const left = fill.reduce((n, o) => n + o.a.incomplete.length, 0), nReady = ready.reduce((n, o) => n + o.a.total, 0), nBad = bad.reduce((n, o) => n + o.failed.length, 0);
  const done = c.real.filter(o => o.r.status === 'issued').concat(c.hist).filter(o => o.issued && c.inR(o.issued));
  const to = (n, title, f) => n ? dashReq(title, f, { sort: 'oldest' }) : '';
  const pendTo = to(pend.length, 'In approval', { Status: ['pending'] }), genTo = to(gen.length, 'Item code generated', { Status: ['generated'] });

  const box = (icon, t, v, q, cls, btn, link, name) => '<div class="dash-step ' + (cls || '') + (link ? ' is-link' : '') + '"><div class="dash-step-t"><i class="dash-step-ic" aria-hidden="true">' + ic(icon, 15) + '</i>' + t + '</div><div class="dash-step-v">' + (link ? '<button type="button" class="dash-hit" onclick="' + link + '" aria-label="' + esc(name || t) + ': ' + v + '">' + v + '</button>' : v) + (cls === 'is-own' ? '<em>Your step</em>' : '') + '</div><div class="dash-step-q">' + q + '</div>' + (btn || '') + '</div>';
  const arrow = '<span class="dash-arrow" aria-hidden="true">' + ic('aright', 12) + '</span>';
  const widgets = {
    'adm-pipe': dashWidget('adm-pipe', 'Requests at ' + (you ? 'your sites' : dashV.site === 'all' ? 'all sites' : siteById(dashV.site).name), 'route', '<div class="dash-pipe">' + [
      box('clock', 'In approval', pend.length, fin.length ? dashSub(fin.length + (you ? ' waiting for your final approval' : ' waiting for final approval'), to(1, 'Waiting for final approval', { 'Next step': ['final'] })) : 'None waiting for final approval', '', you && pend.length ? dashBtn('Review', pendTo) : '', pendTo),
      box('rotate', 'Returned', ret.length, 'With the requestor', '', '', to(ret.length, 'Returned to requestor', { Status: ['revision'] })),
      box('barcode', 'Item code generated', gen.length, dashSub(fill.length + ' to fill in, ' + dashPlural(left, 'item line') + ' left', to(fill.length, 'To fill in', { 'Next step': ['fill'] })) + '<br>' + dashSub(ready.length + ' ready to create in BC, ' + dashPlural(nReady, 'item line'), to(ready.length, 'Ready to create in BC', { 'Next step': ['ready'] })), you ? 'is-own' : '', you && gen.length ? dashBtn('Continue', genTo, true) : '', genTo, 'Item code generated'),
      box('alert', 'BC issues', iss.length, dashPlural(nBad, 'item line') + ' to fix', iss.length ? 'is-bad' : '', '', to(iss.length, 'BC issues', { Status: ['bc_partial'] })),
      box('checkc', 'Created in BC', done.length, dashPlural(done.reduce((n, o) => n + o.n, 0), 'item code'), 'is-ok', '', done.length ? dashDone('Created in BC') : '')
    ].join(arrow) + '</div>', { bodyCls: 'flush', sub: 'Live counts for open steps; Created in BC follows the date filter' })
  };

  const validTabs = ['all', 'fill', 'ready', 'issue'];
  if (!validTabs.includes(dashV.tab)) dashV.tab = 'all';
  const tabs = [['all', 'All', work.length], ['fill', 'To fill in', fill.length], ['ready', 'Ready', ready.length], ['issue', 'Issue to fix', bad.length]];
  const shown = { all: work, fill, ready, issue: bad }[dashV.tab] || work;
  const pill = { fill: '<span class="badge b-wait">Incomplete</span>', ready: '<span class="badge b-approved">Ready</span>', issue: '<span class="badge b-rev">Issue to fix</span>' };
  const act = { fill: 'Fill in', ready: 'Create in BC', issue: 'Fix' };

  const tabBar = '<div class="dash-fils" role="group" aria-label="Filter requests by status">' + tabs.map(t =>
    '<button type="button" class="dash-fil' + (dashV.tab === t[0] ? ' on' : '') + '" aria-pressed="' + (dashV.tab === t[0]) + '" onclick="dashV.tab=\'' + t[0] + '\';dashRefresh()">' + esc(t[1]) + '<span class="dash-fil-n">' + t[2] + '</span></button>'
  ).join('') + '</div>';
  const workTo = shown.length ? to(1, { all: 'Fill in and create in BC', fill: 'To fill in', ready: 'Ready to create in BC', issue: 'Issue to fix' }[dashV.tab], dashV.tab === 'all' ? { Status: ['generated', 'bc_partial'] } : { 'Next step': [dashV.tab === 'issue' ? 'fix' : dashV.tab] }) : '';
  const workTable = tabBar + dashTable(
    [{ t: 'Request no.' }, { t: 'Requestor' }, { t: 'Type' }, { t: 'Lines complete' }, { t: 'Status' }, { t: 'Waiting', r: 1 }, { t: '', r: 1 }],
    shown.slice(0, DASH_CAP).map(o => [dashNo(o), '<div class="dash-now">' + esc(o.who) + '<span class="t-sub">' + esc((siteById(o.site) || {}).name || '') + '</span></div>', '<div class="dash-stack">' + dashType(o.r) + '</div>',
    '<div class="dash-prog"><span><i style="width:' + (o.a.total ? o.a.ready.length / o.a.total * 100 : 0) + '%"></i></span>' + o.a.ready.length + ' / ' + o.a.total + '</div>', pill[o.st], dashAgeCell(dashAge(o.since)), dashBtn(act[o.st], dashOne(o))]),
    'No requests here.'
  ) + dashMore(Math.min(DASH_CAP, shown.length), shown.length, 'requests', workTo);

  const errs = []; bad.forEach(o => o.failed.forEach(l => (l.errors || []).forEach(e => errs.push({ ic: '<span class="dash-err">' + ic('xc', 17) + '</span>', t: esc(e.field), s: esc(e.problem) + ' <button type="button" class="dash-no" onclick="' + dashOpen(o) + '">' + esc(o.r.no) + '</button>' }))));
  const miss = {}; work.forEach(o => o.a.incomplete.forEach(l => l.missing.forEach(f => { miss[f.k] = (miss[f.k] || 0) + 1; })));
  const missTop = Object.entries(miss).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 6);
  const every = c.real.concat(c.hist);

  widgets['adm-work'] = dashWidget('adm-work', 'Fill in and create in BC', 'list', workTable, { bodyCls: 'flush', actions: shown.length ? dashLink('Request Queue', workTo) : '', sub: 'Requests with item codes not yet created in BC, longest waiting first' });
  widgets['adm-refused'] = dashWidget('adm-refused', 'Why BC refused', 'alert', dashList(errs.slice(0, DASH_CAP), 'BC accepted everything that was sent.') + dashMore(Math.min(DASH_CAP, errs.length), errs.length, 'errors', to(bad.length, 'BC issues', { Status: ['bc_partial'] })), { sub: 'Errors from still-failed lines to correct before retrying' });
  widgets['adm-missing'] = dashWidget('adm-missing', 'Fields missing most often', 'pencil', dashBars(missTop), { sub: 'Top 6 required fields by number of empty item lines' });
  if (dashCharts()) {
    widgets['adm-volume'] = dashWidget('adm-volume', 'Requests and item codes', 'chart', dashChartHTML('req', [{ n: 'Item codes', d: every.map((o, i) => [o.at, o.n, dashHour(i)]) }, { n: 'Requests', d: every.map((o, i) => [o.at, 1, dashHour(i)]) }], { one: ['item code', 'request'], plural: true, swap: true }), { sub: 'All requests by the date they were requested' });
  }
  const lay = dashGetLayout('admin', Object.keys(widgets));
  return dashZone('top', 'dash-col', lay.zones.top, widgets) +
    '<div style="margin-top:var(--sp-4)">' + dashGrid21(lay.zones.left, lay.zones.right, widgets) + '</div>';
}

/* ── Entity Admin ── */
function dashEntity(c) {
  const regs = P3_REGS.map((r, ix) => ({ r, ix })).filter(o => c.bcs.includes(o.r.to));
  const n = s => regs.filter(o => s.includes(o.r.st)).length, fix = regs.filter(o => ['fail', 'conflict', 'partial'].includes(o.r.st));
  const order = { fail: 0, conflict: 1, partial: 2 }; fix.sort((a, b) => order[a.r.st] - order[b.r.st]);
  const newIn = bc => P3_ITEMS.filter(i => c.inR(dashParse(P3_FIRST_CREATED[i.code])) && !p3HeldIn(i.code).some(r => r.to === bc));
  const can = new Set(); c.bcs.forEach(b => newIn(b).forEach(i => can.add(i.code)));
  const ents = c.bcs.map(b => p3EntityOf(b)).filter(Boolean), up = ents.filter(e => e.conn === 'connected'), down = ents.filter(e => e.conn !== 'connected');
  const you = !c.pov, BAD = ['fail', 'conflict', 'partial'], fixTo = fix.length ? dashRegs('Registrations to fix', BAD) : '', okN = n(['ok']);
  const news = c.bcs.map(b => [b, newIn(b).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const regTo = b => you && hasPerm('registerItemCodes') ? dashTo('summary', '', {}, { notIn: b }) : '';
  const topReg = news.length ? regTo(news[0][0]) : '';
  const connTo = canAccessPage('entities') ? dashTo('entities', 'BC Connections', {}) : '';

  const stats = dashStats([
    { k: 'fix', ic: 'alert', l: 'Registrations to fix', v: fix.length, tone: fix.length ? 'danger' : 'success', f: fix.length ? n(['fail']) + ' failed · ' + n(['conflict']) + ' conflict · ' + n(['partial']) + ' skipped' : 'All registrations in sync', to: fixTo, btn: fixTo ? dashBtn('Fix', fixTo, true) : '' },
    { k: 'sync', ic: 'checkc', l: 'In sync', tone: 'success', to: okN ? dashRegs('In sync', ['ok']) : '', v: regs.length ? Math.round(okN / regs.length * 100) + '%' : '—', f: okN + ' of ' + dashPlural(regs.length, 'registration') },
    { k: 'can', ic: 'barcode', l: you ? 'Codes you can register' : 'Codes not registered yet', v: can.size, tone: can.size ? 'info' : '', f: 'New item codes', to: topReg, btn: topReg ? dashBtn('Register', topReg) : '' },
    { k: 'conn', ic: 'plug', l: 'BC connections', v: up.length + ' of ' + ents.length, tone: down.length ? 'warning' : 'success', f: down.length ? down.map(e => e.code).join(', ') + ' disconnected' : 'All connected', to: connTo }
  ]);

  const connAlert = down.length ? '<div class="banner dash-note">' + ic('alert', 16) + '<div><b>' + esc(down.map(e => e.code).join(', ')) + '</b> cannot connect to Business Central. Registrations and resends to disconnected BCs will fail until reconnected.</div>' + (connTo ? dashLink('Check BC Connections', connTo) : '') + '</div>' : '';

  const validEntTabs = ['all', 'fail', 'conflict', 'partial'];
  if (!validEntTabs.includes(dashV.entTab)) dashV.entTab = 'all';
  const entTabs = [['all', 'All to fix', fix.length], ['fail', 'Failed', n(['fail'])], ['conflict', 'Conflict', n(['conflict'])], ['partial', 'Skipped', n(['partial'])]];
  const shownFix = dashV.entTab === 'all' ? fix : fix.filter(o => o.r.st === dashV.entTab);
  const entTabBar = '<div class="dash-fils" role="group" aria-label="Filter registrations to fix">' + entTabs.map(t =>
    '<button type="button" class="dash-fil' + (dashV.entTab === t[0] ? ' on' : '') + '" aria-pressed="' + (dashV.entTab === t[0]) + '" onclick="dashV.entTab=\'' + t[0] + '\';dashRefresh()">' + esc(t[1]) + '<span class="dash-fil-n">' + t[2] + '</span></button>'
  ).join('') + '</div>';
  const itemOf = code => P3_ITEMS.find(i => i.code === code);
  const fixTabTo = shownFix.length ? dashRegs(dashV.entTab === 'all' ? 'Registrations to fix' : 'Registrations (' + dashV.entTab + ')', dashV.entTab === 'all' ? BAD : [dashV.entTab]) : '';
  const fixBtnLabel = st => st === 'fail' ? 'Retry' : st === 'conflict' ? 'Resolve' : 'Fix';
  const fixTable = entTabBar + dashTable(
    [{ t: 'Item' }, { t: 'From → To' }, { t: 'Status' }, { t: 'Reason' }, { t: '', r: 1 }],
    shownFix.slice(0, DASH_CAP).map(o => {
      const it = itemOf(o.r.code);
      return [
        '<div class="dash-now"><span class="mono">' + esc(o.r.code) + '</span>' + (it ? '<span class="t-sub" title="' + esc(it.d1) + '">' + esc(it.d1) + '</span>' : '') + '</div>',
        '<span class="p3-route">' + esc(o.r.from) + ic('aright', 14) + esc(o.r.to) + '</span>',
        p3Pill(o.r.st),
        esc(o.r.st === 'partial' ? dashPlural(o.r.skip.length, 'field') + ' not in the BC lists' : o.r.st === 'conflict' ? 'Code used by a different item' : 'BC refused the item'),
        dashBtn(fixBtnLabel(o.r.st), dashRegs(o.r.code + ' in ' + o.r.to, [o.r.st], o.r.to, o.r.code))
      ];
    }),
    'Everything is in sync.'
  ) + dashMore(Math.min(DASH_CAP, shownFix.length), shownFix.length, 'registrations to fix', fixTabTo);

  const skips = {}; regs.forEach(o => (o.r.skip || []).forEach(s => { skips[s.field] = (skips[s.field] || 0) + 1; }));
  const ST = [['ok', 'In sync', 'var(--viz-3)'], ['partial', 'Fields skipped', 'var(--high)'], ['bad', 'Failed or code conflict', 'var(--viz-st-revision)'], ['wait', 'Sending', 'var(--viz-other)']];
  const cnt = (b, k) => regs.filter(o => o.r.to === b && (k === 'bad' ? ['fail', 'conflict'].includes(o.r.st) : o.r.st === k)).length;
  const rows = c.bcs.map(b => ({ b, v: ST.map(s => cnt(b, s[0])), nw: newIn(b).length })).map(x => Object.assign(x, { t: x.v.reduce((a, y) => a + y, 0), f: x.v[1] + x.v[2] })).sort((a, b) => b.f - a.f || b.t - a.t);
  const mx = Math.max(1, ...rows.map(x => x.t));
  const bcs = '<div class="dash-legend in-card">' + ST.map(s => '<span><i style="background:' + s[2] + '"></i>' + s[1] + '</span>').join('') + '</div>' +
    dashTable([{ t: 'Entity' }, { t: 'Connection' }, { t: 'Registrations by status' }, { t: 'Total', r: 1 }, { t: 'To fix', r: 1 }, { t: 'New codes', r: 1 }], rows.slice(0, 8).map(x => {
      const e = p3EntityOf(x.b) || {}, connected = e.conn === 'connected', rt = connected && x.nw ? regTo(x.b) : '';
      return ['<b>' + esc(x.b) + '</b>', p3Pill(connected ? 'connected' : 'failed'), x.t ? '<div class="dash-seg" role="img" aria-label="' + ST.map((s, i) => s[1] + ' ' + x.v[i]).join(', ') + '" style="width:' + (x.t / mx * 100) + '%">' + x.v.map((v, i) => v ? '<i title="' + ST[i][1] + ': ' + v + '" style="flex:' + v + ';background:' + ST[i][2] + '"></i>' : '').join('') + '</div>' : '<span class="t-sub">None yet</span>', x.t ? dashSub(x.t, dashRegs('Registrations into ' + x.b, [], x.b)) : 0, x.f ? dashSub(x.f, dashRegs('To fix in ' + x.b, BAD, x.b)) : 0, rt ? dashSub(x.nw + ' to register', rt) : (x.nw ? '<span class="t-sub">' + x.nw + '</span>' : '0')];
    }), 'No entities.');

  const widgets = {
    'ent-fix': dashWidget('ent-fix', 'Fix these first', 'alert', fixTable, { bodyCls: 'flush', actions: fixTo ? dashLink('Entity registrations', fixTo) : '', sub: 'Ordered by Failed, Code conflict, then Fields skipped' }),
    'ent-bcs': dashWidget('ent-bcs', you ? 'Your BCs' : 'BCs', 'building', bcs, { bodyCls: 'flush', actions: connTo ? dashLink('BC Connections', connTo) : '', sub: 'Registrations into each BC, most to fix first' }),
    'ent-skips': dashWidget('ent-skips', 'Fields skipped most often', 'list', dashBars(Object.entries(skips).sort((a, b) => b[1] - a[1]).slice(0, 6)), { sub: 'Ask the BC team to add these values, then resend' }),
    'ent-new': dashWidget('ent-new', 'New codes not in ' + (you ? 'your' : 'these') + ' BCs yet', 'barcode', news.length ? dashBars(news.map(x => [x[0], x[1], regTo(x[0])])) : '<div class="empty">No new item codes in this period.</div>', { actions: topReg ? dashLink('Register', topReg) : '', sub: 'Item codes first created at a site in this period — click a BC to register' })
  };
  const lay = dashGetLayout('entity', Object.keys(widgets));
  return connAlert + stats + dashGrid21(lay.zones.left, lay.zones.right, widgets);
}

/* ════════ LINE CHART (hover or arrow keys show the date) ════════ */
let DASH_CHARTS = {};
function dashChartHTML(id, series, o) { DASH_CHARTS[id] = { series, o }; return '<div class="dash-chart" id="dashChart_' + id + '"></div>'; }
function dashHour(i) { return 8 + (i * 7) % 10; }
function dashPoints(series) {
  if (DASH.a === DASH.b) return { step: 0, pts: Array.from({ length: 24 }, (_, h) => ({ t: DASH.a, e: DASH.a, h, v: series.map(s => s.d.reduce((n, x) => n + (x[0] === DASH.a && x[2] === h ? x[1] : 0), 0)) })) };
  const c = DASH, days = Math.round((c.b - c.a) / DASH_DAY) + 1, step = days <= 92 ? 1 : 7, pts = [];
  for (let t = c.a; t <= c.b; t += step * DASH_DAY) {
    const e = Math.min(c.b, t + (step - 1) * DASH_DAY);
    pts.push({ t, e, v: series.map(s => s.d.reduce((n, x) => n + (x[0] >= t && x[0] <= e ? x[1] : 0), 0)) });
  }
  return { pts, step };
}
function dashDrawCharts() {
  Object.keys(DASH_CHARTS).forEach(id => {
    const el = document.getElementById('dashChart_' + id); if (!el) return;
    const { series, o } = DASH_CHARTS[id], { pts, step } = dashPoints(series), n = pts.length;
    const tot = series.map((s, j) => pts.reduce((a, p) => a + p.v[j], 0));
    const say = (v, j) => o.plural ? dashPlural(v, o.one[j]) : v + ' ' + o.one[j];
    const line = v => { const x = v.map(say); return (o.swap ? x.reverse() : x).join(' · '); };
    const head = '<div class="dash-ch-h"><b>' + line(tot) + '</b><div class="dash-legend">' + series.map((s, j) => '<span><i style="background:var(--viz-' + (j + 1) + ')"></i>' + s.n + '</span>').join('') + '</div></div>';
    if (!tot.some(x => x)) { el.innerHTML = '<div class="empty">Nothing in this period. Pick a longer range.</div>'; return; }
    const W = Math.max(260, el.clientWidth), H = 210, L = 30, B = 24, T = 12, Rr = 10;
    const top = Math.max(2, ...pts.flatMap(p => p.v)), st = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500].find(x => top / x <= 4) || 1000, mx = Math.ceil(top / st) * st;
    const X = i => n > 1 ? L + 6 + (W - L - Rr - 6) * i / (n - 1) : (L + W) / 2, Y = v => T + (H - B - T) * (1 - v / mx);
    let g = '';
    for (let y = 0; y <= mx; y += st) g += '<line class="' + (y ? 'grid' : 'base') + '" x1="' + L + '" x2="' + W + '" y1="' + Y(y) + '" y2="' + Y(y) + '"/><text x="' + (L - 8) + '" y="' + (Y(y) + 4) + '" text-anchor="end">' + y + '</text>';
    const lab = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(W / 78))));
    for (let i = 0; i < n; i += lab) { const end = X(i) > W - 24; if (n > 1 && i > 0 && X(i) > W - 24 && lab === 1 && n > 8) continue; g += '<text x="' + (end ? W : X(i)) + '" y="' + (H - 5) + '" text-anchor="' + (end ? 'end' : 'middle') + '">' + (step ? dashFmt(pts[i].t, false) : String(pts[i].h).padStart(2, '0') + ':00') + '</text>'; }
    series.forEach((s, j) => {
      const d = pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.v[j]).toFixed(1)).join('');
      if (!j) g += '<path class="area" d="' + d + 'L' + X(n - 1) + ' ' + Y(0) + 'L' + X(0) + ' ' + Y(0) + 'z"/>';
      g += '<path class="ln" style="stroke:var(--viz-' + (j + 1) + ')" d="' + d + '"/>';
      if (n <= 14) pts.forEach((p, i) => { g += '<circle class="pt" style="fill:var(--viz-' + (j + 1) + ')" cx="' + X(i) + '" cy="' + Y(p.v[j]) + '" r="3.5"/>'; });
    });
    el.innerHTML = head + '<div class="dash-plot" tabindex="0" role="img" aria-label="' + esc(line(tot) + ', ' + DASH.label + '. Use the left and right arrow keys to read each date.') + '"><svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">' + g +
      '<g class="hv" style="display:none"><line class="hl" y1="' + (T - 6) + '" y2="' + Y(0) + '"/>' + series.map((s, j) => '<circle r="5" style="fill:var(--viz-' + (j + 1) + ')"/>').join('') + '</g></svg><div class="dash-tip" aria-live="polite"></div></div>' +
      '<div class="dash-ch-f">' + (step === 7 ? 'One point per week' : step ? 'One point per day' : 'One point per hour') + '</div>';
    const plot = el.querySelector('.dash-plot'), hv = plot.querySelector('.hv'), tip = plot.querySelector('.dash-tip'); let cur = -1;
    const show = i => {
      cur = Math.max(0, Math.min(n - 1, i)); const p = pts[cur], x = X(cur);
      hv.style.display = ''; hv.querySelector('.hl').setAttribute('x1', x); hv.querySelector('.hl').setAttribute('x2', x);
      hv.querySelectorAll('circle').forEach((k, j) => { k.setAttribute('cx', x); k.setAttribute('cy', Y(p.v[j])); });
      tip.innerHTML = '<b>' + line(p.v) + '</b><span>' + dashSpan(p.t, p.e) + (step ? '' : ', ' + String(p.h).padStart(2, '0') + ':00') + '</span>'; tip.classList.add('on');
      const w = tip.offsetWidth; tip.style.left = Math.max(0, Math.min(W - w, x - w / 2)) + 'px';
    };
    const hide = () => { cur = -1; hv.style.display = 'none'; tip.classList.remove('on'); };
    plot.onmousemove = e => { const r = plot.getBoundingClientRect(); show(n > 1 ? Math.round((e.clientX - r.left - L - 6) / (W - L - Rr - 6) * (n - 1)) : 0); };
    plot.onmouseleave = hide; plot.onblur = hide;
    plot.onkeydown = e => { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; e.preventDefault(); show(cur < 0 ? n - 1 : cur + (e.key === 'ArrowLeft' ? -1 : 1)); };
  });
}
let dashRsT = null;
window.addEventListener('resize', () => { clearTimeout(dashRsT); dashRsT = setTimeout(dashDrawCharts, 120); });

/* ════════ DATE FILTER ════════ */
function dashDateHTML(c) {
  return '<div class="dash-date"><button type="button" class="dsel-btn dash-date-btn" id="dashDateBtn" aria-haspopup="dialog" aria-expanded="false" aria-label="Date range: ' + esc(c.label) + '" onclick="dashDateToggle(event)">' + ic('calendar', 15) + '<span>' + esc(c.label) + '</span>' + ic('chev', 15) + '</button><div class="dash-pop" id="dashDatePop" role="dialog" aria-label="Date range" onclick="event.stopPropagation()" hidden></div></div>';
}
function dashDateToggle(e) {
  e.stopPropagation();
  if (dashF.open) { dashDateClose(); return; }
  if (typeof closeDSelect === 'function') closeDSelect();
  dashF.open = true; dashF.cus = dashF.key === 'cus'; dashF.pa = dashF.cus ? dashF.a : null; dashF.pb = dashF.cus ? dashF.b : null; dashF.view = dashMonth(dashF.pb || DASH.today, -1);
  dashDatePaint();
  const f = document.querySelector('#dashDatePop .dsel-opt.sel'); if (f) f.focus();
}
function dashDateClose(focus) {
  if (!dashF.open) return; dashF.open = false;
  const p = document.getElementById('dashDatePop'), b = document.getElementById('dashDateBtn');
  if (p) { p.hidden = true; p.innerHTML = ''; } if (b) { b.setAttribute('aria-expanded', 'false'); b.classList.remove('is-open'); if (focus) b.focus(); }
}
function dashMonth(t, d) { const x = new Date(t); return Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + (d || 0), 1); }
function dashDatePick(k) {
  if (k === 'cus') { dashF.cus = true; dashDatePaint(); const i = document.getElementById('dashFrom'); if (i) i.focus(); return; }
  dashF.key = k; dashF.open = false; dashRefresh(); const b = document.getElementById('dashDateBtn'); if (b) b.focus();
}
function dashDatePaint() {
  const p = document.getElementById('dashDatePop'), b = document.getElementById('dashDateBtn'); if (!p) return;
  b.setAttribute('aria-expanded', 'true'); b.classList.add('is-open'); p.hidden = false; p.classList.toggle('is-wide', dashF.cus);
  const sel = dashF.cus ? 'cus' : dashF.key, iso = t => t == null ? '' : dashIso(t), max = dashIso(DASH.today);
  const list = '<div class="dash-pre">' + DASH_PRESETS.map(x => '<button type="button" class="dsel-opt' + (x[0] === sel ? ' sel' : '') + '" aria-pressed="' + (x[0] === sel) + '" onclick="dashDatePick(\'' + x[0] + '\')"><span>' + x[1] + '</span>' + (x[0] === sel ? ic('check', 14) : x[0] === 'cus' ? ic('cright', 14) : '') + '</button>').join('') + '</div>';
  if (!dashF.cus) { p.innerHTML = list; return; }
  const both = dashF.pa != null && dashF.pb != null, nextOff = dashMonth(dashF.view, 1) >= dashMonth(DASH.today);
  const nav = (d, i, l, off) => '<button type="button" class="icon-btn" aria-label="' + l + '"' + (off ? ' disabled' : '') + ' onclick="dashF.view=dashMonth(dashF.view,' + d + ');dashDatePaint()">' + ic(i, 15) + '</button>';
  p.innerHTML = list + '<div class="dash-cus"><div class="dash-inp"><label for="dashFrom">From</label><input class="input" type="date" id="dashFrom" max="' + max + '" value="' + iso(dashF.pa) + '" onchange="dashDateType(\'pa\',this)"><label for="dashTo">To</label><input class="input" type="date" id="dashTo" max="' + max + '" value="' + iso(dashF.pb) + '" onchange="dashDateType(\'pb\',this)"></div>' +
    '<div class="dash-mos">' + [0, 1].map(k => { const m = dashMonth(dashF.view, k), d = new Date(m); return '<div><div class="dash-mo">' + (k ? '<i></i>' : nav(-1, 'cleft', 'Previous month')) + '<span>' + DASH_MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear() + '</span>' + (k ? nav(1, 'cright', 'Next month', nextOff) : '<i></i>') + '</div>' + dashCal(m) + '</div>'; }).join('') + '</div>' +
    '<div class="dash-cus-f"><span>' + (both ? dashPlural(Math.round((dashF.pb - dashF.pa) / DASH_DAY) + 1, 'day') : dashF.pa != null ? 'Now pick the end date' : 'Pick the start date') + '</span><button type="button" class="btn btn-sm" onclick="dashF.pa=dashF.pb=null;dashDatePaint()">Clear</button><button type="button" class="btn btn-sm btn-primary"' + (both ? '' : ' disabled') + ' onclick="dashDateApply()">Apply</button></div></div>';
}
function dashCal(m) {
  const first = (new Date(m).getUTCDay() + 6) % 7, n = Math.round((dashMonth(m, 1) - m) / DASH_DAY), a = dashF.pa, b = dashF.pb;
  let h = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(x => '<span class="wd">' + x + '</span>').join('') + '<span></span>'.repeat(first);
  for (let d = 0; d < n; d++) {
    const t = m + d * DASH_DAY, end = t === a || t === b, inn = a != null && b != null && t >= a && t <= b;
    h += '<button type="button" class="' + (end ? 'end ' : '') + (inn ? 'in ' : '') + (t === a && b != null && a !== b ? 'st ' : '') + (t === b && a !== b ? 'en' : '') + '"' + (t > DASH.today ? ' disabled' : '') + (end ? ' aria-pressed="true"' : '') + ' aria-label="' + dashFmt(t) + '" onclick="dashDateDay(' + t + ')">' + (d + 1) + '</button>';
  }
  return '<div class="dash-cal">' + h + '</div>';
}
function dashDateDay(t) {
  if (dashF.pa == null || dashF.pb != null) { dashF.pa = t; dashF.pb = null; }
  else if (t < dashF.pa) { dashF.pb = dashF.pa; dashF.pa = t; } else dashF.pb = t;
  dashDatePaint(); const b = document.querySelector('#dashDatePop [aria-label="' + dashFmt(t) + '"]'); if (b) b.focus();
}
function dashDateType(k, el) {
  const t = el.value ? Date.parse(el.value + 'T00:00:00Z') : null; dashF[k] = t == null || isNaN(t) ? null : Math.min(t, DASH.today);
  if (dashF.pa != null && dashF.pb != null && dashF.pa > dashF.pb) { const x = dashF.pa; dashF.pa = dashF.pb; dashF.pb = x; }
  if (dashF[k] != null) dashF.view = dashMonth(dashF[k], dashMonth(dashF[k]) >= dashMonth(DASH.today) || k === 'pb' ? -1 : 0);
  const id = el.id; dashDatePaint(); document.getElementById(id).focus();
}
function dashDateApply() { dashF.a = dashF.pa; dashF.b = dashF.pb; dashF.key = 'cus'; dashF.open = false; dashRefresh(); const b = document.getElementById('dashDateBtn'); if (b) b.focus(); }
document.addEventListener('click', e => { if (dashF.open && !e.target.closest('.dash-date')) dashDateClose(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && dashF.open) dashDateClose(true); });
