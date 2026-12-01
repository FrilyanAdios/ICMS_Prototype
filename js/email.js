/* Email templates */
/* ════════ EMAIL ════════ */
let EMAILS=[
  {id:'submitted',label:'Submitted',subj:'Your item code request has been submitted — {{request_no}}',body:'Dear {{requestor}},\n\nYour {{request_type}} request {{request_no}} has been submitted and routed to {{approver}} for review. You\'ll be notified at each step.\n\nDue date: {{due_date}}\nESCO entity: {{entity}}\n\nWhat happens next:\nOnce fully approved, the request moves to the Admin for item code creation in Business Central.'},
  {id:'approved',label:'Approved',subj:'Your item code request has been approved — {{request_no}}',body:'Dear {{requestor}},\n\nYour request {{request_no}} has been reviewed and approved. It has now been forwarded to the Admin for item code creation in Business Central.\n\nWhat happens next:\nThe Admin will assign the item code and update your request with the final code.'},
  {id:'revision',label:'Revision required',subj:'Your item code request needs revision — {{request_no}}',body:'Dear {{requestor}},\n\nYour request {{request_no}} has been reviewed by {{approver}} and sent back for revision.\n\nItem: {{description}} ({{category_code}})\n\nWhat happens next:\nPlease revise the affected item line and resubmit.'},
  {id:'updated',label:'Item code generated',subj:'Your item code {{item_code}} has been generated — {{request_no}}',body:'Dear {{requestor}},\n\nThe item code for your request has been generated automatically.\n\nItem: {{description}}\nTemporary code: {{temp_code}}  →  Item code: {{item_code}}\n\nWhat happens next:\nThe Admin will issue the code in Business Central and confirm.'},
  {id:'issued',label:'Code issued in BC',subj:'Your item code {{item_code}} is ready in Business Central — {{request_no}}',body:'Dear {{requestor}},\n\nThe Admin has created your item code {{item_code}} in Business Central. Your request {{request_no}} is now complete.\n\nNo further action needed.'}
];
let emailSel='submitted';
/* Placeholders the user can drop into subject/body — replaced with live request data at send time. */
const EMAIL_VARS=[
  ['{{request_no}}','Request number','REQ-2026-045'],
  ['{{requestor}}','Requestor name','Hussein Maulana'],
  ['{{request_type}}','Request type','Raw Material, Trading & OEM'],
  ['{{due_date}}','Due date','12 Jun 2026'],
  ['{{entity}}','ESCO entity','Esco Bintan Indonesia'],
  ['{{description}}','Item description','STAINLESS PANEL 1.5MM SUS304'],
  ['{{category_code}}','Category code','201'],
  ['{{item_code}}','Item code','1080045'],
  ['{{temp_code}}','Temporary code','115*'],
  ['{{status}}','Current status','Pending approval'],
  ['{{approver}}','Current approver','Dewi Lestari'],
  ['{{link}}','Link to request','icms.esco/req/045']
];
function fillVars(t){ EMAIL_VARS.forEach(function(v){ t=t.split(v[0]).join('<span class="evar">'+esc(v[2])+'</span>'); }); return t; }
function renderEmail(){
  if(!EMAILS.some(e=>e.id===emailSel)) emailSel=EMAILS[0].id;
  const t=EMAILS.find(e=>e.id===emailSel);
  setView('<div class="card card-pad"><div style="margin-bottom:14px"><div class="section-title">Email notifications</div><div class="section-sub">Templates sent at each stage of the request lifecycle. Admins can edit the wording of any template.</div></div>'+
    '<div class="email-tabs">'+EMAILS.map(e=>'<div class="etab '+(e.id===emailSel?'active':'')+'" onclick="emailSel=\''+e.id+'\';renderEmail()">'+esc(e.label)+'</div>').join('')+'</div>'+
    '<div class="email-card"><div class="email-subj"><span style="color:var(--primary)">'+ic('mail',16)+'</span><div><b>Subject:</b> '+fillVars(esc(t.subj))+'</div></div>'+
      '<div class="email-body">'+fillVars(esc(t.body)).replace(/\n/g,'<br>')+
      '<br><br><div class="t-sub" style="display:flex;align-items:center;gap:6px">'+ic('info',13)+' Highlighted values are <b>placeholders</b> auto-filled from the request when the email is sent.</div></div>'+
      '<div class="email-foot" style="gap:8px"><button class="btn btn-sm" onclick="openEmailForm(\''+t.id+'\')">'+ic('pencil',15)+' Edit template</button>'+
        '<button class="btn btn-sm btn-primary" onclick="toast(\'Opening Gmail…\')">'+ic('mail',16)+' Send via Gmail</button></div></div></div>');
}
function openEmailForm(id){
  const isEdit=!!id, t=isEdit?EMAILS.find(e=>e.id===id):{label:'',subj:'',body:''};
  openModal('<div class="modal wide"><div class="modal-head"><div><div class="mt">'+(isEdit?'Edit template':'New template')+'</div><div class="ms">Use {{placeholders}} to pull in live request data.</div></div><button class="x-btn" onclick="closeModal()">'+ic('x',18)+'</button></div>'+
    '<div class="modal-body">'+
    '<div class="field" style="margin-bottom:16px"><label>Template name <span class="req">*</span></label><input class="input" id="em_label" value="'+esc(t.label)+'" placeholder="e.g. Reminder to approver"></div>'+
    '<div class="field" style="margin-bottom:16px"><label>Subject <span class="req">*</span></label><input class="input" id="em_subj" value="'+esc(t.subj)+'" placeholder="e.g. Your item code {{item_code}} is ready — {{request_no}}"></div>'+
    '<div class="field" style="margin-bottom:14px"><label>Body <span class="req">*</span></label><textarea class="input" id="em_body" style="min-height:190px">'+esc(t.body)+'</textarea></div>'+
    '<div class="var-box"><div class="var-head">'+ic('hash',14)+' Add request details with <code>{{ }}</code></div>'+
      '<div class="hint" style="margin:3px 0 9px">Type any tag below into the subject or body — it\'s replaced with the real value when the email is sent. Example: <code>Your item code {{item_code}} is ready.</code></div>'+
      '<div class="var-legend">'+EMAIL_VARS.map(function(v){return '<span class="vl"><code>'+v[0]+'</code> '+v[1]+'</span>';}).join('')+'</div></div>'+
    '</div><div class="modal-foot"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="saveEmail('+(isEdit?'\''+id+'\'':'null')+')">'+ic('check',16)+' '+(isEdit?'Save template':'Add template')+'</button></div></div>');
}
function saveEmail(id){
  const label=(document.getElementById('em_label').value||'').trim();
  const subj=(document.getElementById('em_subj').value||'').trim();
  const body=(document.getElementById('em_body').value||'').trim();
  if(!label||!subj||!body){ toast('Name, subject and body are required',false); return; }
  if(id===null||id==='null'){ const nid='tpl'+Date.now(); EMAILS.push({id:nid,label,subj,body}); emailSel=nid; }
  else { const t=EMAILS.find(e=>e.id===id); t.label=label; t.subj=subj; t.body=body; }
  closeModal(); renderEmail(); toast('Template saved');
}
function deleteEmail(){
  if(EMAILS.length<=1){ toast('At least one template is required',false); return; }
  const t=EMAILS.find(e=>e.id===emailSel);
  confirmModal('Delete template?','“'+t.label+'” will be removed from the templates list.','Delete template',()=>{ EMAILS=EMAILS.filter(e=>e.id!==emailSel); emailSel=EMAILS[0].id; renderEmail(); toast('Template deleted'); });
}
