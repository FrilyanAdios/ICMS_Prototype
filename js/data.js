/* Demo data: form fields, hierarchy, series, categories, requests, queue */
/* ════════ DATA ════════ */
const ME = { name: 'Hussein Maulana', email: 'husein.maulana@escolifesciences.com' };

/* Item line form fields — taken from the Excel template (FM-AR-01-G) */
const ITEM_STATUS = ['ACTIVE', 'SLOW MOVING', 'NON-MOVING', 'BASED ON PROJECT', 'BASED ON REQUEST'];
const PIC_TEAMS = ['TEAM A', 'TEAM B', 'TEAM C', 'TEAM D', 'TEAM D1', 'TEAM D2', 'TEAM D3', 'TEAM E'];
const UOMS = ['PCS', 'SET', 'METER', 'BAR', 'KG', 'L', 'BOX', 'ROLL', 'SHT', 'UNIT', 'CTN'];
const FORM_FIELDS = {
  rm: [
    {
      sec: 'Item', fields: [
        { k: 'SKU category code', t: 'cat', req: true },
        { k: 'SKU description 1', t: 'text', req: true, max: 100, desc: 'Max length: 100 characters.' },
        { k: 'Description 2', t: 'text', req: true, max: 50, desc: 'Max 50 characters. Alphabetical Character & Numeric Digits only - Symbol & Special character are not allowed (, ; " \' * # @ ± < > ° Ω Ø ¼ ½ ¾ and others).' },
        { k: 'PIC / No. 2 in BC', t: 'sel', opts: PIC_TEAMS },
        { k: 'EXT-TEXT 1 / Vendor Item No. (BC Remarks from Purchaser)', t: 'text' },
        { k: 'EXT-TEXT 2', t: 'text' },
        { k: 'EXT-TEXT 3', t: 'text' },
        { k: 'EXT-TEXT 4', t: 'text' },
        { k: 'EXT-TEXT 5', t: 'text' },
        { k: 'Type', t: 'sel', opts: ['Inventory', 'Service', 'Non-Inventory'] },
        { k: 'Base Unit of Measure', t: 'sel', req: true, opts: UOMS },
        { k: 'Conversion of UOM', t: 'text' },
        { k: 'Item Category Code', t: 'sel', req: true },
        { k: 'Item Status', t: 'sel', req: true, opts: ITEM_STATUS },
        { k: 'Buy Free Stock', t: 'sel', req: true, opts: ['Yes', 'No'], fixed: 'Yes', desc: 'Fixed for Raw Materials' },
        { k: 'Product Type', t: 'sel', req: true },
        { k: 'Product Class', t: 'sel' }
      ]
    },
    {
      sec: 'BC Classification (Dimensions)', desc: 'Maps the item into the Business Central Dimensions', fields: [
        { k: 'Business Unit', t: 'sel' },
        { k: 'Product Category', t: 'sel' },
        { k: 'Product Family', t: 'sel' },
        { k: 'Product Source', t: 'sel', req: true },
        { k: 'Service Item Group', t: 'sel' },
        { k: 'Service BU Code', t: 'sel' }
      ]
    },
    {
      sec: 'Inventory', fields: [
        { k: 'Net Weight (kg)', t: 'number' },
        { k: 'Gross Weight (kg)', t: 'number' },
        { k: 'Shipping Volume (m³)', t: 'number' },
        { k: 'Shipping Dimension (WxDxH mm)', t: 'text' }
      ]
    },
    {
      sec: 'Costs & Posting', fields: [
        { sub: 'Cost Details' },
        { k: 'Costing Method', t: 'sel', opts: ['FIFO', 'LIFO', 'Specific', 'Average', 'Standard'] },
        { k: 'Original Purchase Price', t: 'text', desc: 'Include currency, e.g. SGD 120.00' },
        { k: 'Standard Cost (SGD)', t: 'text', desc: 'Include currency, e.g. SGD 120.00' },
        { sub: 'Posting Details' },
        { k: 'Gen. Prod. Posting Group', t: 'sel', opts: ['RM', 'FG', 'TRADING', 'SUBCON', 'SERVICE'] },
        { k: 'VAT Prod. Posting Group', t: 'sel', opts: ['VAT0', 'VAT11', 'STANDARD', 'ZERO'] },
        { k: 'Inventory Posting Group', t: 'sel', req: true },
        { sub: 'Foreign Trade' },
        { k: 'Tariff No.', t: 'sel', opts: ['8414.80', '8419.89', '7308.90', '8537.10', '9027.89'] },
        { k: 'HS Code', t: 'text' },
        { sub: 'Refer to INSW INTR (Indonesia National Trade Repository)', desc: "https://insw.go.id/intr, attention with 'Regulasi Impor'" },
        { k: 'Import BM (%)', t: 'number' },
        { k: 'PPH (%)', t: 'number' },
        { k: 'PPN (%)', t: 'number' },
        { sub: 'Prices & Sales' },
        { k: 'Sales Unit of Measure', t: 'sel', req: true, opts: UOMS }
      ]
    },
    {
      sec: 'Replenishment', fields: [
        { k: 'Replenishment System', t: 'sel', opts: ['Purchase', 'Prod. Order', 'Transfer', 'Assembly'] },
        { k: 'Lead Time Calculation (Weeks)', t: 'number', req: true, refBtn: 'leadTime', desc: 'PO received → ready to ship.' },
        { sub: 'Purchase' },
        { k: 'Vendor No.', t: 'text' },
        { k: 'Purch. Unit of Measure', t: 'sel', opts: UOMS },
        { sub: 'Production' },
        { k: 'Manufacturing Policy', t: 'sel', opts: ['Make-to-Stock', 'Make-to-Order'] },
        { sub: 'Assembly' },
        { k: 'Assembly Policy', t: 'sel', opts: ['Assemble-to-Stock', 'Assemble-to-Order'] }
      ]
    },
    {
      sec: 'Planning', fields: [
        { k: 'Safety Lead Time (Weeks)', t: 'number' },
        { sub: 'Reorder-Point Parameters' },
        { k: 'ROP (BC: Reorder Point)', t: 'number' },
        { sub: 'Order Modifiers' },
        { k: 'Minimum Order Quantity', t: 'number', desc: 'always fill up with 1' },
        { k: 'Order Multiple', t: 'number', desc: 'always fill up with 1' }
      ]
    },
    {
      sec: 'Additionals', fields: [
        { k: 'Reference / PO Number', t: 'text' },
        { k: 'Remarks / Note', t: 'text' }
      ]
    }
  ],
  fg: [
    {
      sec: 'Identification', fields: [
        { k: 'SKU category code', t: 'cat', req: true },
        { k: 'SKU description 1', t: 'text', req: true, max: 100, ph: 'Max 100 characters', desc: 'Primary item description — include material, size and grade.' },
        { k: 'Description 2', t: 'text', max: 50, ph: 'Max 50 characters' },
        { k: 'Item status', t: 'sel', req: true, opts: ITEM_STATUS }
      ]
    },
    {
      sec: 'Costing & UoM', fields: [
        { k: 'Standard cost (SGD)', t: 'number', req: true },
        { k: 'Base unit of measure', t: 'text', req: true }
      ]
    },
    {
      sec: 'Vendor & planning', fields: [
        { k: 'Vendor no.', t: 'text', req: true, ph: 'e.g. BPROD-001' },
        { k: 'Vendor name (Slimstock)', t: 'text', req: true, ph: 'e.g. Bintan Production' },
        { k: 'Lead time (weeks)', t: 'number', req: true },
        { k: 'Minimum order quantity', t: 'number', req: true },
        { k: 'Order multiple', t: 'number', req: true },
        { k: 'PIC / No. 2 in BC', t: 'text', req: true, ph: 'e.g. Production' }
      ]
    },
    {
      sec: 'BC classification', desc: 'Maps the item into the Business Central product hierarchy.', fields: [
        { k: 'Inventory posting group', t: 'text', req: true },
        { k: 'Item category code', t: 'text', req: true, desc: 'BC product hierarchy category (e.g. 01BSC).' },
        { k: 'Business unit', t: 'text', req: true },
        { k: 'Product type', t: 'text', req: true },
        { k: 'Product family', t: 'text', req: true },
        { k: 'Product category', t: 'text', req: true },
        { k: 'Product class', t: 'text', req: true },
        { k: 'Product source', t: 'text', req: true },
        { k: 'Service item group', t: 'text', req: true },
        { k: 'Service BU code', t: 'text', req: true }
      ]
    },
    {
      sec: 'Regulatory & product', fields: [
        { k: 'Regulatory status', t: 'text' },
        { k: 'Regulatory certification', t: 'text' },
        { k: 'Product lifetime / shelf life (days)', t: 'number' },
        { k: 'Storage temperature', t: 'text' },
        { k: 'How is this shipped?', t: 'text' },
        { k: 'Planned launch to all countries (global)?', t: 'sel', opts: ['Yes', 'No'] },
        { k: 'If no, which regions?', t: 'text' },
        { k: 'R&D program', t: 'text' }
      ]
    },
    {
      sec: 'Logistics', fields: [
        { k: 'Net weight (kg)', t: 'number' },
        { k: 'Gross weight (kg)', t: 'number' },
        { k: 'Product dimension (WxDxH mm)', t: 'text' },
        { k: 'Shipping dimension (WxDxH mm)', t: 'text' },
        { k: 'Outer pack (pallet/carton/wooden crate)', t: 'text' },
        { k: 'Shipping volume (m3)', t: 'number' },
        { k: 'HS Code', t: 'text' }
      ]
    }
  ]
};
/* Product Hierarchy — allowed values per dimension (from the Product Hierarchy reference).
   Any form field whose name matches a dimension below is rendered as a dropdown. */
