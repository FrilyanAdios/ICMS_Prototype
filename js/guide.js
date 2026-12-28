/* Interactive Guide page — How ICMS works */
let guideStep = 1;
let guideLastRole = null;
const guideOpen = new Set();
const guideSubOpen = new Set(['s2-bulk', 's2-nonbulk', 's2-approval']);
const guideReviewOpen = new Set();
const GUIDE_S2_SUBS = ['s2-bulk', 's2-nonbulk', 's2-approval'];

function guideStateKey() {
  return 'icms.guide.v2.' + (typeof ROLE !== 'undefined' ? ROLE : 'default');
}

function guideLoadState() {
  const def = { completed: false, unlocked: 1, viewed: [] };
  try {
    const raw = localStorage.getItem(guideStateKey());
    if (!raw) return def;
    const parsed = JSON.parse(raw);
    return {
      completed: !!parsed.completed,
      unlocked: Math.min(GUIDE_STEPS.length, Math.max(1, parseInt(parsed.unlocked, 10) || 1)),
      viewed: Array.isArray(parsed.viewed) ? parsed.viewed : []
    };
  } catch (e) {
    return def;
  }
}

function guideSaveState(st) {
  try {
    localStorage.setItem(guideStateKey(), JSON.stringify(st));
  } catch (e) { }
}

function guideIsReviewerRole(role) {
  return role === 'approver' || role === 'admin' || role === 'superadmin';
}

function guideSyncRole() {
  const curRole = typeof ROLE !== 'undefined' ? ROLE : 'requestor';
  const st = guideLoadState();
  if (guideLastRole !== curRole) {
    guideLastRole = curRole;
    guideOpen.clear();
    guideStep = st.completed ? 1 : st.unlocked;
  } else if (!st.completed && guideStep > st.unlocked) {
    guideStep = st.unlocked;
  }
  return st;
}

function guideTaskHasVideo(task) {
  return !!(task && (task.videoSrc || task.id === 's2-type'));
}

function guideStepProgress(n, st) {
  const step = GUIDE_STEPS.find(s => s.n === n);
  if (!step) return { done: 0, total: 0 };
  const total = step.tasks.length;
  const done = step.tasks.filter(t => st.completed || st.viewed.includes(t.id)).length;
  return { done, total };
}

function guideIsStepDone(n, st) {
  const p = guideStepProgress(n, st);
  return p.total > 0 && p.done >= p.total;
}

function guideBadge(fam, text, dot) {
  return '<span class="badge b-' + fam + (dot ? '' : ' no-dot') + '">' + (dot ? '<span class="d"></span>' : '') + esc(text) + '</span>';
}

function guideList(items) {
  return '<ol class="guide-ol">' + items.map((t, i) => '<li><span class="guide-num">' + (i + 1) + '</span><div class="guide-li-txt">' + t + '</div></li>').join('') + '</ol>';
}

function guideCallout(html) {
  return '<div class="guide-callout">' + ic('bulb', 16) + '<div>' + html + '</div></div>';
}

function guideActionBtn(page, label, iconName, taskId) {
  if (typeof canAccessPage === 'function' && !canAccessPage(page)) return '';
  return '<button type="button" class="btn btn-sm btn-primary" onclick="guideExplore(\'' + esc(page) + '\',\'' + esc(taskId || '') + '\')">' +
    ic(iconName || 'aright', 14) + '<span>' + esc(label) + '</span>' +
    '</button>';
}

let guideReturnStep = null;
let guideTourStops = [];
let guideTourIdx = 0;

let guideActiveStop = null;
let guideTourTimers = [];
let guideTourTarget = null;
let guideTourExtra = null;
let guideTourRaf = null;
let guideTourRO = null;

function guideTourAddTimer(fn, ms, isInterval) {
  const id = isInterval ? setInterval(fn, ms) : setTimeout(fn, ms);
  guideTourTimers.push({ id, isInterval: !!isInterval });
  return id;
}

function guideStopSim() {
  if (guideTourRaf) {
    cancelAnimationFrame(guideTourRaf);
    guideTourRaf = null;
  }
  if (guideTourRO) {
    try { guideTourRO.disconnect(); } catch (e) { }
    guideTourRO = null;
  }
  guideTourTimers.forEach(t => (t.isInterval ? clearInterval(t.id) : clearTimeout(t.id)));
  guideTourTimers = [];
  document.querySelectorAll('.guide-sim-hl').forEach(el => el.classList.remove('guide-sim-hl'));
  if (typeof closeDSelect === 'function') {
    try { closeDSelect(); } catch (e) { }
  }
  if (guideActiveStop && typeof guideActiveStop.onLeave === 'function') {
    try { guideActiveStop.onLeave(); } catch (e) { }
  }
}

