/* Shared helpers */
function esc(s) { return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
/* Section block (SMS .wo-block anatomy): icon + title header, optional subtitle + right actions, body.
   o: {sub, actions, id, cls, style, bodyCls, labelId} */
function block(title, icon, body, o) {
  o = o || {};
  return '<section class="block' + (o.cls ? ' ' + o.cls : '') + '"' + (o.id ? ' id="' + o.id + '"' : '') + (o.style ? ' style="' + o.style + '"' : '') + (o.labelId ? ' aria-labelledby="' + o.labelId + '"' : '') + '>' +
    '<header class="block-h">' + ic(icon, 17) + '<div class="block-t"><h3' + (o.labelId ? ' id="' + o.labelId + '"' : '') + '>' + title + (o.sub ? blockTip(title, o.sub) : '') + '</h3></div>' +
    (o.actions ? '<div class="block-a">' + o.actions + '</div>' : '') + '</header>' +
    '<div class="block-b' + (o.bodyCls ? ' ' + o.bodyCls : '') + '">' + body + '</div></section>';
}
/* Section helper text lives in an info tip beside the title (SMS .info-tip rule), not a sub-line.
   Opens downward so the block header never clips it. */
function blockTip(title, text) { return '<span class="itip below" tabindex="0" role="button" aria-label="About ' + String(title).replace(/<[^>]*>/g, '').replace(/"/g, '&quot;') + '">' + ic('info', 14) + '<span class="itip-bub">' + text + '</span></span>'; }
/* Label/value pair for .kvgrid (SMS .wo-kv) */
function kv(k, v, cls) { return '<div class="kv' + (cls ? ' ' + cls : '') + '"><div class="k">' + k + '</div><div class="v">' + (v == null || v === '' ? '<span class="t-sub">—</span>' : v) + '</div></div>'; }
/* Shared register pager footer (.reg-foot) */
function regFootHTML(o) {
  const pages = Math.max(1, Math.ceil(o.total / o.per)), page = Math.min(Math.max(1, o.page), pages);
  const first = o.total ? (page - 1) * o.per + 1 : 0, last = Math.min(page * o.per, o.total);
  const from = Math.max(1, Math.min(page - 3, pages - 6)), to = Math.min(pages, from + 6), nums = [];
  for (let n = from; n <= to; n++) nums.push(n);
  return '<span class="lbl">Rows per page</span>' +
    '<select class="select" aria-label="Rows per page" onchange="' + o.perVar + '=+this.value;' + o.pageVar + '=1;' + o.render + '">' + o.sizes.map(n => '<option' + (n === o.per ? ' selected' : '') + '>' + n + '</option>').join('') + '</select>' +
    '<div class="reg-pg"><button type="button" onclick="' + o.pageVar + '--;' + o.render + '" ' + (page === 1 ? 'disabled' : '') + ' aria-label="Previous page">' + ic('cleft', 15) + '</button>' +
    nums.map(n => '<button type="button" class="' + (n === page ? 'on' : '') + '"' + (n === page ? ' aria-current="page"' : '') + ' onclick="' + o.pageVar + '=' + n + ';' + o.render + '">' + n + '</button>').join('') +
    '<button type="button" onclick="' + o.pageVar + '++;' + o.render + '" ' + (page === pages ? 'disabled' : '') + ' aria-label="Next page">' + ic('cright', 15) + '</button></div>' +
    '<label class="reg-goto"><span class="lbl">Go to</span><input class="input" inputmode="numeric" value="' + page + '" aria-label="Go to page" onchange="' + o.pageVar + '=parseInt(this.value,10)||1;' + o.render + '"></label>' +
    '<div class="sp"></div>' +
    '<span class="reg-total">Showing <b>' + first + '–' + last + '</b> of <b>' + o.total + '</b> ' + o.unit + (o.total === 1 ? '' : 's') +
    // optional: say how many rows the active filters/search hide, so a short list doesn't read as missing data
    (o.hidden ? ' · <b>' + o.hidden + '</b> more hidden by filters' : '') + '</span>' +
    (o.hidden && o.clear ? '<button type="button" class="fb-reset" onclick="' + o.clear + '">Show all</button>' : '');
}
function copyText(text, ev) {
  let btn = null;
  if (ev) {
    ev.stopPropagation();
    btn = ev.currentTarget;
  }
  if (!text || text === '—') return;
  const done = () => {
    if (btn) {
      btn.classList.add('is-copied');
      btn.innerHTML = ic('check', 13);
      clearTimeout(btn._copyT);
      btn._copyT = setTimeout(() => {
        btn.classList.remove('is-copied');
        btn.innerHTML = ic('copy', 13);
      }, 1400);
    }
    if (typeof toast === 'function') toast('Copied ' + text, true);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
  } else { fallbackCopy(text, done); }
}
function fallbackCopy(text, done) {
  const ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); done(); } catch (e) { }
  ta.remove();
}
function copyableHTML(innerHTML, val, label) {
  if (!val || val === '—') return innerHTML;
  const tip = ('Copy ' + (label ? label + ' ' : '') + val).trim();
  return '<span class="copy-wrap">' + innerHTML +
    '<button type="button" class="copy-ic" title="' + esc(tip) + '" aria-label="' + esc(tip) + '" onclick="copyText(\'' + esc(val).replace(/'/g, "\\'") + '\',event)">' + ic('copy', 13) + '</button></span>';
}
