/* Modal + overlay wiring */
/* ════════ MODAL ════════ */
function openModal(html){ const ov=document.getElementById('overlay'), wasOpen=ov.classList.contains('open'), mc=document.getElementById('modalContent'); mc.innerHTML=html; if(wasOpen && mc.firstElementChild) mc.firstElementChild.classList.add('no-anim'); ov.classList.add('open'); if(typeof initSelects==='function') initSelects(mc); }
function closeModal(){ if(typeof closeDSelect==='function') closeDSelect(); document.getElementById('overlay').classList.remove('open'); }
function openModal2(html){ const mc=document.getElementById('modalContent2'); mc.innerHTML=html; document.getElementById('overlay2').classList.add('open'); if(typeof initSelects==='function') initSelects(mc); }
function closeModal2(){ if(typeof closeDSelect==='function') closeDSelect(); document.getElementById('overlay2').classList.remove('open'); }
document.getElementById('overlay2').addEventListener('click',e=>{ if(e.target.id==='overlay2') closeModal2(); });
document.getElementById('overlay').addEventListener('click',e=>{ if(e.target.id==='overlay') closeModal(); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'){ const o2=document.getElementById('overlay2'); if(o2&&o2.classList.contains('open')){ closeModal2(); return; } if(typeof closeSideRef==='function'&&closeSideRef()) return; closeModal(); } });

/* ════════ Standard modal pieces ════════ */
/* Modal header: icon tile + title (+ sub) + close. o: {icon, tone ('danger'|'warn'|'success'), sub, close (js), titleId} */
function modalHeadHTML(title, o){
  o=o||{};
  const close=o.close||'closeModal()';
  return '<div class="modal-head">'+(o.icon?mhIc(o.icon,o.tone):'')+
    '<div class="mh-txt"><div class="mt"'+(o.titleId?' id="'+o.titleId+'"':'')+'>'+title+'</div>'+(o.sub?'<div class="ms">'+o.sub+'</div>':'')+'</div>'+
    '<button type="button" class="x-btn" aria-label="Close" onclick="'+close+'">'+ic('x',18)+'</button></div>';
}
/* Centered confirm dialog. o: {title, body, icon, tone ('danger' default|'warn'|'success'|'info'), confirm, cancel, danger (bool, filled red), onConfirm (fn)} */
function confirmDialog(o){
  o=o||{};
  const tone=o.tone||'danger';
  window._confirmYes=o.onConfirm;
  const btnCls=o.danger===false?'btn btn-primary':(tone==='danger'?'btn btn-danger-solid':'btn btn-primary');
  openModal('<div class="modal sm dialog" role="alertdialog" aria-labelledby="dlgT"><div class="modal-body">'+
    '<div class="center-icon '+(tone==='info'?'':tone)+'">'+ic(o.icon||(tone==='success'?'checkc':'alert'),24)+'</div>'+
    '<div class="dialog-t" id="dlgT">'+(o.title||'')+'</div><div class="dialog-b">'+(o.body||'')+'</div></div>'+
    '<div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">'+(o.cancel||'Cancel')+'</button>'+
    '<button type="button" class="'+btnCls+'" onclick="closeModal();window._confirmYes&&window._confirmYes()">'+(o.confirm||'Confirm')+'</button></div></div>');
}
/* Centered result dialog after an action. o: {title, body, icon, tone ('success' default|'warn'|'danger'|'info'), note, action:{label, onclick}, secondary:{label, onclick}} */
function resultDialog(o){
  o=o||{};
  const tone=o.tone||'success';
  const act=o.action||{label:'Done',onclick:'closeModal()'};
  openModal('<div class="modal sm dialog" role="dialog" aria-labelledby="dlgT"><div class="modal-body">'+
    '<div class="center-icon '+(tone==='info'?'':tone)+'">'+ic(o.icon||(tone==='success'?'checkc':'alert'),24)+'</div>'+
    '<div class="dialog-t" id="dlgT">'+(o.title||'')+'</div><div class="dialog-b">'+(o.body||'')+(o.note?'<span class="t-note">'+o.note+'</span>':'')+'</div></div>'+
    '<div class="modal-foot">'+(o.secondary?'<button type="button" class="btn" onclick="'+o.secondary.onclick+'">'+o.secondary.label+'</button>':'')+
    '<button type="button" class="btn btn-primary" onclick="'+act.onclick+'">'+act.label+'</button></div></div>');
}
