/* Modal + overlay wiring */
/* ════════ MODAL ════════ */
function openModal(html){ const ov=document.getElementById('overlay'), wasOpen=ov.classList.contains('open'), mc=document.getElementById('modalContent'); mc.innerHTML=html; if(wasOpen && mc.firstElementChild) mc.firstElementChild.classList.add('no-anim'); ov.classList.add('open'); if(typeof initSelects==='function') initSelects(mc); }
function closeModal(){ if(typeof closeDSelect==='function') closeDSelect(); document.getElementById('overlay').classList.remove('open'); }
function openModal2(html){ const mc=document.getElementById('modalContent2'); mc.innerHTML=html; document.getElementById('overlay2').classList.add('open'); if(typeof initSelects==='function') initSelects(mc); }
function closeModal2(){ if(typeof closeDSelect==='function') closeDSelect(); document.getElementById('overlay2').classList.remove('open'); }
document.getElementById('overlay2').addEventListener('click',e=>{ if(e.target.id==='overlay2') closeModal2(); });
document.getElementById('overlay').addEventListener('click',e=>{ if(e.target.id==='overlay') closeModal(); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'){ const o2=document.getElementById('overlay2'); if(o2&&o2.classList.contains('open')){ closeModal2(); return; } if(typeof closeSideRef==='function'&&closeSideRef()) return; closeModal(); } });
