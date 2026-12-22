import { sel, swatches } from './components.js';
import {
  ALLD,
  AREAS,
  CARDS,
  CATS,
  CURRENCIES,
  DEMO_KEY,
  GOAL_IDEAS,
  H0,
  HABIT_IDEAS,
  LOOKS,
  MOBILE_PRIMARY,
  PRIORITIES,
  REAL_KEY,
  REC_FREQS,
  SPEND,
  TGF,
  VIEWS,
  W3
} from './constants.js';
import { renderCalendar } from './pages/calendar.js';
import { renderGoals } from './pages/goals.js';
import { renderHabits } from './pages/habits.js';
import { renderHealth } from './pages/health.js';
import { renderJournal } from './pages/journal.js';
import { renderMe } from './pages/me.js';
import { renderMoney } from './pages/money.js';
import { renderTasks } from './pages/tasks.js';
import { renderToday, T } from './pages/today.js';
import { renderStudy } from './pages/study.js';
import { renderYear } from './pages/year.js';
import { parseQuick } from './quickadd.js';
import { renderSearchResults } from './search.js';
import {
  blank,
  ctx,
  D,
  day,
  fix,
  isValidBackup,
  logTimer,
  now,
  readS,
  sample,
  soon,
  store,
  timerLeft,
  water,
  wkStart
} from './state.js';
import {
  clearDanglingLinks,
  isRecurring,
  normalizeTask,
  skipTaskOn,
  taskBadgeCount,
  toggleTaskOn
} from './tasks.js';
import {
  $,
  $$,
  beep,
  cl,
  dt,
  ensureAudio,
  esc,
  gap,
  hm,
  ic,
  key,
  mins,
  nice,
  num,
  p2,
  plus,
  uid
} from './utils.js';

const PAGES = {
  today: renderToday,
  tasks: renderTasks,
  week: renderCalendar,
  goals: renderGoals,
  habits: renderHabits,
  study: renderStudy,
  health: renderHealth,
  money: renderMoney,
  journal: renderJournal,
  year: renderYear,
  me: renderMe
};

/* Toast + Undo */
let toastTimer;
function toast(m, undo) {
  const t = $('#toast');
  t.innerHTML =
    '<span></span>' +
    (undo ? '<button type="button" class="btn" style="border-color:currentColor;background:none">Undo</button>' : '');
  t.firstChild.textContent = m;
  t.classList.add('on');
  t.onclick = ev => {
    if (ev.target.tagName !== 'BUTTON') t.classList.remove('on');
  };
  if (undo) {
    t.lastChild.onclick = () => {
      undo();
      t.classList.remove('on');
    };
  }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 6000);
}

function del(m, f) {
  const snap = JSON.stringify(ctx.S);
  const wasDemo = ctx.demo;
  f();
  up();
  toast(m, () => {
    if (wasDemo !== ctx.demo) return;
    ctx.S = fix(JSON.parse(snap));
    up();
  });
}

/* Theme meta color sync */
function syncTheme() {
  document.body.dataset.look = ctx.S.look;
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', getComputedStyle(document.body).getPropertyValue('--bg').trim() || '#ffffff');
}

/* Render engine */
const tw = {};
let lastViewKey = '';
let lastRoute = '';
let colAssign = {};

function render(keep = true) {
  const y = scrollY;
  const activeId = document.activeElement?.id;
  const m = $('#main');
  syncTheme();

  const hide = k => ctx.S.off[k] && (k === 'study' || k === 'money');
  const badge = taskBadgeCount(now());
  $('#nav').innerHTML =
    `<div class="logo">2027<small>${esc(ctx.S.name ? ctx.S.name + "'s planner" : 'My planner')}</small></div>` +
    Object.entries(VIEWS)
      .filter(([k]) => !hide(k))
      .map(
        ([k, [l, i]]) =>
          `<button type="button" data-a="go" data-k="${k}" class="${MOBILE_PRIMARY.includes(k) ? '' : 'x'}" ${k === ctx.view ? 'aria-current="page"' : ''}>${ic(i)}<span class="nlbl">${l}</span>${k === 'tasks' && badge ? `<span class="nbadge" aria-label="${badge} open tasks">${badge}</span>` : ''}</button>`
      )
      .join('') +
    `<button type="button" id="more" data-a="more" ${MOBILE_PRIMARY.includes(ctx.view) ? '' : 'aria-current="page"'}>${ic('menu')}More</button>`;

  const topbar = $('#topbar');
  if (topbar) {
    topbar.innerHTML = `<button type="button" class="gsearch" data-a="gsearch" aria-label="Search anything">${ic('search')}<span>Search anything… tasks, events, notes, goals</span><kbd>Ctrl K</kbd></button><button type="button" class="btn p qcap" data-a="capture">${ic('plus')}<span>New</span></button>`;
  }

  const backupOverdue =
    !ctx.demo &&
    ctx.S.setup &&
    Object.keys(ctx.S.days).length >= 10 &&
    (!ctx.S.backup || gap(ctx.S.backup, now()) >= 14);

  $('#banner').innerHTML =
    (ctx.demo
      ? `<div class="note"><span>Sample planner, set in June 2027. Tap anything, your own data is untouched.</span><button type="button" class="btn" data-a="undemo">Use my own</button></div>`
      : '') +
    (ctx.canSave
      ? ''
      : `<div class="note"><span>This browser is not letting the planner save. Open it in Chrome, Edge or Safari outside private mode.</span></div>`) +
    (backupOverdue
      ? `<div class="note"><span>${ctx.S.backup ? 'It has been a while since your last backup.' : 'You have no backup yet.'}</span><button type="button" class="btn" data-a="bsave">Save a backup</button></div>`
      : '');

  const scrollPositions = $$('.scroll,.pills', m).map(e => e.scrollLeft);
  const sameView = lastViewKey === ctx.view + ctx.mon;
  const routeChanged = lastRoute !== ctx.view;
  lastViewKey = ctx.view + ctx.mon;
  lastRoute = ctx.view;

  m.innerHTML = PAGES[ctx.view]();

  if (routeChanged && !keep) {
    m.classList.remove('swap');
    void m.offsetWidth;
    m.classList.add('swap');
  }

  // Masonry column balancing (3 cols >=1180, 2 cols >=720, 1 col <720)
  for (const c of $$('.cols', m)) {
    const vw = Math.min(innerWidth, document.documentElement.clientWidth, screen.width || 9999);
    const n = vw < 720 ? 1 : vw < 1180 ? 2 : 3;
    const children = [...c.children];
    if (n === 1 || children.length <= 1) {
      c.style.display = 'grid';
      continue;
    }
    const colsCount = Math.min(n, children.length);
    const assignId = c.dataset.cols + colsCount + children.map(x => x.dataset.c).join(',');
    const cs = Array.from({ length: colsCount }, () => {
      const d = document.createElement('div');
      d.className = 'col';
      return d;
    });
    c.replaceChildren(...cs);
    if (!colAssign[assignId]) {
      const h = Array(colsCount).fill(0);
      const a = [];
      children.forEach(x => cs[0].append(x));
      const hs = children.map(x => x.offsetHeight);
      hs.forEach((v, i) => {
        const j = h.indexOf(Math.min(...h));
        h[j] += v + 16;
        a[i] = j;
      });
      colAssign[assignId] = a;
    }
    children.forEach((x, i) => cs[colAssign[assignId][i]].append(x));
  }

  // Animate progress indicators smoothly between renders
  for (const e of $$('[data-tw]', m)) {
    const k = ctx.view + ctx.cur + e.dataset.tw;
    const v = e.style.getPropertyValue('--v');
    if (tw[k] != null && tw[k] !== v) {
      e.style.setProperty('--v', tw[k]);
      e.getBoundingClientRect();
      getComputedStyle(e).getPropertyValue('--v');
      e.style.setProperty('--v', v);
    }
    tw[k] = v;
  }

  $$('.scroll,.pills', m).forEach((e, i) => {
    const h = $('th.on', e);
    if (sameView) e.scrollLeft = scrollPositions[i] || 0;
    else if (h) e.scrollLeft = h.offsetLeft - e.clientWidth + 80;
  });

  if (keep) {
    scrollTo(0, y);
    if (activeId) document.getElementById(activeId)?.focus({ preventScroll: true });
  } else {
    scrollTo(0, 0);
  }

  if (brTimer) stopBr();
}

