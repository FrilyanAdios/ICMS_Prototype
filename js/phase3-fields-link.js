/* ICMS Phase 3 — BC Fields Link (v4: Sites & Entities sub-tabs, Refresh, Bulk apply, Export) */
const P3_FL_SITES = ['Bintan', 'Taicang', 'EMT'];
const P3_FL_SERIES = [
  { id: 1, name: 'Raw Materials, Semi FG, and OEM/Trading Accessories, Software/Firmware', cats: ['Raw Materials', 'Semi FG, and OEM/Trading Accessories, Software/Firmware'], bulk: true },
  { id: 2, name: 'Finished Goods, OEM/Trading Equipment, Consumables', cats: ['Finished Goods', 'OEM/Trading Equipment, Consumables'] }
];
const P3_BCF = [
  ['Description', 'Description'], ['Description 2', 'Description_2'], ['No. 2', 'No_2'],
  ['Text 1', 'Extended Text 1'], ['Text 2', 'Extended Text 2'], ['Text 3', 'Extended Text 3'], ['Text 4', 'Extended Text 4'], ['Text 5', 'Extended Text 5'],
  ['Type', ''], ['Base Unit of Measure', 'Base_Unit_of_Measure'], ['Purch. Unit of Measure', 'Purch_Unit_of_Measure'], ['Sales Unit of Measure', 'Sales_Unit_of_Measure'],
  ['Item Category Code', 'Item_Category_Code'], ['Costing Method', 'Costing_Method'], ['Standard Cost', 'Standard_Cost'],
  ['Gen. Prod. Posting Group', 'Gen_Prod_Posting_Group'], ['VAT Prod. Posting Group', 'VAT_Prod_Posting_Group'], ['Inventory Posting Group', 'Inventory_Posting_Group'],
  ['Tariff No.', 'Tariff_No'], ['HS Code', 'HS_Code'], ['Outer Pack', 'Outer_Pack'], ['Manufacturing Policy', 'Manufacturing_Policy'], ['Assembly Policy', 'Assembly_Policy'],
  ['Minimum Order Quantity', 'Minimum_Order_Quantity'], ['Order Multiple', 'Order_Multiple'], ['Safety Lead Time', 'Safety_Lead_Time'], ['Reorder Point', 'Reorder_Point'],
  ['Service Item Group', 'Service_Item_Group'], ['Net Weight', 'Net_Weight'], ['Gross Weight', 'Gross_Weight'], ['Vendor No.', 'Vendor_No'], ['Lead Time Calculation', 'Lead_Time_Calculation'],
  ['Dimension: BUSINESS UNIT', ''], ['Dimension: PRODUCT CATEGORY', ''], ['Dimension: PRODUCT FAMILY', ''], ['Dimension: PRODUCT SOURCE', ''], ['Dimension: SVC BU', '']
];
const p3Bcf = cap => P3_BCF.find(b => b[0] === cap) || [cap, ''];
const P3_N_CHECK = "ICMS checks the value against BC's list before creating the item.";
const P3_N_NUM = 'Sent to BC as a number.';
const P3_NOT_IN_BC_NOTE = 'In BC, cannot link to Related > Item > Other > Comment';

const P3_F_COMMON_TOP = [
  ['SKU description 1', 'sku_description_1', 1, ['Description'], "BC requires this field, so it's always sent.", 'always', 'req'],
  ['Description 2', 'description_2', 1, ['Description 2'], '', 'always'],
  ['PIC / No. 2 in BC', 'pic', 0, ['No. 2'], '', 'always'],
  ['EXT-TEXT 1 / Vendor Item No. (BC Remarks from Purchaser)', 'ext_text_1_vendor_item_no', 0, ['Text 1'], 'Saved as Extended Text 1 on the BC item.', 'filled'],
  ...[2, 3, 4, 5].map(n => ['EXT-TEXT ' + n, 'ext_text_' + n, 0, ['Text ' + n], 'Saved as Extended Text ' + n + ' on the BC item.', 'filled']),
  ['Type (filled in BC | New in ICMS)', 'type', 0, ['Type'], '', 'always'],
  ['Base Unit of Measure', 'base_unit_of_measure', 1, ['Base Unit of Measure'], P3_N_CHECK, 'always'],
  ['Conversion of UOM (Not in BC)', 'conversion_of_uom', 0, [], '', 'never', 'nc'],
  ['Item Category Code', 'item_category_code', 1, ['Item Category Code'], P3_N_CHECK, 'always'],
  ['Costing Method (filled in BC | New in ICMS)', 'costing_method', 0, ['Costing Method'], '', 'always'],
  ['Standard Cost (SGD)', 'standard_cost', 0, ['Standard Cost'], P3_N_NUM, 'always'],
  ['Gen. Prod. Posting Group (filled in BC | New in ICMS)', 'gen_prod_posting_group', 0, ['Gen. Prod. Posting Group'], P3_N_CHECK, 'always'],
  ['VAT Prod. Posting Group', 'vat_prod_posting_group', 0, ['VAT Prod. Posting Group'], '', 'always'],
  ['Inventory Posting Group', 'inventory_posting_group', 0, ['Inventory Posting Group'], P3_N_CHECK, 'always']
];
const P3_F_DIMS = [
  ['Business Unit', 'business_unit', 0, ['Dimension: BUSINESS UNIT'], P3_N_CHECK, 'always'],
  ['Product Category', 'product_category', 0, ['Dimension: PRODUCT CATEGORY'], P3_N_CHECK, 'always'],
  ['Product Family', 'product_family', 0, ['Dimension: PRODUCT FAMILY'], P3_N_CHECK, 'always'],
  ['Product Source', 'product_source', 0, ['Dimension: PRODUCT SOURCE'], P3_N_CHECK, 'always'],
  ['Service Item Group', 'service_item_group', 0, ['Service Item Group'], P3_N_CHECK, 'always'],
  ['Service BU Code', 'service_bu_code', 0, ['Dimension: SVC BU'], P3_N_CHECK, 'always'],
  ['Net Weight (kg)', 'net_weight_kg', 0, [], '', 'never', 'nc'],
  ['Gross Weight (kg)', 'gross_weight_kg', 0, [], '', 'never', 'nc']
];
const P3_FL_FIELDS = {
  1: [
    ...P3_F_COMMON_TOP,
    ['Tariff No.', 'tariff_no', 0, ['Tariff No.'], 'Text, max 20', 'always'],
    ['HS Code', 'hs_code', 0, ['HS Code'], 'Text, max 30', 'always'],
    ['Assembly Policy (filled in BC | New in ICMS)', 'assembly_policy', 0, ['Assembly Policy'], '', 'always'],
    ['Safety Lead Time (Weeks)', 'safety_lead_time_weeks', 0, [], '', 'never', 'nc'],
    ['ROP (BC: Reorder Point)', 'rop_bc_reorder_point', 0, [], '', 'never', 'nc'],
    ['Minimum Order Quantity', 'minimum_order_quantity', 0, ['Minimum Order Quantity'], P3_N_NUM, 'always'],
    ['Order Multiple', 'order_multiple', 0, ['Order Multiple'], P3_N_NUM, 'always'],
    ...P3_F_DIMS,
    ['Reference / PO Number (Not in BC)', 'reference_po_number', 0, [], P3_NOT_IN_BC_NOTE, 'never', 'nc'],
    ['Remarks / Note (Not in BC)', 'remarks_note', 0, [], P3_NOT_IN_BC_NOTE, 'never', 'nc']
  ],
  2: [
    ['Product Family Code', 'sku_category_code', 1, [], '', 'never', 'nc'],
    ...P3_F_COMMON_TOP,
    ['OUTER PACK (before: text -> change to dropdown)', 'outer_pack_before_text_change_to_dropdown', 0, ['Outer Pack'], '', 'filled'],
    ['Product Dimension (WxDxH mm) (Not in BC)', 'product_dimension_wxdxh_mm', 0, [], '', 'never', 'nc'],
    ['HS Code', 'hs_code', 0, [], '', 'never', 'nc'],
    ['Manufacturing Policy (filled in BC | New in ICMS)', 'manufacturing_policy', 0, ['Manufacturing Policy'], '', 'always'],
    ['Assembly Policy (filled in BC | New in ICMS)', 'assembly_policy', 0, ['Assembly Policy'], '', 'always'],
    ['Minimum Order Quantity', 'minimum_order_quantity', 0, ['Minimum Order Quantity'], P3_N_NUM, 'always'],
    ['Order Multiple', 'order_multiple', 0, ['Order Multiple'], P3_N_NUM, 'filled'],
    ...['Regulatory Status', 'Regulatory Certification', 'Product Lifetime / Shelf Life (Days)', 'Storage Temperature', 'How Is This Shipped?', 'Planned Launch to All Countries (Global)??', 'If No, Which Regions?', 'R&D Program']
      .map(l => [l + ' (Not in BC)', l.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''), 0, [], '', 'never', 'nc']),
    ...P3_F_DIMS
  ]
};
const P3_FL_STALE = { old_vendor_code: 'Old Vendor Code' };
const p3s6 = {
  mode: 'entities', site: 'Bintan', from: 'Bintan', to: 'Esco Malaysia',
  series: 1, rtype: 'nonbulk', cat: 0, q: '', filterOpen: false, filterCat: 'From (site)', draftFilter: null, loading: false,
  saved: {}, draft: {}, fresh: {}, updated: {}, banner: null, undo: null,
  lastRef: { at: '10 Dec 2026, 14:20', by: 'Chua Wira Dirgantara' }
};