const HIER = {
  'Inventory posting group': ['FG-MFG', 'TRADING', 'RM-MFG'],
  'Item category code': ['01BSC', '02PHARMA', '03PHARMA', '04DUCT F/H', '05FVAPORZR', '06HPP', '07MEDICAL', '08LAB ANML', '09LAB F/H', '10LAB INC', '11LAB OVEN', '12LFLOW', '13LABFR', '15PCRCAB', '16PDRWEIGH', '17CO2 INC', '18ULT', '19PHARMA', '20SHAKER', '21AERIS/TC', '22CENTR', '23VXL', '27SHAKERS', '28RDIOPHRM', '35LN TANK', '37CCOUNTER'],
  'Business unit': ['SCIENTIFIC', 'HEALTHCARE', 'MEDICAL', 'A/FLOW'],
  'Product type': ['EQUIPMENT', 'ACCESSORY', 'CONSUMABLE', 'SOFTWARE', 'INSTRUMENT', 'DECON SYSTEM', 'BIOPROCESSING', 'GLOVE TESTER', 'INCUBATION', 'EVIDENCE', 'WOMEN\'S HEALTH', 'COLD STORAGE', 'SHAKER', 'THERMAL CYCLERS', 'CENTRIFUGE', 'CELL COUNTER', 'FLOWHOOD'],
  'Product family': ['AIRFLOW', 'RADIOPHARMA', 'CCFIB', 'CONTAINMENT', 'ISOLATORS', 'CLEANROOM', 'BIOPROCESSING'],
  'Product category': ['BSC', 'LEAD SHIELDED BSC', 'LFLOW', 'AIRSHOWER', 'GARMENT STORAGE', 'PASSBOX', 'CLEANROOM', 'STRADDLE UNITS', 'DOWNFLOW BOOTH', 'CEILING LAMINAR FLOW', 'LAMINAR FLOW TROLLEY', 'LF STORAGE CABINET', 'GPPI', 'SHAKER', 'MODULAR AIRLOCK', 'FLOWHOOD', 'EVIDENCE CABINET'],
  'Product group': ['AC2', 'FC2', 'LA2', 'LS2', 'SC2', 'LB2', 'AC3', 'AB2', 'NC2', 'AC1', 'AR2', 'BB2', 'BCB', 'WDCI', 'LB1', 'LR2', 'VA2', 'LC1', 'EAS'],
  'Product class': ['AC2-D', 'AC2-S', 'FC2-A', 'LA2-G', 'LS2-A', 'SC2-A', 'LB2-B', 'AC3-B', 'LA2-A', 'AB2-S', 'AC2-E', 'NC2-L', 'FC2-K', 'LB2-Y', 'AC2'],
  'Product source': ['EM - STANDARD', 'EM - CUSTOMIZED', 'OEM - STANDARD', 'OEM - CUSTOMIZED', 'EMT - STANDARD', 'ALLWIN - STANDARD', 'ETC - STANDARD', 'ETC - CUSTOMIZED', 'EBE - STANDARD'],
  'Service item group': ['BSC', 'RADIOPHARM', 'LFLOW', 'CCFIB', 'AIRSHOWER', 'S/CAPSULE', 'ESUD/ESUS', 'DFBG2', 'CLAF', 'ISOLATOR', 'DPB/DFLH', 'DECONSYS', 'H/CAPSULE', 'DFBG3', 'MLAF', 'GLOVEBOX', 'S/PASSBOX', 'PASS BOX', 'SLAF', 'FLOWHOOD', 'VBE', 'D/LESS FH', 'SLC-RABS', 'MAW', 'MIRI', 'LAB INC', 'LAB OVEN', 'LAB REF', 'LAB FREZER', 'LAB COMBO', 'PCR', 'CO2 INC', 'ULT FR', 'SHAKER', 'AERIS/TC', 'CENTRIFUGE', 'TIDEMOTION', 'BIOREACTOR', 'LN TANK'],
  'Service BU code': ['SVC-SCIENTIFIC', 'SVC-HEALTHCARE', 'SVC-MEDICAL']
};
const HIER_LC = {};
Object.keys(HIER).forEach(k => { HIER_LC[k.toLowerCase()] = HIER[k]; });
Object.values(FORM_FIELDS).forEach(secs => secs.forEach(sec => sec.fields.forEach(f => {
  if (f.sub || !f.k) return;
  const hit = HIER_LC[f.k.toLowerCase()];
  if (hit) { f.t = 'sel'; f.opts = hit; }
})));
function flatFields(kind) { return FORM_FIELDS[kind].reduce((a, s) => a.concat(s.fields.filter(f => !f.sub)), []).map(f => { const o = { label: f.k, req: !!f.req }; if (f.t === 'cat') { o.type = 'category'; } else if (f.t === 'sel') { o.type = 'select'; o.options = (f.opts || []).slice(); } else if (f.t === 'area') { o.type = 'text'; } else { o.type = f.t; } return o; }); }