const up = () => {
  store();
  render();
};

/* Dialog & Forms */
const dlg = $('#dlg');
let onsave = null;
let ondel = null;

function form(title, fs, v, save, rm, wide = false) {
  const F = fs
    .map(([k, l, t = 'text', o]) => {
      const id = 'f_' + k;
      const x = v[k];
      if (t === 'days') {
        return `<div class="f">${l}<div class="acts" data-days="${k}">${[1, 2, 3, 4, 5, 6, 0]
          .map(
            d =>
              `<button type="button" class="chip" data-a="dayt" data-n="${d}" aria-pressed="${(x || []).includes(d)}">${W3[d]}</button>`
          )
          .join('')}</div></div>`;
      }
      return `<label>${l}${
        t === 'select'
          ? sel(id, o, x)
          : t === 'area'
            ? `<textarea id="${id}" placeholder="${esc(o || '')}">${esc(x)}</textarea>`
            : `<input id="${id}" type="${t}" ${t === 'number' ? 'step="any" inputmode="decimal"' : ''} ${o === 1 ? 'required' : ''} value="${esc(x)}">`
      }</label>`;
    })
    .join('');

  dlg.className = wide ? 'wide' : '';
  dlg.innerHTML = `<form data-s="dlg"><h2 style="font-size:26px">${esc(title)}</h2>${F}<div class="row sp wrap"><span>${rm ? '<button type="button" class="btn" data-a="dlgdel">Delete</button>' : ''}</span><span class="row"><button type="button" class="btn" data-a="close">Cancel</button><button type="submit" class="btn p">Save</button></span></div></form>`;

  onsave = () => {
    const r = {};
    for (const [k, , t = 'text'] of fs) {
      r[k] =
        t === 'days'
          ? $$(`[data-days="${k}"] [aria-pressed=true]`, dlg).map(b => +b.dataset.n)
          : t === 'number'
            ? $('#f_' + k).value === ''
              ? ''
              : num($('#f_' + k).value)
            : $('#f_' + k).value.trim();
    }
    dlg.close();
    save(r);
    up();
  };
  ondel = rm;
  dlg.showModal();
  $('input,textarea', dlg)?.focus();
}

const crud =
  (list, title, fs, def, pre = x => x, post = x => x) =>
  d => {
    const o = d.id && ctx.S[list].find(x => x.id === d.id);
    form(
      o ? 'Edit ' + title : 'New ' + title,
      fs(),
      o ? pre({ ...o }) : def(d),
      r => {
        r = post(r, o);
        if (o) Object.assign(o, r);
        else ctx.S[list].push({ id: uid(), ...r });
      },
      o &&
        (() => {
          dlg.close();
          del('Deleted.', () => {
            ctx.S[list] = ctx.S[list].filter(x => x !== o);
          });
        })
    );
  };

/* Breathing & Focus Timer loop */
let brTimer = null;
function stopBr() {
  clearTimeout(brTimer);
  brTimer = null;
  const b = $('#brb');
  if (b) {
    b.textContent = 'Start';
    b.style.cssText = '--s:1;--t:.4s';
  }
}

function startBr() {
  const p = ctx.brp.split(',').map(Number);
  const L = ['Breathe in', 'Hold', 'Breathe out', 'Hold'];
  let i = 0;
  const step = () => {
    const b = $('#brb');
    if (!b) {
      brTimer = null;
      return;
    }
    while (!p[i % 4]) i++;
    const j = i % 4;
    b.textContent = L[j];
    b.style.setProperty('--t', p[j] + 's');
    b.style.setProperty('--s', j < 2 ? 1.35 : 0.8);
    i++;
    brTimer = setTimeout(step, p[j] * 1000);
  };
  step();
}

setInterval(() => {
  const todayKey = now();
  if (todayKey !== ctx.seen) {
    if (ctx.cur === ctx.seen) ctx.cur = todayKey;
    ctx.seen = todayKey;
    if (!dlg.open) render();
  }
  const t = ctx.S.timer;
  if (!t || t.rem != null) return;
  const l = timerLeft();
  const c = $('#clock');
  if (l <= 0) {
    const k = ctx.demo ? now() : key(new Date(t.end));
    logTimer(t.len, k);
    store();
    beep();
    if (!/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) render();
    else if (c) c.textContent = 'Done';
    toast(`Focus session done. ${hm(t.len)} logged.`);
  } else if (c) {
    c.textContent = p2(Math.floor(l / 60)) + ':' + p2(l % 60);
  }
}, 500);

/* Onboarding */
function welcome() {
  dlg.className = 'wide';
  dlg.innerHTML = `<form data-s="hello">
    <div class="row sp wrap">
      <h2 tabindex="-1" autofocus style="font-size:36px;outline:0">Your 2027 starts here</h2>
      <button type="button" class="btn" data-a="demo">See a filled-in one</button>
    </div>
    <p>One minute to set up. You can change all of it later.</p>
    <div class="times">
      <label>Your name<input id="w_n" autocomplete="given-name" value="${esc(ctx.S.name)}"></label>
      <label>Currency${sel('w_c', CURRENCIES, ctx.S.cur)}</label>
    </div>
    <label>Water a day (ml)<input id="w_w" type="number" step="50" min="250" value="${num(ctx.S.tg.water)}"></label>
    <div class="f">Colour${swatches()}</div>
    <div class="f">What do you want to track?<div class="acts">${Object.entries(CARDS)
      .map(
        ([k, [l]]) =>
          `<button type="button" class="chip" data-a="wtog" data-k="${k}" aria-pressed="${!ctx.S.off[k]}">${l}</button>`
      )
      .join('')}</div></div>
    <div class="f">Two or three habits to begin with<div class="acts">${HABIT_IDEAS.slice(0, 8)
      .map(h => `<button type="button" class="chip" data-a="hpick" data-t="${esc(h)}" aria-pressed="false">${esc(h)}</button>`)
      .join('')}</div></div>
    <p class="sm mut">What you write is saved only in this browser, on this device.</p>
    <button type="submit" class="btn p" style="min-height:54px">Start my planner</button>
  </form>`;
  if (!dlg.open) dlg.showModal();
}