function guideSimDropdown(getBlk, pickIndex, afterPick) {
  const blk = typeof getBlk === 'function' ? getBlk() : document.querySelector(getBlk);
  if (!blk) return;
  const btn = blk.querySelector('.dsel-btn');
  if (!btn) return;
  btn.classList.add('guide-sim-hl');
  guideTourAddTimer(() => {
    const bNow = typeof getBlk === 'function' ? getBlk() : document.querySelector(getBlk);
    const btnNow = bNow && bNow.querySelector('.dsel-btn');
    if (!btnNow) return;
    btnNow.click();
    guideTourAddTimer(() => {
      const dpop = document.querySelector('.dsel-pop');
      if (!dpop) return;
      guidePositionSpotAndPop(bNow, dpop);
      const opts = [...dpop.querySelectorAll('.dsel-opt')];
      if (!opts.length) return;
      let step = 0;
      const totalSteps = Math.min(opts.length, 3);
      const hlNext = () => {
        opts.forEach(o => o.classList.remove('hl', 'guide-sim-hl'));
        const cur = opts[step % opts.length];
        if (cur) {
          cur.classList.add('hl', 'guide-sim-hl');
          cur.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
        step++;
        if (step <= totalSteps) {
          guideTourAddTimer(hlNext, 1100);
        } else {
          const targetOpt = opts[Math.min(pickIndex || 0, opts.length - 1)];
          if (targetOpt) {
            opts.forEach(o => o.classList.remove('hl', 'guide-sim-hl'));
            targetOpt.classList.add('hl', 'guide-sim-hl');
            guideTourAddTimer(() => {
              targetOpt.click();
              guideTourAddTimer(() => {
                const bAfter = typeof getBlk === 'function' ? getBlk() : document.querySelector(getBlk);
                if (bAfter) {
                  const btnAfter = bAfter.querySelector('.dsel-btn');
                  if (btnAfter) btnAfter.classList.add('guide-sim-hl');
                  guidePositionSpotAndPop(bAfter);
                }
                if (typeof afterPick === 'function') afterPick();
              }, 200);
            }, 850);
          }
        }
      };
      hlNext();
    }, 120);
  }, 900);
}

function guideSimRefPane(onDone) {
  const pane = document.getElementById('lineRefPane');
  if (!pane || !document.body.classList.contains('is-guide-tour')) {
    if (typeof onDone === 'function') onDone();
    return;
  }

  const clearRefHl = () => {
    pane.querySelectorAll('.guide-sim-hl').forEach(el => el.classList.remove('guide-sim-hl'));
  };

  const searchInp = pane.querySelector('.ref-search-row input');
  const firstRowCell = pane.querySelector('#sideRefTableBox tbody tr:not(.ref-grp-row) td');
  const sampleRaw = firstRowCell ? (firstRowCell.textContent || '').trim().split(/\s+/)[0] : '';
  const sample = (sampleRaw && sampleRaw.length >= 2) ? sampleRaw.slice(0, 6) : 'FG';

  const stepRowsAndBtns = () => {
    if (!document.body.classList.contains('is-guide-tour') || !document.getElementById('lineRefPane')) return;
    const rows = [...pane.querySelectorAll('#sideRefTableBox tbody tr:not(.ref-grp-row)')].slice(0, 3);
    let rIdx = 0;
    const nextRow = () => {
      if (!document.body.classList.contains('is-guide-tour') || !document.getElementById('lineRefPane')) return;
      clearRefHl();
      if (rIdx < rows.length) {
        rows[rIdx].classList.add('guide-sim-hl');
        rows[rIdx].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        rIdx++;
        guideTourAddTimer(nextRow, 750);
      } else {
        const expBtn = document.getElementById('refExpandBtn');
        const togBtn = document.getElementById('refToggleFormBtn');
        const finishCtrls = () => {
          clearRefHl();
          if (togBtn) {
            togBtn.classList.add('guide-sim-hl');
            guideTourAddTimer(() => {
              clearRefHl();
              if (typeof onDone === 'function') onDone();
            }, 850);
          } else if (typeof onDone === 'function') {
            onDone();
          }
        };
        if (expBtn) {
          expBtn.classList.add('guide-sim-hl');
          guideTourAddTimer(() => {
            if (!document.body.classList.contains('is-guide-tour') || !document.getElementById('lineRefPane')) return;
            expBtn.click();
            guideTourAddTimer(() => {
              if (!document.body.classList.contains('is-guide-tour') || !document.getElementById('lineRefPane')) return;
              expBtn.click();
              guideTourAddTimer(finishCtrls, 600);
            }, 1250);
          }, 650);
        } else {
          finishCtrls();
        }
      }
    };
    nextRow();
  };

  if (searchInp && searchInp.offsetParent !== null) {
    searchInp.closest('.fb-search')?.classList.add('guide-sim-hl');
    let ch = 0;
    const typeChar = () => {
      if (!document.body.classList.contains('is-guide-tour') || !document.getElementById('lineRefPane')) return;
      ch++;
      if (ch <= sample.length) {
        searchInp.value = sample.slice(0, ch);
        searchInp.dispatchEvent(new Event('input', { bubbles: true }));
        guideTourAddTimer(typeChar, 180);
      } else {
        guideTourAddTimer(() => {
          if (!document.body.classList.contains('is-guide-tour') || !document.getElementById('lineRefPane')) return;
          searchInp.value = '';
          searchInp.dispatchEvent(new Event('input', { bubbles: true }));
          clearRefHl();
          guideTourAddTimer(stepRowsAndBtns, 450);
        }, 900);
      }
    };
    guideTourAddTimer(typeChar, 550);
  } else {
    guideTourAddTimer(stepRowsAndBtns, 550);
  }
}

function guideSimModalSectionsOnce(paneSel) {
  const pane = document.querySelector(paneSel);
  if (!pane) return;
  const secs = [...pane.querySelectorAll('.fsec')].filter(s => s.getBoundingClientRect().height > 0);
  if (!secs.length) return;
  let idx = 0;

  const openFirstRef = () => {
    if (!document.body.classList.contains('is-guide-tour')) return;
    secs.forEach(s => s.classList.remove('guide-sim-hl'));
    pane.scrollTo({ top: 0, behavior: 'smooth' });
    guideTourAddTimer(() => {
      if (!document.body.classList.contains('is-guide-tour')) return;
      const refBtn = pane.querySelector('.inline-ref-btn');
      if (!refBtn || refBtn.offsetParent === null) return;
      refBtn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      refBtn.classList.add('guide-sim-hl');
      guideTourAddTimer(() => {
        if (!document.body.classList.contains('is-guide-tour')) return;
        refBtn.click();
        guideTourAddTimer(() => {
          if (!document.body.classList.contains('is-guide-tour')) return;
          guideSimRefPane(() => {
            if (!document.body.classList.contains('is-guide-tour')) return;
            const togBtn = document.getElementById('refToggleFormBtn');
            if (togBtn) togBtn.classList.add('guide-sim-hl');
          });
        }, 550);
      }, 750);
    }, 650);
  };

  const stepSec = () => {
    if (!document.body.classList.contains('is-guide-tour')) return;
    secs.forEach(s => s.classList.remove('guide-sim-hl'));
    const cur = secs[idx];
    if (!cur) {
      openFirstRef();
      return;
    }
    cur.classList.add('guide-sim-hl');
    cur.scrollIntoView({ block: 'center', behavior: 'smooth' });
    idx++;
    guideTourAddTimer(stepSec, 950);
  };

  stepSec();
}

function guideFindBlock(keyword) {
  const kw = String(keyword || '').toLowerCase();
  const blocks = [...document.querySelectorAll('#view .block')];
  return blocks.find(b => {
    const t = b.querySelector('.block-t');
    return t && t.textContent.toLowerCase().includes(kw);
  }) || null;
}

function guideEnsureSiteAndType() {
  if (typeof reqSite !== 'undefined' && !reqSite && typeof setSite === 'function' && typeof SITES !== 'undefined' && SITES.length) {
    setSite(SITES[0].id);
  }
  if (typeof reqTypes !== 'undefined' && !reqTypes.length && typeof setType === 'function' && typeof reqTypeOptions === 'function') {
    const opts = reqTypeOptions();
    if (opts.length) setType(opts[0]);
  }
}

function guideSimPulseSeq(selector, intervalMs) {
  const run = () => {
    const els = [...document.querySelectorAll(selector)].filter(el => el.getBoundingClientRect().width > 0);
    if (!els.length) return;
    let i = 0;
    const step = () => {
      document.querySelectorAll('.guide-sim-hl').forEach(el => el.classList.remove('guide-sim-hl'));
      els[i % els.length].classList.add('guide-sim-hl');
      i++;
    };
    step();
    if (els.length > 1) guideTourAddTimer(step, intervalMs || 1700, true);
  };
  run();
}

function guideSimSwitchTabs(selector, intervalMs) {
  const tabs = [...document.querySelectorAll(selector)].filter(el => el.getBoundingClientRect().width > 0);
  if (tabs.length < 2) return null;
  let i = 0;
  const step = () => {
    tabs.forEach(t => t.classList.remove('guide-sim-tab'));
    tabs[i % tabs.length].classList.add('guide-sim-tab');
    i++;
  };
  step();
  guideTourAddTimer(step, intervalMs || 2000, true);
  return () => {
    tabs.forEach(t => t.classList.remove('guide-sim-tab'));
  };
}

function guideSimFilterCats(popId) {
  let i = 1;
  const step = () => {
    const pop = document.getElementById(popId);
    if (!pop || !pop.classList.contains('open')) return;
    const cats = [...pop.querySelectorAll('.fp-cat')];
    if (!cats.length) return;
    cats[i % cats.length].click();
    i++;
  };
  guideTourAddTimer(step, 2000, true);
}

function guidePickSampleQuery(fallback) {
  const cells = [...document.querySelectorAll('#view tbody tr:nth-child(2) td, #view tbody tr:first-child td')];
  for (const td of cells) {
    const txt = (td.textContent || '').trim().split(/\s+/)[0];
    if (txt && txt.length >= 4 && txt !== '—') return txt.slice(0, 10);
  }
  return fallback;
}

function guideSimSearch(inputSel, fallbackText, forceFallback) {
  const inp = document.querySelector(inputSel);
  if (!inp) return null;
  const sampleText = forceFallback ? fallbackText : guidePickSampleQuery(fallbackText);
  const orig = inp.value;
  let idx = 0;
  const typeNext = () => {
    idx++;
    if (idx <= sampleText.length) {
      inp.value = sampleText.slice(0, idx);
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    } else if (idx > sampleText.length + 10) {
      idx = 0;
      inp.value = '';
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };
  guideTourAddTimer(typeNext, 280, true);
  return () => {
    if (inp.value !== orig) {
      inp.value = orig;
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };
}

function guidePositionSpotAndPop(target, extraEl) {
  const spotBox = document.getElementById('guideTourSpotBox');
  const pop = document.getElementById('guideTourPop');
  if (!spotBox || !pop || !target || !target.isConnected) return;

  guideTourTarget = target;
  guideTourExtra = extraEl || null;

  const rect = target.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return;

  let sLeft = rect.left, sTop = rect.top, sRight = rect.right, sBottom = rect.bottom;
  if (extraEl && extraEl.isConnected) {
    const pr = extraEl.getBoundingClientRect();
    if (pr.width > 0 && pr.height > 0) {
      sLeft = Math.min(sLeft, pr.left);
      sTop = Math.min(sTop, pr.top);
      sRight = Math.max(sRight, pr.right);
      sBottom = Math.max(sBottom, pr.bottom);
    }
  }

  const padSpot = 6;
  const x = Math.max(4, Math.round(sLeft - padSpot));
  const y = Math.max(4, Math.round(sTop - padSpot));
  const w = Math.min(window.innerWidth - 8, Math.round((sRight - sLeft) + padSpot * 2));
  const h = Math.min(window.innerHeight - 8, Math.round((sBottom - sTop) + padSpot * 2));

  spotBox.style.left = x + 'px';
  spotBox.style.top = y + 'px';
  spotBox.style.width = w + 'px';
  spotBox.style.height = h + 'px';

  const pw = pop.offsetWidth || 324;
  const ph = pop.offsetHeight || 170;
  const gap = 14;
  const sideSafe = 16;
  const topSafe = 16;
  const bottomSafe = 78;
  const maxBottom = window.innerHeight - bottomSafe;
  const sr = { left: x, top: y, right: x + w, bottom: y + h, width: w, height: h };
  let top = 0, left = 0, pos = 'top';

  if (sr.bottom + gap + ph <= maxBottom) {
    top = sr.bottom + gap;
    left = Math.max(sideSafe, Math.min(window.innerWidth - pw - sideSafe, sr.left + sr.width / 2 - pw / 2));
    pos = 'top';
  } else if (sr.top - gap - ph >= topSafe) {
    top = sr.top - gap - ph;
    left = Math.max(sideSafe, Math.min(window.innerWidth - pw - sideSafe, sr.left + sr.width / 2 - pw / 2));
    pos = 'bottom';
  } else if (sr.right + gap + pw <= window.innerWidth - sideSafe) {
    top = Math.max(topSafe, Math.min(maxBottom - ph, sr.top + 16));
    left = sr.right + gap;
    pos = 'left';
  } else if (sr.left - gap - pw >= sideSafe) {
    top = Math.max(topSafe, Math.min(maxBottom - ph, sr.top + 16));
    left = sr.left - gap - pw;
    pos = 'right';
  } else {
    pos = 'none';
    const roomRight = window.innerWidth - sr.right - sideSafe;
    const roomLeft = sr.left - sideSafe;
    const roomTop = sr.top - topSafe;
    if (roomLeft >= pw * 0.55) {
      left = sideSafe;
      top = Math.max(topSafe, Math.min(maxBottom - ph, sr.top + 72));
    } else if (roomTop >= ph * 0.6) {
      top = topSafe;
      left = sideSafe;
    } else if (roomRight >= pw * 0.6) {
      left = window.innerWidth - pw - sideSafe;
      top = Math.max(topSafe, maxBottom - ph);
    } else {
      top = Math.max(topSafe, maxBottom - ph);
      left = sideSafe;
    }
  }

  pop.style.top = Math.round(top) + 'px';
  pop.style.left = Math.round(left) + 'px';
  pop.dataset.pos = pos;
}

function guideRepositionActive() {
  if (!document.body.classList.contains('is-guide-tour') || !guideTourTarget) return;
  const extra = (guideTourExtra && guideTourExtra.isConnected && (guideTourExtra.classList.contains('dsel-pop') || guideTourExtra.classList.contains('row-menu') || guideTourExtra.classList.contains('open'))) ? guideTourExtra : null;
  guidePositionSpotAndPop(guideTourTarget, extra);
}

function guideFocusAndTrack(target, extraEl) {
  if (!target || !target.isConnected) return;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  guidePositionSpotAndPop(target, extraEl);
  if (guideTourRO) {
    try { guideTourRO.disconnect(); } catch (e) { }
    guideTourRO = null;
  }
  if (typeof ResizeObserver === 'function') {
    guideTourRO = new ResizeObserver(() => guideRepositionActive());
    guideTourRO.observe(target);
  }
  if (guideTourRaf) cancelAnimationFrame(guideTourRaf);
  const start = performance.now();
  const tick = (now) => {
    if (!document.body.classList.contains('is-guide-tour')) return;
    guideRepositionActive();
    if (now - start < 460) {
      guideTourRaf = requestAnimationFrame(tick);
    } else {
      guideTourRaf = null;
    }
  };
  guideTourRaf = requestAnimationFrame(tick);
}

const GUIDE_FEATURE_TOURS = {
  summary: [
    {
      sel: '.p3-sumtabs',
      simLabel: 'Switching views live',
      title: 'View Switcher',
      body: 'Switch between ICMS item codes, Business Central (BC) synced items, and ICMS ↔ BC comparison.',
      onEnter: function () { this._restore = guideSimSwitchTabs('.p3-sumtabs button, .p3-sumtabs [role="radio"]', 2000); },
      onLeave: function () { if (this._restore) { this._restore(); this._restore = null; } }
    },
    {
      sel: '#view .fb-search, #view input[type="search"]',
      simLabel: 'Typing sample code',
      title: 'Search Item Codes',
      body: 'Type an item code or keyword to filter the list live before raising a new request.',
      onEnter: function () { this._restore = guideSimSearch('#view .fb-search input, #view input[type="search"]', '10004'); },
      onLeave: function () { if (this._restore) { this._restore(); this._restore = null; } }
    },
    {
      sel: '#p3ShowBc',
      simLabel: 'Highlighting BC picker',
      title: 'BC Entity Selector',
      body: 'Choose which Business Central companies/entities you want to inspect.',
      onEnter: () => guideSimPulseSeq('#p3ShowBc', 900)
    },
    {
      sel: '#p3SumFilterBtn',
      popSel: '#p3SumFilterPop',
      softSpot: true,
      simLabel: 'Stepping through filter categories',
      title: 'Filter Items',
      body: 'Watch the filter categories cycle automatically (Type → Series Category → Site → Sellable → Requestor) — click Apply when ready.',
      onEnter: () => {
        const p = document.getElementById('p3SumFilterPop');
        if (p && !p.classList.contains('open') && typeof toggleP3SumFilter === 'function') toggleP3SumFilter();
        guideSimFilterCats('p3SumFilterPop');
      },
      onLeave: () => {
        const p = document.getElementById('p3SumFilterPop');
        if (p && p.classList.contains('open') && typeof toggleP3SumFilter === 'function') toggleP3SumFilter();
      }
    },
    {
      sel: '#tbRegister',
      softSpot: true,
      simLabel: 'Simulating Select to register',
      title: 'Select to Register',
      body: '1) Click Select to register → 2) Check the item rows you want → 3) Click Register (or Cancel to exit).',
      onEnter: () => {
        if (typeof p3SumCancelSelect === 'function' && typeof p3SumSelMode !== 'undefined' && p3SumSelMode) p3SumCancelSelect();
        const btn = document.getElementById('tbRegister');
        if (btn) btn.classList.add('guide-sim-hl');

        guideTourAddTimer(() => {
          if (!document.body.classList.contains('is-guide-tour')) return;
          if (btn) btn.classList.remove('guide-sim-hl');
          if (typeof p3SumStartSelect === 'function') p3SumStartSelect();
          const tbl = document.querySelector('#view .p3-sum-tbl, #view .reg-frame');
          if (tbl) guideFocusAndTrack(tbl);

          const cbs = [...document.querySelectorAll('#view .p3-sum-tbl tbody input[type="checkbox"]:not(:disabled)')].slice(0, 2);
          cbs.forEach((cb, idx) => {
            guideTourAddTimer(() => {
              if (!document.body.classList.contains('is-guide-tour')) return;
              cb.classList.add('guide-sim-hl');
              if (!cb.checked) cb.click();
            }, 550 + idx * 750);
          });

          guideTourAddTimer(() => {
            if (!document.body.classList.contains('is-guide-tour')) return;
            document.querySelectorAll('.guide-sim-hl').forEach(el => el.classList.remove('guide-sim-hl'));
            const bar = document.querySelector('#p3SumSelBar .qsel-bar') || document.getElementById('p3SumSelBar');
            if (bar && bar.getBoundingClientRect().height > 0) {
              guideFocusAndTrack(bar);
              const cancelBtn = document.getElementById('p3CancelSel');
              const regBtn = document.getElementById('p3TakeGo');
              if (cancelBtn) cancelBtn.classList.add('guide-sim-hl');
              if (regBtn) guideTourAddTimer(() => {
                if (!document.body.classList.contains('is-guide-tour')) return;
                regBtn.classList.add('guide-sim-hl');
              }, 700);
            }
          }, 2200);
        }, 1000);
      },
      onLeave: () => {
        if (typeof p3SumCancelSelect === 'function' && typeof p3SumSelMode !== 'undefined' && p3SumSelMode) p3SumCancelSelect();
      }
    },
    {
      sel: '#view .reg-frame, #view table',
      softSpot: true,
      simLabel: 'Previewing item details',
      title: 'Item Code Table',
      body: 'Each row is interactive — clicking an item code opens its full details modal.',
      onEnter: () => {
        const rows = [...document.querySelectorAll('#view tbody tr[data-p3viewrow], #view tbody tr')];
        if (!rows.length) return;
        let idx = 0;
        const pickIdx = Math.min(1, rows.length - 1);
        const stepRow = () => {
          if (!document.body.classList.contains('is-guide-tour')) return;
          rows.forEach(r => r.classList.remove('guide-sim-hl'));
          const cur = rows[idx];
          if (!cur) return;
          cur.classList.add('guide-sim-hl');
          if (idx < pickIdx) {
            idx++;
            guideTourAddTimer(stepRow, 950);
          } else {
            guideTourAddTimer(() => {
              if (!document.body.classList.contains('is-guide-tour')) return;
              rows.forEach(r => r.classList.remove('guide-sim-hl'));
              const code = (cur.dataset && (cur.dataset.p3viewrow || cur.dataset.p3sumrow))
                || (cur.querySelector('td') && cur.querySelector('td').textContent.trim());
              if (code && typeof p3OpenItemDetails === 'function') {
                p3OpenItemDetails(code);
              } else {
                cur.click();
              }
              requestAnimationFrame(() => {
                if (!document.body.classList.contains('is-guide-tour')) return;
                const modal = document.querySelector('#overlay.open .modal, #overlay .modal');
                if (modal && modal.getBoundingClientRect().height > 0) {
                  guideFocusAndTrack(modal);
                }
              });
            }, 950);
          }
        };
        stepRow();
      },
      onLeave: () => {
        if (typeof closeModal === 'function') closeModal();
      }
    },
    {
      sel: '#view .reg-foot',
      simLabel: 'Highlighting page controls',
      title: 'Pagination & Total',
      body: 'Change rows per page, jump between pages, or type a page number directly.',
      onEnter: () => guideSimPulseSeq('#view .reg-foot select, #view .reg-foot button, #view .reg-foot input', 1400)
    }
  ],
  new: [
    {
      sel: '#view .np-grid .block:nth-child(1)',
      always: true,
      softSpot: true,
      simLabel: 'Opening Site dropdown',
      title: '1. Choose Site (Mandatory)',
      bodyHtml: 'Pick the requesting <b>Site</b> first. This unlocks Request Type and determines the approval, Editor, and BC PIC flow.',
      onEnter: () => {
        guideSimDropdown('#view .np-grid .block:nth-child(1)', 0);
      }
    },
    {
      sel: '#view .np-grid .block:nth-child(2)',
      always: true,
      softSpot: true,
      simLabel: 'Animating Request Type dropdown',
      title: '2. Request Type (Mandatory)',
      viz: '<div class="gtv"><div class="gtv-pill-bar gtv-pill-bar--2"><span class="gtv-pill-bg"></span><span>1-series (Auto / Bulk)</span><span>2-series (Approval)</span></div><div class="gtv-rows"><i class="gtv-r1 hit"></i><i class="gtv-r2"></i></div></div>',
      bodyHtml: 'Choose <b>1-series</b> (auto-approved or Bulk) or <b>2-series</b> (requires PM &amp; Admin approval). Selecting one reveals Bulk Request, Header, and Item Lines below.',
      onEnter: () => {
        if (typeof reqSite !== 'undefined' && !reqSite && typeof setSite === 'function' && typeof SITES !== 'undefined' && SITES.length) {
          setSite(SITES[0].id);
        }
        guideSimDropdown('#view .np-grid .block:nth-child(2)', 0);
      }
    },
    {
      resolveTarget: () => guideFindBlock('Bulk request'),
      always: true,
      simLabel: 'Highlighting Bulk request',
      title: '3. Bulk Request (1-series Option)',
      bodyHtml: 'Turn ON <b>Bulk request</b> only to reserve up to 100 codes without item details yet. If ON, mandatory fields are: <b>Offline approval screenshot <span class="req">*</span></b>, <b>Editor PIC</b>, and <b>Reserve a range</b>.',
      onEnter: () => {
        guideEnsureSiteAndType();
        if (typeof reqBulk !== 'undefined' && reqBulk && typeof setBulk === 'function') setBulk(false);
        const blk = guideFindBlock('Bulk request');
        if (blk) {
          const sw = blk.querySelector('.switch');
          if (sw) sw.classList.add('guide-sim-hl');
          guideFocusAndTrack(blk);
        }
      }
    },
    {
      resolveTarget: () => guideFindBlock('Sellable classification'),
      always: true,
      simLabel: 'Highlighting Sellable classification',
      title: '4. Sellable Classification',
      bodyHtml: 'Choose <b>Non-sellable</b> (Raw materials) or <b>Sellable</b> (Options, Accessories, Spareparts). This decides which site Editor handles the item after code generation.',
      onEnter: () => {
        guideEnsureSiteAndType();
        if (typeof reqBulk !== 'undefined' && reqBulk && typeof setBulk === 'function') setBulk(false);
        const blk = guideFindBlock('Sellable classification');
        if (blk) {
          const selEl = blk.querySelector('select');
          if (selEl) selEl.classList.add('guide-sim-hl');
          guideFocusAndTrack(blk);
        }
      }
    },
    {
      resolveTarget: () => guideFindBlock('Approval hierarchy') || guideFindBlock('Auto-approved'),
      always: true,
      simLabel: 'Highlighting Approval & Flow',
      title: '5. Approval Hierarchy & Flow',
      bodyHtml: 'Shows your approval chain. For <b>2-series</b>, selecting a <b>Site manager <span class="req">*</span></b> is mandatory. For <b>1-series</b>, it is auto-approved and routed to Editor &amp; BC PIC.',
      onEnter: () => {
        guideEnsureSiteAndType();
        const blk = guideFindBlock('Approval hierarchy') || guideFindBlock('Auto-approved');
        if (blk) guideFocusAndTrack(blk);
      }
    },
    {
      resolveTarget: () => guideFindBlock('Request header'),
      always: true,
      simLabel: 'Highlighting Request header',
      title: '6. Request Header (Mandatory Fields)',
      bodyHtml: '<b>Requestor name <span class="req">*</span></b> and <b>Email <span class="req">*</span></b> are auto-filled. For 2-series, <b>Due date <span class="req">*</span></b> is mandatory. <b>General remarks</b> is optional.',
      onEnter: () => {
        guideEnsureSiteAndType();
        const blk = guideFindBlock('Request header');
        if (blk) {
          const inp = blk.querySelector('textarea, input:not([disabled])');
          if (inp) inp.classList.add('guide-sim-hl');
          guideFocusAndTrack(blk);
        }
      }
    },
    {
      sel: '#addLineWrap',
      always: true,
      simLabel: 'Highlighting Add item line',
      title: '7. Add Item Line',
      bodyHtml: 'Click <b>Add 1-series line</b> to enter item specifications. At least <b>1 item line</b> is mandatory before you can Save as Draft or Submit Request.',
      onEnter: () => {
        guideEnsureSiteAndType();
        const wrap = document.getElementById('addLineWrap');
        const btn = wrap && wrap.querySelector('button');
        if (btn) btn.classList.add('guide-sim-hl');
        if (wrap) guideFocusAndTrack(wrap);
      }
    },
    {
      resolveTarget: () => document.querySelector('#overlay.open .modal') || document.getElementById('addLineWrap'),
      always: true,
      softSpot: true,
      simLabel: 'Selecting Series category & sections',
      title: '8. Series Category, Sections & See Reference',
      bodyHtml: 'Pick <b>Series category <span class="req">*</span></b> first to reveal all item sections. Fill mandatory fields (<span class="req"><b>*</b></span>), then click <b>See Reference</b> to search valid codes, use <b>Expand</b> (top-right) to widen the table, or <b>◀</b> (left handle) to hide/show the form.',
      onEnter: () => {
        guideEnsureSiteAndType();
        if (typeof openLineForm === 'function' && typeof reqTypes !== 'undefined' && reqTypes.length) {
          openLineForm(reqTypes[0], null);
        }
        guideTourAddTimer(() => {
          const modal = document.querySelector('#overlay.open .modal, #overlay .modal');
          if (!modal) return;
          guideFocusAndTrack(modal);
          const scSec = modal.querySelector('.fsec');
          if (scSec && modal.querySelector('#f_seriesCat')) {
            guideSimDropdown(() => document.querySelector('#lineFormModal .fsec'), 0, () => {
              const mNow = document.querySelector('#overlay.open .modal, #overlay .modal');
              if (mNow) guideFocusAndTrack(mNow);
              guideTourAddTimer(() => {
                guideSimModalSectionsOnce('#lineFormPane');
              }, 800);
            });
          } else {
            guideSimModalSectionsOnce('#lineFormPane');
          }
        }, 220);
      },
      onLeave: () => {
        if (typeof closeSideRef === 'function') closeSideRef();
        if (typeof closeModal2 === 'function') closeModal2();
        if (typeof closeModal === 'function') closeModal();
      }
    },
    {
      sel: '#newDraftBtn',
      always: true,
      simLabel: 'Highlighting Save as draft',
      title: '9. Save as Draft',
      bodyHtml: 'Once at least 1 item line is added, click <b>Save as draft</b> anytime to save your progress and continue later in <b>My Requests</b>.',
      onEnter: () => {
        guideEnsureSiteAndType();
        const btn = document.getElementById('newDraftBtn');
        if (btn) {
          btn.classList.add('guide-sim-hl');
          guideFocusAndTrack(btn);
        }
      }
    },
    {
      sel: '#newSubmitBtn',
      always: true,
      simLabel: 'Highlighting Submit request',
      title: '10. Submit Request',
      bodyHtml: 'When all mandatory fields (<span class="req"><b>*</b></span>) and item lines are complete, click <b>Submit request</b> to send it into the approval &amp; Item Code generation workflow.',
      onEnter: () => {
        guideEnsureSiteAndType();
        const btn = document.getElementById('newSubmitBtn');
        if (btn) {
          btn.classList.add('guide-sim-hl');
          guideFocusAndTrack(btn);
        }
      }
    }
  ],
  my: [
    {
      sel: '#view .reg-tools .fb-search',
      simLabel: 'Typing sample search',
      title: '1. Search My Requests',
      body: 'Find any of your requests live by request number, remarks, or item details.',
      onEnter: function () { this._restore = guideSimSearch('#view .reg-tools .fb-search input', 'REQ'); },
      onLeave: function () { if (this._restore) { this._restore(); this._restore = null; } }
    },
    {
      sel: '#myFilterBtn',
      popSel: '#myFilterPop',
      simLabel: 'Stepping through filter categories',
      title: '2. Filter Requests',
      body: 'Watch the filter categories cycle automatically — narrow down by Status, Type, Series Category, Bulk, Sellable, or Site.',
      onEnter: () => {
        const p = document.getElementById('myFilterPop');
        if (p && !p.classList.contains('open') && typeof toggleMyFilter === 'function') toggleMyFilter();
        guideSimFilterCats('myFilterPop');
      },
      onLeave: () => {
        const p = document.getElementById('myFilterPop');
        if (p && p.classList.contains('open') && typeof toggleMyFilter === 'function') toggleMyFilter();
      }
    },
    {
      sel: '#myTableWrap',
      softSpot: true,
      simLabel: 'Highlighting rows & opening detail',
      title: '3. My Requests Table & Detail',
      bodyHtml: 'Each row shows request no., date, site, type, item count, and status. Clicking any row opens its full <b>Request Detail</b> (Item details, Comments, Approval, Activity log).',
      onEnter: () => {
        const rows = [...document.querySelectorAll('#myTableWrap tbody tr')];
        if (!rows.length) return;
        let idx = 0;
        const pickIdx = Math.min(1, rows.length - 1);
        const stepRow = () => {
          if (!document.body.classList.contains('is-guide-tour')) return;
          rows.forEach(r => r.classList.remove('guide-sim-hl'));
          const cur = rows[idx];
          if (!cur) return;
          cur.classList.add('guide-sim-hl');
          if (idx < pickIdx) {
            idx++;
            guideTourAddTimer(stepRow, 950);
          } else {
            guideTourAddTimer(() => {
              if (!document.body.classList.contains('is-guide-tour')) return;
              cur.click();
              guideTourAddTimer(() => {
                if (!document.body.classList.contains('is-guide-tour')) return;
                const viewEl = document.getElementById('view');
                if (viewEl) guideFocusAndTrack(viewEl);
                const blocks = [...document.querySelectorAll('#view .block')].filter(b => b.getBoundingClientRect().height > 0);
                if (!blocks.length) return;
                let bIdx = 0;
                const stepBlock = () => {
                  if (!document.body.classList.contains('is-guide-tour')) return;
                  blocks.forEach(b => b.classList.remove('guide-sim-hl'));
                  if (bIdx < blocks.length) {
                    const b = blocks[bIdx];
                    b.classList.add('guide-sim-hl');
                    b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
                    bIdx++;
                    guideTourAddTimer(stepBlock, 1100);
                  } else {
                    const contentEl = document.querySelector('.content');
                    if (contentEl) contentEl.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                };
                stepBlock();
              }, 220);
            }, 950);
          }
        };
        stepRow();
      },
      onLeave: () => {
        const tb = document.querySelector('.topbar');
        if (tb) tb.classList.remove('is-detail');
        const pTitle = document.getElementById('pageTitle');
        if (pTitle) pTitle.textContent = 'My Requests';
        if (typeof renderMy === 'function') renderMy();
      }
    },
    {
      resolveTarget: () => document.querySelector('#myTableWrap tbody tr:first-child button[aria-haspopup="menu"]') || document.getElementById('myTableWrap'),
      softSpot: true,
      simLabel: 'Opening row actions menu',
      title: '4. Row Actions Menu',
      bodyHtml: 'Click the <b>Actions (⋮)</b> button on any row to <b>View request</b> (or <b>Edit draft</b>), <b>Clone request</b>, or <b>Delete draft</b>.',
      onEnter: () => {
        const btn = document.querySelector('#myTableWrap tbody tr:first-child button[aria-haspopup="menu"]');
        if (!btn) return;
        btn.classList.add('guide-sim-hl');
        guideTourAddTimer(() => {
          if (!document.body.classList.contains('is-guide-tour')) return;
          btn.click();
          guideTourAddTimer(() => {
            const menu = document.getElementById('myFloatMenu');
            if (!menu) return;
            guidePositionSpotAndPop(btn, menu);
            const items = [...menu.querySelectorAll('.row-menu-item')];
            if (!items.length) return;
            let idx = 0;
            const stepItem = () => {
              if (!document.body.classList.contains('is-guide-tour') || !document.getElementById('myFloatMenu')) return;
              items.forEach(it => it.classList.remove('guide-sim-hl'));
              items[idx].classList.add('guide-sim-hl');
              idx++;
              if (idx < items.length) {
                guideTourAddTimer(stepItem, 1100);
              } else {
                guideTourAddTimer(() => {
                  if (!document.body.classList.contains('is-guide-tour') || !document.getElementById('myFloatMenu')) return;
                  items.forEach(it => it.classList.remove('guide-sim-hl'));
                  items[0].classList.add('guide-sim-hl');
                }, 850);
              }
            };
            stepItem();
          }, 120);
        }, 750);
      },
      onLeave: () => {
        if (typeof closeMyMenu === 'function') closeMyMenu();
      }
    },
    {
      resolveTarget: () => document.getElementById('myFoot'),
      always: true,
      simLabel: 'Highlighting page controls',
      title: '5. Pagination',
      body: 'Navigate between pages or change rows per page when you have many requests.',
      onEnter: () => guideSimPulseSeq('#myFoot select, #myFoot button, #myFoot input', 1400)
    }
  ],
  pending: [
    {
      sel: '#view .reg-tools .fb-search',
      simLabel: 'Typing sample search',
      title: 'Search Queue',
      body: 'Quickly locate pending requests by request number, requestor name, or item.',
      onEnter: function () { this._restore = guideSimSearch('#view .reg-tools .fb-search input', 'REQ'); },
      onLeave: function () { if (this._restore) { this._restore(); this._restore = null; } }
    },
    {
      sel: '#qFilterBtn',
      popSel: '#qFilterPop',
      simLabel: 'Stepping through filter categories',
      title: 'Queue Filters',
      body: 'Watch the filter categories cycle automatically — filter by waiting duration, site, entity, or request type.',
      onEnter: () => {
        const p = document.getElementById('qFilterPop');
        if (p && !p.classList.contains('open') && typeof toggleQFilter === 'function') toggleQFilter();
        guideSimFilterCats('qFilterPop');
      },
      onLeave: () => {
        const p = document.getElementById('qFilterPop');
        if (p && p.classList.contains('open') && typeof toggleQFilter === 'function') toggleQFilter();
      }
    },
    {
      sel: '#queueWrap',
      simLabel: 'Highlighting queue rows',
      title: 'Request Queue Table',
      body: 'Lists requests waiting for your review, approval, or BC creation. Click any row to act.',
      onEnter: () => guideSimPulseSeq('#queueWrap tbody tr', 850)
    },
    {
      sel: '#queueFoot',
      simLabel: 'Highlighting page controls',
      title: 'Pagination',
      body: 'Move between pages of queued requests.',
      onEnter: () => guideSimPulseSeq('#queueFoot select, #queueFoot button, #queueFoot input', 750)
    }
  ],
  archive: [
    {
      sel: '#view .reg-tools .fb-search',
      simLabel: 'Typing sample search',
      title: 'Search Archive',
      body: 'Look up completed or archived requests by number or keyword.',
      onEnter: function () { this._restore = guideSimSearch('#view .reg-tools .fb-search input', 'REQ'); },
      onLeave: function () { if (this._restore) { this._restore(); this._restore = null; } }
    },
    {
      sel: '#aFilterBtn',
      popSel: '#aFilterPop',
      simLabel: 'Stepping through filter categories',
      title: 'Archive Filters',
      body: 'Watch the filter categories cycle automatically — filter archived records by date, site, or request type.',
      onEnter: () => {
        const p = document.getElementById('aFilterPop');
        if (p && !p.classList.contains('open') && typeof toggleAFilter === 'function') toggleAFilter();
        guideSimFilterCats('aFilterPop');
      },
      onLeave: () => {
        const p = document.getElementById('aFilterPop');
        if (p && p.classList.contains('open') && typeof toggleAFilter === 'function') toggleAFilter();
      }
    },
    {
      sel: '#view .reg-frame',
      simLabel: 'Highlighting archive rows',
      title: 'Archive Table',
      body: 'Read-only history of completed requests and their generated item codes.',
      onEnter: () => guideSimPulseSeq('#view .reg-frame tbody tr', 850)
    },
    {
      sel: '#view .reg-foot',
      simLabel: 'Highlighting page controls',
      title: 'Pagination',
      body: 'Browse older archived records.',
      onEnter: () => guideSimPulseSeq('#view .reg-foot select, #view .reg-foot button, #view .reg-foot input', 750)
    }
  ],
  notif: [
    {
      resolveTarget: () => document.querySelector('#notifPanel .ntf-search'),
      always: true,
      simLabel: 'Typing sample search',
      title: '1. Search Notifications',
      body: 'Filter notifications live by request number, requestor name, site, or series.',
      onEnter: function () {
        const p = document.getElementById('notifPanel');
        if (p && !p.classList.contains('open') && typeof toggleNotif === 'function') toggleNotif();
        this._restore = guideSimSearch('#notifPanel .ntf-search input', '0159', true);
      },
      onLeave: function () {
        if (this._restore) { this._restore(); this._restore = null; }
      }
    },
    {
      resolveTarget: () => document.getElementById('ntfFilterBtn'),
      popSel: '#ntfFilterPop',
      always: true,
      softSpot: true,
      simLabel: 'Stepping through filter categories',
      title: '2. Filter Notifications',
      body: 'Watch the filter categories cycle automatically — narrow down by Notification type, Site, Request type, or Series category.',
      onEnter: () => {
        const p = document.getElementById('notifPanel');
        if (p && !p.classList.contains('open') && typeof toggleNotif === 'function') toggleNotif();
        const pop = document.getElementById('ntfFilterPop');
        if (pop && !pop.classList.contains('open') && typeof toggleNtfFilter === 'function') toggleNtfFilter();
        guideSimFilterCats('ntfFilterPop');
      },
      onLeave: () => {
        const pop = document.getElementById('ntfFilterPop');
        if (pop && pop.classList.contains('open') && typeof toggleNtfFilter === 'function') toggleNtfFilter();
      }
    },
    {
      resolveTarget: () => document.getElementById('ntfFeed'),
      always: true,
      softSpot: true,
      simLabel: 'Highlighting notification cards',
      title: '3. Activity Cards',
      body: 'Each card shows the status badge, request number, site, series, and who triggered the action. Click any card to jump directly to that request.',
      onEnter: () => {
        const p = document.getElementById('notifPanel');
        if (p && !p.classList.contains('open') && typeof toggleNotif === 'function') toggleNotif();
        guideSimPulseSeq('#notifPanel .ntf-card', 1700);
      }
    },
    {
      resolveTarget: () => document.querySelector('#notifPanel .ntf-close-btn'),
      always: true,
      simLabel: 'Highlighting close button',
      title: '4. Close Drawer',
      body: 'Click the close button anytime (or click outside) to dismiss the Notifications drawer.',
      onEnter: () => {
        const p = document.getElementById('notifPanel');
        if (p && !p.classList.contains('open') && typeof toggleNotif === 'function') toggleNotif();
        guideSimPulseSeq('#notifPanel .ntf-close-btn', 950);
      }
    }
  ]
};

function guideExplore(page, taskId) {
  if (taskId && typeof guideMarkViewed === 'function') {
    guideMarkViewed([taskId]);
  }
  guideReturnStep = guideStep;
  go(page);
  requestAnimationFrame(() => setTimeout(() => guideStartTour(page), 140));
}

function guideTourKeydown(e) {
  if (!document.body.classList.contains('is-guide-tour')) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopImmediatePropagation();
    guideEndTour();
    return;
  }
  const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
  if (tag === 'input' || tag === 'textarea' || (e.target && e.target.isContentEditable)) return;
  if (e.key === '>' || e.key === 'ArrowRight') {
    e.preventDefault();
    if (guideTourIdx >= guideTourStops.length - 1) guideReturnToGuide();
    else guideNextTourStep();
  } else if (e.key === '<' || e.key === 'ArrowLeft') {
    e.preventDefault();
    guidePrevTourStep();
  }
}

function guideStartTour(page) {
  guideEndTour();
  const defs = GUIDE_FEATURE_TOURS[page] || [];
  guideTourStops = defs.filter(s => {
    if (s.always) return true;
    const el = s.resolveTarget ? s.resolveTarget() : document.querySelector(s.sel);
    return el && el.offsetParent !== null;
  });
  if (!guideTourStops.length) return;
  document.body.classList.add('is-guide-tour');
  window.addEventListener('resize', guideRepositionActive);
  window.addEventListener('keydown', guideTourKeydown, true);
  const contentEl = document.querySelector('.content');
  if (contentEl) contentEl.addEventListener('scroll', guideRepositionActive, { passive: true });
  guideTourIdx = 0;
  guideShowTourStep();
}

function guideShowTourStep() {
  guideStopSim();
  const oldPop = document.getElementById('guideTourPop');
  if (oldPop) oldPop.remove();
  const oldSpot = document.getElementById('guideTourSpotBox');
  if (oldSpot) oldSpot.remove();

  const stop = guideTourStops[guideTourIdx];
  if (!stop) return;
  guideActiveStop = stop;

  const spotBox = document.createElement('div');
  spotBox.id = 'guideTourSpotBox';
  spotBox.className = 'guide-tour-spotbox' + (stop.softSpot ? ' is-soft' : '');
  document.body.appendChild(spotBox);

  const isFirst = guideTourIdx === 0;
  const isLast = guideTourIdx >= guideTourStops.length - 1;
  const pop = document.createElement('div');
  pop.id = 'guideTourPop';
  pop.className = 'guide-tour-pop';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-label', stop.title);
  pop.setAttribute('onclick', 'event.stopPropagation()');
  const bodyMarkup = stop.bodyHtml ? stop.bodyHtml : esc(stop.body || '');
  pop.innerHTML =
    '<span class="guide-tour-arrow" aria-hidden="true"></span>' +
    '<div class="guide-tour-hd">' +
    '<span class="guide-tour-step">' + (guideTourIdx + 1) + ' / ' + guideTourStops.length + '</span>' +
    (stop.simLabel ? '<span class="guide-tour-live"><i></i>' + esc(stop.simLabel) + '</span>' : '') +
    '<button type="button" class="guide-tour-x" aria-label="Close tour" title="Close (Esc)" onclick="guideEndTour()">' + ic('x', 13) + '</button>' +
    '</div>' +
    '<div class="guide-tour-t">' + esc(stop.title) + '</div>' +
    (stop.viz ? '<div class="guide-tour-viz">' + stop.viz + '</div>' : '') +
    '<div class="guide-tour-b">' + bodyMarkup + '</div>' +
    '<div class="guide-tour-ft">' +
    '<button type="button" class="guide-tour-skip" onclick="guideEndTour()">Skip tips</button>' +
    '<div class="guide-tour-btns">' +
    (!isFirst ? '<button type="button" class="btn btn-sm" title="Prev (&lt;)" onclick="guidePrevTourStep()">' + ic('cleft', 13) + '<span>Prev</span></button>' : '') +
    (isLast
      ? '<button type="button" class="btn btn-sm btn-primary" title="End Tutorial (&gt;)" onclick="guideReturnToGuide()">' + ic('check', 13) + '<span>End Tutorial</span></button>'
      : '<button type="button" class="btn btn-sm btn-primary" title="Next (&gt;)" onclick="guideNextTourStep()"><span>Next</span>' + ic('aright', 13) + '</button>') +
    '</div>' +
    '</div>';
  document.body.appendChild(pop);

  if (typeof stop.onEnter === 'function') stop.onEnter();
  const target = stop.resolveTarget ? stop.resolveTarget() : (stop.sel ? document.querySelector(stop.sel) : null);
  if (!target) return;
  const popEl = stop.popSel ? document.querySelector(stop.popSel) : null;
  guideFocusAndTrack(target, popEl && popEl.classList.contains('open') ? popEl : null);
}

function guidePrevTourStep() {
  if (guideTourIdx <= 0) return;
  guideTourIdx--;
  guideShowTourStep();
}

function guideNextTourStep() {
  guideTourIdx++;
  if (guideTourIdx >= guideTourStops.length) {
    guideEndTour();
    return;
  }
  guideShowTourStep();
}

function guideEndTour() {
  guideStopSim();
  guideActiveStop = null;
  guideTourStops = [];
  guideTourTarget = null;
  guideTourExtra = null;
  window.removeEventListener('resize', guideRepositionActive);
  window.removeEventListener('keydown', guideTourKeydown, true);
  const contentEl = document.querySelector('.content');
  if (contentEl) contentEl.removeEventListener('scroll', guideRepositionActive);
  document.body.classList.remove('is-guide-tour');
  const pop = document.getElementById('guideTourPop');
  if (pop) pop.remove();
  const spot = document.getElementById('guideTourSpotBox');
  if (spot) spot.remove();
}

function guideReturnToGuide() {
  guideEndTour();
  if (typeof closeNotif === 'function') closeNotif();
  const targetStep = guideReturnStep || guideStep || 1;
  guideReturnStep = null;
  guideStep = targetStep;
  go('guide');
}

function guideDismissReturn() {
  guideEndTour();
  guideReturnStep = null;
  const bar = document.getElementById('guideReturnBar');
  if (bar) bar.remove();
}

function guideSyncReturnBar(page) {
  const existing = document.getElementById('guideReturnBar');
  if (page === 'guide' || !guideReturnStep) {
    if (page === 'guide') guideReturnStep = null;
    if (existing) existing.remove();
    return;
  }
  const stepObj = GUIDE_STEPS.find(s => s.n === guideReturnStep);
  const stepLabel = stepObj ? 'Step ' + stepObj.n + ': ' + stepObj.short : 'Guide';
  if (existing) {
    const lbl = existing.querySelector('.guide-ret-step');
    if (lbl) lbl.textContent = stepLabel;
    return;
  }
  const bar = document.createElement('div');
  bar.id = 'guideReturnBar';
  bar.className = 'guide-ret-bar';
  bar.innerHTML =
    '<button type="button" class="guide-ret-btn" onclick="guideReturnToGuide()">' +
    ic('cleft', 14) +
    '<span>End Tutorial</span>' +
    '<span class="guide-ret-step">' + esc(stepLabel) + '</span>' +
    '</button>' +
    '<button type="button" class="guide-ret-close" aria-label="Dismiss" onclick="guideDismissReturn()">' + ic('x', 13) + '</button>';
  document.body.appendChild(bar);
}

function guideVideo(src, label) {
  return '<div class="guide-vid-wrap">' +
    '<video class="guide-vid" controls preload="metadata" playsinline aria-label="' + esc(label || 'Guide video') + '">' +
    '<source src="' + esc(src) + '" type="video/mp4">' +
    '</video>' +
    '</div>';
}

function guideStep2TypeBody() {
  const subs = [
    {
      id: 's2-bulk',
      tag: '1-series',
      fam: 'issued',
      title: 'Bulk request',
      objective: 'Reserve a range of 1-series Item Codes when full item details are not ready yet.',
      instructions: '<p class="guide-p">Only for 1-series. Use <b>Bulk request</b> to reserve Item Codes when you don\'t have the item details yet.</p>' +
        guideList([
          'Turn on <b>Bulk request</b>.',
          'Under <b>Sellable classification</b>, pick Sellable or Non-sellable. This decides who checks your item. Sellable: Options &amp; Accessories, Spareparts, Non-Sellable: Raw materials.',
          'Under <b>Offline approval screenshot</b>, click <b>Attach screenshot</b> and add proof of the offline approval (up to 10 images).',
          'Click <b>Reserve a range</b>, enter the <b>Quantity</b>, then click <b>Reserve</b>.',
          'Click <b>Submit request</b>. The Bulk Request PIC will re-validate it, and editors will fill in each item\'s details later.'
        ]),
      outcome: 'A reserved range of Item Codes is submitted for Bulk Request PIC validation; editors will complete each item\'s details later.',
      videoSrc: 'assets/videos/guide/2-submit-new-request-choose-type-1-series-bulk-request.mp4',
      videoLabel: '1-series Bulk request'
    },
    {
      id: 's2-nonbulk',
      tag: '1-series',
      fam: 'issued',
      title: 'Non-Bulk request',
      objective: 'Submit one or more 1-series items when you already know all mandatory item details.',
      instructions: '<p class="guide-p">Use Non-Bulk request when you already know the item details. You can add more than 1 item line.</p>' +
        guideList([
          'Leave <b>Bulk request</b> off.',
          'Under <b>Sellable classification</b>, pick Sellable or Non-sellable. This decides who checks your item. Sellable: Options &amp; Accessories, Spareparts, Non-Sellable: Raw materials.',
          'Under <b>Item lines</b>, click the add button.',
          'Fill in the fields. Click <b>See Reference</b> on a field to see what to enter.',
          'Fill in all mandatory fields (and any other details you have), then click <b>Add Line</b>.'
        ]),
      outcome: 'Item lines are added and ready for immediate Item Code generation upon submission.',
      videoSrc: 'assets/videos/guide/2-submit-new-request-choose-type-1-series-non-bulk-request.mp4',
      videoLabel: '1-series Non-Bulk request'
    },
    {
      id: 's2-approval',
      tag: '2-series',
      fam: 'revision',
      title: 'Request with approval',
      objective: 'Submit a 2-series item request that requires Product Manager and System Admin approval.',
      instructions: guideList([
        '2-series needs approval. Pick your approver (PM) and set a <b>Due date</b>. Antonitte Nolasco is set as the default final approver.',
        'Under <b>Item lines</b>, click the add button.',
        'Fill in the fields. Click <b>See Reference</b> on a field to see what to enter.',
        'Fill in all mandatory fields (and any other details you have), then click <b>Add Line</b>.'
      ]),
      outcome: 'Item lines are added with an assigned approver and due date, ready to enter the approval workflow.',
      videoSrc: 'assets/videos/guide/2-submit-new-request-choose-type-2-series-require-approval.mp4',
      videoLabel: '2-series Request with approval'
    }
  ];

  const overviewLeft = guideIABlock('OBJECTIVE', '<p class="guide-p">Select the right item series and request type before adding item lines.</p>') +
    guideIABlock('SERIES OVERVIEW', '<ul class="guide-bullets">' +
      '<li><b>1-series:</b> Raw Materials, Semi FG, OEM/Trading Accessories, and Software/Firmware. The old 5-series is now part of 1-series.</li>' +
      '<li><b>2-series:</b> Finished Goods, OEM/Trading Equipment, and Consumables.</li>' +
      '</ul>');

  const overviewRight = '<div class="guide-ia-block">' +
    '<div class="guide-ia-kicker">APPROVAL &amp; CODE GENERATION</div>' +
    '<div class="guide-tbl-wrap"><table class="guide-tbl"><thead><tr><th>SERIES</th><th>APPROVAL REQUIRED</th><th>RESULT</th></tr></thead><tbody>' +
    '<tr><td>' + guideBadge('issued', '1-series (single)', false) + '</td><td>None, auto-approved</td><td>Item Code generated immediately</td></tr>' +
    '<tr><td>' + guideBadge('issued', '1-series (bulk)', false) + '</td><td>System admin review</td><td>Item Code generated once approved</td></tr>' +
    '<tr><td>' + guideBadge('revision', '2-series', false) + '</td><td>Product manager review, then system admin review</td><td>Item Code generated once both approve</td></tr>' +
    '</tbody></table></div></div>';

  return guideSplitLayout(overviewLeft, overviewRight) +
    '<div class="guide-sub-hd">Pick your request type</div>' +
    '<div class="guide-subs">' + subs.map(s => {
      const on = guideSubOpen.has(s.id);
      const subLeft = guideIABlock('OBJECTIVE', '<p class="guide-p">' + esc(s.objective) + '</p>') +
        guideIABlock('INSTRUCTIONS', s.instructions) +
        guideIABlock('EXPECTED OUTCOME', '<p class="guide-p">' + esc(s.outcome) + '</p>', 'outcome');
      const subRight = guideVideo(s.videoSrc, s.videoLabel, s.id);
      return '<div class="guide-sub' + (on ? ' open' : '') + '" data-gsub="' + s.id + '">' +
        '<button type="button" class="guide-sub-btn" aria-expanded="' + on + '" onclick="toggleGuideSub(\'' + s.id + '\')">' +
        guideBadge(s.fam, s.tag, false) +
        '<span class="guide-sub-t">' + esc(s.title) + '</span>' +
        '<span class="guide-chev">' + ic('chev', 15) + '</span>' +
        '</button>' +
        '<div class="guide-collapse' + (on ? ' open' : '') + '"><div class="guide-collapse-in"><div class="guide-sub-body">' +
        guideSplitLayout(subLeft, subRight) +
        '</div></div></div>' +
        '</div>';
    }).join('') + '</div>';
}

const GUIDE_STEPS = [
  {
    n: 1,
    badge: '1',
    short: 'Check Item Code Summary',
    sub: 'Make sure the item has no code yet',
    title: 'Step 1: Check Item Code Summary',
    desc: 'Search existing item codes first to avoid creating duplicates.',
    tasks: [
      {
        id: 's1-check',
        icon: 'search',
        title: 'Check if the item already has a code',
        count: '4 steps',
        objective: 'Verify whether the item already has an Item Code in ICMS before raising a new request.',
        textHTML: guideList([
          'Open <b>Item Code Summary</b> from the sidebar.',
          'Search by item code, description, or any item detail.',
          'To narrow the list, click the filter button, pick a <b>Type</b> or <b>Site</b>, then click <b>Apply</b>.',
          'If the item exists, reuse its code. If not, click <b>New Request</b>.'
        ]),
        outcome: 'You either locate and reuse the existing Item Code, or confirm no code exists and proceed to <b>New Request</b>.',
        actionHTML: guideActionBtn('summary', 'Start Interactive Tutorial: Item Code Summary', 'play', 's1-check'),
        videoSrc: 'assets/videos/guide/1-check-the-item-already-has-a-code.mp4',
        videoLabel: 'Check if the item already has a code'
      },
      {
        id: 's1-bom',
        icon: 'users',
        title: 'Double-check the BC list with the BOM team (if needed)',
        count: '1 step',
        objective: 'Prevent duplicate Item Codes by verifying with the BOM team when you are unsure if an item exists in Business Central.',
        textHTML: '<p class="guide-p">Contact the BOM team to cross-check in Business Central (BC) and avoid duplicate item codes for the same item.</p>',
        outcome: 'Confirmation from the BOM team that the item does not exist in Business Central before you submit a request.'
      }
    ]
  },
  {
    n: 2,
    badge: '2',
    short: 'Submit New Request',
    sub: 'Raise an item code request',
    title: 'Step 2: Submit New Request',
    desc: 'Pick the target site, choose the series type, and add your item lines.',
    tasks: [
      {
        id: 's2-site',
        icon: 'mappin',
        title: 'Choose Site',
        count: '1 step',
        objective: 'Select the target manufacturing or operational site where the item will be used.',
        textHTML: '<p class="guide-p">Under <b>Site</b>, pick the site the item is for.</p>',
        outcome: 'The target <b>Site</b> is selected on the New Request form, scoping series and approval routing.',
        actionHTML: guideActionBtn('new', 'Start Interactive Tutorial: New Request', 'play', 's2-site'),
        videoSrc: 'assets/videos/guide/2-submit-new-request-choose-site.mp4',
        videoLabel: 'Choose Site'
      },
      {
        id: 's2-type',
        icon: 'layers',
        title: 'Choose Type (series) and fill in the item line details',
        count: '3 request types',
        bodyHTML: guideStep2TypeBody
      },
      {
        id: 's2-submit',
        icon: 'send',
        title: 'Repeat for each item, then click Submit request',
        count: '1 step',
        objective: 'Finalize all item lines and submit the request, or resume a saved draft later.',
        textHTML: '<p class="guide-p">Add a line for each item, then click <b>Submit request</b>.</p>',
        calloutHTML: guideCallout('Once you\'ve chosen a type and added a line, your request saves itself as a draft. Look for <b>Draft saved</b> at the bottom of the form, and finish it later from <b>My Requests</b>.'),
        outcome: 'Your request is submitted into the workflow (or saved as a draft in <b>My Requests</b>).',
        videoSrc: 'assets/videos/guide/2-save-as-draft.mp4',
        videoLabel: 'Repeat for each item, then click Submit request'
      }
    ]
  },
  {
    n: 3,
    badge: '3',
    short: 'Monitor My Requests',
    sub: 'Track status and activity',
    title: 'Step 3: Monitor My Requests',
    desc: 'Use the My Requests page to track your requests, comments, and revisions.',
    tasks: [
      {
        id: 's3-table',
        icon: 'table',
        title: 'My Requests table & statuses',
        count: '5 statuses',
        objective: 'Track the current status and progress of all requests you have submitted.',
        textHTML: '<ul class="guide-bullets"><li>See the status and a quick summary of each request.</li></ul>' +
          '<div class="guide-tbl-wrap"><table class="guide-tbl"><thead><tr><th>STATUS</th><th>DESCRIPTION</th></tr></thead><tbody>' +
          '<tr><td>' + guideBadge('pending', 'Draft', false) + '</td><td>Not yet submitted</td></tr>' +
          '<tr><td>' + guideBadge('revision', 'Pending Approval', true) + '</td><td>Waiting for PM or final approver to approve</td></tr>' +
          '<tr><td>' + guideBadge('rejected', 'Revision Required', true) + '</td><td>The request needs to be updated/revised</td></tr>' +
          '<tr><td>' + guideBadge('issued', 'Item Code Generated', true) + '</td><td>A new Item code has been generated for each item</td></tr>' +
          '<tr><td>' + guideBadge('approved', 'Created in BC', true) + '</td><td>BOM team has updated the item code in Business Central (BC)</td></tr>' +
          '</tbody></table></div>',
        outcome: 'You can identify whether each request is a Draft, Pending Approval, Revision Required, Item Code Generated, or Created in BC.',
        actionHTML: guideActionBtn('my', 'Start Interactive Tutorial: My Requests', 'play', 's3-table'),
        videoSrc: 'assets/videos/guide/3-monitor-my-request-my-request-table.mp4',
        videoLabel: 'My Requests table'
      },
      {
        id: 's3-detail',
        icon: 'eye',
        title: 'View for detail',
        count: '4 steps',
        objective: 'Inspect full item line details, generated codes, and the complete action history of a request.',
        textHTML: guideList([
          'Click the view button.',
          'Check all the details you requested.',
          'Item lines appear in the item detail section. Auto-approved items show on the item card right away; others show after approval.',
          '<b>Activity logs</b> record all actions on the request, e.g. edit item, revise, comment.'
        ]),
        outcome: 'You can view all requested item fields, generated Item Codes, and <b>Activity logs</b>.',
        videoSrc: 'assets/videos/guide/3-monitor-my-request-view-for-detail.mp4',
        videoLabel: 'View for detail'
      },
      {
        id: 's3-comments',
        icon: 'mail',
        title: 'Discuss a request with comments and mentions',
        count: '4 steps',
        objective: 'Communicate with approvers or team members directly inside a request and share supporting files.',
        textHTML: guideList([
          'Open the request and scroll to <b>Comments</b>.',
          'Write your message. Type <b>@</b> to tag someone on the request, or pick <b>Everyone</b> to notify everyone.',
          'To attach images, PDF, Word, or Excel files (up to 10), click the paperclip, or drag and drop or paste them in.',
          'Click <b>Add Comment</b>. To reply in a thread, click <b>Reply</b> under the comment.'
        ]),
        outcome: 'Tagged users receive notifications and your comment or attachments appear in the request thread.',
        videoSrc: 'assets/videos/guide/3-monitor-my-request-discuss-comment.mp4',
        videoLabel: 'Discuss a request with comments and mentions'
      },
      {
        id: 's3-edit',
        icon: 'pencil',
        title: 'Edit line after code generated',
        count: '2 steps',
        objective: 'Update item line details on a request after its Item Code has already been generated.',
        textHTML: guideList([
          'Open the request with status <b>Item Code Generated</b> and click <b>Edit</b> on the item line.',
          'Update the item details as needed and save your changes.'
        ]),
        outcome: 'The updated item details are saved on the item line.',
        videoSrc: 'assets/videos/guide/3-monitor-my-request-edit-line-after-code-generated.mp4',
        videoLabel: 'Edit line after code generated'
      },
      {
        id: 's3-revise',
        icon: 'refresh',
        title: 'Fix and resubmit a returned request',
        count: '5 steps',
        objective: 'Address approver feedback on a returned request and resubmit it for approval.',
        textHTML: guideList([
          'Open the returned request (status = <b>Revision Required</b>).',
          'Read the approver\'s reason in the <b>Returned for revision</b> box.',
          'Fix the lines: <b>Revise</b> edits a line, <b>Add item</b> adds one, and the bin icon removes one. Changes save automatically.',
          'To send it to a different approver, click <b>Change</b> next to Step 1, pick the <b>New approver</b>, give a <b>Reason</b>, and click <b>Confirm change</b>.',
          'Click <b>Resubmit for Approval</b>. Approval starts again at Step 1.'
        ]),
        outcome: 'Corrected item lines (and any updated Step 1 approver) are resubmitted to restart approval at Step 1.',
        videoSrc: 'assets/videos/guide/3-monitor-my-request-fix-and-resubmit.mp4',
        videoLabel: 'Fix and resubmit a returned request'
      },
      {
        id: 's3-copy',
        icon: 'copy',
        title: 'Copy a past request',
        count: '2 steps',
        objective: 'Speed up creating a similar request by duplicating an existing one as a new draft.',
        textHTML: guideList([
          'To reuse a request, click its copy icon (<b>Duplicate as a new draft</b>) and confirm with <b>Duplicate</b>.',
          'Open the new draft with <b>Edit</b>, adjust it, and submit. Item codes and approvals are not copied.'
        ]),
        outcome: 'A new draft is created with the copied item lines (excluding old Item Codes and approvals), ready to edit and submit.',
        videoSrc: 'assets/videos/guide/3-monitor-my-request-copy-a-past-request.mp4',
        videoLabel: 'Copy a past request'
      }
    ]
  },
  {
    n: 4,
    badge: '+',
    short: 'Additional',
    sub: 'Check notifications for updates',
    title: 'Additional: Notifications & Updates',
    desc: 'Stay on top of request approvals, comments, and Business Central updates.',
    tasks: [
      {
        id: 's4-notif',
        icon: 'bell',
        title: 'Check notifications for updates',
        count: '3 steps',
        objective: 'Stay informed on approval decisions, revision requests, mentions, and Business Central creation updates.',
        textHTML: guideList([
          'Click the bell icon in the top bar or open <b>Notifications</b> from the sidebar.',
          'Review alerts for approvals, returned requests, comments/mentions, and generated item codes.',
          'Click any notification to jump directly to the related request.'
        ]),
        outcome: 'You can review recent alerts and jump directly to the related request in one click.',
        actionHTML: guideActionBtn('notif', 'Start Interactive Tutorial: Notifications', 'play', 's4-notif'),
        videoSrc: 'assets/videos/guide/additional-check-notif.mp4',
        videoLabel: 'Check notifications for updates'
      }
    ]
  }
];

const GUIDE_REVIEW = [
  {
    id: 'rev-bc',
    icon: 'checkc',
    title: 'Create the items in Business Central',
    sub: 'The last step: ICMS creates the items in Business Central for you.',
    count: '3 steps',
    objective: 'Validate and create approved items directly in Business Central from the Request Queue.',
    textHTML: guideList([
      'In <b>Request Queue</b>, click <b>Create in BC</b> on a request showing ' + guideBadge('issued', 'Item Code Generated', true) + '.',
      'On the request, click <b>Create in BC</b>, check the items in the window that opens, then click <b>Create in BC</b> again. ICMS checks every value against Business Central first, then creates the items.',
      'If an item can\'t be created, open it to see what to fix, correct the line, and click <b>Retry</b>. Once every item is created, the status changes to ' + guideBadge('approved', 'Created in BC', true) + ', and ICMS notifies the requestor and site manager.'
    ]),
    calloutHTML: guideCallout('An item that fails the checks is never written to Business Central, and items already created are skipped, so retrying is safe. The button shows only for the person set up as Input in BC for that series and site.'),
    outcome: 'Validated items are created in Business Central, status updates to <b>Created in BC</b>, and the requestor and site manager are notified.',
    actionHTML: guideActionBtn('pending', 'Start Interactive Tutorial: Request Queue', 'play')
  },
  {
    id: 'rev-arch',
    icon: 'archive',
    title: 'Archive or restore a request',
    sub: 'Take a request out of the active queue without deleting it, or put it back.',
    count: '3 steps',
    objective: 'Keep the Request Queue clean by archiving inactive requests without deleting them, or restoring them when needed.',
    textHTML: guideList([
      'In <b>Request Queue</b>, click the archive icon on the request\'s row.',
      'Check the details and click <b>Archive request</b>.',
      'To bring it back, open <b>Archive</b>, click the restore icon and confirm with <b>Restore to queue</b>. It resumes exactly where it left off.'
    ]),
    calloutHTML: guideCallout('You can\'t approve, return, edit or issue an archived request until you restore it. You can\'t archive a draft.'),
    outcome: 'Archived requests move to <b>Archive</b> and can be restored to resume at their exact previous state.',
    actionHTML: guideActionBtn('archive', 'Start Interactive Tutorial: Archive', 'play')
  }
];

function guideIABlock(kicker, html, mod) {
  if (!html) return '';
  return '<div class="guide-ia-block' + (mod ? ' ' + mod : '') + '">' +
    '<div class="guide-ia-kicker">' + esc(kicker) + '</div>' +
    '<div class="guide-ia-content">' + html + '</div>' +
    '</div>';
}

function guideSplitLayout(leftHtml, rightHtml) {
  const hasRight = !!(rightHtml && rightHtml.trim());
  return '<div class="guide-split' + (hasRight ? '' : ' single') + '">' +
    '<div class="guide-col-main">' + leftHtml + '</div>' +
    (hasRight ? '<div class="guide-col-media">' + rightHtml + '</div>' : '') +
    '</div>';
}

function guideEnsureFirstOpen(cur, st) {
  if (!cur || !cur.tasks || !cur.tasks.length) return;
  const anyOpen = cur.tasks.some(t => guideOpen.has(t.id));
  if (!anyOpen) {
    const nextTodo = (st && !st.completed && cur.tasks.find(t => !st.viewed.includes(t.id))) || cur.tasks[0];
    guideOpen.add(nextTodo.id);
    if (st && !st.completed && !guideTaskHasVideo(nextTodo) && !st.viewed.includes(nextTodo.id)) {
      st.viewed.push(nextTodo.id);
      guideSaveState(st);
    }
  }
}

function guideTaskBodyHTML(item) {
  if (item.bodyHTML) return item.bodyHTML();
  const leftParts = [];
  if (item.objective) leftParts.push(guideIABlock('OBJECTIVE', '<p class="guide-p">' + esc(item.objective) + '</p>'));
  if (item.textHTML || item.body) leftParts.push(guideIABlock('INSTRUCTIONS', item.textHTML || item.body));
  if (item.outcome) leftParts.push(guideIABlock('EXPECTED OUTCOME', '<p class="guide-p">' + item.outcome + '</p>', 'outcome'));

  if (item.actionHTML) {
    leftParts.push('<div class="guide-task-actions">' + item.actionHTML + '</div>');
  }

  const rightParts = [];
  if (item.videoSrc) {
    rightParts.push(guideVideo(item.videoSrc, item.videoLabel || item.title));
  }
  if (item.calloutHTML) {
    rightParts.push('<div class="guide-ia-block"><div class="guide-ia-kicker">CONTEXTUAL GUIDANCE</div>' + item.calloutHTML + '</div>');
  }
  return guideSplitLayout(leftParts.join(''), rightParts.join(''));
}

function guideAccHTML(item, isOpen, fnName, st, idx) {
  const isReview = fnName !== 'toggleGuideTask';
  const hasVid = guideTaskHasVideo(item);
  const isDone = st && (st.completed || st.viewed.includes(item.id));
  const content = guideTaskBodyHTML(item);
  const titleText = typeof idx === 'number' ? (idx + 1) + '. ' + item.title : item.title;

  let statusBadge = '';
  if (!isReview && st && !st.completed) {
    if (isDone) {
      statusBadge = '<span class="badge b-approved no-dot guide-task-badge">' + ic('check', 11) + '<span>Done</span></span>';
    } else if (hasVid) {
      statusBadge = '<span class="badge b-pending no-dot guide-task-badge"><span>Video / Tutorial</span></span>';
    } else {
      statusBadge = '<span class="badge b-pending no-dot guide-task-badge"><span>Read</span></span>';
    }
  }

  return '<div class="guide-acc' + (isOpen ? ' open' : '') + '" data-gacc="' + item.id + '">' +
    '<button type="button" class="guide-acc-btn" aria-expanded="' + isOpen + '" onclick="' + fnName + '(\'' + item.id + '\')">' +
    '<span class="guide-acc-ic">' + ic(item.icon, 16) + '</span>' +
    '<span class="guide-acc-meta"><span class="guide-acc-t">' + esc(titleText) + '</span>' +
    (item.sub ? '<span class="guide-acc-sub">' + esc(item.sub) + '</span>' : '') +
    '</span>' +
    '<span class="guide-acc-right">' +
    statusBadge +
    (item.count ? '<span class="guide-acc-cnt">' + esc(item.count) + '</span>' : '') +
    '<span class="guide-chev">' + ic('chev', 15) + '</span>' +
    '</span>' +
    '</button>' +
    '<div class="guide-collapse' + (isOpen ? ' open' : '') + '"><div class="guide-collapse-in"><div class="guide-acc-body">' + content + '</div></div></div>' +
    '</div>';
}

function guideMainInnerHTML(cur, st) {
  guideEnsureFirstOpen(cur, st);
  const allOpen = cur.tasks.every(t => guideOpen.has(t.id));
  const prevStep = GUIDE_STEPS.find(s => s.n === cur.n - 1);
  const nextStep = GUIDE_STEPS.find(s => s.n === cur.n + 1);
  const prog = guideStepProgress(cur.n, st);
  const stepDone = st.completed || prog.done >= prog.total;

  let rightFoot = '';
  if (nextStep) {
    rightFoot = '<div class="guide-foot-right">' +
      '<button type="button" class="btn btn-md btn-primary" id="guideNextBtn" onclick="guideNextStep(' + nextStep.n + ')">Next: ' + esc(nextStep.short) + ' ' + ic('cright', 14) + '</button>' +
      '</div>';
  } else if (!st.completed) {
    rightFoot = '<div class="guide-foot-right">' +
      '<button type="button" class="btn btn-md btn-primary" id="guideFinishBtn" onclick="completeGuide()">' + ic('check', 14) + ' Complete Guide</button>' +
      '</div>';
  } else {
    rightFoot = '<span></span>';
  }

  const onboardNote = !st.completed
    ? '<div class="guide-onboard-note">' + ic('bulb', 15) + '<div><b>How to use this Guide:</b> Read the tasks below, try <b>Start Interactive Tutorial</b> (videos are optional), and click <b>Next</b> whenever you\'re ready to continue.</div></div>'
    : '';

  return '<div class="guide-main-hd">' +
    '<div class="guide-main-hd-txt"><h3>' + esc(cur.title) + '</h3>' + (cur.desc ? '<p>' + esc(cur.desc) + '</p>' : '') + '</div>' +
    '<div class="guide-main-hd-actions">' +
    (!st.completed ? '<span class="badge no-dot ' + (stepDone ? 'b-approved' : 'b-issued') + '" id="guideStepCount">' + prog.done + ' / ' + prog.total + ' done</span>' : '') +
    '<button type="button" class="btn btn-sm" id="guideExpandAll" onclick="toggleGuideExpandAll()">' +
    ic(allOpen ? 'shrink' : 'expand', 14) + '<span>' + (allOpen ? 'Collapse all' : 'Expand all') + '</span></button>' +
    '</div>' +
    '</div>' +
    onboardNote +
    '<div class="guide-acc-list">' +
    cur.tasks.map((t, idx) => guideAccHTML(t, guideOpen.has(t.id), 'toggleGuideTask', st, idx)).join('') +
    '</div>' +
    '<div class="guide-foot">' +
    (prevStep ? '<button type="button" class="btn btn-md" onclick="setGuideStep(' + prevStep.n + ')">' + ic('cleft', 14) + ' ' + esc(prevStep.short) + '</button>' : '<span></span>') +
    rightFoot +
    '</div>';
}

function guideReviewSectionHTML(st, isPromoted) {
  const roleLabel = (typeof ROLE_INFO !== 'undefined' && typeof ROLE !== 'undefined' && ROLE_INFO[ROLE])
    ? ROLE_INFO[ROLE].role
    : 'Reviewer';
  const hdBadge = isPromoted
    ? guideBadge('issued', 'Recommended for ' + roleLabel, false)
    : '<span class="guide-review-kicker">OPTIONAL REFERENCE · FOR REVIEWERS &amp; BC ADMINS</span>';

  return '<section class="guide-card guide-review' + (isPromoted ? ' promoted' : '') + '">' +
    '<div class="guide-review-hd">' +
    '<div class="guide-review-top">' + hdBadge + '</div>' +
    '<span class="guide-review-sub">For approvers and BOM / BC admins who create items in Business Central or archive requests.</span>' +
    '</div>' +
    '<div class="guide-acc-list">' +
    GUIDE_REVIEW.map(r => guideAccHTML(r, guideReviewOpen.has(r.id), 'toggleGuideReview', st)).join('') +
    '</div>' +
    '</section>';
}

function renderGuide() {
  const st = guideSyncRole();
  const cur = GUIDE_STEPS.find(s => s.n === guideStep) || GUIDE_STEPS[0];
  const curRole = typeof ROLE !== 'undefined' ? ROLE : 'requestor';
  const isReviewer = guideIsReviewerRole(curRole);

  const heroSub = st.completed
    ? 'Follow the item code process from start to end. Pick a step to see its tasks, or try the interactive tutorials inside.'
    : 'Start with Step 1 below. In each task, watch the video or click Start Interactive Tutorial to unlock the next step.';

  const reviewSection = guideReviewSectionHTML(st, isReviewer);
  const mainSection = '<section class="guide-card guide-main" id="guideMainCard" role="tabpanel">' +
    guideMainInnerHTML(cur, st) +
    '</section>';

  setView(
    '<div class="guide-wrap guide-enter">' +
    '<section class="guide-card guide-hero">' +
    '<div class="guide-hero-top">' +
    '<span class="guide-hero-ic">' + ic('book', 18) + '</span>' +
    '<div class="guide-hero-txt"><h2>How ICMS works</h2><p>' + heroSub + '</p></div>' +
    '</div>' +
    '<div class="guide-proc-lbl">' + ic('route', 14) + '<span>Item code process</span></div>' +
    '<div class="guide-steps" role="tablist" aria-label="Item code process steps">' +
    GUIDE_STEPS.map(s => {
      const locked = !st.completed && s.n > st.unlocked;
      const done = !st.completed && (s.n < cur.n || (s.n <= st.unlocked && guideIsStepDone(s.n, st) && s.n !== cur.n));
      const on = s.n === cur.n;
      const numHtml = locked ? ic('lock', 13) : (done ? ic('check', 13) : esc(s.badge));
      return '<button type="button" role="tab" data-gstep="' + s.n + '" aria-selected="' + on + '"' +
        (locked ? ' aria-disabled="true" title="Complete Step ' + st.unlocked + ' first"' : '') +
        ' class="guide-step-btn' + (on ? ' on' : '') + (done ? ' done' : '') + (locked ? ' locked' : '') + '" onclick="setGuideStep(' + s.n + ')">' +
        '<span class="guide-step-num">' + numHtml + '</span>' +
        '<span class="guide-step-txt"><b>' + esc(s.short) + '</b><span>' + esc(s.sub) + '</span></span>' +
        '</button>';
    }).join('') +
    '</div>' +
    '</section>' +
    mainSection +
    reviewSection +
    '</div>'
  );
  guideBindVideos();
}

function guideScrollToEl(el) {
  if (!el) return;
  const container = document.querySelector('.content');
  if (!container) return;
  const cRect = container.getBoundingClientRect();
  const eRect = el.getBoundingClientRect();
  const padTop = 16;
  const padBot = 24;
  const availH = cRect.height - padTop - padBot;
  let delta = 0;
  if (eRect.height >= availH) {
    delta = eRect.top - (cRect.top + padTop);
  } else if (eRect.bottom > cRect.bottom - padBot) {
    delta = eRect.bottom - (cRect.bottom - padBot);
  } else if (eRect.top < cRect.top + padTop) {
    delta = eRect.top - (cRect.top + padTop);
  }
  if (Math.abs(delta) > 4) {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    container.scrollTo({
      top: Math.max(0, container.scrollTop + delta),
      behavior: reduce ? 'auto' : 'smooth'
    });
  }
}

function guideBindVideos() {
  document.querySelectorAll('#guideMainCard .guide-acc[data-gacc] video').forEach(v => {
    if (v.dataset.gbound) return;
    v.dataset.gbound = '1';

    const sub = v.closest('.guide-sub[data-gsub]');
    const acc = v.closest('.guide-acc[data-gacc]');
    const targetId = sub ? sub.dataset.gsub : (acc ? acc.dataset.gacc : '');

    const setDur = () => {
      if (!targetId) return;
      const durEl = document.querySelector('[data-gvid-dur="' + targetId + '"]');
      const formatted = guideFormatDuration(v.duration);
      if (durEl && formatted) {
        durEl.textContent = 'Duration: ' + formatted;
      }
    };
    if (v.readyState >= 1) setDur();
    v.addEventListener('loadedmetadata', setDur);

    let watched = 0;
    let lastT = 0;
    let completedOnce = false;
    const finishVideo = () => {
      if (!targetId || completedOnce) return;
      completedOnce = true;
      if (sub) {
        guideMarkSubViewed(targetId);
      } else {
        guideMarkViewed([targetId]);
      }
    };
    v.addEventListener('timeupdate', () => {
      if (!targetId || completedOnce) return;
      const dt = v.currentTime - lastT;
      if (dt > 0 && dt < 2.5) watched += dt;
      lastT = v.currentTime;
      const dur = v.duration || 0;
      if (watched >= 3 || (dur > 0 && watched >= dur * 0.5)) {
        finishVideo();
      }
    });
    v.addEventListener('ended', () => {
      if (!targetId || completedOnce) return;
      finishVideo();
    });
  });
}

function guideMarkSubViewed(subId) {
  const st = guideLoadState();
  if (!st.viewed.includes(subId)) {
    st.viewed.push(subId);
    guideSaveState(st);
  }
  const idx = GUIDE_S2_SUBS.indexOf(subId);
  const nextSub = idx !== -1 ? GUIDE_S2_SUBS[idx + 1] : null;
  if (nextSub && !guideSubOpen.has(nextSub)) {
    guideToggleEl('[data-gsub="' + nextSub + '"]', guideSubOpen, nextSub);
  }
  guideMarkViewed(['s2-type']);
}

function guideRefreshStepUI(st, unlockedNow) {
  const cur = GUIDE_STEPS.find(s => s.n === guideStep) || GUIDE_STEPS[0];
  const prog = guideStepProgress(cur.n, st);
  const stepDone = st.completed || prog.done >= prog.total;

  cur.tasks.forEach(t => {
    const el = document.querySelector('[data-gacc="' + t.id + '"]');
    if (!el) return;
    const badge = el.querySelector('.guide-task-badge');
    if (badge && !st.completed && st.viewed.includes(t.id)) {
      badge.className = 'badge b-approved no-dot guide-task-badge';
      badge.innerHTML = ic('check', 11) + '<span>Done</span>';
    }
  });

  const stepCnt = document.getElementById('guideStepCount');
  if (stepCnt) {
    stepCnt.className = 'badge no-dot ' + (stepDone ? 'b-approved' : 'b-issued');
    stepCnt.textContent = prog.done + ' / ' + prog.total + ' done';
  }

  const hint = document.getElementById('guideFootHint');
  if (hint) hint.remove();

  const nextBtn = document.getElementById('guideNextBtn');
  if (nextBtn) nextBtn.disabled = false;
  const finishBtn = document.getElementById('guideFinishBtn');
  if (finishBtn) finishBtn.disabled = false;

  document.querySelectorAll('.guide-step-btn[data-gstep]').forEach(b => {
    const sn = parseInt(b.dataset.gstep, 10);
    const stepObj = GUIDE_STEPS.find(s => s.n === sn);
    const locked = !st.completed && sn > st.unlocked;
    const on = sn === cur.n;
    const done = !st.completed && (sn < cur.n || (sn <= st.unlocked && guideIsStepDone(sn, st) && sn !== cur.n));
    b.classList.toggle('on', on);
    b.classList.toggle('done', done);
    b.classList.toggle('locked', locked);
    if (locked) {
      b.setAttribute('aria-disabled', 'true');
      b.setAttribute('title', 'Complete Step ' + st.unlocked + ' first');
    } else {
      b.removeAttribute('aria-disabled');
      b.removeAttribute('title');
    }
    if (unlockedNow === sn) {
      b.classList.remove('unlock-pop');
      void b.offsetWidth;
      b.classList.add('unlock-pop');
    }
    const num = b.querySelector('.guide-step-num');
    if (num && stepObj) {
      num.innerHTML = locked ? ic('lock', 13) : (done ? ic('check', 13) : esc(stepObj.badge));
    }
  });
}

function guideSyncExpandAllBtn(cur) {
  const btn = document.getElementById('guideExpandAll');
  if (cur && btn) {
    const allOpen = cur.tasks.every(t => guideOpen.has(t.id));
    btn.innerHTML = ic(allOpen ? 'shrink' : 'expand', 14) + '<span>' + (allOpen ? 'Collapse all' : 'Expand all') + '</span>';
  }
}

function guideExpandNextAfter(cur, finishedId) {
  if (!cur || !cur.tasks) return;
  const idx = cur.tasks.findIndex(t => t.id === finishedId);
  if (idx === -1) return;
  const next = cur.tasks[idx + 1];
  if (next && !guideOpen.has(next.id)) {
    guideToggleEl('[data-gacc="' + next.id + '"]', guideOpen, next.id);
    guideSyncExpandAllBtn(cur);
  }
}

function guideMarkViewed(ids) {
  const st = guideLoadState();
  const cur = GUIDE_STEPS.find(s => s.n === guideStep);
  if (st.completed) {
    if (cur && ids.length) guideExpandNextAfter(cur, ids[ids.length - 1]);
    return;
  }
  let changed = false;
  ids.forEach(id => {
    if (!st.viewed.includes(id)) {
      st.viewed.push(id);
      changed = true;
    }
  });
  if (changed) {
    if (cur) {
      let nextTodo = cur.tasks.find(t => !st.viewed.includes(t.id));
      while (nextTodo) {
        if (!guideOpen.has(nextTodo.id)) {
          guideToggleEl('[data-gacc="' + nextTodo.id + '"]', guideOpen, nextTodo.id);
        }
        if (!guideTaskHasVideo(nextTodo)) {
          st.viewed.push(nextTodo.id);
          nextTodo = cur.tasks.find(t => !st.viewed.includes(t.id));
        } else {
          break;
        }
      }
      guideSaveState(st);
      guideRefreshStepUI(st);
      guideSyncExpandAllBtn(cur);
      if (!nextTodo) {
        const msg = cur.n === GUIDE_STEPS.length
          ? 'All tasks done! Click Complete Guide to unlock all guides.'
          : 'Step ' + cur.n + ' completed! Click Next to continue.';
        toast(msg, true);
      }
    } else {
      guideSaveState(st);
      guideRefreshStepUI(st);
    }
  }
}

function guideNextStep(n) {
  const st = guideLoadState();
  const cur = GUIDE_STEPS.find(s => s.n === guideStep);
  if (cur && !st.completed) {
    cur.tasks.forEach(t => { if (!st.viewed.includes(t.id)) st.viewed.push(t.id); });
  }
  let unlockedNow = null;
  if (!st.completed && n > st.unlocked) {
    st.unlocked = n;
    unlockedNow = n;
  }
  guideSaveState(st);
  setGuideStep(n, unlockedNow);
}

function completeGuide() {
  const st = guideLoadState();
  st.completed = true;
  st.unlocked = GUIDE_STEPS.length;
  guideSaveState(st);
  renderGuide();
  toast('Guide completed! All steps are now unlocked for future visits.', true);
}

function skipGuideWalkthrough() {
  const st = guideLoadState();
  st.completed = true;
  st.unlocked = GUIDE_STEPS.length;
  guideSaveState(st);
  renderGuide();
  toast('Walkthrough skipped. All steps are now unlocked.', 'info');
}

function resetGuideProgress() {
  guideSaveState({ completed: false, unlocked: 1, viewed: [] });
  guideOpen.clear();
  guideStep = 1;
  renderGuide();
  toast('Guide reset. Follow each step from Step 1.', 'info');
}

function setGuideStep(n, unlockedNow) {
  const st = guideLoadState();
  if (!st.completed && n > st.unlocked) {
    toast('Complete Step ' + st.unlocked + ' first to unlock Step ' + n + '.', 'info');
    return;
  }
  if (guideStep === n) return;
  guideStep = n;
  const cur = GUIDE_STEPS.find(s => s.n === guideStep) || GUIDE_STEPS[0];
  const main = document.getElementById('guideMainCard');
  if (!main) { renderGuide(); return; }
  main.classList.remove('guide-panel-in');
  main.innerHTML = guideMainInnerHTML(cur, st);
  void main.offsetWidth;
  main.classList.add('guide-panel-in');
  guideBindVideos();
  guideRefreshStepUI(st, unlockedNow);
  const container = document.querySelector('.content');
  if (container && container.scrollTop > 0) {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    container.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }
}

function guideToggleEl(selector, set, id) {
  const next = !set.has(id);
  if (next) set.add(id); else set.delete(id);
  const el = document.querySelector(selector);
  if (!el) return;
  el.classList.toggle('open', next);
  const btn = el.querySelector(':scope > button');
  if (btn) btn.setAttribute('aria-expanded', String(next));
  const wrap = el.querySelector(':scope > .guide-collapse');
  if (wrap) {
    wrap.classList.toggle('open', next);
    if (!next) {
      wrap.querySelectorAll('video').forEach(v => v.pause());
    } else {
      let scrolled = false;
      const done = () => {
        if (scrolled) return;
        scrolled = true;
        guideScrollToEl(el);
      };
      const onEnd = e => {
        if (e.target === wrap && e.propertyName === 'grid-template-rows') {
          wrap.removeEventListener('transitionend', onEnd);
          done();
        }
      };
      wrap.addEventListener('transitionend', onEnd);
      setTimeout(done, 240);
    }
  }
}

function toggleGuideTask(id) {
  const wasOpen = guideOpen.has(id);
  guideToggleEl('[data-gacc="' + id + '"]', guideOpen, id);
  const cur = GUIDE_STEPS.find(s => s.n === guideStep);
  const task = cur && cur.tasks.find(t => t.id === id);
  if (!wasOpen && task) {
    guideMarkViewed([id]);
  }
  guideSyncExpandAllBtn(cur);
}

function toggleGuideSub(id) {
  guideToggleEl('[data-gsub="' + id + '"]', guideSubOpen, id);
}

function toggleGuideReview(id) {
  guideToggleEl('[data-gacc="' + id + '"]', guideReviewOpen, id);
}

function toggleGuideExpandAll() {
  const cur = GUIDE_STEPS.find(s => s.n === guideStep);
  if (!cur) return;
  const allOpen = cur.tasks.every(t => guideOpen.has(t.id));
  const next = !allOpen;
  cur.tasks.forEach(t => {
    if (next) guideOpen.add(t.id); else guideOpen.delete(t.id);
    const el = document.querySelector('[data-gacc="' + t.id + '"]');
    if (el) {
      el.classList.toggle('open', next);
      const btn = el.querySelector(':scope > button');
      if (btn) btn.setAttribute('aria-expanded', String(next));
      const wrap = el.querySelector(':scope > .guide-collapse');
      if (wrap) {
        wrap.classList.toggle('open', next);
        if (!next) wrap.querySelectorAll('video').forEach(v => v.pause());
      }
    }
  });
  if (next) {
    const allIds = cur.tasks.map(t => t.id);
    if (allIds.length) guideMarkViewed(allIds);
  }
  guideSyncExpandAllBtn(cur);
}