/* Request type ⇄ series group. Options are derived from the series configured in Admin. */
const GROUP_LABEL = { 'Raw materials': 'Raw Materials, Semi FG, and OEM/Trading Accessories, Software/Firmware', 'Finished goods': 'Finished Goods, OEM/Trading Equipment, Consumables' };
const GROUP_SHORT = { 'Raw materials': '1-series', 'Finished goods': '2-series' };
const GROUP_KIND = { 'Raw materials': 'rm', 'Finished goods': 'fg' };
const SERIES_CATS = {
  'Raw materials': [
    { id: 'Raw Materials', label: 'Raw Materials', kind: 'rm' },
    { id: 'Semi FG, and OEM/Trading Accessories, Software/Firmware', label: 'Semi FG, and OEM/Trading Accessories, Software/Firmware', kind: 'fg' }
  ],
  'Finished goods': [
    { id: 'Finished Goods', label: 'Finished Goods', kind: 'fg' },
    { id: 'OEM/Trading Equipment, Consumables', label: 'OEM/Trading Equipment, Consumables', kind: 'rm' }
  ]
};
function seriesCatsFor(g) { return SERIES_CATS[g] || []; }
function seriesCatKind(g, catId) { const c = seriesCatsFor(g).find(x => x.id === catId); return c ? c.kind : typeKind(g); }
function reqTypeOptions() { const seen = [], out = []; SERIES.forEach(s => { if (!seen.includes(s.group)) { seen.push(s.group); out.push(s.group); } }); return out; }
function typeLabel(g) { return GROUP_LABEL[g] || g; }
function typeShort(g) { return GROUP_SHORT[g] || g; }
function typeKind(g) { return GROUP_KIND[g] || 'rm'; }
function groupHasCats(g) { return SERIES.some(s => s.group === g && s.itemCats); }
function typeCatObjs(g) { const sids = SERIES.filter(s => s.group === g && s.itemCats).map(s => s.id); return CATEGORIES.filter(c => sids.includes(c.series)); }
function catLabel(code) { if (!code || code === '—') return '—'; const c = CATEGORIES.find(x => x.code === code); return c ? (c.code + ' - ' + (c.name || c.desc)) : code; }
function typeSeriesText(g) { return SERIES.filter(s => s.group === g).map(s => s.name).join(' & '); }
function reqEntities(types) { const es = []; (types || []).forEach(g => SERIES.filter(s => s.group === g).forEach(s => { if (s.entity && !es.includes(s.entity)) es.push(s.entity); })); return es.join(', ') || '—'; }

let SERIES = [
  { id: 's1', name: '1 series', prefix: '1', reviewer: 'Antonitte', group: 'Raw materials', entity: 'Esco Bintan Indonesia', itemCats: false, approval: false, bulk: true, editor: true, fields: flatFields('rm') },
  { id: 's2', name: '2 series', prefix: '2', reviewer: 'Antonitte', group: 'Finished goods', entity: 'Esco Micro', itemCats: true, approval: true, editor: false, fields: flatFields('fg') }
];
function groupEditor(g) { const s = SERIES.find(x => x.group === g); return s ? !!s.editor : false; }
let CATEGORIES = [
  // 2 series — Finished Goods (Item Categories enabled). Dropdown shows the 3-digit code only.
  { code: '201', name: 'BSC', desc: 'Biological Safety Cabinet', series: 's2', entity: 'Esco Micro' },
  { code: '202', name: 'PHARMA', desc: 'Pharma / CR Products', series: 's2', entity: 'Esco Micro' },
  { code: '204', name: 'DUCT F/H', desc: 'Ductless fume hood', series: 's2', entity: 'Esco Micro' },
  { code: '207', name: 'MEDICAL', desc: 'Medical equipment (EMT/EM)', series: 's2', entity: 'Esco Micro', note: 'EMT/EM only — confirm regulatory class with QA before use.' },
  { code: '209', name: 'LAB F/H', desc: 'Lab Fume Hood', series: 's2', entity: 'Esco Micro' },
  { code: '210', name: 'LAB INC', desc: 'Lab Incubator', series: 's2', entity: 'Esco Micro' }
];