/* Navigation */
function go(v) {
  if (!Object.hasOwn(PAGES, v)) v = 'today';
  ctx.view = v;
  if (v === 'habits' || v === 'money') ctx.mon = ctx.cur.slice(0, 7);
  render(false);
  if (location.hash.slice(1) !== v) {
    try {
      history.replaceState(null, '', '#' + v);
    } catch {
      // Ignore history errors
    }
  }
}

/* Actions */
const A = {
  go: d => {
    if (dlg.open) dlg.close();
    go(d.k);
  },
  goto: d => {
    ctx.cur = d.k;
    render();
  },
  open: d => {
    ctx.cur = d.k;
    go('today');
  },
  mon: d => {
    ctx.mon = d.k;
    render();
  },
  tab: d => {
    ctx.tab[d.v] = d.k;
    render();
  },
  ymode: d => {
    ctx.ymode = d.k;
    render();
  },
  clearq: () => {
    ctx.q = '';
    render();
    $('#srch')?.focus();
  },
  more: () => {
    dlg.className = '';
    dlg.innerHTML = `<div class="stack"><h2 style="font-size:26px">More</h2><div class="g2" style="grid-template-columns:1fr 1fr;gap:10px">${Object.entries(VIEWS)
      .filter(([k]) => !MOBILE_PRIMARY.includes(k) && !(ctx.S.off[k] && (k === 'study' || k === 'money')))
      .map(
        ([k, [l, i]]) =>
          `<button type="button" class="btn" style="min-height:62px" data-a="go" data-k="${k}">${ic(i)}${l}</button>`
      )
      .join('')}</div><button type="button" class="btn" data-a="close">Close</button></div>`;
    dlg.showModal();
  },
  gsearch: () => openGlobalSearch(),
  capture: () => openQuickCapture(),
  srchgo: d => {
    if (dlg.open) dlg.close();
    if (d.tab) ctx.tab[d.view] = d.tab;
    if (d.date && d.view === 'today') ctx.cur = d.date;
    if (d.date && d.view === 'week') ctx.cur = d.date;
    if (d.mon && d.view === 'money') ctx.mon = d.mon;
    if (d.type === 'Task' && d.id) {
      go('tasks');
      A.task({ id: d.id });
      return;
    }
    go(d.view || 'today');
  },
  tprio: d => {
    ctx.tab.taskPrio = d.k;
    render();
  },
  texpand: d => {
    ctx.tab.expTask = ctx.tab.expTask === d.id ? '' : d.id;
    render();
  },
  subtick: d => {
    const t = ctx.S.todos.find(x => x.id === d.id);
    if (!t?.subtasks?.[d.i]) return;
    t.subtasks[d.i].d = !t.subtasks[d.i].d;
    up();
  },
  tskip: d => {
    const t = ctx.S.todos.find(x => x.id === d.id);
    if (!t || !isRecurring(t)) return;
    const snap = JSON.stringify(ctx.S);
    skipTaskOn(t, d.k || now());
    up();
    toast(`Skipped ${t.t} for ${nice(d.k || now())}.`, () => {
      ctx.S = fix(JSON.parse(snap));
      up();
    });
  },
  tpin: d => {
    const t = ctx.S.todos.find(x => x.id === d.id);
    if (!t) return;
    const todayKey = now();
    t.pinnedDay = t.pinnedDay === todayKey ? '' : todayKey;
    up();
    toast(t.pinnedDay ? 'Pinned to Today.' : 'Unpinned from Today.');
  },
  task: d => openTaskDialog(d),
  step2task: d => {
    const exists = ctx.S.todos.find(x => x.goalId === d.goal && x.t === d.t && !x.done);
    if (exists) {
      toast('Already linked as a task.');
      openTaskDialog({ id: exists.id });
      return;
    }
    openTaskDialog({ preTitle: d.t, goal: d.goal });
  },
  topic2task: d => {
    const exists = ctx.S.todos.find(x => x.subjectId === d.sub && x.t === d.t && !x.done);
    if (exists) {
      toast('Already linked as a task.');
      openTaskDialog({ id: exists.id });
      return;
    }
    openTaskDialog({ preTitle: d.t, sub: d.sub });
  },
  close: () => dlg.close(),
  dlgdel: () => ondel?.(),
  dayt: (d, e) => e.setAttribute('aria-pressed', String(e.getAttribute('aria-pressed') !== 'true')),

  water: d => {
    const before = water(ctx.cur);
    (D().w ??= []).push(+d.ml);
    up();
    if (before < ctx.S.tg.water && water(ctx.cur) >= ctx.S.tg.water) toast('Water target reached.');
  },
  unwater: () => {
    D().w?.pop();
    up();
  },
  logsleep: () => {
    D().sl = { b: $('#slb').value || '23:00', u: $('#slu').value || '07:00' };
    up();
  },
  rate: d => {
    const o = D();
    o[d.k] = o[d.k] === +d.n ? 0 : +d.n;
    up();
  },
  inc: d => {
    const o = D();
    o[d.k] = Math.max(0, num(o[d.k]) + num(d.n));
    up();
  },
  exact: d =>
    form(d.l, [['x', d.l, 'number', 1]], { x: day(ctx.cur)[d.k] }, r => {
      D()[d.k] = Math.max(0, num(r.x));
    }),
  hab: d => {
    const h = (D(d.k).h ??= {});
    h[d.id] = h[d.id] ? 0 : 1;
    up();
  },
  meal: d => {
    const m = (D().meals ??= {});
    m[d.k] = m[d.k] ? 0 : 1;
    up();
  },
  pill: d => {
    const p = (D().p ??= {});
    p[d.id] = p[d.id] ? 0 : 1;
    up();
  },
  evdone: d => {
    const e = (D().ev ??= {});
    e[d.id] = e[d.id] ? 0 : 1;
    up();
  },
  topd: d => {
    const t = (D().top ??= []);
    t[d.i] ??= { t: '' };
    t[d.i].d = !t[d.i].d;
    up();
  },
  todo: d => {
    const t = ctx.S.todos.find(x => x.id === d.id);
    if (!t) return;
    toggleTaskOn(t, d.k || ctx.cur);
    up();
  },
  delr: d =>
    del('Deleted.', () => {
      ctx.S[d.l] = ctx.S[d.l].filter(x => x.id !== d.id);
    }),
  called: d => {
    const p = ctx.S.people.find(x => x.id === d.id);
    if (!p) return;
    if (p.last === now()) p.last = p.prev || '';
    else {
      p.prev = p.last;
      p.last = now();
    }
    up();
  },

  tlen: d => {
    ctx.tlen = +d.n;
    render();
  },
  tstart: () => {
    ctx.tsub = $('#tsub')?.value || '';
    ctx.S.timer = { s: ctx.tsub, len: ctx.tlen, end: Date.now() + ctx.tlen * 6e4 };
    ensureAudio();
    up();
  },
  tpause: () => {
    const t = ctx.S.timer;
    if (!t) return;
    if (t.rem != null) {
      t.end = Date.now() + t.rem * 1000;
      delete t.rem;
    } else {
      t.rem = timerLeft();
    }
    up();
  },
  tstop: () => {
    if (!ctx.S.timer) return;
    const m = Math.floor((ctx.S.timer.len * 60 - timerLeft()) / 60);
    logTimer(m, now());
    up();
    toast(m ? hm(m) + ' logged.' : 'Stopped before a minute, nothing logged.');
  },
  logstudy: () =>
    form(
      'Log study time',
      [
        ['m', 'Minutes', 'number', 1],
        ...(ctx.S.subjects.length
          ? [['s', 'Subject', 'select', [['', 'No subject'], ...ctx.S.subjects.map(s => [s.id, s.n])]]]
          : [])
      ],
      { m: 30 },
      r => {
        if (num(r.m) > 0) (D().study ??= []).push({ s: r.s || '', m: Math.round(num(r.m)) });
      }
    ),
  studyx: d =>
    del('Session deleted.', () => {
      ctx.S.days[d.k]?.study?.splice(+d.i, 1);
    }),

  breathe: () => (brTimer ? stopBr() : startBr()),
  habidea: d => {
    ctx.S.habits.push({ id: uid(), name: d.t, days: [...ALLD], from: now() });
    up();
  },
  quitidea: d => {
    ctx.S.quits.push({ id: uid(), n: d.t, since: now(), best: 0 });
    up();
  },
  goalidea: d => {
    const g = GOAL_IDEAS.find(x => x[0] === d.t);
    if (!g) return;
    ctx.S.goals.push({
      id: uid(),
      t: g[0],
      area: g[1],
      unit: g[2] || '',
      goal: g[3] || '',
      now: 0,
      q: 'All year',
      why: '',
      steps: []
    });
    up();
  },

  habit: crud(
    'habits',
    'habit',
    () => [
      ['name', 'Habit', 'text', 1],
      ['days', 'On these days', 'days']
    ],
    () => ({ days: ALLD }),
    x => x,
    (r, o) => ({ ...r, days: r.days.length ? r.days : [...ALLD], from: o?.from || now() })
  ),
  pilladd: crud(
    'pills',
    'supplement',
    () => [
      ['n', 'Name and amount, as on your label or prescription', 'text', 1],
      ['time', 'Time', 'time']
    ],
    () => ({ time: '09:00' })
  ),
  pillman: () => {
    dlg.className = '';
    dlg.innerHTML = `<div class="stack"><h2 style="font-size:26px">Supplements</h2><div>${ctx.S.pills
      .map(
        p =>
          `<div class="li"><span class="t">${esc(p.n)}</span><button type="button" class="ib q" data-a="pilledit" data-id="${esc(p.id)}" aria-label="Edit ${esc(p.n)}">${ic('pencil')}</button></div>`
      )
      .join('')}</div><button type="button" class="btn" data-a="close">Close</button></div>`;
    dlg.showModal();
  },
  pilledit: d => {
    dlg.close();
    A.pilladd(d);
  },
  person: crud(
    'people',
    'person',
    () => [
      ['n', 'Name', 'text', 1],
      ['every', 'Talk every how many days?', 'number'],
      ['b', 'Birthday', 'date']
    ],
    () => ({ every: 7 }),
    x => x,
    r => ({ ...r, every: Math.max(1, num(r.every, 7)) })
  ),
  quit: d => {
    const o = ctx.S.quits.find(x => x.id === d.id);
    form(
      o ? o.n : 'Days without',
      [
        ['n', 'Without what?', 'text', 1],
        ['since', 'Counting since (set to today if you slipped)', 'date', 1]
      ],
      o || { since: now() },
      r => {
        if (o) {
          const n = gap(o.since, now());
          if (r.since > o.since) o.best = Math.max(num(o.best), n);
          Object.assign(o, r);
        } else {
          ctx.S.quits.push({ id: uid(), best: 0, ...r });
        }
      },
      o &&
        (() => {
          dlg.close();
          del('Deleted.', () => {
            ctx.S.quits = ctx.S.quits.filter(x => x !== o);
          });
        })
    );
  },
  event: d => {
    const o = d.id && ctx.S.events.find(x => x.id === d.id);
    const k = d.k || ctx.cur;
    form(
      o ? 'Edit event' : 'New event',
      [
        ['t', 'What', 'text', 1],
        ['d', o && (o.rep || []).length ? 'Starting' : 'Date', 'date', 1],
        ['time', 'Time (leave empty for all day)', 'time'],
        ['dur', 'Length in minutes', 'number'],
        ['cat', 'Type', 'select', Object.keys(CATS)],
        ['rep', 'Repeat every week on', 'days'],
        ['yearly', 'Repeat every year', 'select', [['', 'No'], ['1', 'Yes']]],
        ...(o && (o.rep || []).length ? [['sk', `Skip ${nice(k)} only`, 'select', [['', 'No'], ['1', 'Yes']]]] : [])
      ],
      o ? { ...o, yearly: o.yearly ? '1' : '' } : { d: k, time: d.time || '', dur: 60, cat: 'Personal' },
      r => {
        const sk = r.sk;
        delete r.sk;
        r.yearly = !!r.yearly;
        r.dur = Math.max(5, num(r.dur, 60));
        if (r.rep.length) {
          while (!r.rep.includes(dt(r.d).getDay())) r.d = plus(r.d, 1);
        }
        if (o) {
          Object.assign(o, r);
          if (sk) (o.skip ??= []).push(k);
        } else {
          ctx.S.events.push({ id: uid(), skip: [], until: '', ...r });
        }
      },
      o &&
        (() => {
          dlg.close();
          del('Event deleted.', () => {
            ctx.S.events = ctx.S.events.filter(x => x !== o);
          });
        })
    );
  },
  goal: d => {
    const o = d.id && ctx.S.goals.find(x => x.id === d.id);
    form(
      o ? 'Edit goal' : 'New goal',
      [
        ['t', 'Goal', 'text', 1],
        ['area', 'Part of life', 'select', AREAS],
        ['q', 'When', 'select', ['All year', 'Q1', 'Q2', 'Q3', 'Q4']],
        ['why', 'Why it matters', 'area'],
        ['goal', 'Number to reach (optional)', 'number'],
        ['unit', 'Of what? books, km, months'],
        ['steps', 'Steps, one per line', 'area']
      ],
      o ? { ...o, steps: (o.steps || []).map(s => s.t).join('\n') } : { area: 'Growth', q: 'All year' },
      r => {
        const next = {
          ...r,
          now: num(o?.now),
          steps: r.steps
            .split('\n')
            .map(s => s.trim())
            .filter(Boolean)
            .map(t => ({ t, d: !!o?.steps?.find(s => s.t === t)?.d }))
        };
        if (o) Object.assign(o, next);
        else ctx.S.goals.push({ id: uid(), ...next });
      },
      o &&
        (() => {
          dlg.close();
          del('Goal deleted.', () => {
            ctx.S.goals = ctx.S.goals.filter(x => x !== o);
            clearDanglingLinks('goalId', o.id);
          });
        })
    );
  },
  gnow: d => {
    const g = ctx.S.goals.find(x => x.id === d.id);
    if (!g) return;
    g.now = Math.max(0, num(g.now) + num(d.n));
    up();
  },
  gstep: d => {
    const s = ctx.S.goals.find(x => x.id === d.id)?.steps[d.i];
    if (!s) return;
    s.d = !s.d;
    up();
  },
  gdone: d => {
    const g = ctx.S.goals.find(x => x.id === d.id);
    if (!g) return;
    g.done = !g.done;
    up();
    if (g.done) toast('Goal done. Well earned.');
  },
  wheel: d => {
    ctx.S.wheel[d.k] = ctx.S.wheel[d.k] === +d.n ? +d.n - 1 : +d.n;
    up();
  },
  wgd: d => {
    const g = ctx.S.weeks[wkStart(ctx.cur)]?.g?.[d.i];
    if (!g) return;
    g.d = !g.d;
    up();
  },
  wgx: d =>
    del('Deleted.', () => {
      ctx.S.weeks[wkStart(ctx.cur)]?.g?.splice(+d.i, 1);
    }),
  subject: d => {
    const o = d.id && ctx.S.subjects.find(x => x.id === d.id);
    form(
      o ? 'Edit subject' : 'New subject',
      [['n', 'Subject', 'text', 1]],
      o ? { ...o } : {},
      r => {
        if (o) Object.assign(o, r);
        else ctx.S.subjects.push({ id: uid(), topics: [], ...r });
      },
      o &&
        (() => {
          dlg.close();
          del('Subject deleted.', () => {
            ctx.S.subjects = ctx.S.subjects.filter(x => x !== o);
            clearDanglingLinks('subjectId', o.id);
          });
        })
    );
  },
  exam: crud(
    'exams',
    'exam or deadline',
    () => [
      ['n', 'Name', 'text', 1],
      ['d', 'Date', 'date', 1]
    ],
    () => ({ d: plus(now(), 30) })
  ),
  topic: d => {
    const t = ctx.S.subjects.find(x => x.id === d.id)?.topics?.[d.i];
    if (!t) return;
    t.d = !t.d;
    up();
  },
  topicx: d =>
    del('Deleted.', () => {
      ctx.S.subjects.find(x => x.id === d.id)?.topics?.splice(+d.i, 1);
    }),
  tx: crud(
    'tx',
    'entry',
    () => [
      ['a', 'Amount', 'number', 1],
      ['k', 'Kind', 'select', [['out', 'Spent'], ['in', 'Came in']]],
      ['c', 'Category (for spending)', 'select', SPEND],
      ['t', 'What for?'],
      ['d', 'Date', 'date', 1]
    ],
    () => ({ k: 'out', c: 'Food', d: ctx.view === 'money' && ctx.mon !== ctx.cur.slice(0, 7) ? ctx.mon + '-01' : ctx.cur }),
    x => x,
    r => ({ ...r, a: Math.abs(num(r.a)) })
  ),
  budgets: () =>
    form(
      'Monthly budgets',
      SPEND.map(c => [c, c, 'number']),
      ctx.S.budgets,
      r => {
        ctx.S.budgets = r;
      }
    ),
  pot: crud(
    'pots',
    'savings goal',
    () => [
      ['n', 'Saving for', 'text', 1],
      ['goal', 'Target amount', 'number', 1],
      ['have', 'Saved so far', 'number']
    ],
    () => ({ have: 0 })
  ),
  potadd: d => {
    const p = ctx.S.pots.find(x => x.id === d.id);
    if (!p) return;
    form('Add to ' + p.n, [['a', 'Amount (use a minus to take out)', 'number', 1]], {}, r => {
      p.have = Math.max(0, num(p.have) + num(r.a));
    });
  },
  bill: crud(
    'bills',
    'bill',
    () => [
      ['n', 'Name', 'text', 1],
      ['a', 'Amount each month', 'number', 1],
      ['day', 'Day of the month', 'number', 1]
    ],
    () => ({ day: 1 }),
    x => x,
    r => ({ ...r, day: cl(Math.round(num(r.day, 1)), 1, 31) })
  ),
  paid: d => {
    const k = ctx.mon + ':' + d.id;
    ctx.S.paid[k] = ctx.S.paid[k] ? 0 : 1;
    up();
  },
  note: d => {
    const o = d.id && ctx.S.notes.find(x => x.id === d.id);
    form(
      o ? 'Edit note' : 'New note',
      [
        ['t', 'Title'],
        ['b', 'Note', 'area']
      ],
      o ? { ...o } : {},
      r => {
        if (o) Object.assign(o, { ...r, ts: Date.now() });
        else ctx.S.notes.push({ id: uid(), ...r, ts: Date.now() });
      },
      o &&
        (() => {
          dlg.close();
          del('Note deleted.', () => {
            ctx.S.notes = ctx.S.notes.filter(x => x !== o);
            clearDanglingLinks('noteId', o.id);
          });
        })
    );
  },
  list: crud(
    'lists',
    'list',
    () => [['n', 'List name', 'text', 1]],
    () => ({}),
    x => x,
    (r, o) => ({ ...r, i: o?.i || [] })
  ),
  lid: d => {
    const x = ctx.S.lists.find(l => l.id === d.id)?.i?.[d.i];
    if (!x) return;
    x.d = !x.d;
    up();
  },
  lix: d =>
    del('Deleted.', () => {
      ctx.S.lists.find(l => l.id === d.id)?.i?.splice(+d.i, 1);
    }),
  targets: () =>
    form(
      'Daily targets',
      TGF.map(([k, l]) => [k, l, 'number', 1]),
      ctx.S.tg,
      r => {
        for (const k in r) {
          if (num(r[k]) > 0) ctx.S.tg[k] = num(r[k]);
        }
      }
    ),
  qfill: d => {
    const i = $('#qadd');
    if (!i) return;
    i.value = d.t;
    i.focus();
  },
  look: d => {
    if (!Object.hasOwn(LOOKS, d.k)) return;
    ctx.S.look = d.k;
    syncTheme();
    store();
    $$('.sw button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === d.k)));
  },
  toggle: d => {
    ctx.S.off[d.k] = !ctx.S.off[d.k];
    colAssign = {};
    up();
  },
  wtog: (d, e) => {
    ctx.S.off[d.k] = !ctx.S.off[d.k];
    e.setAttribute('aria-pressed', String(!ctx.S.off[d.k]));
  },
  hpick: (d, e) => e.setAttribute('aria-pressed', String(e.getAttribute('aria-pressed') !== 'true')),

  bsave: async () => {
    const filename = `2027 planner backup ${now()}.json`;
    const payload = JSON.stringify(ctx.S, null, 2);
    try {
      if (typeof window.hostSave === 'function') {
        await window.hostSave(filename, payload);
      } else {
        const blob = new Blob([payload], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
      }
      ctx.S.backup = now();
      up();
      toast('Backup saved.');
    } catch {
      toast('That did not save. Try “Copy as text” on the Me page.');
    }
  },
  bcopy: async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(ctx.S));
      ctx.S.backup = now();
      up();
      toast('Copied. Paste it somewhere safe.');
    } catch {
      toast('Copying is blocked here. Use “Save a backup”.');
    }
  },
  brest: () => {
    dlg.className = '';
    dlg.innerHTML = `<form data-s="restore">
      <h2 style="font-size:26px">Restore a backup</h2>
      <p>This replaces what is in the planner now. Malformed files are rejected safely.</p>
      <div id="rerr" class="err" hidden></div>
      <label>Backup file<input type="file" id="bfile" accept=".json,application/json,text/plain"></label>
      <label>Or paste the text<textarea id="btext" placeholder='{"v":1,"days":{...}}'></textarea></label>
      <div class="row" style="justify-content:flex-end">
        <button type="button" class="btn" data-a="close">Cancel</button>
        <button type="submit" class="btn p">Restore</button>
      </div>
    </form>`;
    dlg.showModal();
  },
  wipe: () => {
    dlg.className = '';
    dlg.innerHTML = `<div class="stack"><h2 style="font-size:26px">Clear everything?</h2><p>This removes all you have logged in this browser. Save a backup first if you might want it back.</p><div class="row wrap" style="justify-content:flex-end"><button type="button" class="btn" data-a="close">Keep it</button><button type="button" class="btn" data-a="bsave">Save a backup</button><button type="button" class="btn p" data-a="wipeyes">Clear and start over</button></div></div>`;
    dlg.showModal();
  },
  wipeyes: () => {
    const snap = JSON.stringify(ctx.S);
    ctx.S = blank();
    colAssign = {};
    store();
    ctx.cur = now();
    ctx.view = 'today';
    render(false);
    welcome();
    toast('Planner cleared.', () => {
      ctx.S = fix(JSON.parse(snap));
      dlg.close();
      up();
    });
  },
  demo: () => {
    store();
    const realLook = fix(readS(REAL_KEY)).look;
    ctx.demo = true;
    ctx.S = sample();
    ctx.S.look = realLook;
    ctx.cur = now();
    ctx.seen = now();
    ctx.mon = '';
    colAssign = {};
    store();
    if (dlg.open) dlg.close();
    $('#toast').classList.remove('on');
    go('today');
  },
  undemo: () => {
    store();
    ctx.demo = false;
    ctx.S = fix(readS(REAL_KEY));
    ctx.cur = now();
    ctx.seen = now();
    ctx.mon = '';
    colAssign = {};
    go('today');
    if (!ctx.S.setup) welcome();
  }
};

