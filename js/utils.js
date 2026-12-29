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

/* ════════ Shared standard pieces (one version per UI pattern) ════════
   Modules call these instead of building their own markup with inline styles. */

/* Banner / callout. tone: '' (info) | 'warn' | 'error' | 'ok' | 'neutral'.
   o: {title, icon, action (html, right side), cls (e.g. 'sm', 'flush'), live (announce to screen readers when inserted after an action)} */
function bannerHTML(tone, html, o) {
  o = o || {};
  const icon = o.icon || ({ warn: 'alert', error: 'alert', ok: 'checkc' }[tone] || 'info');
  return '<div class="banner' + (tone ? ' ' + tone : '') + (o.cls ? ' ' + o.cls : '') + '"' + (o.live ? ' role="status"' : '') + '>' + ic(icon, 16) +
    '<div>' + (o.title ? '<span class="banner-t">' + o.title + '</span>' : '') + html + '</div>' +
    (o.action ? '<div class="banner-a">' + o.action + '</div>' : '') + '</div>';
}

/* Empty state. o: {sm, left, icon, title, action} */
function emptyHTML(text, o) {
  o = o || {};
  return '<div class="empty' + (o.sm ? ' sm' : '') + (o.left ? ' left' : '') + '">' +
    (o.icon ? '<div class="empty-ic">' + ic(o.icon, 20) + '</div>' : '') +
    (o.title ? '<div class="empty-t">' + o.title + '</div>' : '') + text +
    (o.action ? '<div class="empty-a">' + o.action + '</div>' : '') + '</div>';
}

/* Count pill. tone: '' | 'on' | 'solid' | 'alert' */
function countHTML(n, tone) { return '<span class="count' + (tone ? ' ' + tone : '') + '">' + n + '</span>'; }

/* Type tags for a request: series tags, optional Sellable tag, Bulk tag. o: {sell} */
function typeTagsHTML(r, o) {
  o = o || {};
  const sell = o.sell && (r.types || []).some(g => typeof groupEditor === 'function' && groupEditor(g))
    ? '<span class="b-sell">' + (r.sellable ? 'Sellable' : 'Non-sellable') + '</span>' : '';
  return '<div class="tag-row">' + typeChips(r.types) + sell + bulkPill(r) + '</div>';
}

/* Comments: list + composer. Same ids everywhere (commentsBox, newComment, qAddCommentBtn)
   so qFmt / qCommentSync / sendComment keep working. */
function commentListHTML(list) {
  if (!list || !list.length) return emptyHTML('No comments yet. Start the conversation below.', { sm: true, left: true });
  return '<div class="comment-list">' + list.map(c => '<div class="comment"><div class="comment-h"><b>' + esc(c.who) + '</b>' +
    (c.role ? '<span class="badge">' + esc(c.role) + '</span>' : '') + '<span class="comment-t">' + esc(c.when) + '</span></div>' +
    '<div class="comment-b">' + esc(c.text) + '</div></div>').join('') + '</div>';
}
function commentsBlockHTML(list, o) {
  o = o || {};
  const tb = (icon, label, kind) => '<button type="button" class="icon-btn ghost sm" title="' + label + '" aria-label="' + label + '"' +
    (kind ? ' onclick="qFmt(\'' + kind + '\')"' : '') + '>' + ic(icon, 15) + '</button>';
  const body = '<div id="commentsBox">' + commentListHTML(list) + '</div>' +
    '<div class="composer"><div class="composer-tb" role="toolbar" aria-label="Formatting">' +
    tb('bold', 'Bold', 'b') + tb('italic', 'Italic', 'i') + tb('list', 'Bullet list', 'ul') + tb('olist', 'Numbered list', 'ol') +
    '<span class="composer-sep" aria-hidden="true"></span>' + tb('eraser', 'Clear formatting', 'clear') +
    '<span class="composer-sep" aria-hidden="true"></span>' + tb('paperclip', 'Attach file') + '</div>' +
    '<textarea id="newComment" rows="4" aria-label="Comment" placeholder="Write a comment or type @ to tag someone" oninput="qCommentSync()"></textarea></div>' +
    '<div class="composer-foot"><button type="button" id="qAddCommentBtn" class="btn btn-primary" disabled onclick="sendComment()">Add comment</button></div>';
  return block('Comments', 'msg', body, { cls: o.cls, id: o.id });
}