const MY_REQUESTS = [
  {
    no: 'REQ-2026-047', site: 'bintan', sellable: false, due: '—', types: ['Raw materials'], items: 2, status: 'issued', submitted: '26 May 2026', requested: '26 May 2026', approved: '26 May 2026', issued: '27 May 2026',
    header: { ref: 'EMS-69188B', remarks: 'Replacement parts for BSC line.' },
    hierarchy: [],
    lines: [
      { type: 'Raw materials', title: 'WORKTOP, EPOXY, BLACK 4-SIDE', cat: '—', code: '10000070-A0', vals: { 'Item status': 'ACTIVE', 'Standard cost (SGD)': '260', 'Base unit of measure': 'PCS', 'Vendor no.': 'VE00019', 'Vendor name (Slimstock)': 'Erp Hychem', 'Lead time (weeks)': '4', 'Inventory posting group': 'Trading' } },
      { type: 'Raw materials', title: 'HEPA FILTER H14 610×610MM', cat: '—', code: '11000034-A0', vals: { 'Item status': 'ACTIVE', 'Standard cost (SGD)': '180', 'Base unit of measure': 'PCS', 'Vendor no.': 'VE00071', 'Vendor name (Slimstock)': 'Cleanair', 'Lead time (weeks)': '5' } }
    ],
    activity: [{ t: 'Issued in BC', m: '27 May · Antonitte', s: '2 item records created in Business Central' }, { t: 'Item line edited', m: '26 May · Chua Wira Dirgantara', s: 'Edited “BRACKET MOUNT SS304” · 2 fields changed', changes: [{ f: 'Description 2', from: 'SS304 BRKT', to: 'SS304 BRACKET MNT' }, { f: 'Unit of measure', from: 'PCS', to: 'SET' }] }, { t: 'Email Sent', m: '27 May · System', s: 'Sent to Item Code Manager — code issued in BC' }, { t: 'Email Sent', m: '26 May · System', s: 'Sent to Editor — item line ready to edit' }, { t: 'Email Sent', m: '26 May · System', s: 'Sent to requestor — item code generated' }, { t: 'Email Sent', m: '26 May · System', s: 'Sent to Antonitte — daily 1-series review' }, { t: 'Item code generated', m: '26 May · System', s: 'Auto-approved (1-series) — codes generated on submit' }, { t: 'Email Sent', m: '26 May · System', s: 'Sent to requestor — submission received' }, { t: 'Submitted', m: '26 May · Hussein M.' }]
  },
  {
    no: 'REQ-2026-038', site: 'bintan', sellable: true, due: '—', types: ['Raw materials'], items: 2, status: 'generated', submitted: '20 May 2026', requested: '20 May 2026', approved: '20 May 2026', issued: '—',
    header: { ref: 'EMS-70011', remarks: '' },
    hierarchy: [],
    lines: [
      { type: 'Raw materials', title: 'ALUMINIUM PROFILE 40×40', cat: '—', code: '10000045-A0', vals: { 'Item status': 'ACTIVE', 'Standard cost (SGD)': '42', 'Base unit of measure': 'METER', 'Vendor no.': 'VE00088', 'Vendor name (Slimstock)': 'Metalix', 'Lead time (weeks)': '3' } },
      { type: 'Raw materials', title: 'POWER SUPPLY 24V 5A', cat: '—', code: '10000046-A0', vals: { 'Item status': 'ACTIVE', 'Standard cost (SGD)': '88', 'Base unit of measure': 'PCS', 'Vendor no.': 'VE00033', 'Vendor name (Slimstock)': 'Elektra', 'Lead time (weeks)': '6' } }
    ],
    activity: [{ t: 'Item code generated', m: '20 May · System', s: 'Auto-approved (1-series) — codes generated on submit, pending BC issuance' }, { t: 'Submitted', m: '20 May · Hussein M.' }]
  },
  {
    no: 'REQ-2026-041', site: 'bintan', due: '28 May 2026', types: ['Finished goods'], items: 1, status: 'pendingfinal', submitted: '24 May 2026', requested: '24 May 2026', approved: '25 May 2026', issued: '—',
    header: { ref: 'PRJ-CR-204', remarks: 'New BSC variant for project CR-204.' },
    hierarchy: [{ name: 'Indra Setiawan', role: 'Plant Manager — Bintan', state: 'done' }, { name: 'Antonitte', role: 'Final approver (Admin)', state: 'cur' }],
    lines: [
      { type: 'Finished goods', title: 'BSC CONTROL PANEL V5', cat: '201', code: '—', vals: { 'Item status': 'BASED ON PROJECT', 'Standard cost (SGD)': '1250', 'Base unit of measure': 'PCS', 'Product family': 'AIRFLOW', 'Product category': 'BSC', 'Storage temperature': 'Ambient' } }
    ],
    activity: [{ t: 'Approved by Plant Manager', m: '25 May · Indra Setiawan', s: 'Now awaiting final approval (Antonitte)' }, { t: 'Submitted', m: '24 May · Hussein M.' }]
  },
  {
    no: 'REQ-2026-044', site: 'emt', due: '05 Jun 2026', types: ['Finished goods'], items: 2, status: 'pending', submitted: '01 Jun 2026', requested: '01 Jun 2026', approved: '—', issued: '—',
    header: { ref: 'EMS-70450', remarks: '' },
    hierarchy: [{ name: 'Gintautas Jonaitis', role: 'Plant Manager — EMT', state: 'cur' }, { name: 'Antonitte', role: 'Final approver (Admin)', state: 'pending' }],
    lines: [
      { type: 'Finished goods', title: 'LAB FUME HOOD 1.2M', cat: '209', code: '—', vals: { 'Item status': 'ACTIVE', 'Standard cost (SGD)': '2000', 'Base unit of measure': 'PCS', 'Product family': 'LAB' } },
      { type: 'Finished goods', title: 'LAB INCUBATOR 170L', cat: '210', code: '—', vals: { 'Item status': 'ACTIVE', 'Standard cost (SGD)': '1900', 'Base unit of measure': 'PCS', 'Product family': 'LAB' } }
    ],
    activity: [{ t: 'Submitted', m: '01 Jun · Hussein M.', s: 'Awaiting Plant Manager approval — EMT' }]
  },
  {
    no: 'REQ-2026-029', site: 'bintan', due: '18 May 2026', types: ['Finished goods'], items: 2, status: 'revision', submitted: '14 May 2026', requested: '14 May 2026', approved: '—', issued: '—',
    reason: 'SKU description for line 2 is incomplete. Please add the exact dimension and grade, then resubmit.',
    header: { ref: 'EMS-69500', remarks: 'BSC project parts.' },
    hierarchy: [{ name: 'Indra Setiawan', role: 'Plant Manager — Bintan', state: 'cur' }, { name: 'Antonitte', role: 'Final approver (Admin)', state: 'pending' }],
    lines: [
      { type: 'Finished goods', title: 'BSC SIDE PANEL 1.2M', cat: '201', code: '—', vals: { 'Item status': 'BASED ON REQUEST', 'Standard cost (SGD)': '310', 'Base unit of measure': 'PCS', 'Product family': 'AIRFLOW', 'Product category': 'BSC' } },
      { type: 'Finished goods', title: 'LAB FUME HOOD (INCOMPLETE)', cat: '209', code: '—', vals: { 'Item status': 'BASED ON REQUEST', 'Base unit of measure': 'PCS', 'Product family': 'LAB' } }
    ],
    activity: [{ t: 'Revision required', m: '14 May · Indra Setiawan', s: 'Returned to requestor with comments' }, { t: 'Submitted', m: '14 May · Hussein M.' }]
  },
  {
    no: 'REQ-2026-052', site: 'tc', sellable: false, due: '—', types: ['Raw materials'], items: 1, status: 'draft', submitted: '—', requested: '21 May 2026', approved: '—', issued: '—',
    header: { ref: '', remarks: 'Draft — still gathering vendor info.' },
    hierarchy: [],
    lines: [
      { type: 'Raw materials', title: 'SILICONE TUBING 8MM', cat: '—', code: '—', vals: { 'Item status': 'ACTIVE', 'Base unit of measure': 'METER' } }
    ],
    activity: [{ t: 'Draft saved', m: '03 Jun · Hussein M.', s: 'Not yet submitted' }]
  }
];