/* Form submissions */
const SUB = {
  addtodo(f) {
    const v = f.t.value.trim();
    if (v) {
      ctx.S.todos.push(normalizeTask({ id: uid(), t: v, due: ctx.cur, createdAt: Date.now() }));
      f.t.value = '';
      up();
    }
  },
  addtask(f) {
    const v = f.t.value.trim();
    if (!v) return;
    const mode = f.dataset.mode || 'today';
    const task = normalizeTask({
      id: uid(),
      t: v,
      due: mode === 'inbox' ? '' : now(),
      rec: mode === 'recurring' ? { freq: 'daily', interval: 1, unit: 'days', days: [], until: '' } : null,
      createdAt: Date.now()
    });
    if (task) ctx.S.todos.push(task);
    f.t.value = '';
    up();
    toast(mode === 'inbox' ? 'Added to Inbox.' : 'Task added.');
  },
  quick(f) {
    const i = f.t;
    const v = i.value.trim();
    if (!v) return;
    const e = parseQuick(v);
    if (e) {
      ctx.S.events.push(e);
      const where = `${e.yearly ? 'Every year, ' : ''}${e.rep.length ? 'weekly from ' : ''}${nice(e.d)}${e.time ? ' at ' + e.time : ''}`;
      i.value = '';
      if (dlg.open && f.closest('#dlg')) dlg.close();
      up();
      toast(`${e.t}: ${where}.`, () => {
        ctx.S.events = ctx.S.events.filter(x => x.id !== e.id);
        up();
      });
    } else {
      ctx.S.todos.push(normalizeTask({ id: uid(), t: v, due: ctx.cur, createdAt: Date.now() }));
      i.value = '';
      if (dlg.open && f.closest('#dlg')) dlg.close();
      up();
      toast('Added to your tasks.');
    }
  },
  addwg(f) {
    const v = f.t.value.trim();
    if (v) {
      ((ctx.S.weeks[wkStart(ctx.cur)] ??= {}).g ??= []).push({ t: v, d: false });
      up();
    }
  },
  addtopic(f) {
    const v = f.t.value.trim();
    if (v) {
      const s = ctx.S.subjects.find(x => x.id === f.dataset.id);
      if (s) (s.topics ??= []).push({ t: v, d: false });
      up();
    }
  },
  addli(f) {
    const v = f.t.value.trim();
    if (v) {
      const l = ctx.S.lists.find(x => x.id === f.dataset.id);
      if (l) (l.i ??= []).push({ t: v, d: false });
      up();
    }
  },
  dlg() {
    onsave?.();
  },
  async restore() {
    const errEl = $('#rerr', dlg);
    try {
      const file = $('#bfile', dlg)?.files?.[0];
      const raw = file ? await file.text() : ($('#btext', dlg)?.value || '').trim();
      if (!raw) throw new Error('Choose a backup file or paste backup text first.');
      const o = JSON.parse(raw);
      if (!isValidBackup(o)) throw new Error('That is not a valid 2027 planner backup.');
      const snap = JSON.stringify(ctx.S);
      ctx.S = fix(o);
      ctx.S.setup = true;
      colAssign = {};
      dlg.close();
      up();
      toast('Backup restored.', () => {
        ctx.S = fix(JSON.parse(snap));
        up();
      });
    } catch (err) {
      const msg = err?.message && !/JSON/i.test(err.message)
        ? err.message
        : 'That is not a valid planner backup. Check the file or text.';
      if (errEl) {
        errEl.textContent = msg;
        errEl.hidden = false;
      }
      toast(msg);
    }
  },
  hello() {
    ctx.S.name = $('#w_n', dlg).value.trim();
    ctx.S.cur = $('#w_c', dlg).value;
    const w = num($('#w_w', dlg).value);
    if (w > 0) ctx.S.tg.water = w;
    $$('[data-a=hpick][aria-pressed=true]', dlg).forEach(b => {
      if (!ctx.S.habits.some(h => h.name === b.dataset.t)) {
        ctx.S.habits.push({ id: uid(), name: b.dataset.t, days: [...ALLD], from: now() });
      }
    });
    ctx.S.setup = true;
    colAssign = {};
    dlg.close();
    up();
  }
};