const p3FlSeries = () => P3_FL_SERIES.find(x => x.id === p3s6.series);
const p3FlCat = () => (p3FlSeries().cats[p3s6.cat] || '');
const p3FlBulk = () => p3FlSeries().bulk && p3s6.rtype === 'bulk';
const p3kDest = k => 'd|' + p3s6.site + '|' + p3s6.series + '|' + k;
const p3kNote = k => 'n|' + p3s6.site + '|' + p3s6.series + '|' + k;
const p3kSend = k => 's|' + p3s6.site + '|' + p3s6.series + '|' + (p3FlBulk() ? 'bulk' : 'nonbulk') + '|' + p3s6.cat + '|' + k;

function p3FlDef(f) {
  const req = f[6] === 'req' && !p3FlBulk();
  return {
    dest: f[6] === 'req' && p3FlBulk() ? ['Description'] : f[3],
    note: f[6] === 'req' && p3FlBulk() ? "Optional for Bulk: where this isn't sent, the item goes to BC with its code only." : f[4],
    send: f[5],
    req
  };
}
function p3FlGet(key, f) {
  const d = p3FlDef(f);
  const dest = p3s6.draft[p3kDest(key)] ?? p3s6.saved[p3kDest(key)] ?? d.dest;
  const note = p3s6.draft[p3kNote(key)] ?? p3s6.saved[p3kNote(key)] ?? d.note;
  let send = p3s6.draft[p3kSend(key)] ?? p3s6.saved[p3kSend(key)] ?? d.send;
  if (!dest.length) send = 'never';
  if (d.req) send = 'always';
  return { dest, note, send, req: d.req };
}
const p3FlDirty = () => Object.keys(p3s6.draft).length;
function p3FlSet(k, v, def) {
  const base = p3s6.saved[k] ?? def;
  if (JSON.stringify(v) === JSON.stringify(base)) delete p3s6.draft[k];
  else p3s6.draft[k] = v;
}

const p3RtOf = (ser, rt) => (ser.bulk ? rt : '-');
const p3kES = (from, to, series, rt, cat, key) => 'es|' + from + '|' + to + '|' + series + '|' + rt + '|' + cat + '|' + key;
const p3kSnap = (from, series) => 'snap|' + from + '|' + series;
const p3FlVal = (k, d) => (k in p3s6.draft ? p3s6.draft[k] : k in p3s6.saved ? p3s6.saved[k] : d);
const p3SiteDestOf = (site, series, f) => p3FlVal('d|' + site + '|' + series + '|' + f[1], p3FlDef(f).dest);
const p3SiteSendOf = (site, series, rt, cat, f) => p3FlVal('s|' + site + '|' + series + '|' + (rt === 'bulk' ? 'bulk' : 'nonbulk') + '|' + cat + '|' + f[1], p3FlDef(f).send);
const p3SiteNoteOf = (site, series, f) => p3FlVal('n|' + site + '|' + series + '|' + f[1], p3FlDef(f).note);

function p3SiteNow(site, series) {
  const o = { keys: [], dest: {}, note: {} };
  P3_FL_FIELDS[series].forEach(f => {
    o.keys.push(f[1]);
    o.dest[f[1]] = p3SiteDestOf(site, series, f);
    o.note[f[1]] = p3SiteNoteOf(site, series, f);
  });
  return o;
}
function p3SnapDefault(from, series) {
  const o = JSON.parse(JSON.stringify(p3SiteNow(from, series)));
  if (series === 1 && from === 'Bintan') {
    o.keys = [...o.keys.filter(k => k !== 'ext_text_5' && k !== 'type'), 'old_vendor_code'];
    o.dest.ext_text_1_vendor_item_no = ['Vendor No.'];
    o.dest.tariff_no = ['HS Code'];
    o.dest.hs_code = ['Tariff No.'];
    o.note.base_unit_of_measure = '';
    o.dest.old_vendor_code = [];
    o.note.old_vendor_code = '';
  }
  if (series === 1 && from === 'Taicang') o.dest.standard_cost = ['Standard Cost', 'Unit Cost'];
  return o;
}
const p3SnapOf = (from, series) => p3FlVal(p3kSnap(from, series), p3SnapDefault(from, series));
function p3EntRows(from, series) {
  from = from || p3s6.from; series = series || p3s6.series;
  const snap = p3SnapOf(from, series), site = P3_FL_FIELDS[series];
  const rows = site.filter(f => snap.keys.includes(f[1]));
  snap.keys.filter(k => !site.some(f => f[1] === k)).forEach(k => rows.push([P3_FL_STALE[k] || k, k, 0, [], '', 'never', 'stale']));
  return rows;
}
function p3EntGet(f, o) {
  o = o || {};
  const from = o.from || p3s6.from, to = o.to || p3s6.to, series = o.series || p3s6.series;
  const ser = P3_FL_SERIES.find(x => x.id === series);
  const rt = p3RtOf(ser, o.rt || p3s6.rtype), cat = o.cat ?? p3s6.cat, key = f[1], snap = p3SnapOf(from, series);
  if (f[6] === 'stale') return { stale: true, nc: true, send: false, note: '', dest: [] };
  const dest = snap.dest[key] || [], nc = !dest.length, req = p3FlDef(f).req;
  const fresh = (p3s6.fresh[from + '|' + series] || []).includes(key);
  const def = !nc && p3SiteSendOf(from, series, o.rt || p3s6.rtype, cat, f) !== 'never' && !fresh;
  let send = p3FlVal(p3kES(from, to, series, rt, cat, key), def);
  if (req) send = true;
  if (nc) send = false;
  return { dest, nc, req, fresh, send, note: snap.note[key] ?? '', upd: (p3s6.updated[from + '|' + series] || {})[key] };
}

function p3FlRowHTML(f) {
  const [label, key, builtIn] = f, v = p3FlGet(key, f), nc = !v.dest.length;
  const changed = [p3kDest(key), p3kNote(key), p3kSend(key)].some(k => k in p3s6.draft);
  const destCell = v.req
    ? '<span class="p3-fl-fixed" title="Fixed: BC requires this field">' + ic('lock', 14) + esc(v.dest[0]) + '</span>'
    : (nc ? [''] : v.dest).map((d, i) => {
        const b = p3Bcf(d);
        return '<div class="p3-fl-dest-row"><button type="button" class="p3-fl-dest' + (nc ? ' nc' : '') + '" data-p3dest="' + esc(key) + '" data-p3i="' + i + '" aria-haspopup="listbox" aria-expanded="false"><span><b>' + (nc ? 'Not connected' : esc(b[0])) + '</b>' + (!nc && b[1] ? '<small>' + esc(b[1]) + '</small>' : '') + '</span>' + ic('chev', 16) + '</button>' +
          (i > 0 ? '<button type="button" class="icon-btn" data-p3rmdest="' + esc(key) + '" data-p3i="' + i + '" aria-label="Remove ' + esc(b[0]) + '" title="Remove">' + ic('x', 14) + '</button>' : '') + '</div>';
      }).join('') + (nc ? '' : '<button type="button" class="p3-fl-add" data-p3adddest="' + esc(key) + '">' + ic('plus', 13) + 'Add BC field</button>');
  const seg = [['always', 'Always'], ['filled', 'If filled'], ['never', 'Never']];
  const sendCell = '<div class="p3-fl-seg' + (v.req || nc ? ' locked' : '') + '" role="radiogroup" aria-label="Send ' + esc(label) + ' to BC">' +
    seg.map(([m, t]) => '<button type="button" role="radio" data-p3send="' + esc(key) + '" data-p3m="' + m + '" class="' + (v.send === m ? 'on' : '') + '" aria-checked="' + (v.send === m) + '"' + (v.req || nc ? ' disabled' : '') + '>' + t + '</button>').join('') + '</div>';
  return '<tr class="' + (changed ? 'fl-changed' : '') + '"><td><div class="p3-fl-name">' + esc(label) + '</div><div class="p3-fl-key"><span>' + esc(key) + '</span><span class="p3-fl-kic" title="' + (builtIn ? 'Built-in form field' : 'Custom form field') + '">' + ic(builtIn ? 'lock' : 'pencil', 11) + '</span></div></td>' +
    '<td class="p3-fl-dcell">' + destCell + '</td>' +
    '<td><textarea class="p3-fl-note" rows="' + Math.max(1, Math.ceil((v.note || '').length / 46)) + '" data-p3note="' + esc(key) + '" placeholder="Add a note" aria-label="Note for ' + esc(label) + '">' + esc(v.note) + '</textarea></td>' +
    '<td>' + sendCell + '</td></tr>';
}

