/* Interactive Guide page — How ICMS works */
let guideStep = 1;
let guideLastRole = null;
let guideFootRO = null;
const guideOpen = new Set();
const guideSubOpen = new Set(); /* request types start closed; the user opens the one they need */
const guideReviewOpen = new Set();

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
    guideSubOpen.clear();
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

/* series tag, same as the Type column in the registers: kind 'rm' = 1-series, 'fg' = 2-series */
function guideSeriesTag(label, kind) {
  return '<span class="b-type b-' + (kind === 'fg' ? 'fg' : 'rm') + '">' + esc(label) + '</span>';
}

function guideList(items) {
  return '<ol class="guide-ol">' + items.map((t, i) => '<li><span class="guide-num">' + (i + 1) + '</span><div class="guide-li-txt">' + t + '</div></li>').join('') + '</ol>';
}

/* a tip in the shared warning banner (static text, so no role="alert") */
function guideCallout(html) {
  return '<div class="banner warn sm flush guide-callout">' + ic('bulb', 16) + '<div>' + html + '</div></div>';
}

function guideActionBtn(page, label, iconName, taskId) {
  if (typeof canAccessPage === 'function' && !canAccessPage(page)) return '';
  /* outlined, not filled: the step's sticky "Next" is the one filled primary on screen */
  return '<button type="button" class="btn btn-sm" onclick="guideExplore(\'' + esc(page) + '\',\'' + esc(taskId || '') + '\')">' +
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
let guidePopLock = null;

/* Tutorial pacing. People read a tip first, then watch it happen, so:
   - every simulated step waits GUIDE_SIM_PACE times longer (short typing ticks under 400ms keep their speed);
   - whatever a stop schedules as it opens (its onEnter) starts GUIDE_SIM_LEAD later, the reading time, so
     nothing opens or moves before the tip has been read. */
const GUIDE_SIM_PACE = 1.4;
const GUIDE_SIM_LEAD = 1500;
let guideSimLead = 0;

function guideTourAddTimer(fn, ms, isInterval) {
  const wait = ms >= 400 ? Math.round(ms * GUIDE_SIM_PACE) : ms;
  const lead = guideSimLead;
  if (isInterval && lead) {
    const t = setTimeout(() => {
      const iv = setInterval(fn, wait);
      guideTourTimers.push({ id: iv, isInterval: true });
    }, lead);
    guideTourTimers.push({ id: t, isInterval: false });
    return t;
  }
  const id = isInterval ? setInterval(fn, wait) : setTimeout(fn, wait + lead);
  guideTourTimers.push({ id, isInterval: !!isInterval });
  return id;
}

/* Select to register stops (Item Code Summary tour) */
function guideP3RegStart() {
  if (typeof p3SumSelMode !== 'undefined' && !p3SumSelMode && typeof p3SumStartSelect === 'function') p3SumStartSelect();
}

function guideP3RegRows() {
  return [...document.querySelectorAll('#view .p3-sum-tbl tbody input[type="checkbox"]:not(:disabled)')].slice(0, 2);
}

/* keep the selection while moving between the three register stops; drop it anywhere else (or on exit) */
function guideP3RegLeave() {
  const next = guideTourStops[guideTourIdx];
  if (next && next.p3Reg) return;
  if (typeof p3SumCancelSelect === 'function' && typeof p3SumSelMode !== 'undefined' && p3SumSelMode) p3SumCancelSelect();
}

/* filter stops: the panel opens with the stop, so the tip is placed clear of it from the start and never has to
   move; the categories only start cycling after the reading time (guideTourAddTimer lead) */
function guideSimOpenFilter(popId, openFn) {
  const pop = document.getElementById(popId);
  if (pop && !pop.classList.contains('open')) openFn();
  guideSimFilterCats(popId);
}

/* where a dropdown (dsel) in this block will reach once it opens, in viewport y; a stop's reserve(), so the tip
   is placed clear of the list before it opens instead of jumping when it does */
function guideDselReserve(blockSel) {
  const blk = document.querySelector(blockSel);
  const btn = blk && blk.querySelector('.dsel-btn');
  const sel = blk && blk.querySelector('select');
  if (!btn || !sel) return 0;
  /* options wrap: about 7px a character across the list width, 19px a line, 18px padding per option */
  const br = btn.getBoundingClientRect();
  const perLine = Math.max(10, Math.floor((br.width - 48) / 7));
  const listH = [...sel.options].filter(o => o.value !== '')
    .reduce((h, o) => h + 18 + 19 * Math.max(1, Math.ceil(o.text.length / perLine)), 0);
  return br.bottom + 4 + Math.min(310, listH + 24);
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
  const spot = { left: x, top: y, right: x + w, bottom: y + h };

  /* The tip holds still while it is read: once a stop has settled, it keeps its place relative to the target
     (so it still follows scrolling) and only moves if the spotlight would now cover it or it left the screen. */
  const now = performance.now();
  const lock = guidePopLock;
  /* the same target, or one re-rendered in the same place (a pick re-renders the block) */
  const sameTarget = !!lock && (lock.target === target ||
    (Math.abs(rect.left - lock.rx) < 8 && Math.abs(rect.top - lock.ry) < 8));
  if (lock && sameTarget && now > lock.settle) {
    const lt = rect.top + lock.dy;
    const ll = rect.left + lock.dx;
    const fits = lt >= topSafe && lt + ph <= maxBottom && ll >= 4 && ll + pw <= window.innerWidth - 4;
    const hits = ll < spot.right && ll + pw > spot.left && lt < spot.bottom && lt + ph > spot.top;
    if (fits && !hits) {
      pop.style.top = Math.round(lt) + 'px';
      pop.style.left = Math.round(ll) + 'px';
      lock.target = target;
      lock.rx = rect.left;
      lock.ry = rect.top;
      return;
    }
  }

  /* placement area: the spotlight plus room the stop says it is about to need (a dropdown opening below it) */
  const sr = { left: x, top: y, right: x + w, bottom: y + h, width: w, height: h };
  if (!(extraEl && extraEl.isConnected) && guideActiveStop && typeof guideActiveStop.reserve === 'function') {
    const rb = guideActiveStop.reserve();
    if (rb && rb + padSpot > sr.bottom) {
      sr.bottom = Math.round(rb + padSpot);
      sr.height = sr.bottom - sr.top;
    }
  }
  let top = 0, left = 0, pos = 'top';
  /* a stop that opens something below its target (reserve) puts the tip beside it instead: the list never
     reaches it there, and there is no empty gap left under the target once the list closes */
  const preferSide = !!(guideActiveStop && typeof guideActiveStop.reserve === 'function');
  const sideTop = Math.max(topSafe, Math.min(maxBottom - ph, spot.top + 16));

  if (preferSide && spot.right + gap + pw <= window.innerWidth - sideSafe) {
    top = sideTop;
    left = spot.right + gap;
    pos = 'left';
  } else if (preferSide && spot.left - gap - pw >= sideSafe) {
    top = sideTop;
    left = spot.left - gap - pw;
    pos = 'right';
  } else if (sr.bottom + gap + ph <= maxBottom) {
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
  /* a new target gets ~650ms (the scroll into view) of free placement before the lock holds it */
  guidePopLock = {
    target,
    rx: rect.left,
    ry: rect.top,
    dx: left - rect.left,
    dy: top - rect.top,
    settle: sameTarget ? lock.settle : now + 650
  };
}

function guideRepositionActive() {
  if (!document.body.classList.contains('is-guide-tour') || !guideTourTarget) return;
  const extra = (guideTourExtra && guideTourExtra.isConnected && (guideTourExtra.classList.contains('dsel-pop') || guideTourExtra.classList.contains('row-menu') || guideTourExtra.classList.contains('open'))) ? guideTourExtra : null;
  guidePositionSpotAndPop(guideTourTarget, extra);
}

function guideFindScrollParent(el) {
  let cur = el ? el.parentElement : null;
  while (cur && cur !== document.body) {
    const cs = window.getComputedStyle(cur);
    if ((cs.overflowY === 'auto' || cs.overflowY === 'scroll') && cur.scrollHeight > cur.clientHeight + 2) {
      return cur;
    }
    cur = cur.parentElement;
  }
  return document.querySelector('.content') || document.scrollingElement || document.documentElement;
}

function guideFocusAndTrack(target, extraEl) {
  if (!target || !target.isConnected) return;
  if (guideTourRaf) {
    cancelAnimationFrame(guideTourRaf);
    guideTourRaf = null;
  }
  if (guideTourRO) {
    try { guideTourRO.disconnect(); } catch (e) { }
    guideTourRO = null;
  }
  if (typeof ResizeObserver === 'function') {
    guideTourRO = new ResizeObserver(() => guideRepositionActive());
    guideTourRO.observe(target);
  }

  const scroller = guideFindScrollParent(target);
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rect = target.getBoundingClientRect();
  const isDocScroller = scroller === document.scrollingElement || scroller === document.documentElement || scroller === document.body;
  const viewTop = isDocScroller ? 0 : scroller.getBoundingClientRect().top;
  const viewH = isDocScroller ? window.innerHeight : scroller.clientHeight;
  const startScroll = scroller.scrollTop;
  const maxScroll = Math.max(0, scroller.scrollHeight - viewH);
  const desiredTop = startScroll + (rect.top - viewTop) - (viewH - rect.height) / 2;
  const targetScroll = Math.max(0, Math.min(maxScroll, Math.round(desiredTop)));
  const delta = targetScroll - startScroll;

  if (reduce || Math.abs(delta) <= 4) {
    if (Math.abs(delta) > 4) scroller.scrollTop = targetScroll;
    guidePositionSpotAndPop(target, extraEl);
    return;
  }

  guidePositionSpotAndPop(target, extraEl);
  const duration = Math.min(720, Math.max(440, Math.round(Math.abs(delta) * 0.9)));
  const start = performance.now();
  const tick = (now) => {
    if (!document.body.classList.contains('is-guide-tour') || !target.isConnected) {
      guideTourRaf = null;
      return;
    }
    const t = Math.min(1, (now - start) / duration);
    const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    scroller.scrollTop = startScroll + delta * eased;
    guideRepositionActive();
    if (t < 1) {
      guideTourRaf = requestAnimationFrame(tick);
    } else {
      scroller.scrollTop = targetScroll;
      guideRepositionActive();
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
      body: 'Watch the filter categories cycle automatically (Type → Series Category → Site → Sellable → Requestor), then click Apply when ready.',
      onEnter: () => {
        guideSimOpenFilter('p3SumFilterPop', () => { if (typeof toggleP3SumFilter === 'function') toggleP3SumFilter(); });
      },
      onLeave: () => {
        const p = document.getElementById('p3SumFilterPop');
        if (p && p.classList.contains('open') && typeof toggleP3SumFilter === 'function') toggleP3SumFilter();
      }
    },
    /* Select to register is three stops, one tip each: the button, ticking rows, then the Register / Cancel
       bar. They share one selection (p3Reg); it is cancelled only when the tour moves to another stop. */
    {
      sel: '#tbRegister',
      p3Reg: true,
      simLabel: 'Highlighting Select to register',
      title: 'Select to Register',
      body: 'Click Select to register to start choosing the item codes you want to register into your Business Centrals.',
      onEnter: () => {
        if (typeof p3SumCancelSelect === 'function' && typeof p3SumSelMode !== 'undefined' && p3SumSelMode) p3SumCancelSelect();
        const btn = document.getElementById('tbRegister');
        if (btn) btn.classList.add('guide-sim-hl');
      },
      onLeave: () => guideP3RegLeave()
    },
    {
      sel: '#view .reg-frame, #view table',
      p3Reg: true,
      softSpot: true,
      simLabel: 'Ticking item rows',
      title: 'Tick the Item Codes',
      body: 'A checkbox appears on every row. Tick the item codes you want to register, or use the header checkbox to pick the whole page.',
      onEnter: () => {
        guideP3RegStart();
        const tbl = document.querySelector('#view .p3-sum-tbl, #view .reg-frame');
        if (tbl) guideFocusAndTrack(tbl);
        guideP3RegRows().forEach((cb, idx) => {
          guideTourAddTimer(() => {
            if (!document.body.classList.contains('is-guide-tour') || !cb.isConnected) return;
            cb.classList.add('guide-sim-hl');
            if (!cb.checked) cb.click();
          }, 600 + idx * 800);
        });
      },
      onLeave: () => guideP3RegLeave()
    },
    {
      resolveTarget: () => document.querySelector('#p3SumSelBar .qsel-bar') || document.getElementById('p3SumSelBar'),
      always: true,
      p3Reg: true,
      softSpot: true,
      simLabel: 'Highlighting Register and Cancel',
      title: 'Register or Cancel',
      body: 'This bar counts the item codes you picked. Click Register to register them into your Business Centrals, or Cancel to leave without registering.',
      onEnter: () => {
        guideP3RegStart();
        guideP3RegRows().forEach(cb => { if (!cb.checked) cb.click(); });
        const regBtn = document.getElementById('p3TakeGo');
        const cancelBtn = document.getElementById('p3CancelSel');
        if (regBtn) regBtn.classList.add('guide-sim-hl');
        if (cancelBtn) guideTourAddTimer(() => {
          if (!document.body.classList.contains('is-guide-tour') || !cancelBtn.isConnected) return;
          cancelBtn.classList.add('guide-sim-hl');
        }, 900);
      },
      onLeave: () => guideP3RegLeave()
    },
    {
      sel: '#view .reg-frame, #view table',
      softSpot: true,
      simLabel: 'Previewing item details',
      title: 'Item Code Table',
      body: 'Each row is interactive. Click an item code to open its full details.',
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
      title: '1. Choose Site',
      tag: 'Required',
      reserve: () => guideDselReserve('#view .np-grid .block:nth-child(1)'),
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
      title: '2. Request Type',
      tag: 'Required',
      reserve: () => guideDselReserve('#view .np-grid .block:nth-child(2)'),
      viz: '<div class="gtv"><div class="gtv-pill-bar gtv-pill-bar--2"><span class="gtv-pill-bg"></span><span>1-series (Auto / Bulk)</span><span>2-series (Approval)</span></div><div class="gtv-rows"><i class="gtv-r1 hit"></i><i class="gtv-r2"></i></div></div>',
      bodyHtml: '<p>Your choice reveals Bulk request, Header, and Item lines below.</p><ul class="guide-tour-list"><li><b>1-series</b>: auto-approved, or Bulk</li><li><b>2-series</b>: needs PM &amp; Admin approval</li></ul>',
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
      title: '3. Bulk Request',
      tag: '1-series only',
      bodyHtml: '<p>Turn it ON only to reserve up to 100 codes before you know the item details.</p><p class="guide-tour-lead">Required when ON</p><ul class="guide-tour-list"><li>Offline approval screenshot</li><li>Editor PIC</li><li>Reserve a range</li></ul>',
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
      bodyHtml: '<p>Decides which site Editor handles the item after code generation.</p><ul class="guide-tour-list"><li><b>Non-sellable</b>: raw materials</li><li><b>Sellable</b>: options, accessories, spare parts</li></ul>',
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
      bodyHtml: '<p>Shows who approves your request.</p><ul class="guide-tour-list"><li><b>2-series</b>: pick a Site manager <span class="req">*</span></li><li><b>1-series</b>: auto-approved, sent to Editor &amp; BC PIC</li></ul>',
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
      title: '6. Request Header',
      bodyHtml: '<ul class="guide-tour-list"><li><b>Requestor name</b> and <b>Email</b>: filled in for you</li><li><b>Due date</b> <span class="req">*</span>: required for 2-series</li><li><b>General remarks</b>: optional</li></ul>',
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
      bodyHtml: 'Click <b>Add 1-series line</b> to enter item specifications. You need at least one item line before you can save a draft or submit.',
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
      title: '8. Fill in the Item Line',
      bodyHtml: '<p>Pick <b>Series category</b> first to reveal the item sections, then fill the fields marked <span class="req">*</span>.</p><ul class="guide-tour-list"><li><b>See Reference</b>: search valid codes</li><li><b>Expand</b> (top right): widen the table</li><li><b>Left handle</b>: hide or show the form</li></ul>',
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
      bodyHtml: 'When every field marked <span class="req">*</span> and all item lines are complete, click <b>Submit request</b> to send it for approval and item code generation.',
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
      body: 'Watch the filter categories cycle automatically. Narrow down by Status, Type, Series Category, Bulk, Sellable, or Site.',
      onEnter: () => {
        guideSimOpenFilter('myFilterPop', () => { if (typeof toggleMyFilter === 'function') toggleMyFilter(); });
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
      bodyHtml: 'Each row shows request no., date, site, type, item count, and status. Click a row to open its <b>Request Detail</b> with item details, comments, approval, and activity log.',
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
      bodyHtml: '<p>Click <b>Actions (⋮)</b> on any row to:</p><ul class="guide-tour-list"><li>View the request, or edit a draft</li><li>Clone the request</li><li>Delete a draft</li></ul>',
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
      body: 'Watch the filter categories cycle automatically. Filter by waiting duration, site, entity, or request type.',
      onEnter: () => {
        guideSimOpenFilter('qFilterPop', () => { if (typeof toggleQFilter === 'function') toggleQFilter(); });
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
      body: 'Watch the filter categories cycle automatically. Filter archived records by date, site, or request type.',
      onEnter: () => {
        guideSimOpenFilter('aFilterPop', () => { if (typeof toggleAFilter === 'function') toggleAFilter(); });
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
      body: 'Watch the filter categories cycle automatically. Narrow down by Notification type, Site, Request type, or Series category.',
      onEnter: () => {
        const p = document.getElementById('notifPanel');
        if (p && !p.classList.contains('open') && typeof toggleNotif === 'function') toggleNotif();
        guideSimOpenFilter('ntfFilterPop', () => { if (typeof toggleNtfFilter === 'function') toggleNtfFilter(); });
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

/* the task a running tutorial would complete; it counts only once the tutorial is finished (guideFinishTutorial) */
let guideTourTaskId = null;

function guideExplore(page, taskId) {
  guideTourTaskId = taskId || null;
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
    if (guideTourIdx >= guideTourStops.length - 1) guideFinishTutorial();
    else guideNextTourStep();
  } else if (e.key === '<' || e.key === 'ArrowLeft') {
    e.preventDefault();
    guidePrevTourStep();
  }
}

function guideStartTour(page) {
  guideEndTour();
  const defs = GUIDE_FEATURE_TOURS[page] || [];
  /* the Select to register stops only make sense for roles that have the button (a requestor's list is view only) */
  const regBtn = document.getElementById('tbRegister');
  const canReg = !!(regBtn && regBtn.offsetParent !== null);
  guideTourStops = defs.filter(s => {
    if (s.p3Reg && !canReg) return false;
    if (s.always) return true;
    const el = s.resolveTarget ? s.resolveTarget() : document.querySelector(s.sel);
    return el && el.offsetParent !== null;
  });
  if (!guideTourStops.length) return;
  document.body.classList.add('is-guide-tour');
  window.addEventListener('resize', guideRepositionActive);
  window.addEventListener('scroll', guideRepositionActive, { passive: true, capture: true });
  window.addEventListener('keydown', guideTourKeydown, true);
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
  guidePopLock = null;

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
  pop.setAttribute('aria-labelledby', 'guideTourTitle');
  pop.setAttribute('onclick', 'event.stopPropagation()');
  const bodyMarkup = stop.bodyHtml ? stop.bodyHtml : esc(stop.body || '');
  const stepNo = guideTourIdx + 1;
  const stepTotal = guideTourStops.length;
  // The step counter in the footer already numbers the stops, so a leading "3. " in a title is dropped.
  const title = String(stop.title || '').replace(/^\d+\.\s*/, '');
  pop.innerHTML =
    '<span class="guide-tour-arrow" aria-hidden="true"></span>' +
    '<div class="guide-tour-hd">' +
    '<div class="guide-tour-t" id="guideTourTitle">' + esc(title) + (stop.tag ? ' <span class="badge no-dot guide-tour-tag">' + esc(stop.tag) + '</span>' : '') + '</div>' +
    '<button type="button" class="icon-btn ghost sm guide-tour-x" aria-label="Close tour" title="Close (Esc)" onclick="guideEndTour()">' + ic('x', 14) + '</button>' +
    '</div>' +
    (stop.viz ? '<div class="guide-tour-viz">' + stop.viz + '</div>' : '') +
    '<div class="guide-tour-b">' + bodyMarkup + '</div>' +
    '<div class="guide-tour-ft">' +
    '<div class="guide-tour-meta" aria-label="Step ' + stepNo + ' of ' + stepTotal + '">' +
    '<span class="guide-tour-count" aria-hidden="true">' + stepNo + ' of ' + stepTotal + '</span>' +
    '<span class="guide-tour-prog" aria-hidden="true"><i style="width:' + Math.round(stepNo / stepTotal * 100) + '%"></i></span>' +
    '</div>' +
    '<div class="guide-tour-btns">' +
    (!isFirst ? '<button type="button" class="btn btn-sm" title="Prev (&lt;)" onclick="guidePrevTourStep()">' + ic('cleft', 13) + '<span>Prev</span></button>' : '') +
    (isLast
      ? '<button type="button" class="btn btn-sm btn-primary" title="End Tutorial (&gt;)" onclick="guideFinishTutorial()">' + ic('check', 13) + '<span>End Tutorial</span></button>'
      : '<button type="button" class="btn btn-sm btn-primary" title="Next (&gt;)" onclick="guideNextTourStep()"><span>Next</span>' + ic('aright', 13) + '</button>') +
    '</div>' +
    '</div>';
  document.body.appendChild(pop);

  if (typeof stop.onEnter === 'function') {
    guideSimLead = GUIDE_SIM_LEAD;
    try { stop.onEnter(); } finally { guideSimLead = 0; }
  }
  const target = stop.resolveTarget ? stop.resolveTarget() : (stop.sel ? document.querySelector(stop.sel) : null);
  /* nothing on screen to point at: drop the stop and move on, never leave a dimmed page without a tip */
  if (!target || !target.getClientRects().length) {
    guideTourStops.splice(guideTourIdx, 1);
    if (!guideTourStops.length) { guideEndTour(); return; }
    guideTourIdx = Math.min(guideTourIdx, guideTourStops.length - 1);
    guideShowTourStep();
    return;
  }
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
  guideTourStops = [];
  guidePopLock = null;
  guideStopSim();
  guideActiveStop = null;
  guideTourTarget = null;
  guideTourExtra = null;
  window.removeEventListener('resize', guideRepositionActive);
  window.removeEventListener('scroll', guideRepositionActive, true);
  window.removeEventListener('keydown', guideTourKeydown, true);
  document.body.classList.remove('is-guide-tour');
  const pop = document.getElementById('guideTourPop');
  if (pop) pop.remove();
  const spot = document.getElementById('guideTourSpotBox');
  if (spot) spot.remove();
}

function guideFinishTutorial() {
  const id = guideTourTaskId;
  guideTourTaskId = null;
  if (id) {
    const step = GUIDE_STEPS.find(s => s.tasks.some(t => t.id === id));
    const ids = step ? step.tasks.map(t => t.id) : [id];
    guideMarkViewed(ids);
  }
  guideReturnToGuide();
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
    '<span>Back to Guide</span>' +
    '<span class="guide-ret-step">' + esc(stepLabel) + '</span>' +
    '</button>' +
    '<button type="button" class="icon-btn on-dark sm guide-ret-close" aria-label="Dismiss" onclick="guideDismissReturn()">' + ic('x', 13) + '</button>';
  document.body.appendChild(bar);
}

/* Inline, a video is a still preview with a play button; playing happens in a centered modal (shared #overlay)
   that holds only the player. That modal is also where watching is counted (guideOpenVideo). */
function guideVideo(src, label) {
  const name = label || 'Guide video';
  return '<div class="guide-vid-wrap">' +
    '<button type="button" class="guide-vid-thumb" data-gvid-src="' + esc(src) + '" data-gvid-label="' + esc(name) + '"' +
    ' onclick="guideOpenVideo(this)" aria-label="Play video: ' + esc(name) + '">' +
    '<video class="guide-vid" preload="metadata" muted playsinline tabindex="-1" aria-hidden="true">' +
    '<source src="' + esc(src) + '#t=0.1" type="video/mp4">' +
    '</video>' +
    '<span class="guide-vid-play">' + ic('play', 22) + '</span>' +
    '<span class="guide-vid-dur" hidden></span>' +
    '</button>' +
    '</div>';
}

/* watch progress per video, kept while the page is open so closing the modal mid-way resumes where it stopped */
const guideVidProg = {};
let guideVidMO = null;

function guideOpenVideo(thumb) {
  if (!thumb || typeof openModal !== 'function') return;
  const src = thumb.dataset.gvidSrc;
  const label = thumb.dataset.gvidLabel || 'Guide video';
  const sub = thumb.closest('.guide-sub[data-gsub]');
  const acc = thumb.closest('.guide-acc[data-gacc]');
  const targetId = sub ? sub.dataset.gsub : (acc ? acc.dataset.gacc : '');
  const st0 = guideLoadState();
  /* only a first, full watch unlocks; replays just play */
  const counts = !!targetId && !st0.completed && !st0.viewed.includes(targetId);

  openModal('<div class="gvm" onclick="if(event.target===this)closeModal()">' +
    '<div class="gvm-box">' +
    '<video class="gvm-vid" id="guideVidModal" controls autoplay playsinline preload="auto" aria-label="' + esc(label) + '">' +
    '<source src="' + esc(src) + '" type="video/mp4">' +
    '</video>' +
    '<button type="button" class="icon-btn gvm-x" onclick="closeModal()" aria-label="Close video" title="Close (Esc)">' + ic('x', 16) + '</button>' +
    '</div>' +
    '</div>');

  const v = document.getElementById('guideVidModal');
  if (!v) return;
  const key = src + '|' + targetId;
  const prog = guideVidProg[key] || (guideVidProg[key] = { t: 0, watched: 0 });
  let lastT = 0;
  let finished = false;

  v.addEventListener('loadedmetadata', () => {
    if (prog.t > 1 && prog.t < (v.duration || 0) - 1) v.currentTime = prog.t;
    lastT = v.currentTime;
  });
  v.addEventListener('seeked', () => { lastT = v.currentTime; });
  /* only time actually played counts: a jump (seek) moves more than 1.5s in one tick and is skipped */
  v.addEventListener('timeupdate', () => {
    const dt = v.currentTime - lastT;
    if (dt > 0 && dt < 1.5) prog.watched += dt;
    lastT = v.currentTime;
    prog.t = v.currentTime;
  });
  v.addEventListener('ended', () => {
    prog.t = 0;
    if (finished) return;
    const dur = v.duration || 0;
    /* first watch, but skipped ahead: stay open so it can be watched properly */
    if (counts && !(dur > 0 && prog.watched >= dur * 0.9)) {
      toast('Watch the whole video to unlock the next step.', 'info');
      return;
    }
    /* finished: the player closes by itself, on a replay too */
    finished = true;
    setTimeout(() => {
      if (v.isConnected) closeModal();
      if (!counts) return;
      if (sub) guideMarkSubViewed(targetId);
      else guideMarkViewed([targetId]);
    }, 450);
  });

  const p = v.play();
  if (p && p.catch) p.catch(() => { });
  v.focus({ preventScroll: true });

  /* the shared overlay closes by backdrop click, Esc or the X; pause there, drop the player, give focus back */
  const ov = document.getElementById('overlay');
  const mc = document.getElementById('modalContent');
  if (guideVidMO) guideVidMO.disconnect();
  guideVidMO = new MutationObserver(() => {
    const closed = !ov.classList.contains('open');
    if (!closed && v.isConnected) return;
    v.pause();
    guideVidMO.disconnect();
    guideVidMO = null;
    if (closed) {
      if (v.isConnected) mc.innerHTML = '';
      if (thumb.isConnected) thumb.focus({ preventScroll: true });
    }
  });
  guideVidMO.observe(ov, { attributes: true, attributeFilter: ['class'] });
  guideVidMO.observe(mc, { childList: true });
}

function guideStep2TypeBody() {
  const subs = [
    {
      id: 's2-bulk',
      tag: '1-series',
      kind: 'rm',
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
      kind: 'rm',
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
      kind: 'fg',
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
    '<tr><td><div class="tag-row">' + guideSeriesTag('1-series', 'rm') + '<span class="t-sub">Single</span></div></td><td>None, auto-approved</td><td>Item Code generated immediately</td></tr>' +
    '<tr><td><div class="tag-row">' + guideSeriesTag('1-series', 'rm') + '<span class="b-bulk">Bulk</span></div></td><td>System admin review</td><td>Item Code generated once approved</td></tr>' +
    '<tr><td>' + guideSeriesTag('2-series', 'fg') + '</td><td>Product manager review, then system admin review</td><td>Item Code generated once both approve</td></tr>' +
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
        guideSeriesTag(s.tag, s.kind) +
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
        actionHTML: () => guideActionBtn('summary', 'Start Interactive Tutorial: Item Code Summary', 'route', 's1-check'),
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
        actionHTML: () => guideActionBtn('new', 'Start Interactive Tutorial: New Request', 'route', 's2-site'),
        videoSrc: 'assets/videos/guide/2-submit-new-request-choose-site.mp4',
        videoLabel: 'Choose Site'
      },
      {
        id: 's2-type',
        icon: 'layers',
        title: 'Choose Type (series) and fill in the item line details',
        count: '3 request types',
        actionHTML: guideActionBtn('new', 'Start Interactive Tutorial: New Request', 'route', 's2-type'),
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
        actionHTML: guideActionBtn('new', 'Start Interactive Tutorial: New Request', 'route', 's2-submit'),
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
          '<tr><td>' + statusBadge('draft') + '</td><td>Not yet submitted</td></tr>' +
          '<tr><td><div class="tag-row guide-tag-stack">' + statusBadge('pending') + statusBadge('pendingfinal') + '</div></td><td>Waiting for the PM (site approval) or the final approver to approve</td></tr>' +
          '<tr><td>' + statusBadge('revision') + '</td><td>The request needs to be updated/revised</td></tr>' +
          '<tr><td>' + statusBadge('generated') + '</td><td>A new Item code has been generated for each item</td></tr>' +
          '<tr><td>' + statusBadge('issued') + '</td><td>BOM team has updated the item code in Business Central (BC)</td></tr>' +
          '</tbody></table></div>',
        outcome: 'You can tell which status each request has: Draft, Pending Approval, Revision required, Item code generated, or Create in BC.',
        actionHTML: () => guideActionBtn('my', 'Start Interactive Tutorial: My Requests', 'route', 's3-table'),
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
        actionHTML: guideActionBtn('my', 'Start Interactive Tutorial: My Requests', 'route', 's3-detail'),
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
        actionHTML: guideActionBtn('my', 'Start Interactive Tutorial: My Requests', 'route', 's3-comments'),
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
        actionHTML: guideActionBtn('my', 'Start Interactive Tutorial: My Requests', 'route', 's3-edit'),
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
        actionHTML: guideActionBtn('my', 'Start Interactive Tutorial: My Requests', 'route', 's3-revise'),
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
        actionHTML: guideActionBtn('my', 'Start Interactive Tutorial: My Requests', 'route', 's3-copy'),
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
        actionHTML: () => guideActionBtn('notif', 'Start Interactive Tutorial: Notifications', 'route', 's4-notif'),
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
      'In <b>Request Queue</b>, click <b>Create in BC</b> on a request showing ' + statusBadge('generated') + '.',
      'On the request, click <b>Create in BC</b>, check the items in the window that opens, then click <b>Create in BC</b> again. ICMS checks every value against Business Central first, then creates the items.',
      'If an item can\'t be created, open it to see what to fix, correct the line, and click <b>Retry</b>. Once every item is created, the status changes to ' + statusBadge('issued') + ', and ICMS notifies the requestor and site manager.'
    ]),
    calloutHTML: guideCallout('An item that fails the checks is never written to Business Central, and items already created are skipped, so retrying is safe. The button shows only for the person set up as Input in BC for that series and site.'),
    outcome: 'Validated items are created in Business Central, the status changes to <b>Create in BC</b>, and the requestor and site manager are notified.',
    actionHTML: () => guideActionBtn('pending', 'Start Interactive Tutorial: Request Queue', 'route')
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
    actionHTML: () => guideActionBtn('archive', 'Start Interactive Tutorial: Archive', 'route')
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

/* First run only, on a task that gates the next step: one line at the top of the task saying what unlocks it, with
   the tutorial button when it has one. The video has no button here: its preview beside the text plays it.
   Turns into a quiet "Done" once it counts. */
const GUIDE_UNLOCK_TIP = 'Run the interactive tutorial or watch the video (optional) to unlock';

function guideUnlockHTML(item, isDone, actions) {
  const isSubs = !!item.bodyHTML;
  const hasTut = !!actions;
  const msg = isSubs
    ? (hasTut ? 'Choose to watch a video below (optional) or run the interactive tutorial to unlock the next step.' : 'Watch one of the videos below to the end to unlock the next step.')
    : hasTut ? 'Choose to run the interactive tutorial or watch the video (optional) to unlock the next step.'
      : 'Watch the video to the end to unlock the next step.';
  return '<div class="banner sm flush guide-unlock' + (isDone ? ' done' : '') + '" data-gunlock="' + item.id + '">' +
    '<span class="guide-unlock-msg"><span class="guide-unlock-ic">' + ic(isDone ? 'check' : 'lock', 14) + '</span>' +
    '<span class="guide-unlock-t" data-msg="' + esc(msg) + '">' + (isDone ? 'Done' : msg) + '</span></span>' +
    (actions ? '<span class="guide-unlock-actions">' + actions + '</span>' : '') +
    '</div>';
}

function guideTaskBodyHTML(item, gate) {
  /* one start line at the top of every task, so nobody has to read to the end to find it */
  const actions = item.actionHTML ? item.actionHTML() : '';
  const start = gate ? guideUnlockHTML(item, gate.done, actions)
    : (actions ? '<div class="guide-task-actions">' + actions + '</div>' : '');
  if (item.bodyHTML) return start + item.bodyHTML();
  const leftParts = [];
  if (item.objective) leftParts.push(guideIABlock('OBJECTIVE', '<p class="guide-p">' + esc(item.objective) + '</p>'));
  if (item.textHTML || item.body) leftParts.push(guideIABlock('INSTRUCTIONS', item.textHTML || item.body));
  if (item.outcome) leftParts.push(guideIABlock('EXPECTED OUTCOME', '<p class="guide-p">' + item.outcome + '</p>', 'outcome'));

  const rightParts = [];
  if (item.videoSrc) {
    rightParts.push(guideVideo(item.videoSrc, item.videoLabel || item.title));
  }
  if (item.calloutHTML) {
    rightParts.push('<div class="guide-ia-block"><div class="guide-ia-kicker">CONTEXTUAL GUIDANCE</div>' + item.calloutHTML + '</div>');
  }
  return start + guideSplitLayout(leftParts.join(''), rightParts.join(''));
}

function guideAccHTML(item, isOpen, fnName, st, idx) {
  const isReview = fnName !== 'toggleGuideTask';
  const hasVid = guideTaskHasVideo(item);
  const isDone = st && (st.completed || st.viewed.includes(item.id));
  const gate = !isReview && st && !st.completed && hasVid ? { done: !!isDone } : null;
  const content = guideTaskBodyHTML(item, gate);
  const titleText = typeof idx === 'number' ? (idx + 1) + '. ' + item.title : item.title;

  let taskBadge = '';
  if (!isReview && st && !st.completed) {
    if (isDone) {
      taskBadge = '<span class="badge b-approved no-dot guide-task-badge">' + ic('check', 11) + '<span>Done</span></span>';
    } else if (hasVid) {
      taskBadge = '<span class="badge b-draft no-dot guide-task-badge"><span>Video / Tutorial</span></span>';
    } else {
      taskBadge = '<span class="badge b-draft no-dot guide-task-badge"><span>Read</span></span>';
    }
  }

  return '<div class="guide-acc' + (isOpen ? ' open' : '') + '" data-gacc="' + item.id + '">' +
    '<button type="button" class="guide-acc-btn" aria-expanded="' + isOpen + '" onclick="' + fnName + '(\'' + item.id + '\')">' +
    '<span class="ic-tile md">' + ic(item.icon, 16) + '</span>' +
    '<span class="guide-acc-meta"><span class="guide-acc-t">' + esc(titleText) + '</span>' +
    (item.sub ? '<span class="guide-acc-sub">' + esc(item.sub) + '</span>' : '') +
    '</span>' +
    '<span class="guide-acc-right">' +
    taskBadge +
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

  /* until every task of the step counts, Next looks locked (aria-disabled, not disabled, so a click can still
     take the user to the task that is missing) */
  const locked = !st.completed && !stepDone;
  const lockAttrs = locked ? ' aria-disabled="true" title="' + GUIDE_UNLOCK_TIP + '"' : '';
  let rightFoot = '';
  if (nextStep) {
    rightFoot = '<div class="guide-foot-right">' +
      '<button type="button" class="btn btn-md btn-primary guide-gate-btn' + (locked ? ' is-locked' : '') + '" id="guideNextBtn"' + lockAttrs + ' onclick="guideNextStep(' + nextStep.n + ')">' +
      '<span class="gg-lock">' + ic('lock', 14) + '</span><span>Next: ' + esc(nextStep.short) + '</span><span class="gg-go">' + ic('cright', 14) + '</span></button>' +
      '</div>';
  } else if (!st.completed) {
    rightFoot = '<div class="guide-foot-right">' +
      '<button type="button" class="btn btn-md btn-primary guide-gate-btn' + (locked ? ' is-locked' : '') + '" id="guideFinishBtn"' + lockAttrs + ' onclick="completeGuide()">' +
      '<span class="gg-lock">' + ic('lock', 14) + '</span><span class="gg-go">' + ic('check', 14) + '</span><span>Complete Guide</span></button>' +
      '</div>';
  } else {
    rightFoot = '<span></span>';
  }

  /* "How to use this Guide" now lives in the hero subtitle (it repeated it); the step's progress moved from the
     header into the sticky footer, beside the Next it unlocks */
  return '<div class="guide-main-hd">' +
    '<div class="guide-main-hd-txt"><h3>' + esc(cur.title) + '</h3>' + (cur.desc ? '<p>' + esc(cur.desc) + '</p>' : '') + '</div>' +
    '<div class="guide-main-hd-actions">' +
    '<button type="button" class="btn btn-sm" id="guideExpandAll" onclick="toggleGuideExpandAll()">' +
    ic(allOpen ? 'shrink' : 'expand', 14) + '<span>' + (allOpen ? 'Collapse all' : 'Expand all') + '</span></button>' +
    '</div>' +
    '</div>' +
    '<div class="guide-acc-list">' +
    cur.tasks.map((t, idx) => guideAccHTML(t, guideOpen.has(t.id), 'toggleGuideTask', st, idx)).join('') +
    '</div>' +
    /* sticky inside this card: it rides the bottom of the screen while the step is in view and settles at the
       card's end, so it never covers anything below the card */
    '<div class="guide-foot" id="guideFoot">' +
    (prevStep ? '<button type="button" class="btn btn-md guide-foot-back" onclick="setGuideStep(' + prevStep.n + ')" aria-label="Back to ' + esc(prevStep.short) + '" title="Back to ' + esc(prevStep.short) + '">' + ic('cleft', 14) +
      '<span class="guide-back-full">' + esc(prevStep.short) + '</span><span class="guide-back-short">Back</span></button>' : '') +
    '<span class="guide-foot-prog"><span>Step <b>' + cur.n + '</b> of ' + GUIDE_STEPS.length + '</span>' +
    (!st.completed ? '<span class="badge no-dot ' + (stepDone ? 'b-approved' : 'b-issued') + '" id="guideStepCount">' + prog.done + ' / ' + prog.total + ' done</span>' : '') +
    '</span>' +
    rightFoot +
    '</div>';
}

/* the footer is stuck while the card's end is below the screen edge; .stuck draws a firmer top edge on it */
function guideSyncFootStuck() {
  const foot = document.getElementById('guideFoot');
  const card = document.getElementById('guideMainCard');
  if (!foot || !card) return;
  foot.classList.toggle('stuck', card.getBoundingClientRect().bottom - foot.getBoundingClientRect().bottom > 2);
  /* the Demo view dock lifts by this much while the bar is stuck (guide.css, body:has(.guide-foot.stuck)) */
  document.documentElement.style.setProperty('--guide-foot-h', foot.offsetHeight + 'px');
}

function guideBindFoot() {
  const sc = document.querySelector('.content');
  if (sc && !sc.dataset.guideFoot) {
    sc.dataset.guideFoot = '1';
    sc.addEventListener('scroll', guideSyncFootStuck, { passive: true });
    window.addEventListener('resize', guideSyncFootStuck);
  }
  if (guideFootRO) guideFootRO.disconnect();
  const card = document.getElementById('guideMainCard');
  if (card && typeof ResizeObserver !== 'undefined') {
    guideFootRO = new ResizeObserver(guideSyncFootStuck);
    guideFootRO.observe(card);
  }
  guideSyncFootStuck();
}

/* Approver & BC admin tasks: a section of its own after the step card, not a tab or a switch. The 4 steps are
   everyone's path and these come after it. Reviewer roles get a "Recommended" badge beside the title; the
   title already says who the tasks are for. The step's sticky footer is bounded by its card, so it never
   covers this section. */
function guideRoleSectionHTML(st, isReviewer) {
  return '<section class="guide-role" id="guideRole" aria-labelledby="guideRoleTitle">' +
    '<div class="guide-role-hd">' +
    '<h3 id="guideRoleTitle">Approver &amp; BC admin tasks</h3>' +
    (isReviewer ? '<span class="badge b-issued no-dot">Recommended</span>' : '<span class="badge no-dot">Optional</span>') +
    '</div>' +
    '<div class="guide-card guide-role-card" id="guideRoleCard">' +
    '<div class="guide-acc-list">' +
    GUIDE_REVIEW.map(r => guideAccHTML(r, guideReviewOpen.has(r.id), 'toggleGuideReview', st)).join('') +
    '</div>' +
    '</div>' +
    '</section>';
}

/* the hero's "n tasks for your role" link: the section sits under a long step card, so reviewers get a way in */
function guideJumpToRole() {
  const sec = document.getElementById('guideRole');
  const card = document.getElementById('guideRoleCard');
  if (!sec) return;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  if (card) {
    card.classList.remove('flash');
    void card.offsetWidth;
    card.classList.add('flash');
  }
  const first = sec.querySelector('.guide-acc-btn');
  if (first) first.focus({ preventScroll: true });
}

function renderGuide() {
  const st = guideSyncRole();
  const cur = GUIDE_STEPS.find(s => s.n === guideStep) || GUIDE_STEPS[0];
  const curRole = typeof ROLE !== 'undefined' ? ROLE : 'requestor';
  const isReviewer = guideIsReviewerRole(curRole);

  /* the old "How to use this Guide" box said the same thing as this line, so the two are merged here */
  const heroSub = st.completed
    ? 'Follow the item code process from start to end. Pick a step to see its tasks, or try the interactive tutorials inside.'
    : 'Start with Step 1. In each section, choose to run the interactive tutorial or watch the video (optional) to unlock the next step.';

  const roleJump = isReviewer
    ? '<div class="guide-hero-actions"><button type="button" class="btn btn-sm btn-ghost guide-role-jump" onclick="guideJumpToRole()" aria-controls="guideRole">' +
      '<span>' + GUIDE_REVIEW.length + ' tasks for your role</span>' + ic('chev', 14) + '</button></div>'
    : '';

  setView(
    '<div class="guide-wrap guide-enter">' +
    '<section class="guide-card guide-hero">' +
    '<div class="guide-hero-top">' +
    '<span class="ic-tile">' + ic('book', 18) + '</span>' +
    '<div class="guide-hero-txt"><h2>How ICMS works</h2><p>' + heroSub + '</p></div>' +
    roleJump +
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
    '<section class="guide-card guide-main" id="guideMainCard" role="tabpanel">' +
    guideMainInnerHTML(cur, st) +
    '</section>' +
    guideRoleSectionHTML(st, isReviewer) +
    '</div>'
  );
  guideBindVideos();
  guideBindFoot();
}

function guideScrollToEl(el) {
  if (!el) return;
  const container = document.querySelector('.content');
  if (!container) return;
  const cRect = container.getBoundingClientRect();
  const eRect = el.getBoundingClientRect();
  const padTop = 16;
  /* inside the step card the sticky footer (and the Demo view dock riding on it) covers the bottom of the
     screen; keep targets clear of both */
  const foot = document.getElementById('guideFoot');
  const inCard = !!(foot && el.closest('#guideMainCard'));
  const dock = inCard ? document.querySelector('.role-dock') : null;
  const padBot = 24 + (inCard ? foot.offsetHeight + 16 : 0) + (dock ? dock.offsetHeight + 12 : 0);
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

/* video length as m:ss ("" until the metadata knows it); guideBindVideos called this but it was never defined */
function guideFormatDuration(sec) {
  if (!isFinite(sec) || sec <= 0) return '';
  const s = Math.round(sec);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

/* inline previews only show their length; watching (and what it unlocks) is tracked in guideOpenVideo */
function guideBindVideos() {
  document.querySelectorAll('#guideMainCard .guide-vid-thumb').forEach(b => {
    if (b.dataset.gbound) return;
    b.dataset.gbound = '1';
    const v = b.querySelector('video');
    const durEl = b.querySelector('.guide-vid-dur');
    if (!v || !durEl) return;
    const setDur = () => {
      const formatted = guideFormatDuration(v.duration);
      if (formatted) {
        durEl.textContent = formatted;
        durEl.hidden = false;
      }
    };
    if (v.readyState >= 1) setDur();
    v.addEventListener('loadedmetadata', setDur);
  });
}

function guideMarkSubViewed(subId) {
  const st = guideLoadState();
  if (!st.viewed.includes(subId)) {
    st.viewed.push(subId);
    guideSaveState(st);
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

  cur.tasks.forEach(t => {
    const box = document.querySelector('[data-gunlock="' + t.id + '"]');
    if (!box || box.classList.contains('done') || !st.viewed.includes(t.id)) return;
    box.classList.add('done');
    const icEl = box.querySelector('.guide-unlock-ic');
    if (icEl) icEl.innerHTML = ic('check', 14);
    const tEl = box.querySelector('.guide-unlock-t');
    if (tEl) tEl.textContent = 'Done';
  });

  const locked = !st.completed && !stepDone;
  ['guideNextBtn', 'guideFinishBtn'].forEach(id => {
    const b = document.getElementById(id);
    if (!b) return;
    const was = b.classList.contains('is-locked');
    b.classList.toggle('is-locked', locked);
    if (locked) {
      b.setAttribute('aria-disabled', 'true');
      b.setAttribute('title', GUIDE_UNLOCK_TIP);
    } else {
      b.removeAttribute('aria-disabled');
      b.removeAttribute('title');
      if (was) {
        b.classList.remove('unlock-pop');
        void b.offsetWidth;
        b.classList.add('unlock-pop');
      }
    }
  });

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

/* a click on the locked Next: open the first task that still counts, bring its unlock line into view and
   light it up, instead of a button that silently does nothing */
function guideNudgeUnlock(cur, st) {
  const t = cur && cur.tasks.find(x => !st.viewed.includes(x.id));
  if (!t) return false;
  const wasOpen = guideOpen.has(t.id);
  if (!wasOpen) guideToggleEl('[data-gacc="' + t.id + '"]', guideOpen, t.id);
  setTimeout(() => {
    const box = document.querySelector('[data-gunlock="' + t.id + '"]');
    guideScrollToEl(box || document.querySelector('[data-gacc="' + t.id + '"]'));
    if (box) {
      box.classList.remove('flash');
      void box.offsetWidth;
      box.classList.add('flash');
    }
  }, wasOpen ? 0 : 320);
  return true;
}

function guideNextStep(n) {
  const st = guideLoadState();
  const cur = GUIDE_STEPS.find(s => s.n === guideStep);
  if (cur && !st.completed && !guideIsStepDone(cur.n, st) && guideNudgeUnlock(cur, st)) return;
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
  const cur = GUIDE_STEPS.find(s => s.n === guideStep);
  if (cur && !st.completed && !guideIsStepDone(cur.n, st) && guideNudgeUnlock(cur, st)) return;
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
  guideSubOpen.clear();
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
  guideBindFoot();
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
  /* opening counts only for read-only tasks; a video task counts once its video plays or its tutorial starts */
  if (!wasOpen && task && !guideTaskHasVideo(task)) {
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
    const readIds = cur.tasks.filter(t => !guideTaskHasVideo(t)).map(t => t.id);
    if (readIds.length) guideMarkViewed(readIds);
  }
  guideSyncExpandAllBtn(cur);
}