/* Global event listeners */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (b) {
    if (b.dataset.held) {
      delete b.dataset.held;
      return;
    }
    if (b.tagName === 'BUTTON' || b.tagName === 'path') {
      A[b.dataset.a]?.(b.dataset, b);
    }
    return;
  }
  const s = e.target.closest('[data-slot]');
  if (s) {
    const m = Math.floor((e.clientY - s.getBoundingClientRect().top) / 23) * 30 + H0 * 60;
    A.event({ k: s.dataset.slot, time: p2(Math.floor(m / 60)) + ':' + p2(m % 60) });
  }
});

document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openGlobalSearch();
    return;
  }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.tagName === 'path' && e.target.dataset.a) {
    e.preventDefault();
    A[e.target.dataset.a]?.(e.target.dataset, e.target);
  }
});

document.addEventListener('submit', e => {
  const f = e.target;
  if (f.dataset.s) {
    e.preventDefault();
    const id = document.activeElement?.id;
    SUB[f.dataset.s]?.(f);
    if (id && !f.isConnected) document.getElementById(id)?.focus({ preventScroll: true });
  }
});

document.addEventListener('input', e => {
  const t = e.target;
  const d = t.dataset;
  if (d.d) {
    D()[d.d] = t.value;
  } else if (d.top != null) {
    const a = (D().top ??= []);
    for (let i = 0; i <= +d.top; i++) a[i] ??= { t: '', d: false };
    a[+d.top].t = t.value;
  } else if (d.w) {
    (ctx.S.weeks[wkStart(ctx.cur)] ??= {})[d.w] = t.value;
  } else if (d.v) {
    ctx.S.vision[d.v] = t.value;
  } else if (d.root === 'name') {
    ctx.S.name = t.value;
    const logoSmall = $('.logo small');
    if (logoSmall) logoSmall.textContent = ctx.S.name ? ctx.S.name + "'s planner" : 'My planner';
  } else if (d.tg) {
    if (num(t.value) > 0) ctx.S.tg[d.tg] = num(t.value);
  } else if (d.wh) {
    ctx.S.wheel[d.wh] = +t.value;
    t.nextElementSibling.textContent = +t.value || '–';
  } else if (d.q != null) {
    ctx.q = t.value;
    const pos = t.selectionStart;
    render();
    const n = $('#srch');
    if (n) {
      n.focus();
      try {
        n.setSelectionRange(pos, pos);
      } catch {
        // Ignore selection errors
      }
    }
    return;
  } else {
    return;
  }
  soon();
});