function p3FlMatchQ(f, dest, note) {
  const q = (p3s6.q || '').trim().toLowerCase();
  if (!q) return true;
  return (f[0] + ' ' + f[1] + ' ' + (dest || []).join(' ') + ' ' + (note || '')).toLowerCase().includes(q);
}

function p3EntTableHTML() {
  const ser = p3FlSeries(), rows = p3EntRows(), rt = p3RtOf(ser, p3s6.rtype);
  const vsAll = rows.map(f => [f, p3EntGet(f)]), vs = vsAll.filter(([f, v]) => p3FlMatchQ(f, v.dest, v.note));
  const able = vsAll.filter(([, v]) => !v.nc && !v.req), on = able.filter(([, v]) => v.send).length;
  const scope = esc(p3s6.from) + ' → ' + esc(p3s6.to) + ' · ' + esc(p3FlCat() || ser.name);
  const cg = '<colgroup><col style="width:29%"><col style="width:20%"><col style="width:25%"><col style="width:26%"></colgroup>';
  const head = '<thead><tr><th><div class="p3-fl-thf"><span>Field</span><button type="button" class="btn btn-sm" id="p3FlRefresh">' + ic('refresh', 14) + ' Refresh</button></div><small>Last refresh: ' + esc(p3s6.lastRef.at) + ' · ' + esc(p3s6.lastRef.by) + '</small></th>' +
    '<th><span class="p3-fl-th">BC destination</span><small>From ' + esc(p3s6.from) + '</small></th><th><span class="p3-fl-th">Notes</span><small>From ' + esc(p3s6.from) + ', read only</small></th>' +
    '<th><div class="p3-fl-sendhd"><label class="p3-fl-sendh"><input type="checkbox" id="p3FlAll"' + (on === able.length && able.length ? ' checked' : '') + (able.length ? '' : ' disabled') + '>Send to BC ' + (p3FlBulk() ? '<span class="p3-flag fl-bulk">Bulk form</span>' : '') + '</label><button type="button" class="btn btn-sm" id="p3FlBulk">' + ic('grid', 14) + ' Bulk apply</button></div><small>' + scope + '</small></th></tr></thead>';
  const body = vs.length ? vs.map(([f, v]) => {
      const [label, key] = f, b = v.dest[0] ? p3Bcf(v.dest[0]) : null;
      const changed = p3kES(p3s6.from, p3s6.to, p3s6.series, rt, p3s6.cat, key) in p3s6.draft || !!v.upd;
      const hint = v.stale ? 'No longer in ' + esc(p3s6.from) + ' field links. Refresh to remove it.' : v.req ? 'Always sent (BC requires it)' : v.nc ? "Can't send: not linked at " + esc(p3s6.from) : v.fresh && !v.send ? 'New: choose to send' : '';
      const tags = (v.fresh ? '<span class="p3-fl-new">New from ' + esc(p3s6.from) + '</span>' : '') + (v.upd ? v.upd.map(u => '<span class="p3-fl-upd">' + (u === 'dest' ? 'Destination updated' : 'Note updated') + '</span>').join('') : '');
      return '<tr class="' + (v.nc ? 'nc' : '') + (v.fresh ? ' fresh' : '') + (changed ? ' fl-changed' : '') + '"><td><div class="p3-fl-name">' + esc(label) + tags + '</div><div class="p3-fl-key"><span>' + esc(key) + '</span></div></td>' +
        '<td>' + (v.stale ? '<span class="p3-fl-ro nc">Removed at ' + esc(p3s6.from) + '</span>' : v.nc ? '<span class="p3-fl-ro nc">Not connected at ' + esc(p3s6.from) + '</span>' : '<div class="p3-fl-ro"><span>' + esc(v.dest.map(d => p3Bcf(d)[0]).join(', ')) + '</span>' + (b && b[1] && v.dest.length === 1 ? '<small>' + esc(b[1]) + '</small>' : '') + '</div>') + '</td>' +
        '<td>' + (v.stale ? '' : '<span class="p3-fl-ro' + (v.note ? '' : ' nc') + '">' + esc(v.note || '—') + '</span>') + '</td>' +
        '<td><label class="p3-fl-cb"><input type="checkbox" data-p3esend="' + esc(key) + '"' + (v.send ? ' checked' : '') + (v.req || v.nc ? ' disabled' : '') + ' aria-label="Send ' + esc(label) + ' to ' + esc(p3s6.to) + ' BC">' + (hint ? '<small>' + hint + '</small>' : '') + '</label></td></tr>';
    }).join('') : '<tr><td colspan="4"><div class="empty">No field matches your search.</div></td></tr>';
  return '<div class="p3-sum-head"><table class="reg-table p3-tbl p3-fl-tbl p3-fl-ent">' + cg + head + '</table></div>' +
    '<div class="p3-sum-body"><table class="reg-table p3-tbl p3-fl-tbl p3-fl-ent">' + cg + '<tbody>' + body + '</tbody></table></div>';
}

function p3FlFilterCats(d) {
  const src = d || p3s6;
  const ser = P3_FL_SERIES.find(x => x.id === src.series) || P3_FL_SERIES[0];
  const cats = src.mode === 'entities' ? ['From (site)', 'To (entity)', 'Series'] : ['Site', 'Series'];
  if (ser.bulk) cats.push('Request type');
  cats.push('Category');
  return cats;
}

function p3FlFilterOpts(cat, d) {
  const src = d || p3s6;
  const ser = P3_FL_SERIES.find(x => x.id === src.series) || P3_FL_SERIES[0];
  if (cat === 'Site' || cat === 'From (site)') return P3_FL_SITES.map(x => [x, x]);
  if (cat === 'To (entity)') return P3_ENTITIES.map(e => [e.code, e.code, e.company]);
  if (cat === 'Series') return P3_FL_SERIES.map(x => [String(x.id), x.id + ' · ' + x.name]);
  if (cat === 'Request type') return [['nonbulk', 'Non-bulk'], ['bulk', 'Bulk']];
  if (cat === 'Category') return ser.cats.length ? ser.cats.map((c, i) => [String(i), c]) : [['0', 'No category']];
  return [];
}

function p3FlScopeVal(cat, d) {
  const src = d || p3s6;
  if (cat === 'Site') return src.site;
  if (cat === 'From (site)') return src.from;
  if (cat === 'To (entity)') return src.to;
  if (cat === 'Series') return String(src.series);
  if (cat === 'Request type') return src.rtype;
  if (cat === 'Category') return String(src.cat);
  return '';
}

function p3FlSetDraftOpt(cat, val) {
  if (!p3s6.draftFilter) return;
  if (cat === 'Site') p3s6.draftFilter.site = val;
  else if (cat === 'From (site)') p3s6.draftFilter.from = val;
  else if (cat === 'To (entity)') p3s6.draftFilter.to = val;
  else if (cat === 'Series') { p3s6.draftFilter.series = +val; p3s6.draftFilter.cat = 0; p3s6.draftFilter.rtype = 'nonbulk'; }
  else if (cat === 'Request type') p3s6.draftFilter.rtype = val;
  else if (cat === 'Category') p3s6.draftFilter.cat = +val;
  p3RenderFlFilterPop();
}

