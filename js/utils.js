/* Shared helpers */
function esc(s){ return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
/* Section block (SMS .wo-block anatomy): icon + title header, optional subtitle + right actions, body.
   o: {sub, actions, id, cls, style, bodyCls, labelId} */
function block(title,icon,body,o){
  o=o||{};
  return '<section class="block'+(o.cls?' '+o.cls:'')+'"'+(o.id?' id="'+o.id+'"':'')+(o.style?' style="'+o.style+'"':'')+(o.labelId?' aria-labelledby="'+o.labelId+'"':'')+'>'+
    '<header class="block-h">'+ic(icon,17)+'<div class="block-t"><h3'+(o.labelId?' id="'+o.labelId+'"':'')+'>'+title+(o.sub?blockTip(title,o.sub):'')+'</h3></div>'+
    (o.actions?'<div class="block-a">'+o.actions+'</div>':'')+'</header>'+
    '<div class="block-b'+(o.bodyCls?' '+o.bodyCls:'')+'">'+body+'</div></section>';
}
/* Section helper text lives in an info tip beside the title (SMS .info-tip rule), not a sub-line.
   Opens downward so the block header never clips it. */
function blockTip(title,text){ return '<span class="itip below" tabindex="0" role="button" aria-label="About '+String(title).replace(/<[^>]*>/g,'').replace(/"/g,'&quot;')+'">'+ic('info',14)+'<span class="itip-bub">'+text+'</span></span>'; }
/* Label/value pair for .kvgrid (SMS .wo-kv) */
function kv(k,v,cls){ return '<div class="kv'+(cls?' '+cls:'')+'"><div class="k">'+k+'</div><div class="v">'+(v==null||v===''?'<span class="t-sub">—</span>':v)+'</div></div>'; }