document.addEventListener('change', e => {
  const t = e.target;
  const d = t.dataset;
  if (d.sl) {
    if (!t.value) return;
    const s = (D().sl ??= { b: $('#slb').value || '23:00', u: $('#slu').value || '07:00' });
    s[d.sl] = t.value;
    up();
  } else if (d.root) {
    ctx.S[d.root] = d.root === 'ws' ? +t.value : t.value;
    up();
  } else if (t.id === 'brp') {
    ctx.brp = t.value;
    if (brTimer) stopBr();
  } else if (t.id === 'tsub') {
    ctx.tsub = t.value;
  } else if (d.wh) {
    up();
  }
});

/* Draggable sleep dial & hold-to-increment reading counter */
const dragState = { on: 0, h: null, x: null };

function dragSleep(e) {
  const g = e.target.closest?.('[data-g=sleep]') || (dragState.on && $('[data-g=sleep]'));
  if (!g) return;
  const r = $('svg', g).getBoundingClientRect();
  const x = e.clientX - r.left - r.width / 2;
  const y = (r.width * 158) / 320 - (e.clientY - r.top);
  const a = 1 - Math.atan2(Math.max(0, y), x) / Math.PI;
  const h = Math.round(cl(a) * 48) / 4;
  if (!h) return;
  const u = day(ctx.cur).sl?.u || $('#slu')?.value || '07:00';
  const m = (mins(u) - h * 60 + 1440) % 1440;
  const b = p2(Math.floor(m / 60)) + ':' + p2(m % 60);
  if (day(ctx.cur).sl?.b === b && day(ctx.cur).sl?.u === u) return;
  D().sl = { b, u };
  const tmp = document.createElement('div');
  tmp.innerHTML = T.sleep();
  g.innerHTML = $('.gauge', tmp).innerHTML;
  g.setAttribute('aria-valuenow', h.toFixed(2));
  if ($('#slb')) $('#slb').value = b;
  if ($('#slu')) $('#slu').value = u;
}