function p3RenderFlFilterPop() {
  const pop = document.getElementById('p3FlFilterPop'); if (!pop) return;
  const btn = document.getElementById('p3FlFilterBtn');
  if (btn) { btn.classList.toggle('open', p3s6.filterOpen); btn.setAttribute('aria-expanded', p3s6.filterOpen); }
  pop.classList.toggle('open', p3s6.filterOpen);
  if (!p3s6.filterOpen) { pop.innerHTML = ''; return; }
  const d = p3s6.draftFilter || { mode: p3s6.mode, site: p3s6.site, from: p3s6.from, to: p3s6.to, series: p3s6.series, rtype: p3s6.rtype, cat: p3s6.cat };
  const cats = p3FlFilterCats(d);
  if (!cats.includes(p3s6.filterCat)) p3s6.filterCat = cats[0];
  const opts = p3FlFilterOpts(p3s6.filterCat, d), cur = p3FlScopeVal(p3s6.filterCat, d);
  const rail = cats.map(c => {
    const act = c === p3s6.filterCat;
    return '<button type="button" class="fp-cat' + (act ? ' active' : '') + '"' + (act ? ' aria-current="true"' : '') + ' data-p3flcat="' + esc(c) + '"><span>' + esc(c) + '</span></button>';
  }).join('');
  const search = opts.length > 5
    ? '<div class="fp-search"><input type="text" placeholder="Search" aria-label="Search ' + esc(p3s6.filterCat) + ' options" autocomplete="off" oninput="fpFilterOpts(this)">' + ic('search', 16) + '</div>'
    : '';
  const list = opts.map(([val, lbl, desc]) =>
    '<label class="fp-opt' + (lbl.length > 42 ? ' wrap' : '') + '" data-q="' + esc((lbl + ' ' + (desc || '')).toLowerCase()) + '"><input type="radio" name="p3FlOpt"' + (val === cur ? ' checked' : '') + ' data-p3flopt="' + esc(val) + '">' +
    '<span><span class="fp-opt-t">' + esc(lbl) + '</span>' + (desc ? '<span class="fp-opt-d">' + esc(desc) + '</span>' : '') + '</span></label>'
  ).join('');
  pop.innerHTML = '<div class="fp-body"><nav class="fp-rail" aria-label="Filter categories">' + rail + '</nav>' +
    '<div class="fp-main">' + search + '<div class="fp-opts">' + list + '</div></div></div>' +
    '<div class="fp-foot"><button type="button" class="btn btn-sm btn-primary" id="p3FlFApply">Apply</button>' +
    '<button type="button" class="btn btn-sm btn-ghost" id="p3FlFReset">Reset</button></div>';
  pop.querySelectorAll('[data-p3flcat]').forEach(b => b.onclick = () => { p3s6.filterCat = b.dataset.p3flcat; p3RenderFlFilterPop(); });
  pop.querySelectorAll('[data-p3flopt]').forEach(r => r.onchange = () => p3FlSetDraftOpt(p3s6.filterCat, r.dataset.p3flopt));
  document.getElementById('p3FlFApply').onclick = () => {
    const next = p3s6.draftFilter; p3s6.filterOpen = false; p3s6.draftFilter = null;
    if (!next) { p3RenderFlFilterPop(); return; }
    const same = next.site === p3s6.site && next.from === p3s6.from && next.to === p3s6.to && next.series === p3s6.series && next.rtype === p3s6.rtype && next.cat === p3s6.cat;
    if (same) { p3RenderFlFilterPop(); return; }
    p3FlSwitch(() => { p3s6.site = next.site; p3s6.from = next.from; p3s6.to = next.to; p3s6.series = next.series; p3s6.rtype = next.rtype; p3s6.cat = next.cat; });
  };
  document.getElementById('p3FlFReset').onclick = () => {
    p3s6.filterOpen = false; p3s6.draftFilter = null;
    p3FlSwitch(() => { p3s6.site = 'Bintan'; p3s6.from = 'Bintan'; p3s6.to = 'Esco Malaysia'; p3s6.series = 1; p3s6.rtype = 'nonbulk'; p3s6.cat = 0; });
  };
}

function p3FlChipsHTML() {
  const cats = p3FlFilterCats();
  const chips = cats.map(c => {
    const val = p3FlScopeVal(c), opt = p3FlFilterOpts(c).find(x => x[0] === val);
    const lbl = opt ? opt[1] : val;
    const short = lbl.length > 34 ? lbl.slice(0, 33) + '…' : lbl;
    return '<span class="fchip p3-fl-chip" title="' + esc(c + ': ' + lbl) + '">' +
      '<button type="button" class="p3-fl-chip-btn" data-p3chipcat="' + esc(c) + '">' + esc(c) + ': <b>' + esc(short) + '</b></button>' +
      '<button type="button" class="p3-fl-chip-x" data-p3chipclear="' + esc(c) + '" aria-label="Reset ' + esc(c) + '" title="Reset ' + esc(c) + '">' + ic('x', 12) + '</button>' +
      '</span>';
  });
  return '<div class="reg-chips" role="group" aria-label="Active filters"><span class="lbl">Filter:</span>' + chips.join('') + '</div>';
}

function p3ViewFields() {
  const ser = p3FlSeries(), dirty = p3FlDirty(), ent = p3s6.mode === 'entities';
  const cats = p3FlFilterCats();
  const modeSwitch = '<div class="p3-viewsw p3-sumtabs" role="tablist" aria-label="BC type">' +
    '<button type="button" role="tab" data-p3flmode="sites" class="' + (ent ? '' : 'on') + '" aria-selected="' + (!ent) + '">Sites' + (!ent ? ' <span class="tn">' + P3_FL_SITES.length + '</span>' : '') + '</button>' +
    '<button type="button" role="tab" data-p3flmode="entities" class="' + (ent ? 'on' : '') + '" aria-selected="' + ent + '">Entities' + (ent ? ' <span class="tn">' + P3_ENTITIES.length + '</span>' : '') + '</button></div>';
  const tools = '<div class="reg-tools" role="toolbar" aria-label="BC field link tools">' +
    '<div class="fb-search"><span class="fb-ic">' + ic('search', 15) + '</span>' +
    '<input type="text" id="p3FlQ" aria-label="Search fields" placeholder="Search field or BC destination…" value="' + esc(p3s6.q) + '">' +
    (p3s6.q ? '<button type="button" class="fb-clear-x" id="p3FlQX" aria-label="Clear search" title="Clear search">' + ic('x', 14) + '</button>' : '') + '</div>' +
    modeSwitch +
    '<div class="sp"></div>' +
    (dirty ? p3Pill('partial', dirty + ' unsaved change' + (dirty > 1 ? 's' : '')) : p3Pill('ok', 'Saved settings')) +
    '<div style="position:relative">' +
    '<button type="button" id="p3FlFilterBtn" class="btn btn-md fp-btn on" aria-haspopup="dialog" aria-expanded="' + p3s6.filterOpen + '" aria-label="Filter">' +
    ic('filter', 15) + '<span>Filters</span><span class="fp-btn-cnt">' + cats.length + '</span></button>' +
    '<div id="p3FlFilterPop" class="fp-pop p3-fl-pop-r" role="dialog" onclick="event.stopPropagation()" aria-label="Field link filters"></div></div>' +
    '</div>';
  const chips = '<div id="p3FlChips" class="fp-chips-slot">' + p3FlChipsHTML() + '</div>';
  const banner = p3s6.banner ? '<div class="banner reg-banner p3-fl-banner' + (p3s6.banner.ok ? ' ok' : '') + '" role="status">' + ic(p3s6.banner.ok ? 'checkc' : 'info', 16) + '<span style="flex:1">' + p3s6.banner.html + '</span>' + (p3s6.banner.undo ? '<button type="button" class="btn btn-sm" id="p3FlUndo">Undo</button>' : '') + '<button type="button" class="icon-btn" id="p3FlBannerX" aria-label="Dismiss">' + ic('x', 14) + '</button></div>' : '';
  let body;
  if (p3s6.loading) body = '<div class="p3-fl-skel" aria-busy="true">Loading field links…</div>';
  else if (ent) body = p3EntTableHTML();
  else {
    const scope = esc(p3s6.site) + ' · ' + esc(p3FlCat() || ser.name);
    const filtered = P3_FL_FIELDS[ser.id].filter(x => { const v = p3FlGet(x[1], x); return p3FlMatchQ(x, v.dest, v.note); });
    const cg = '<colgroup><col style="width:29%"><col style="width:24%"><col style="width:26%"><col style="width:21%"></colgroup>';
    const head = '<thead><tr><th>Field</th><th><span class="p3-fl-th">BC destination</span><small>At ' + esc(p3s6.site) + ', every category</small></th><th>Notes</th><th><span class="p3-fl-th">Send to BC ' + (p3FlBulk() ? '<span class="p3-flag fl-bulk">Bulk form</span>' : '') + '</span><small>' + scope + '</small></th></tr></thead>';
    body = '<div class="p3-sum-head"><table class="reg-table p3-tbl p3-fl-tbl">' + cg + head + '</table></div>' +
      '<div class="p3-sum-body"><table class="reg-table p3-tbl p3-fl-tbl">' + cg + '<tbody>' + (filtered.length ? filtered.map(x => p3FlRowHTML(x)).join('') : '<tr><td colspan="4"><div class="empty">No field matches your search.</div></td></tr>') + '</tbody></table></div>';
  }
  return tools + chips + banner +
    '<p class="p3-help p3-fl-intro">Map each form field to a BC field and set when it\'s sent.</p>' +
    '<div class="p3-sum-card p3-fl-card">' + body +
    '<div class="reg-foot p3-fl-foot"><span class="p3-help">' + (dirty ? dirty + ' change' + (dirty > 1 ? 's' : '') + ' not saved yet.' : 'All changes saved.') + ' They apply to the next push to BC.</span><span class="p3-spacer"></span>' +
    '<button type="button" class="btn btn-sm" id="p3FlReset"' + (dirty ? '' : ' disabled') + '>' + ic('rotate', 15) + ' Reset</button><button type="button" class="btn btn-sm btn-primary" id="p3FlSave"' + (dirty ? '' : ' disabled') + '>Save</button></div></div>';
}

