/* Modal + overlay wiring */
/* ════════ MODAL ════════ */
function openModal(html){ document.getElementById('modalContent').innerHTML=html; document.getElementById('overlay').classList.add('open'); }
function closeModal(){ document.getElementById('overlay').classList.remove('open'); }
function openModal2(html){ document.getElementById('modalContent2').innerHTML=html; document.getElementById('overlay2').classList.add('open'); }
function closeModal2(){ document.getElementById('overlay2').classList.remove('open'); }
document.getElementById('overlay2').addEventListener('click',e=>{ if(e.target.id==='overlay2') closeModal2(); });
document.getElementById('overlay').addEventListener('click',e=>{ if(e.target.id==='overlay') closeModal(); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape') closeModal(); });