document.addEventListener('pointerdown', e => {
  const h = e.target.closest('[data-hold]');
  if (h) {
    let n = 0;
    clearInterval(dragState.h);
    dragState.h = setInterval(() => {
      if (++n < 4 || !h.isConnected) return;
      const o = D();
      const k = h.dataset.k;
      o[k] = num(o[k]) + 1;
      $('.n', h.parentNode).textContent = o[k];
      dragState.x = h;
    }, 110);
  }
  if (e.target.closest('[data-g=sleep]')) {
    dragState.on = 1;
    dragSleep(e);
  }
});

document.addEventListener('pointermove', e => {
  if (dragState.on) dragSleep(e);
});

for (const evName of ['pointerup', 'pointercancel']) {
  document.addEventListener(evName, () => {
    if (dragState.on) {
      dragState.on = 0;
      up();
    }
    clearInterval(dragState.h);
    if (dragState.x) {
      const b = dragState.x;
      dragState.x = null;
      b.dataset.held = '1';
      setTimeout(() => {
        delete b.dataset.held;
        up();
      }, 60);
    }
  });
}

dlg.addEventListener('cancel', e => {
  if ($('[data-s=hello]', dlg)) {
    e.preventDefault();
    SUB.hello();
  }
});

dlg.addEventListener('click', e => {
  if (e.target === dlg && !$('[data-s=hello]', dlg)) {
    dlg.close();
  }
});

addEventListener('hashchange', () => {
  const v = location.hash.slice(1);
  if (Object.hasOwn(PAGES, v) && v !== ctx.view) go(v);
});

let lastWidth = innerWidth;
addEventListener('resize', () => {
  if (innerWidth !== lastWidth) {
    lastWidth = innerWidth;
    if (!/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) render();
  }
});

addEventListener('storage', e => {
  if (e.key === (ctx.demo ? DEMO_KEY : REAL_KEY) && e.newValue && !dlg.open) {
    ctx.S = fix(readS(e.key));
    render();
  }
});

addEventListener('pagehide', store);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) store();
});

function openGlobalSearch() {
  dlg.className = 'wide';
  dlg.innerHTML = `<div class="stack">
    <div class="row sp">
      <h2 style="font-size:24px">Search everything</h2>
      <button type="button" class="ib q" data-a="close" aria-label="Close search">${ic('x')}</button>
    </div>
    <input id="gsq" type="search" placeholder="Tasks, events, goals, habits, notes, journal, money…" aria-label="Global search" autocomplete="off">
    <div id="gslist" class="slist">${renderSearchResults('')}</div>
  </div>`;
  dlg.showModal();
  const input = $('#gsq', dlg);
  input.focus();
  input.oninput = () => {
    $('#gslist', dlg).innerHTML = renderSearchResults(input.value);
  };
  input.onkeydown = ev => {
    if (ev.key === 'Escape') {
      ev.preventDefault();
      dlg.close();
      return;
    }
    const items = $$('.sres', dlg);
    if (!items.length) return;
    let idx = items.findIndex(el => el.classList.contains('on'));
    if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      idx = (idx + 1) % items.length;
      items.forEach((el, i) => el.classList.toggle('on', i === idx));
      items[idx].scrollIntoView({ block: 'nearest' });
    } else if (ev.key === 'ArrowUp') {
      ev.preventDefault();
      idx = (idx - 1 + items.length) % items.length;
      items.forEach((el, i) => el.classList.toggle('on', i === idx));
      items[idx].scrollIntoView({ block: 'nearest' });
    } else if (ev.key === 'Enter' && idx >= 0) {
      ev.preventDefault();
      items[idx].click();
    }
  };
}

function openQuickCapture() {
  dlg.className = '';
  dlg.innerHTML = `<div class="stack">
    <div class="row sp">
      <h2 style="font-size:26px">Quick capture</h2>
      <button type="button" class="ib q" data-a="close" aria-label="Close">${ic('x')}</button>
    </div>
    <div class="g2" style="grid-template-columns:1fr 1fr;gap:10px">
      <button type="button" class="btn p" style="min-height:58px" data-a="capact" data-t="task">${ic('check-square')}Task</button>
      <button type="button" class="btn" style="min-height:58px" data-a="capact" data-t="event">${ic('calendar')}Event</button>
      <button type="button" class="btn" style="min-height:58px" data-a="capact" data-t="note">${ic('notebook-pen')}Note</button>
      <button type="button" class="btn" style="min-height:58px" data-a="capact" data-t="tx">${ic('wallet')}Expense</button>
      <button type="button" class="btn" style="min-height:58px" data-a="capact" data-t="goal">${ic('target')}Goal</button>
      <button type="button" class="btn" style="min-height:58px" data-a="capact" data-t="habit">${ic('repeat')}Habit</button>
    </div>
    <form class="qa" style="margin:4px 0 0" data-s="quick">
      <input name="t" placeholder="Or type: dentist tue 4pm" aria-label="Quick add sentence" autocomplete="off">
      <button type="submit" class="btn p">Add</button>
    </form>
  </div>`;
  A.capact = d => {
    dlg.close();
    A[d.t]?.({});
  };
  dlg.showModal();
  $('input', dlg)?.focus();
}