function p3EntSetSend(key, on) {
  const f = p3EntRows().find(x => x[1] === key), ser = p3FlSeries();
  const k = p3kES(p3s6.from, p3s6.to, p3s6.series, p3RtOf(ser, p3s6.rtype), p3s6.cat, key);
  const keep = p3s6.draft[k], had = k in p3s6.saved, sv = p3s6.saved[k];
  delete p3s6.draft[k]; delete p3s6.saved[k];
  const def = p3EntGet(f).send;
  if (had) p3s6.saved[k] = sv;
  if (keep !== undefined) p3s6.draft[k] = keep;
  if (on === (had ? sv : def)) delete p3s6.draft[k];
  else p3s6.draft[k] = on;
}

function p3FlSaveNow() {
  const n = p3FlDirty();
  Object.assign(p3s6.saved, p3s6.draft);
  p3s6.draft = {}; p3s6.banner = null;
  toast(n + ' change' + (n > 1 ? 's' : '') + ' saved. They apply to the next push to BC.', true);
}

function p3FlSwitch(apply) {
  if (!p3FlDirty()) {
    apply(); p3s6.banner = null; p3s6.loading = true; renderEntities();
    setTimeout(() => { p3s6.loading = false; renderEntities(); }, 280);
    return;
  }
  const n = p3FlDirty();
  const scope = p3s6.mode === 'entities' ? esc(p3s6.from) + ' → ' + esc(p3s6.to) : esc(p3s6.site);
  openModal('<div class="modal"><div class="modal-head">' + mhIc('alert', 'warn') + '<div class="mt">Unsaved changes</div><button type="button" class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body"><p style="margin:0">You have ' + n + ' unsaved change' + (n > 1 ? 's' : '') + ' for <b>' + scope + ' · ' + esc(p3FlCat() || p3FlSeries().name) + '</b>. Switching discards them.</p></div>' +
    '<div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Keep editing</button><button type="button" class="btn btn-primary" id="p3FlSaveGo">Save and switch</button><button type="button" class="btn btn-danger" id="p3FlDiscard">Discard</button></div></div>');
  document.getElementById('p3FlDiscard').onclick = () => { p3s6.draft = {}; closeModal(); p3FlSwitch(apply); };
  document.getElementById('p3FlSaveGo').onclick = () => { p3FlSaveNow(); closeModal(); p3FlSwitch(apply); };
}

function p3RefreshDiff() {
  return P3_FL_SITES.map(site => {
    const d = { site, add: 0, rem: 0, dest: 0, note: 0, per: [] };
    P3_FL_SERIES.forEach(x => {
      const now = p3SiteNow(site, x.id), old = p3SnapOf(site, x.id);
      const add = now.keys.filter(k => !old.keys.includes(k)), rem = old.keys.filter(k => !now.keys.includes(k)), upd = {};
      now.keys.filter(k => old.keys.includes(k)).forEach(k => {
        if (JSON.stringify(now.dest[k]) !== JSON.stringify(old.dest[k] || [])) (upd[k] = upd[k] || []).push('dest');
        if ((now.note[k] || '') !== (old.note[k] || '')) (upd[k] = upd[k] || []).push('note');
      });
      d.add += add.length; d.rem += rem.length;
      Object.values(upd).forEach(u => { if (u.includes('dest')) d.dest++; if (u.includes('note')) d.note++; });
      d.per.push({ series: x.id, now, add, upd });
    });
    return d;
  });
}

function p3OpenRefresh() {
  const diff = p3RefreshDiff(), any = diff.some(d => d.add + d.rem + d.dest + d.note);
  const cap = (cls, ico, t) => '<span class="p3-cap ' + cls + '">' + (ico ? ic(ico, 13) : '') + t + '</span>';
  const capN = (n, cls, ico) => (n ? cap(cls, ico, String(n)) : cap('c-zero', '', '0'));
  openModal('<div class="modal wide"><div class="modal-head">' + mhIc('refresh') + '<div class="mt">Refresh from sites</div><button type="button" class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
    '<div class="modal-body p3-rf">' +
    '<p class="p3-rf-lead">Copies the latest ' + cap('c-blue', 'list', 'Field') + ' ' + cap('c-blue', 'aright', 'BC destination') + ' ' + cap('c-blue', 'file', 'Notes') + ' from each site into Entities.</p>' +
    '<div class="p3-rf-scope"><span class="lbl">Applies to</span>' + cap('c-grey', 'home', 'All sites') + '<span class="arr" aria-hidden="true">→</span>' + cap('c-grey', 'building', 'All ' + P3_ENTITIES.length + ' entities') + '<span class="arr" aria-hidden="true">·</span>' + cap('c-grey', '', 'All series') + cap('c-grey', '', 'All request types') + cap('c-grey', '', 'All categories') + '</div>' +
    '<table class="p3-rf-t"><thead><tr><th>Site</th><th>' + ic('plus', 13) + 'Fields added</th><th>' + ic('minus', 13) + 'Fields removed</th><th>' + ic('aright', 13) + 'Destinations</th><th>' + ic('file', 13) + 'Notes</th></tr></thead><tbody>' +
    diff.map(d => (d.add + d.rem + d.dest + d.note)
      ? '<tr><th>' + esc(d.site) + '</th><td>' + capN(d.add, 'c-green', 'plus') + '</td><td>' + capN(d.rem, 'c-red', 'minus') + '</td><td>' + capN(d.dest, 'c-amber', '') + '</td><td>' + capN(d.note, 'c-amber', '') + '</td></tr>'
      : '<tr><th>' + esc(d.site) + '</th><td colspan="4">' + cap('c-green', 'check', 'Up to date') + '</td></tr>').join('') +
    '</tbody></table>' +
    '<ul class="p3-rf-list">' +
    '<li><span class="ico c-green">' + ic('shield', 15) + '</span><span><b>Send ticks kept.</b> New fields start unticked: nothing extra is sent until ticked.</span></li>' +
    '<li><span class="ico c-red">' + ic('trash', 15) + '</span><span>Removed fields leave every entity.</span></li>' +
    '<li><span class="ico c-grey">' + ic('clock', 15) + '</span><span>Last refresh: <b>' + esc(p3s6.lastRef.at) + '</b> · ' + esc(p3s6.lastRef.by) + '</span></li>' +
    '</ul></div>' +
    '<div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="button" class="btn btn-primary" id="p3RfGo"' + (any ? '' : ' disabled') + '>' + ic('refresh', 15) + ' ' + (any ? 'Refresh all' : 'Everything is up to date') + '</button></div></div>');
  document.getElementById('p3RfGo').onclick = () => {
    let add = 0, rem = 0, dst = 0, nt = 0; const sites = [];
    diff.forEach(d => {
      if (d.add + d.rem + d.dest + d.note) sites.push(d.site);
      add += d.add; rem += d.rem; dst += d.dest; nt += d.note;
      d.per.forEach(p => {
        if (!p.add.length && !Object.keys(p.upd).length && JSON.stringify(p.now.keys) === JSON.stringify(p3SnapOf(d.site, p.series).keys)) return;
        p3s6.draft[p3kSnap(d.site, p.series)] = p.now;
        const sc = d.site + '|' + p.series;
        p3s6.fresh[sc] = [...(p3s6.fresh[sc] || []), ...p.add];
        p3s6.updated[sc] = p.upd;
      });
    });
    const pad = n => String(n).padStart(2, '0');
    const now = new Date();
    const who = (typeof ROLE_INFO !== 'undefined' && ROLE_INFO[ROLE]) ? ROLE_INFO[ROLE].name : 'System Admin';
    p3s6.lastRef = { at: '11 Dec 2026, ' + pad(now.getHours()) + ':' + pad(now.getMinutes()), by: who };
    const up = P3_FL_SITES.filter(s => !sites.includes(s));
    p3s6.banner = { ok: true, html: '<b>Refreshed from ' + sites.length + ' site' + (sites.length === 1 ? '' : 's') + '</b>' + (up.length ? ' (' + up.join(', ') + ' up to date)' : '') + ' · ' + add + ' field' + (add === 1 ? '' : 's') + ' added, ' + rem + ' removed, ' + dst + ' destination' + (dst === 1 ? '' : 's') + ' and ' + nt + ' note' + (nt === 1 ? '' : 's') + ' updated across ' + P3_ENTITIES.length + ' entities. New fields start unticked; tick the ones to send, then Save.' };
    closeModal(); renderEntities();
  };
}

