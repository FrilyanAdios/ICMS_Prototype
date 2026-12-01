/* Per-role notification feed */
/* ════════ NOTIFICATIONS (per role) ════════ */
const NOTIFS={
  requestor:[
    {ic:'checkc',bg:'#e7f6ed',fg:'#15803d',t:'REQ-2026-041 approved',m:'Approved by Antonitte — pending item code assignment.',tt:'2h ago'},
    {ic:'alert',bg:'#fdf2e1',fg:'#b45309',t:'REQ-2026-029 needs revision',m:'Dewi returned line 2 — SKU description incomplete.',tt:'1d ago'},
    {ic:'hash',bg:'#e6f0fa',fg:'#0a5187',t:'REQ-2026-038 item code updated',m:'Codes 1080045, 1080046 assigned to your request.',tt:'2d ago'}
  ],
  approver:[
    {ic:'clock',bg:'#fdf2e1',fg:'#b45309',t:'Reminder — REQ-2026-050 awaiting your approval',m:'Submitted by Rina Tanggara · due 06 Jun.',tt:'30m ago'},
    {ic:'clock',bg:'#fdf2e1',fg:'#b45309',t:'Reminder — REQ-2026-049 awaiting your approval',m:'Submitted by Budi Prakoso · due 07 Jun.',tt:'3h ago'},
    {ic:'check',bg:'#e7f6ed',fg:'#15803d',t:'You approved REQ-2026-044',m:'Passed to Tomi (Approver 2).',tt:'1d ago'}
  ],
  admin:[
    {ic:'hash',bg:'#e6f0fa',fg:'#0a5187',t:'REQ-2026-055 ready — assign item code',m:'4 finished-good lines need codes.',tt:'1h ago'},
    {ic:'send',bg:'#ebf0f7',fg:'#00467f',t:'REQ-2026-038 ready to issue in BC',m:'Codes entered — create the records in Business Central.',tt:'5h ago'},
    {ic:'check',bg:'#e7f6ed',fg:'#15803d',t:'REQ-2026-041 approved',m:'Awaiting your item code assignment.',tt:'1d ago'}
  ],
  superadmin:[
    {ic:'alert',bg:'#fdeaea',fg:'#c2362f',t:'Possible mis-approval — REQ-2026-055',m:'Approved 2 min after submit. You can revert it if needed.',tt:'20m ago'},
    {ic:'users',bg:'#ebf0f7',fg:'#00467f',t:'Access request — Dani Saputra',m:'Requested the Approver role. Assign in User Management.',tt:'2h ago'},
    {ic:'clock',bg:'#fdf2e1',fg:'#b45309',t:'2 requests overdue in the queue',m:'REQ-2026-049 and REQ-2026-050 are past their due date.',tt:'4h ago'}
  ],
  editor:[
    {ic:'pencil',bg:'#e6f0fa',fg:'#0a5187',t:'REQ-2026-055 ready to edit',m:'Item code generated — you can refine the item-line data before BC issuance.',tt:'1h ago'},
    {ic:'pencil',bg:'#e6f0fa',fg:'#0a5187',t:'REQ-2026-038 ready to edit',m:'Auto-approved 1-series code generated — open to review the line.',tt:'3h ago'},
    {ic:'hash',bg:'#e7f6ed',fg:'#15803d',t:'REQ-2026-047 issued in BC',m:'Editing window closed — records created in Business Central.',tt:'1d ago'}
  ]
};
let notifSeen={};
function updateBell(){ const d=document.getElementById('bellDot'); if(!d) return; d.classList.toggle('on',(NOTIFS[ROLE]||[]).length>0 && !notifSeen[ROLE]); }
function toggleNotif(e){ if(e) e.stopPropagation(); const p=document.getElementById('notifPanel'); const open=p.classList.toggle('open'); if(open){ renderNotif(); notifSeen[ROLE]=true; updateBell(); } }
function closeNotif(){ const p=document.getElementById('notifPanel'); if(p) p.classList.remove('open'); }
function renderNotif(){
  const list=NOTIFS[ROLE]||[];
  document.getElementById('notifPanel').innerHTML='<div class="notif-head"><div class="nt">Notifications</div>'+(list.length?'<button class="notif-clear" onclick="closeNotif()">Close</button>':'')+'</div>'+
    (list.length? list.map(n=>'<div class="notif-item" onclick="closeNotif();go(\'pending\')"><div class="notif-ic" style="background:'+n.bg+';color:'+n.fg+'">'+ic(n.ic,16)+'</div><div class="notif-b"><div class="nti">'+n.t+'</div><div class="ntm">'+n.m+'</div><div class="ntt">'+n.tt+'</div></div></div>').join('')
      : '<div class="notif-empty">You\'re all caught up.</div>');
}
document.addEventListener('click',function(e){ const p=document.getElementById('notifPanel'),b=document.getElementById('tbBell'); if(p&&p.classList.contains('open')&&!p.contains(e.target)&&b&&!b.contains(e.target)) p.classList.remove('open'); if(!e.target.closest('.hmenu-wrap')) closeHMenus(); });