/* Request Queue (approver + admin). stage: approve | assign | issue */
const QUEUE = [
  {
    no: 'REQ-2026-050', site: 'bintan', requestor: 'Rina Tanggara', email: 'rina.t@escolifesciences.com', due: '06 Jun 2026', entity: 'Esco Bintan Indonesia', types: ['Finished goods'], submitted: '02 Jun 2026', requested: '02 Jun 2026', stage: 'approve', status: 'pending',
    header: { ref: 'EMS-70620', remarks: 'New BSC variant for the Bintan line.' },
    hierarchy: [{ name: 'Indra Setiawan', role: 'Plant Manager — Bintan', state: 'cur' }, { name: 'Antonitte', role: 'Final approver (Admin)', state: 'pending' }],
    lines: [
      { type: 'Finished goods', title: 'BSC CABINET 1.2M CLASS II', cat: '201', temp: '201*', code: '—', vals: { 'Item status': 'BASED ON PROJECT', 'Standard cost (SGD)': '4200', 'Base unit of measure': 'PCS', 'Product family': 'AIRFLOW', 'Product category': 'BSC', 'Storage temperature': 'Ambient' } },
      { type: 'Finished goods', title: 'DUCTLESS FUME HOOD 0.9M', cat: '204', temp: '204*', code: '—', vals: { 'Item status': 'ACTIVE', 'Standard cost (SGD)': '2600', 'Base unit of measure': 'PCS', 'Product family': 'CONTAINMENT' } },
      { type: 'Finished goods', title: 'LAB INCUBATOR 170L', cat: '210', temp: '210*', code: '—', vals: { 'Item status': 'ACTIVE', 'Standard cost (SGD)': '1900', 'Base unit of measure': 'PCS', 'Product family': 'LAB' } }
    ],
    activity: [{ t: 'Submitted', m: '02 Jun · Rina T.', s: 'Awaiting Plant Manager approval — Bintan' }]
  },
  {
    no: 'REQ-2026-049', site: 'bintan', requestor: 'Budi Prakoso', email: 'budi.p@escolifesciences.com', due: '07 Jun 2026', entity: 'Esco Bintan Indonesia', types: ['Finished goods'], submitted: '01 Jun 2026', requested: '01 Jun 2026', stage: 'approve', status: 'pendingfinal',
    header: { ref: 'EMS-70588', remarks: '' },
    hierarchy: [{ name: 'Indra Setiawan', role: 'Plant Manager — Bintan', state: 'done' }, { name: 'Antonitte', role: 'Final approver (Admin)', state: 'cur' }],
    lines: [
      { type: 'Finished goods', title: 'BSC CONTROL PANEL V6', cat: '201', temp: '201*', code: '—', vals: { 'Item status': 'ACTIVE', 'Standard cost (SGD)': '1300', 'Base unit of measure': 'PCS', 'Product family': 'AIRFLOW', 'Product category': 'BSC' } }
    ],
    activity: [{ t: 'Approved by Plant Manager', m: '02 Jun · Indra Setiawan', s: 'Now awaiting final approval (Antonitte)' }, { t: 'Submitted', m: '01 Jun · Budi P.' }]
  },
  {
    no: 'REQ-2026-057', site: 'bintan', requestor: 'Wisnu Aditya Samiadji', email: 'wisnu.samiadji@escolifesciences.com', due: '—', entity: 'Esco Bintan Indonesia', types: ['Raw materials'], submitted: '02 Jul 2026', requested: '02 Jul 2026', stage: 'issue', status: 'generated', bulk: true, shot: true,
    header: { ref: 'BULK-RM-07', remarks: 'Bulk reservation of 6 raw-material codes — offline approval attached. Editor to fill details.' },
    hierarchy: [],
    lines: [
      { type: 'Raw materials', title: 'STAINLESS SHEET SS304 1.2MM', cat: '—', code: '1000000061-A0', booked: true, filled: true, vals: { 'Base unit of measure': 'SHT', 'Vendor code': 'VND-2201' } },
      { type: 'Raw materials', title: 'ALUMINIUM PROFILE 40X40', cat: '—', code: '1000000062-A0', booked: true, filled: true, vals: { 'Base unit of measure': 'MTR' } },
      { type: 'Raw materials', title: '(pending details)', cat: '—', code: '1000000063-A0', booked: true, filled: false, vals: {} },
      { type: 'Raw materials', title: '(pending details)', cat: '—', code: '1000000064-A0', booked: true, filled: false, vals: {} },
      { type: 'Raw materials', title: '(pending details)', cat: '—', code: '1000000065-A0', booked: true, filled: false, vals: {} },
      { type: 'Raw materials', title: '(pending details)', cat: '—', code: '1000000066-A0', booked: true, filled: false, vals: {} }
    ],
    activity: [{ t: 'Item details filled', m: '02 Jul · Chua Wira Dirgantara', s: 'Filled details for reserved code 1000000062-A0 — “ALUMINIUM PROFILE 40X40”' }, { t: 'Item details filled', m: '02 Jul · Chua Wira Dirgantara', s: 'Filled details for reserved code 1000000061-A0 — “STAINLESS SHEET SS304 1.2MM”' }, { t: 'Item code generated', m: '02 Jul · System', s: '6 codes reserved (bulk) — pending Editor details' }, { t: 'Email Sent', m: '02 Jul · System', s: 'Sent to Editor — reserved codes ready to fill' }, { t: 'Email Sent', m: '02 Jul · System', s: 'Sent to requestor — bulk codes reserved' }, { t: 'Submitted', m: '02 Jul · Wisnu A.', s: 'Bulk request — offline approval screenshot attached' }]
  },
  {
    no: 'REQ-2026-058', site: 'bintan', requestor: 'Wisnu Aditya Samiadji', email: 'wisnu.samiadji@escolifesciences.com', due: '—', entity: 'Esco Bintan Indonesia', types: ['Raw materials'], submitted: '03 Jul 2026', requested: '03 Jul 2026', stage: 'issue', status: 'generated', bulk: true, shot: true,
    header: { ref: 'BULK-RM-08', remarks: 'Bulk reservation of 12 raw-material codes — offline approval attached. All codes still need Editor details.' },
    hierarchy: [],
    lines: [
      { type: 'Raw materials', title: '(pending details)', cat: '—', code: '1000000067-A0', booked: true, filled: false, vals: {} },
      { type: 'Raw materials', title: '(pending details)', cat: '—', code: '1000000068-A0', booked: true, filled: false, vals: {} },
      { type: 'Raw materials', title: '(pending details)', cat: '—', code: '1000000069-A0', booked: true, filled: false, vals: {} },
      { type: 'Raw materials', title: '(pending details)', cat: '—', code: '1000000070-A0', booked: true, filled: false, vals: {} },
      { type: 'Raw materials', title: '(pending details)', cat: '—', code: '1000000071-A0', booked: true, filled: false, vals: {} },
      { type: 'Raw materials', title: '(pending details)', cat: '—', code: '1000000072-A0', booked: true, filled: false, vals: {} },
      { type: 'Raw materials', title: '(pending details)', cat: '—', code: '1000000073-A0', booked: true, filled: false, vals: {} },
      { type: 'Raw materials', title: '(pending details)', cat: '—', code: '1000000074-A0', booked: true, filled: false, vals: {} },
      { type: 'Raw materials', title: '(pending details)', cat: '—', code: '1000000075-A0', booked: true, filled: false, vals: {} },
      { type: 'Raw materials', title: '(pending details)', cat: '—', code: '1000000076-A0', booked: true, filled: false, vals: {} },
      { type: 'Raw materials', title: '(pending details)', cat: '—', code: '1000000077-A0', booked: true, filled: false, vals: {} },
      { type: 'Raw materials', title: '(pending details)', cat: '—', code: '1000000078-A0', booked: true, filled: false, vals: {} }
    ],
    activity: [{ t: 'Item code generated', m: '03 Jul · System', s: '12 codes reserved (bulk) — all pending Editor details' }, { t: 'Approved by Bulk Request PIC', m: '03 Jul · Antonitte', s: 'Re-validated offline approval — codes reserved' }, { t: 'Email Sent', m: '03 Jul · System', s: 'Sent to Editor — 12 reserved codes ready to fill' }, { t: 'Submitted', m: '03 Jul · Wisnu A.', s: 'Bulk request — offline approval screenshot attached' }]
  },
  {
    no: 'REQ-2026-055', site: 'emt', requestor: 'Sari Lestari', email: 'sari.l@escolifesciences.com', due: '09 Jun 2026', entity: 'Esco Micro', types: ['Finished goods'], submitted: '03 Jun 2026', requested: '03 Jun 2026', stage: 'issue', status: 'generated',
    header: { ref: 'PRJ-CR-310', remarks: '4 finished-good parts of project CR-310 — codes generated, pending BC issuance.' },
    hierarchy: [{ name: 'Gintautas Jonaitis', role: 'Plant Manager — EMT', state: 'done' }, { name: 'Antonitte', role: 'Final approver (Admin)', state: 'done' }],
    lines: [
      { type: 'Finished goods', title: 'BSC CONTROL PANEL V5', cat: '201', temp: '201*', code: '2010000045', vals: { 'Item status': 'BASED ON PROJECT', 'Standard cost (SGD)': '1250', 'Base unit of measure': 'PCS', 'Product family': 'AIRFLOW', 'Product category': 'BSC' } },
      { type: 'Finished goods', title: 'DUCTLESS FUME HOOD 1.2M', cat: '204', temp: '204*', code: '2040000031', vals: { 'Item status': 'BASED ON PROJECT', 'Standard cost (SGD)': '2900', 'Base unit of measure': 'PCS', 'Product family': 'CONTAINMENT' } },
      { type: 'Finished goods', title: 'LAB FUME HOOD 1.5M', cat: '209', temp: '209*', code: '2090000012', vals: { 'Item status': 'BASED ON PROJECT', 'Standard cost (SGD)': '2100', 'Base unit of measure': 'PCS', 'Product family': 'LAB' } },
      { type: 'Finished goods', title: 'LAB INCUBATOR 240L', cat: '210', temp: '210*', code: '2100000019', vals: { 'Item status': 'BASED ON PROJECT', 'Standard cost (SGD)': '2300', 'Base unit of measure': 'PCS', 'Product family': 'LAB' } }
    ],
    activity: [{ t: 'Item line edited', m: '06 Jun · Chua Wira Dirgantara', s: 'Edited “LAMINAR FLOW PANEL” · 2 fields changed', changes: [{ f: 'Description 2', from: 'LF PANEL', to: 'LAMINAR FLOW PNL' }, { f: 'Vendor code', from: '—', to: 'VND-4471' }] }, { t: 'Item line edited', m: '06 Jun · Chua Wira Dirgantara', s: 'Edited “HEPA FILTER H14” · 1 field changed', changes: [{ f: 'Unit of measure', from: 'PCS', to: 'UNIT' }] }, { t: 'Item code generated', m: '05 Jun · System', s: '4 codes auto-generated — ready to issue in BC' }, { t: 'Email Sent', m: '05 Jun · System', s: 'Sent to Editor — item lines ready to edit' }, { t: 'Email Sent', m: '05 Jun · System', s: 'Sent to requestor — item codes generated' }, { t: 'Email Sent', m: '05 Jun · System', s: 'Sent to Item Code Manager — EMT' }, { t: 'Approved by final approver', m: '05 Jun · Antonitte' }, { t: 'Email Sent', m: '05 Jun · System', s: 'Sent to admin — final approval done' }, { t: 'Email Sent', m: '04 Jun · System', s: 'Sent to Antonitte — awaiting final approval' }, { t: 'Approved by Plant Manager', m: '04 Jun · Gintautas Jonaitis' }, { t: 'Email Sent', m: '03 Jun · System', s: 'Sent to Plant Manager — EMT' }, { t: 'Email Sent', m: '03 Jun · System', s: 'Sent to requestor — submission received' }, { t: 'Submitted', m: '03 Jun · Sari L.' }]
  },
  {
    no: 'REQ-2026-038', site: 'bintan', requestor: 'Hussein Maulana', email: 'husein.maulana@escolifesciences.com', due: '—', entity: 'Esco Bintan Indonesia', types: ['Raw materials'], submitted: '20 May 2026', requested: '20 May 2026', stage: 'issue', status: 'bc_partial',
    header: { ref: 'EMS-70011', remarks: '1-series — auto-approved, codes generated on submit.' },
    hierarchy: [{ name: 'Auto-approved (1-series)', role: 'No approval workflow', state: 'done' }],
    lines: [
      /* Fully filled — this request is the "no empty fields" example for the BC pre-flight check. */
      { type: 'Raw materials', title: 'ALUMINIUM PROFILE 40×40', cat: '—', temp: '—', code: '10000045-A0', vals: { 'Description 2': 'ALU PROFILE 40X40', 'EXT-TEXT 1 / Vendor Item No. (BC Remarks from Purchaser)': 'MTX-AL4040', 'Item Status': 'ACTIVE', 'Buy Free Stock': 'Yes', 'Original Purchase Price': 'IDR 62.000', 'Standard Cost (SGD)': '42', 'Purch. Unit of Measure': 'BAR', 'Base Unit of Measure': 'METER', 'Conversion of UOM': '1 BAR = 6 METER', 'Sales Unit of Measure': 'METER', 'Vendor No.': 'VE00088', 'Lead Time Calculation (Weeks)': '4', 'Safety Lead Time (Weeks)': '1', 'Minimum Order Quantity': '50', 'Order Multiple': '10', 'PIC / No. 2 in BC': 'TEAM A', 'Inventory Posting Group': 'RM-MFG', 'Item Category Code': '01BSC', 'Business Unit': 'SCIENTIFIC', 'Product Type': 'ACCESSORY', 'Product Source': 'EM - STANDARD' } },
      { type: 'Raw materials', title: 'POWER SUPPLY 24V 5A', cat: '—', temp: '—', code: '10000046-A0', vals: { 'EXT-TEXT 1 / Vendor item no.': 'ELK-PS2405', 'Item status': 'ACTIVE', 'Original purchase price': 'IDR 131.000', 'Standard cost (SGD)': '88', 'Purchase unit of measure': 'CAN', 'Base unit of measure': 'CTN', 'Conversion of UoM': '1 CAN = 1 CTN', 'Sales UOM': 'BAG', 'Vendor no.': 'VN1000', 'Vendor name (Slimstock)': 'Elektra', 'Lead time (weeks)': '6', 'Safety lead time (W)': '2', 'Minimum order quantity': '20', 'Order multiple': '5', 'ROP': 'ROP', 'PIC / No. 2 in BC': 'Purchasing', 'Inventory posting group': 'RM-MFG', 'Item category code': 'CLEANROOM', 'Business unit': 'SCIENTIFIC', 'Product type': 'ACCESSORY' } }
    ],
    bcIntegration: {
      status: 'partial', lastAttempt: '16 Sep 2026, 14:58', attemptedBy: 'Muhammad Fadhil Hidayatullah', attempt: 1, lines: [
        { lineIndex: 0, status: 'success', bcReference: 'ITEM-10000045-A0', completedAt: '16 Sep 2026, 14:58' },
        {
          lineIndex: 1, status: 'failed', completedAt: '16 Sep 2026, 14:58', errorCode: 'BC-VALIDATION-422', errors: [
            { field: 'ROP', problem: 'The value “ROP” contains letters.', action: 'Enter digits only, for example 10.' },
            { field: 'Vendor no.', problem: 'Vendor “VN1000” was not found in Business Central.', action: 'Select a vendor number that already exists in BC.' },
            { field: 'Units of measure', problem: 'Sales UOM “BAG” and Purchase UOM “CAN” do not match Base UOM “CTN”.', action: 'Use the same unit, or create the required unit conversion in BC first.' },
            { field: 'Product category', problem: '“CLEANROOM” is not a recognised BC product category.', action: 'Select an existing Business Central product category.' }
          ], rawError: 'Validation failed for item 10000046-A0. ROP must be numeric; Vendor VN1000 was not found; unit codes BAG and CAN are not configured for base unit CTN; product category CLEANROOM was not found.'
        }
      ], log: [
        { time: '16 Sep 2026, 14:58', result: 'Partial success', detail: '1 item created and 1 item failed', actor: 'Muhammad Fadhil Hidayatullah' },
        { time: '16 Sep 2026, 14:57', result: 'Started', detail: 'Sent 2 items to Business Central', actor: 'System' }
      ]
    },
    activity: [{ t: 'BC integration partially completed', tone: 'error', m: '16 Sep 2026, 14:58 · Muhammad Fadhil Hidayatullah', s: '1 item created successfully; 1 item requires manual creation in Business Central.' }, { t: 'Item code generated', m: '20 May · System', s: 'Auto-approved (1-series) — codes 10000045-A0, 10000046-A0 generated on submit' }, { t: 'Submitted', m: '20 May · Hussein M.' }]
  },
  /* Already archived by Antonitte — seeded so the Archive page has content on first open. */
  {
    no: 'REQ-2026-031', site: 'emt', requestor: 'Dani Saputra', email: 'dani.s@escolifesciences.com', due: '22 Apr 2026', entity: 'Esco Micro', types: ['Finished goods'], submitted: '14 Apr 2026', requested: '14 Apr 2026', stage: 'issue', status: 'issued',
    archived: true, archivedAt: '12 Aug 2026', archivedBy: 'Antonitte',
    header: { ref: 'PRJ-CR-244', remarks: 'Closed project CR-244 — codes live in BC since April.' },
    hierarchy: [{ name: 'Gintautas Jonaitis', role: 'Plant Manager — EMT', state: 'done' }, { name: 'Antonitte', role: 'Final approver (Admin)', state: 'done' }],
    lines: [
      { type: 'Finished goods', title: 'BSC FILTER ASSEMBLY MODEL V5', cat: '201', temp: '201*', code: '2010000031', vals: { 'Item status': 'ACTIVE', 'Standard cost (SGD)': '980', 'Base unit of measure': 'PCS', 'Product family': 'AIRFLOW', 'Product category': 'BSC' } },
      { type: 'Finished goods', title: 'LAMINAR FLOW PANEL 0.9M', cat: '209', temp: '209*', code: '2090000008', vals: { 'Item status': 'ACTIVE', 'Standard cost (SGD)': '1450', 'Base unit of measure': 'PCS', 'Product family': 'LAB' } }
    ],
    activity: [{ t: 'Archived', m: '12 Aug · Antonitte', s: 'Moved out of the active request queue — details and history kept in the Archive.' }, { t: 'Issued in BC', m: '17 Apr · Antonitte', s: '2 records created in Business Central' }, { t: 'Item code generated', m: '16 Apr · System', s: '2 codes auto-generated — ready to issue in BC' }, { t: 'Approved by final approver', m: '16 Apr · Antonitte' }, { t: 'Approved by Plant Manager', m: '15 Apr · Gintautas Jonaitis' }, { t: 'Submitted', m: '14 Apr · Dani S.' }]
  },
  {
    no: 'REQ-2026-027', site: 'bintan', requestor: 'Rina Tanggara', email: 'rina.t@escolifesciences.com', due: '—', entity: 'Esco Bintan Indonesia', types: ['Raw materials'], submitted: '02 Apr 2026', requested: '02 Apr 2026', stage: 'issue', status: 'issued',
    archived: true, archivedAt: '12 Aug 2026', archivedBy: 'Antonitte',
    header: { ref: 'EMS-69840', remarks: '1-series — auto-approved, issued in BC April.' },
    hierarchy: [{ name: 'Auto-approved (1-series)', role: 'No approval workflow', state: 'done' }],
    lines: [
      { type: 'Raw materials', title: 'WORKTOP, EPOXY, BLACK 4-SIDE', cat: '—', temp: '—', code: '10000031-A0', vals: { 'Item status': 'ACTIVE', 'Standard cost (SGD)': '310', 'Base unit of measure': 'PCS', 'Vendor no.': 'VE00121', 'Vendor name (Slimstock)': 'Durcon' } }
    ],
    activity: [{ t: 'Archived', m: '12 Aug · Antonitte', s: 'Moved out of the active request queue — details and history kept in the Archive.' }, { t: 'Issued in BC', m: '03 Apr · Antonitte', s: '1 record created in Business Central' }, { t: 'Item code generated', m: '02 Apr · System', s: 'Auto-approved (1-series) — code 10000031-A0 generated on submit' }, { t: 'Submitted', m: '02 Apr · Rina T.' }]
  }
];
const RECENT = [
  { no: 'REQ-2026-047', who: 'Hussein M.', desc: 'WORKTOP, EPOXY, BLACK 4-SIDE', type: 'Raw Mat/Trading' },
  { no: 'REQ-2026-046', who: 'Dani S.', desc: 'BSC FILTER ASSEMBLY MODEL V5', type: 'Semi FG / FG' },
  { no: 'REQ-2026-045', who: 'Rina T.', desc: 'STAINLESS PANEL 1.5MM SUS304', type: 'Raw Mat/Trading' },
  { no: 'REQ-2026-044', who: 'Budi P.', desc: 'PCB CONTROLLER V2 REV3', type: 'Raw Mat/Trading' }
];

const STATUS = {
  draft: ['Draft', 'b-draft'],
  pending: ['Pending Approval (Site)', 'b-wait'],
  pendingfinal: ['Pending Approval (Antonitte)', 'b-wait'],
  revision: ['Revision required', 'b-rev'],
  generated: ['Item code generated', 'b-upd'],
  bc_partial: ['Issue to fix', 'b-rev'],
  issued: ['Issued in BC', 'b-issued']
};
const statusBadge = s => { const x = STATUS[s] || STATUS.pending; return '<span class="badge ' + x[1] + '">' + x[0] + '</span>'; };
const shortStatus = s => (STATUS[s] || STATUS.pending)[0];