function p3OpenBulkApply() {
  const st = { fields: new Set(), on: true, site: p3s6.from, ents: new Set([p3s6.to]), qf: '', qe: '' };
  const fieldList = () => {
    const seen = new Map();
    P3_FL_SERIES.forEach(x => p3EntRows(st.site, x.id).forEach(f => {
      if (f[6] === 'stale' || seen.has(f[1])) return;
      const v = p3EntGet(f, { from: st.site, series: x.id });
      if (!v.req) seen.set(f[1], f[0]);
    }));
    return [...seen].map(([k, l]) => ({ k, l }));
  };
  const draw = focusSel => {
    const F = fieldList();
    [...st.fields].forEach(k => { if (!F.some(f => f.k === k)) st.fields.delete(k); });
    const fv = F.filter(f => f.l.toLowerCase().includes(st.qf.toLowerCase()));
    const ev = P3_ENTITIES.filter(e => e.code.toLowerCase().includes(st.qe.toLowerCase()));
    const nf = st.fields.size, ne = st.ents.size, ok = nf && ne;
    const names = F.filter(f => st.fields.has(f.k)).map(f => f.l);
    openModal('<div class="modal wide"><div class="modal-head">' + mhIc('grid') + '<div class="mt">Bulk apply</div><button type="button" class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
      '<div class="modal-body p3-ba2" style="max-height:70vh;overflow-y:auto">' +
      '<section class="p3-ba2-step"><h3><span class="no">1</span>From which site?</h3>' +
      '<div class="p3-ba-chips" role="radiogroup">' + P3_FL_SITES.map(s => '<button type="button" role="radio" class="p3-ba-chip' + (st.site === s ? ' on' : '') + '" data-p3bs="' + s + '" aria-checked="' + (st.site === s) + '">' + (st.site === s ? ic('check', 12) : '') + s + '</button>').join('') + '</div>' +
      '<span class="p3-ba2-sel">Each site has its own fields. Changing the site resets the field list below.</span></section>' +
      '<section class="p3-ba2-step"><h3><span class="no">2</span>Which fields? <span class="p3-ba2-sel">· from ' + esc(st.site) + "'s field links (" + F.length + ')</span></h3>' +
      '<div class="p3-ba2-pick"><div class="hd"><input class="input" id="p3BaQf" placeholder="Search ' + esc(st.site) + ' fields…" value="' + esc(st.qf) + '"><label class="chk"><input type="checkbox" id="p3BaFAll"' + (nf && nf === F.length ? ' checked' : '') + '>Select all</label></div>' +
      '<div class="ls">' + (fv.map(f => '<label class="chk"><input type="checkbox" data-p3bf="' + esc(f.k) + '"' + (st.fields.has(f.k) ? ' checked' : '') + '>' + esc(f.l) + '</label>').join('') || '<p class="p3-help" style="margin:6px 0">No field matches.</p>') + '</div></div>' +
      '<span class="p3-ba2-sel">' + (nf ? nf + ' field' + (nf > 1 ? 's' : '') + ' selected · ' + esc(names.slice(0, 3).join(', ')) + (nf > 3 ? ' +' + (nf - 3) + ' more' : '') : 'No field selected') + '</span></section>' +
      '<section class="p3-ba2-step"><h3><span class="no">3</span>Tick or untick?</h3>' +
      '<div class="p3-ba2-seg" role="radiogroup">' +
      '<label class="p3-ba2-opt' + (st.on ? ' on' : '') + '"><input type="radio" name="p3BaOn" value="1"' + (st.on ? ' checked' : '') + '><span><b>Tick</b>Send these fields to BC</span></label>' +
      '<label class="p3-ba2-opt' + (st.on ? '' : ' on') + '"><input type="radio" name="p3BaOn" value="0"' + (st.on ? '' : ' checked') + '><span><b>Untick</b>Don\'t send these fields</span></label></div></section>' +
      '<section class="p3-ba2-step"><h3><span class="no">4</span>To which entities?</h3>' +
      '<div class="p3-ba2-pick"><div class="hd"><input class="input" id="p3BaQe" placeholder="Search entities…" value="' + esc(st.qe) + '"><label class="chk"><input type="checkbox" id="p3BaEAll"' + (ne === P3_ENTITIES.length ? ' checked' : '') + '>Select all (' + P3_ENTITIES.length + ')</label></div>' +
      '<div class="ls">' + (ev.map(e => '<label class="chk"><input type="checkbox" data-p3be="' + esc(e.code) + '"' + (st.ents.has(e.code) ? ' checked' : '') + '>' + esc(e.code) + '</label>').join('') || '<p class="p3-help" style="margin:6px 0">No entity matches.</p>') + '</div></div>' +
      '<span class="p3-ba2-sel">' + (ne ? ne + ' entit' + (ne > 1 ? 'ies' : 'y') + ' selected' : 'No entity selected') + '</span></section>' +
      '<div class="p3-ba2-sum" role="status">' + (ok ? '<b>' + (st.on ? 'Ticks' : 'Unticks') + ' ' + nf + ' field' + (nf > 1 ? 's' : '') + '</b> for ' + esc(st.site) + ' → ' + ne + ' entit' + (ne > 1 ? 'ies' : 'y') + ', in every series, request type and category where the field exists. SKU description 1 and fields ' + esc(st.site) + " doesn't link are left as they are." : 'Choose at least one field and one entity.') + '</div>' +
      '</div><div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="button" class="btn btn-primary" id="p3BaGo"' + (ok ? '' : ' disabled') + '>Apply to ' + ne + ' entit' + (ne === 1 ? 'y' : 'ies') + '</button></div></div>');
    const qf = document.getElementById('p3BaQf'), qe = document.getElementById('p3BaQe');
    if (qf) qf.oninput = e => { st.qf = e.target.value; draw('#p3BaQf'); const i = document.getElementById('p3BaQf'); if (i) i.setSelectionRange(i.value.length, i.value.length); };
    if (qe) qe.oninput = e => { st.qe = e.target.value; draw('#p3BaQe'); const i = document.getElementById('p3BaQe'); if (i) i.setSelectionRange(i.value.length, i.value.length); };
    const fa = document.getElementById('p3BaFAll');
    if (fa) { fa.indeterminate = nf > 0 && nf < F.length; fa.onchange = () => { st.fields = fa.checked ? new Set(F.map(f => f.k)) : new Set(); draw('#p3BaFAll'); }; }
    const ea = document.getElementById('p3BaEAll');
    if (ea) { ea.indeterminate = ne > 0 && ne < P3_ENTITIES.length; ea.onchange = () => { st.ents = ea.checked ? new Set(P3_ENTITIES.map(e => e.code)) : new Set(); draw('#p3BaEAll'); }; }
    document.querySelectorAll('[data-p3bf]').forEach(c => (c.onchange = () => { c.checked ? st.fields.add(c.dataset.p3bf) : st.fields.delete(c.dataset.p3bf); draw('[data-p3bf="' + CSS.escape(c.dataset.p3bf) + '"]'); }));
    document.querySelectorAll('[data-p3be]').forEach(c => (c.onchange = () => { c.checked ? st.ents.add(c.dataset.p3be) : st.ents.delete(c.dataset.p3be); draw('[data-p3be="' + CSS.escape(c.dataset.p3be) + '"]'); }));
    document.querySelectorAll('[name="p3BaOn"]').forEach(r => (r.onchange = () => { st.on = r.value === '1'; draw('[name="p3BaOn"][value="' + r.value + '"]'); }));
    document.querySelectorAll('[data-p3bs]').forEach(b => (b.onclick = () => { if (st.site !== b.dataset.p3bs) { st.site = b.dataset.p3bs; st.fields = new Set(); st.qf = ''; } draw('[data-p3bs="' + b.dataset.p3bs + '"]'); }));
    document.getElementById('p3BaGo').onclick = () => { p3ApplyBulk(st); closeModal(); };
    const fe = focusSel && document.querySelector(focusSel);
    if (fe) fe.focus();
  };
  draw();
}