function openTaskDialog(d = {}) {
  const o = d.id && ctx.S.todos.find(x => x.id === d.id);
  const rec = o?.rec || (d.rec ? { freq: 'daily', interval: 1, unit: 'days', days: [], until: '' } : null);
  const defaultDue = o ? o.due : d.inbox ? '' : now();
  const goalOpts = [['', 'No goal'], ...ctx.S.goals.map(g => [g.id, g.t])];
  const subOpts = [['', 'No subject'], ...ctx.S.subjects.map(s => [s.id, s.n])];
  const noteOpts = [['', 'No note'], ...ctx.S.notes.map(n => [n.id, n.t || 'Untitled note'])];
  const jKeys = Object.keys(ctx.S.days)
    .filter(k => ctx.S.days[k].jr || ctx.S.days[k].grat)
    .sort()
    .reverse()
    .slice(0, 30);
  const jOpts = [['', 'No journal entry'], ...jKeys.map(k => [k, nice(k)])];
  const existingDays = rec?.days || [];

  dlg.className = 'wide';
  dlg.innerHTML = `<form data-s="dlg">
    <h2 style="font-size:26px">${o ? 'Edit task' : 'New task'}</h2>
    <label>Task<input id="f_t" type="text" required value="${esc(o ? o.t : d.preTitle || '')}" placeholder="What needs to get done?"></label>
    <div class="times">
      <label>Due date<input id="f_due" type="date" value="${esc(defaultDue)}"></label>
      <label>Time (optional)<input id="f_time" type="time" value="${esc(o?.time || '')}"></label>
    </div>
    <div class="times">
      <label>Priority${sel('f_prio', Object.entries(PRIORITIES).map(([k, v]) => [k, v.label]), o?.priority || 'none')}</label>
      <label>Repeat${sel('f_freq', REC_FREQS, rec?.freq || '')}</label>
    </div>
    <div id="rec_opts" class="stack" style="gap:10px;${rec?.freq ? '' : 'display:none'}">
      <div id="rec_custom" class="times" style="${rec?.freq === 'custom' ? '' : 'display:none'}">
        <label>Every<input id="f_rint" type="number" min="1" max="365" value="${num(rec?.interval, 1)}"></label>
        <label>Unit${sel('f_runit', [['days', 'Days'], ['weeks', 'Weeks'], ['months', 'Months']], rec?.unit || 'days')}</label>
      </div>
      <div id="rec_days" class="f" style="${rec?.freq === 'weekly' || (rec?.freq === 'custom' && rec?.unit === 'weeks') ? '' : 'display:none'}">
        On these days
        <div class="acts" data-days="rdays">${[1, 2, 3, 4, 5, 6, 0]
          .map(
            wd =>
              `<button type="button" class="chip" data-a="dayt" data-n="${wd}" aria-pressed="${existingDays.includes(wd)}">${W3[wd]}</button>`
          )
          .join('')}</div>
      </div>
      <label>End date (optional)<input id="f_runtil" type="date" value="${esc(rec?.until || '')}"></label>
    </div>
    <label>Subtasks, one per line<textarea id="f_subtasks" style="min-height:70px" placeholder="Break this task into steps">${esc((o?.subtasks || []).map(s => s.t).join('\n'))}</textarea></label>
    <label>Notes<textarea id="f_notes" style="min-height:60px" placeholder="Extra details or context">${esc(o?.notes || '')}</textarea></label>
    <div class="g2" style="gap:10px">
      <label>Link to Goal${sel('f_goal', goalOpts, o ? o.goalId : d.goal || '')}</label>
      <label>Link to Study Subject${sel('f_sub', subOpts, o ? o.subjectId : d.sub || '')}</label>
      <label>Link to Note${sel('f_note', noteOpts, o ? o.noteId : d.note || '')}</label>
      <label>Link to Journal day${sel('f_jdate', jOpts, o ? o.journalDate : d.jdate || '')}</label>
    </div>
    <div class="row sp wrap">
      <span>${o ? '<button type="button" class="btn" data-a="dlgdel">Delete</button>' : ''}</span>
      <span class="row"><button type="button" class="btn" data-a="close">Cancel</button><button type="submit" class="btn p">Save</button></span>
    </div>
  </form>`;

  const syncRecUI = () => {
    const freq = $('#f_freq', dlg).value;
    const unit = $('#f_runit', dlg).value;
    $('#rec_opts', dlg).style.display = freq ? '' : 'none';
    $('#rec_custom', dlg).style.display = freq === 'custom' ? '' : 'none';
    $('#rec_days', dlg).style.display = freq === 'weekly' || (freq === 'custom' && unit === 'weeks') ? '' : 'none';
  };
  $('#f_freq', dlg).onchange = syncRecUI;
  $('#f_runit', dlg).onchange = syncRecUI;

  onsave = () => {
    const title = $('#f_t', dlg).value.trim();
    if (!title) return;
    const freq = $('#f_freq', dlg).value;
    const dueVal = $('#f_due', dlg).value;
    const recVal = freq
      ? {
          freq,
          interval: Math.max(1, Math.round(num($('#f_rint', dlg).value, 1))),
          unit: $('#f_runit', dlg).value,
          days: $$('[data-days="rdays"] [aria-pressed=true]', dlg).map(b => +b.dataset.n),
          until: $('#f_runtil', dlg).value
        }
      : null;
    const subtasks = $('#f_subtasks', dlg).value
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean)
      .map(t => {
        const prev = o?.subtasks?.find(x => x.t === t);
        return { id: prev?.id || uid(), t, d: !!prev?.d };
      });

    const next = normalizeTask({
      id: o?.id || uid(),
      t: title,
      notes: $('#f_notes', dlg).value.trim(),
      done: recVal ? '' : o?.done || '',
      due: recVal && !dueVal ? now() : dueVal,
      time: $('#f_time', dlg).value,
      priority: $('#f_prio', dlg).value,
      subtasks,
      rec: recVal,
      doneDates: o?.doneDates || [],
      skipDates: o?.skipDates || [],
      goalId: $('#f_goal', dlg).value,
      subjectId: $('#f_sub', dlg).value,
      noteId: $('#f_note', dlg).value,
      journalDate: $('#f_jdate', dlg).value,
      pinnedDay: o?.pinnedDay || '',
      createdAt: o?.createdAt || Date.now()
    });
    dlg.close();
    if (o) Object.assign(o, next);
    else if (next) ctx.S.todos.push(next);
    up();
  };

  ondel = o
    ? () => {
        dlg.close();
        del('Task deleted.', () => {
          ctx.S.todos = ctx.S.todos.filter(x => x !== o);
        });
      }
    : null;

  dlg.showModal();
  $('#f_t', dlg)?.focus();
}

/* Boot */
const initHash = location.hash.slice(1);
if (Object.hasOwn(PAGES, initHash)) ctx.view = initHash;
store();
render(false);
if (!ctx.S.setup) welcome();
