/* Design-system dropdown enhancer for all .select and .fb-sel controls */
(function () {
  let activePop = null, activeSel = null, activeWrap = null;

  function copyLayoutClasses(sel, wrap) {
    ['fe-type', 'hier-select'].forEach(c => { if (sel.classList.contains(c)) wrap.classList.add(c); });
    if (sel.classList.contains('fb-sel')) wrap.classList.add('dsel-fb');
    if (sel.closest('.reg-foot')) wrap.classList.add('dsel-auto');
    if (sel.style.cssText) {
      const m = sel.style.cssText.match(/(?:max-width|width|margin[^;]*):[^;]+/gi);
      if (m) wrap.style.cssText += ';' + m.join(';');
    }
  }

  function closeDSelect() {
    if (activePop) { activePop.remove(); activePop = null; }
    if (activeWrap) {
      activeWrap.classList.remove('open');
      const btn = activeWrap.querySelector('.dsel-btn');
      if (btn) btn.setAttribute('aria-expanded', 'false');
      activeWrap = null;
    }
    activeSel = null;
  }

  function positionPop(pop, btn) {
    const r = btn.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight;
    const isAuto = activeWrap && activeWrap.classList.contains('dsel-auto');
    const popW = isAuto ? Math.max(r.width, 110) : Math.min(Math.max(r.width, 200), vw - 24);
    pop.style.width = popW + 'px';
    pop.style.minWidth = popW + 'px';
    pop.style.maxWidth = Math.min(vw - 24, Math.max(popW, r.width)) + 'px';
    pop.style.left = Math.max(12, Math.min(r.left, vw - popW - 12)) + 'px';
    const spaceBelow = vh - r.bottom - 12;
    const spaceAbove = r.top - 12;
    const popH = Math.min(pop.scrollHeight || 280, 320);
    if (spaceBelow >= Math.min(popH, 160) || spaceBelow >= spaceAbove) {
      pop.style.top = (r.bottom + 4) + 'px';
      pop.style.bottom = 'auto';
      pop.style.maxHeight = Math.max(140, Math.min(310, spaceBelow)) + 'px';
    } else {
      pop.style.top = 'auto';
      pop.style.bottom = (vh - r.top + 4) + 'px';
      pop.style.maxHeight = Math.max(140, Math.min(310, spaceAbove)) + 'px';
    }
  }

  function openDSelect(sel, wrap, btn) {
    if (sel.disabled) return;
    if (activeSel === sel) { closeDSelect(); return; }
    if (typeof closeFbPops === 'function') closeFbPops();
    closeDSelect();

    activeSel = sel; activeWrap = wrap;
    wrap.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');

    const pop = document.createElement('div');
    pop.className = 'dsel-pop';
    pop.setAttribute('role', 'listbox');

    const opts = Array.from(sel.options).filter(o => !o.hidden && o.value !== '');
    const searchable = !wrap.classList.contains('dsel-auto') && opts.length >= 6;
    let searchHTML = '';
    if (searchable) {
      searchHTML = '<div class="dsel-search"><span class="dsel-sic">' + ic('search', 15) + '</span><input type="text" class="dsel-sinput" placeholder="Search…" aria-label="Search options"></div>';
    }

    const list = document.createElement('div');
    list.className = 'dsel-list';
    let hlIdx = 0;

    function applyHl() {
      const items = list.querySelectorAll('.dsel-opt');
      items.forEach((el, idx) => el.classList.toggle('hl', idx === hlIdx));
      if (items[hlIdx]) items[hlIdx].scrollIntoView({ block: 'nearest' });
    }

    function pickOption(val) {
      if (sel.value !== val) {
        sel.value = val;
        syncSelect(sel);
        closeDSelect();
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      } else {
        closeDSelect();
      }
      btn.focus();
    }

    function renderOpts(q) {
      const term = (q || '').trim().toLowerCase();
      const filtered = opts.filter(o => !term || o.textContent.toLowerCase().includes(term));
      if (!filtered.length) {
        list.innerHTML = '<div class="dsel-empty">No matches</div>';
        return;
      }
      const selIdx = filtered.findIndex(o => o.value === sel.value);
      hlIdx = selIdx >= 0 ? selIdx : 0;
      list.innerHTML = filtered.map((o, idx) => {
        const isSel = o.value === sel.value;
        const isPh = o.value === '';
        return '<button type="button" class="dsel-opt' + (isSel ? ' sel' : '') + (idx === hlIdx ? ' hl' : '') + (isPh ? ' is-ph' : '') + '" role="option" aria-selected="' + isSel + '" data-val="' + esc(o.value) + '">' +
          '<span>' + esc(o.textContent) + '</span>' + (isSel ? ic('check', 14) : '') + '</button>';
      }).join('');
      list.querySelectorAll('.dsel-opt').forEach((item, idx) => {
        item.onmouseenter = () => { hlIdx = idx; applyHl(); };
        item.onclick = (e) => { e.stopPropagation(); pickOption(item.dataset.val); };
      });
    }

    if (searchHTML) pop.innerHTML = searchHTML;
    pop.appendChild(list);
    renderOpts('');
    document.body.appendChild(pop);
    activePop = pop;
    positionPop(pop, btn);

    const activeItem = list.querySelector('.dsel-opt.sel');
    if (activeItem) activeItem.scrollIntoView({ block: 'nearest' });

    pop.onkeydown = (e) => {
      const items = list.querySelectorAll('.dsel-opt');
      if (!items.length) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); hlIdx = (hlIdx + 1) % items.length; applyHl(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); hlIdx = (hlIdx - 1 + items.length) % items.length; applyHl(); }
      else if (e.key === 'Enter' && items[hlIdx]) { e.preventDefault(); pickOption(items[hlIdx].dataset.val); }
    };

    if (searchable) {
      const si = pop.querySelector('.dsel-sinput');
      if (si) {
        si.onclick = e => e.stopPropagation();
        si.oninput = () => { renderOpts(si.value); positionPop(pop, btn); };
        setTimeout(() => si.focus(), 0);
      }
    } else {
      const firstOpt = list.querySelector('.dsel-opt.hl') || list.querySelector('.dsel-opt');
      if (firstOpt) setTimeout(() => firstOpt.focus(), 0);
    }
  }

  function syncSelect(sel) {
    if (!sel || !sel._dselWrap) return;
    const wrap = sel._dselWrap;
    const btn = wrap.querySelector('.dsel-btn');
    const txt = wrap.querySelector('.dsel-txt');
    const opt = sel.options[sel.selectedIndex] || sel.options[0];
    const label = opt ? opt.textContent : '';
    const isPh = !opt || opt.value === '';
    txt.textContent = label;
    txt.classList.toggle('is-ph', isPh);
    btn.disabled = !!sel.disabled;
    wrap.classList.toggle('is-disabled', !!sel.disabled);
    const lbl = sel.getAttribute('aria-label');
    if (lbl) btn.setAttribute('aria-label', lbl);
  }

  function enhanceSelect(sel) {
    if (!sel || sel._dselWrap || sel.closest('.dsel')) return;
    const wrap = document.createElement('div');
    wrap.className = 'dsel';
    copyLayoutClasses(sel, wrap);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dsel-btn';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span class="dsel-txt"></span><span class="dsel-chev" aria-hidden="true">' + ic('chev', 15) + '</span>';

    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(sel);
    wrap.appendChild(btn);

    sel.classList.add('dsel-native');
    sel.tabIndex = -1;
    sel.setAttribute('aria-hidden', 'true');
    sel._dselWrap = wrap;

    btn.onclick = (e) => {
      e.stopPropagation();
      openDSelect(sel, wrap, btn);
    };
    btn.onkeydown = (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openDSelect(sel, wrap, btn);
      }
    };

    const attrObs = new MutationObserver(() => syncSelect(sel));
    attrObs.observe(sel, { attributes: true, attributeFilter: ['disabled'] });
    sel.addEventListener('change', () => syncSelect(sel));

    syncSelect(sel);
  }

  function initSelects(root) {
    const scope = root || document;
    scope.querySelectorAll('select.select, select.fb-sel').forEach(enhanceSelect);
  }

  document.addEventListener('click', (e) => {
    if (activePop && !activePop.contains(e.target) && (!activeWrap || !activeWrap.contains(e.target))) {
      closeDSelect();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activePop) {
      e.stopImmediatePropagation();
      const prevBtn = activeWrap && activeWrap.querySelector('.dsel-btn');
      closeDSelect();
      if (prevBtn) prevBtn.focus();
    }
  }, true);
  window.addEventListener('resize', () => { if (activePop) closeDSelect(); });
  document.addEventListener('scroll', (e) => {
    if (activePop && e.target !== activePop && !activePop.contains(e.target)) closeDSelect();
  }, true);

  const domObs = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.addedNodes && m.addedNodes.length) {
        initSelects(m.target);
      }
    }
  });
  ['view', 'modalContent', 'modalContent2'].forEach(id => {
    const el = document.getElementById(id);
    if (el) domObs.observe(el, { childList: true, subtree: true });
  });

  window.initSelects = initSelects;
  window.syncSelect = syncSelect;
  window.closeDSelect = closeDSelect;
})();