function p3ApplyBulk(st) {
  const before = JSON.stringify(p3s6.saved);
  Object.assign(p3s6.saved, p3s6.draft);
  p3s6.draft = {};
  P3_FL_SERIES.forEach(x => {
    const rows = p3EntRows(st.site, x.id).filter(f => st.fields.has(f[1]) && f[6] !== 'stale');
    const cats = x.cats.length ? x.cats.map((_, i) => i) : [0];
    const rts = x.bulk ? ['nonbulk', 'bulk'] : ['-'];
    st.ents.forEach(to => rts.forEach(rt => cats.forEach(cat => rows.forEach(f => {
      const v = p3EntGet(f, { from: st.site, to, series: x.id, rt: rt === '-' ? 'nonbulk' : rt, cat });
      if (v.req || v.nc) return;
      p3s6.saved[p3kES(st.site, to, x.id, rt, cat, f[1])] = st.on;
    }))));
  });
  p3s6.undo = before;
  p3s6.banner = { ok: true, undo: true, html: '<b>' + (st.on ? 'Ticked' : 'Unticked') + ' ' + st.fields.size + ' field' + (st.fields.size > 1 ? 's' : '') + '</b> for ' + esc(st.site) + ' → ' + (st.ents.size === P3_ENTITIES.length ? 'all ' + st.ents.size + ' entities' : st.ents.size + ' entit' + (st.ents.size > 1 ? 'ies' : 'y')) + ', in every series, request type and category. Saved.' };
  toast('Bulk apply done for ' + st.ents.size + ' entit' + (st.ents.size > 1 ? 'ies' : 'y') + '.', true);
  renderEntities();
}

function p3OpenFlExport() {
  const all = P3_FL_SERIES.flatMap(x => x.cats.length ? x.cats.map((_, i) => x.id + ':' + i) : [x.id + ':-']);
  const st = { site: '', picked: new Set(all) };
  const draw = () => {
    const ser = P3_FL_SERIES.filter(x => (x.cats.length ? x.cats.map((_, i) => x.id + ':' + i) : [x.id + ':-']).some(k => st.picked.has(k)));
    const ok = st.site && st.picked.size;
    openModal('<div class="modal wide"><div class="modal-head">' + mhIc('download') + '<div class="mt">Export BC field links</div><button type="button" class="x-btn" onclick="closeModal()">' + ic('x', 18) + '</button></div>' +
      '<div class="modal-body p3-fl-exp"><p class="p3-help" style="margin:0 0 14px">Downloads one Excel file with a tab per series: every field, its BC destination and notes, and how it is sent at the chosen site for each series category. Unsaved changes on this page are not included.</p>' +
      '<div class="field" style="margin-bottom:14px"><label for="p3ExSite">Site <span class="req">*</span></label><select class="select" id="p3ExSite"><option value="">Select a site…</option>' + P3_FL_SITES.map(x => '<option' + (x === st.site ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></div>' +
      (st.site ? '<div class="p3-fl-tree"><div class="p3-fl-tree-h"><span class="t-sub" style="font-weight:600">Series and categories</span><label class="chk"><input type="checkbox" id="p3ExAll"' + (st.picked.size === all.length ? ' checked' : '') + '>Select all</label></div>' +
        P3_FL_SERIES.map(x => {
          const keys = x.cats.length ? x.cats.map((_, i) => x.id + ':' + i) : [x.id + ':-'];
          const n = keys.filter(k => st.picked.has(k)).length;
          return '<div class="p3-fl-tree-g"><label class="chk"><input type="checkbox" data-p3exs="' + x.id + '"' + (n === keys.length ? ' checked' : '') + '><b>' + x.id + ' — ' + esc(x.name) + '</b></label>' +
            (x.cats.length ? '<div class="p3-fl-tree-c">' + x.cats.map((c, i) => '<label class="chk"><input type="checkbox" data-p3exc="' + x.id + ':' + i + '"' + (st.picked.has(x.id + ':' + i) ? ' checked' : '') + '>' + esc(c) + '</label>').join('') + '</div>' : '') + '</div>';
        }).join('') + '</div>' : '') +
      '</div><div class="modal-foot"><span class="p3-help" style="margin-right:auto">' + (!st.site ? 'Choose a site first' : !st.picked.size ? 'Nothing selected' : ser.length + ' series · 1 file, ' + ser.length + ' tab' + (ser.length > 1 ? 's' : '')) + '</span><button type="button" class="btn" onclick="closeModal()">Cancel</button><button type="button" class="btn btn-primary" id="p3ExGo"' + (ok ? '' : ' disabled') + '>' + ic('download', 15) + ' Export</button></div></div>');
    document.getElementById('p3ExSite').onchange = e => { st.site = e.target.value; draw(); document.getElementById('p3ExSite').focus(); };
    const exAll = document.getElementById('p3ExAll');
    if (exAll) { exAll.indeterminate = st.picked.size > 0 && st.picked.size < all.length; exAll.onchange = () => { st.picked = exAll.checked ? new Set(all) : new Set(); draw(); document.getElementById('p3ExAll').focus(); }; }
    document.querySelectorAll('[data-p3exs]').forEach(c => {
      const x = P3_FL_SERIES.find(s => s.id === +c.dataset.p3exs);
      const keys = x.cats.length ? x.cats.map((_, i) => x.id + ':' + i) : [x.id + ':-'];
      const n = keys.filter(k => st.picked.has(k)).length;
      c.indeterminate = n > 0 && n < keys.length;
      c.onchange = () => { keys.forEach(k => (c.checked ? st.picked.add(k) : st.picked.delete(k))); draw(); document.querySelector('[data-p3exs="' + x.id + '"]').focus(); };
    });
    document.querySelectorAll('[data-p3exc]').forEach(c => (c.onchange = () => { c.checked ? st.picked.add(c.dataset.p3exc) : st.picked.delete(c.dataset.p3exc); draw(); document.querySelector('[data-p3exc="' + c.dataset.p3exc + '"]').focus(); }));
    document.getElementById('p3ExGo').onclick = () => { closeModal(); toast('BC_Field_Links_' + st.site + '.xlsx · ' + ser.length + ' tab' + (ser.length > 1 ? 's' : ''), true); };
  };
  draw();
}

function p3FlMenu(btn) {
  document.querySelectorAll('.p3-fl-menu').forEach(m => m.remove());
  const key = btn.dataset.p3dest, i = +btn.dataset.p3i;
  const f = P3_FL_FIELDS[p3s6.series].find(x => x[1] === key), v = p3FlGet(key, f), cur = v.dest[i] || '';
  const used = v.dest.filter((_, j) => j !== i);
  const m = document.createElement('div');
  m.className = 'p3-fl-menu';
  m.setAttribute('role', 'listbox');
  const opts = [['', ''], ...P3_BCF.filter(b => !used.includes(b[0]))];
  m.innerHTML = '<div class="p3-fl-ms"><input class="input" placeholder="Search BC fields…" aria-label="Search BC fields"></div><div class="p3-fl-ml">' +
    opts.map(([c, a]) => '<button type="button" role="option" data-p3pick="' + esc(c) + '" aria-selected="' + (c === cur) + '" class="' + (c === cur ? 'on' : '') + '"><span><b>' + esc(c || 'Not connected') + '</b>' + (a ? '<small>' + esc(a) + '</small>' : '') + '</span>' + (c === cur ? ic('check', 14) : '') + '</button>').join('') + '</div>';
  const r = btn.getBoundingClientRect();
  m.style.left = r.left + 'px';
  m.style.width = Math.max(r.width, 280) + 'px';
  const below = window.innerHeight - r.bottom > 320;
  m.style.top = (below ? r.bottom + 4 : Math.max(8, r.top - 324)) + 'px';
  document.body.appendChild(m);
  btn.setAttribute('aria-expanded', 'true');
  const inp = m.querySelector('input'); inp.focus();
  inp.oninput = () => { const q = inp.value.toLowerCase(); m.querySelectorAll('[data-p3pick]').forEach(o => (o.hidden = !o.textContent.toLowerCase().includes(q))); };
  const close = () => { m.remove(); btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('mousedown', out, true); };
  const out = e => { if (!m.contains(e.target) && e.target !== btn) close(); };
  document.addEventListener('mousedown', out, true);
  m.onkeydown = e => { if (e.key === 'Escape') { close(); btn.focus(); } };
  m.querySelectorAll('[data-p3pick]').forEach(o => (o.onclick = () => {
    const pick = o.dataset.p3pick, def = p3FlDef(f);
    let dest = v.dest.slice();
    if (!pick) dest = []; else if (!dest.length) dest = [pick]; else dest[i] = pick;
    p3FlSet(p3kDest(key), dest, def.dest);
    if (!pick) p3FlSet(p3kSend(key), 'never', def.send);
    else if (!v.dest.length) p3FlSet(p3kSend(key), 'filled', def.send);
    close(); renderEntities();
    const nb = document.querySelector('[data-p3dest="' + CSS.escape(key) + '"][data-p3i="' + (pick ? i : 0) + '"]');
    if (nb) nb.focus();
  }));
}

function p3BindFields() {
  const qEl = document.getElementById('p3FlQ');
  if (!qEl) return;
  const flBody = document.querySelector('.p3-fl-card .p3-sum-body'), flHead = document.querySelector('.p3-fl-card .p3-sum-head');
  if (flBody && flHead) flBody.addEventListener('scroll', () => { flHead.scrollLeft = flBody.scrollLeft; });
  qEl.oninput = p3KeepFocus('p3FlQ', v => { p3s6.q = v; }, renderEntities);
  const qX = document.getElementById('p3FlQX');
  if (qX) qX.onclick = () => { p3s6.q = ''; renderEntities(); };
  const fBtn = document.getElementById('p3FlFilterBtn');
  if (fBtn) fBtn.onclick = e => {
    e.stopPropagation();
    p3s6.filterOpen = !p3s6.filterOpen;
    if (p3s6.filterOpen) p3s6.draftFilter = { mode: p3s6.mode, site: p3s6.site, from: p3s6.from, to: p3s6.to, series: p3s6.series, rtype: p3s6.rtype, cat: p3s6.cat };
    p3RenderFlFilterPop();
  };
  document.querySelectorAll('[data-p3chipcat]').forEach(c => c.onclick = e => {
    e.stopPropagation();
    p3s6.filterCat = c.dataset.p3chipcat;
    p3s6.filterOpen = true;
    p3s6.draftFilter = { mode: p3s6.mode, site: p3s6.site, from: p3s6.from, to: p3s6.to, series: p3s6.series, rtype: p3s6.rtype, cat: p3s6.cat };
    p3RenderFlFilterPop();
  });
  document.querySelectorAll('[data-p3chipclear]').forEach(x => x.onclick = e => {
    e.stopPropagation();
    const c = x.dataset.p3chipclear;
    const def = { site: 'Bintan', from: 'Bintan', to: 'Esco Malaysia', series: 1, rtype: 'nonbulk', cat: 0 };
    const isDef = (c === 'Site' && p3s6.site === def.site) ||
      (c === 'From (site)' && p3s6.from === def.from) ||
      (c === 'To (entity)' && p3s6.to === def.to) ||
      (c === 'Series' && p3s6.series === def.series) ||
      (c === 'Request type' && p3s6.rtype === def.rtype) ||
      (c === 'Category' && p3s6.cat === def.cat);
    if (isDef) { toast(c + ' is already at default.'); return; }
    p3FlSwitch(() => {
      if (c === 'Site') p3s6.site = def.site;
      else if (c === 'From (site)') p3s6.from = def.from;
      else if (c === 'To (entity)') p3s6.to = def.to;
      else if (c === 'Series') { p3s6.series = def.series; p3s6.cat = def.cat; p3s6.rtype = def.rtype; }
      else if (c === 'Request type') p3s6.rtype = def.rtype;
      else if (c === 'Category') p3s6.cat = def.cat;
    });
  });
  if (p3s6.filterOpen) p3RenderFlFilterPop();
  document.querySelectorAll('[data-p3flmode]').forEach(b => (b.onclick = () => { if (b.dataset.p3flmode !== p3s6.mode) p3FlSwitch(() => { p3s6.mode = b.dataset.p3flmode; p3s6.filterOpen = false; }); }));
  const flRef = document.getElementById('p3FlRefresh');
  if (flRef) flRef.onclick = p3OpenRefresh;
  const flBulk = document.getElementById('p3FlBulk');
  if (flBulk) flBulk.onclick = p3OpenBulkApply;
  const flUndo = document.getElementById('p3FlUndo');
  if (flUndo) flUndo.onclick = () => { p3s6.saved = JSON.parse(p3s6.undo); p3s6.undo = null; p3s6.banner = { html: 'Bulk apply undone. Settings are back to how they were.' }; renderEntities(); };
  const flBX = document.getElementById('p3FlBannerX');
  if (flBX) flBX.onclick = () => { p3s6.banner = null; renderEntities(); };
  document.querySelectorAll('[data-p3esend]').forEach(c => (c.onchange = () => { p3EntSetSend(c.dataset.p3esend, c.checked); renderEntities(); const n = document.querySelector('[data-p3esend="' + CSS.escape(c.dataset.p3esend) + '"]'); if (n) n.focus(); }));
  const flAll = document.getElementById('p3FlAll');
  if (flAll) {
    const able = p3EntRows().map(f => p3EntGet(f)).filter(v => !v.nc && !v.req), on = able.filter(v => v.send).length;
    flAll.indeterminate = on > 0 && on < able.length;
    flAll.onchange = e => { p3EntRows().forEach(f => { const v = p3EntGet(f); if (!v.nc && !v.req) p3EntSetSend(f[1], e.target.checked); }); renderEntities(); const a = document.getElementById('p3FlAll'); if (a) a.focus(); };
  }
  const flRs = document.getElementById('p3FlReset');
  if (flRs) flRs.onclick = () => { p3s6.draft = {}; p3s6.fresh = {}; p3s6.updated = {}; p3s6.banner = null; renderEntities(); toast('Changes reset to the saved settings.'); };
  const flSv = document.getElementById('p3FlSave');
  if (flSv) flSv.onclick = () => { p3FlSaveNow(); renderEntities(); };
  document.querySelectorAll('[data-p3dest]').forEach(b => (b.onclick = () => p3FlMenu(b)));
  document.querySelectorAll('[data-p3adddest]').forEach(b => (b.onclick = () => {
    const key = b.dataset.p3adddest, f = P3_FL_FIELDS[p3s6.series].find(x => x[1] === key), v = p3FlGet(key, f);
    const next = P3_BCF.find(x => !v.dest.includes(x[0]) && !x[0].startsWith('Dimension'));
    if (!next) return;
    p3FlSet(p3kDest(key), [...v.dest, next[0]], p3FlDef(f).dest);
    renderEntities();
    const nb = document.querySelector('[data-p3dest="' + CSS.escape(key) + '"][data-p3i="' + v.dest.length + '"]');
    if (nb) p3FlMenu(nb);
  }));
  document.querySelectorAll('[data-p3rmdest]').forEach(b => (b.onclick = () => {
    const key = b.dataset.p3rmdest, f = P3_FL_FIELDS[p3s6.series].find(x => x[1] === key), v = p3FlGet(key, f);
    p3FlSet(p3kDest(key), v.dest.filter((_, j) => j !== +b.dataset.p3i), p3FlDef(f).dest);
    renderEntities();
  }));
  document.querySelectorAll('[data-p3note]').forEach(inp => (inp.onchange = () => {
    const key = inp.dataset.p3note, f = P3_FL_FIELDS[p3s6.series].find(x => x[1] === key);
    p3FlSet(p3kNote(key), inp.value.trim(), p3FlDef(f).note);
    renderEntities();
  }));
  document.querySelectorAll('[data-p3send]').forEach(b => (b.onclick = () => {
    const key = b.dataset.p3send, f = P3_FL_FIELDS[p3s6.series].find(x => x[1] === key);
    p3FlSet(p3kSend(key), b.dataset.p3m, p3FlDef(f).send);
    renderEntities();
    const nb = document.querySelector('[data-p3send="' + CSS.escape(key) + '"][data-p3m="' + b.dataset.p3m + '"]');
    if (nb) nb.focus();
  }));
}
