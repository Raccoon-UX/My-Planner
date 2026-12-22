import {
  ALLD,
  ASK,
  DEMO_KEY,
  DEMO_TODAY,
  LOOKS,
  REAL_KEY
} from './constants.js';
import { cl, dt, esc, gap, hm, key, mins, num, p2, plus, sum, uid } from './utils.js';
import { isTaskDoneOn, isTaskDueOn, normalizeTask } from './tasks.js';

export const blank = () => ({
  v: 2,
  name: '',
  look: 'paper',
  cur: '₹',
  ws: 1,
  setup: false,
  off: {},
  tg: {
    water: 2000,
    glass: 250,
    bottle: 500,
    sleep: 8,
    steps: 8000,
    move: 30,
    study: 120,
    pages: 15
  },
  days: {},
  habits: [],
  pills: [],
  quits: [],
  todos: [],
  events: [],
  goals: [],
  wheel: {},
  vision: {},
  weeks: {},
  subjects: [],
  exams: [],
  tx: [],
  budgets: {},
  pots: [],
  bills: [],
  paid: {},
  people: [],
  notes: [],
  lists: [
    { id: 'books', n: 'Books to read', i: [] },
    { id: 'watch', n: 'Movies and shows', i: [] },
    { id: 'bucket', n: '2027 bucket list', i: [] },
    { id: 'shop', n: 'Shopping', i: [] }
  ],
  timer: null,
  backup: ''
});

export const fix = o => {
  const b = blank();
  if (!o || typeof o !== 'object' || Array.isArray(o) || typeof o.days !== 'object' || !o.days || Array.isArray(o.days)) {
    return b;
  }
  const out = { ...o };
  for (const k in b) {
    if (
      out[k] === undefined ||
      (out[k] === null && k !== 'timer') ||
      (typeof out[k] !== typeof b[k] && k !== 'timer') ||
      Array.isArray(b[k]) !== Array.isArray(out[k])
    ) {
      out[k] = b[k];
    }
  }
  out.tg = { ...b.tg, ...out.tg };
  for (const k in b.tg) {
    const val = num(out.tg[k]);
    out.tg[k] = val > 0 ? val : b.tg[k];
  }
  if (!Object.hasOwn(LOOKS, out.look)) out.look = 'paper';
  out.ws = out.ws === 0 ? 0 : 1;
  out.habits = out.habits.filter(h => h && typeof h === 'object' && h.name).map(h => ({
    ...h,
    id: h.id || uid(),
    days: Array.isArray(h.days) && h.days.length ? h.days : [...ALLD],
    from: h.from || '2027-01-01'
  }));
  out.lists = out.lists.filter(l => l && typeof l === 'object').map(l => ({
    ...l,
    id: l.id || uid(),
    n: l.n || 'Untitled list',
    i: Array.isArray(l.i) ? l.i : []
  }));
  out.todos = out.todos.map(normalizeTask).filter(Boolean);
  out.v = 2;
  return out;
};

export const isValidBackup = o =>
  !!o &&
  typeof o === 'object' &&
  !Array.isArray(o) &&
  typeof o.days === 'object' &&
  o.days !== null &&
  !Array.isArray(o.days) &&
  Array.isArray(o.habits);

export const readS = k => {
  try {
    return JSON.parse(localStorage.getItem(k));
  } catch {
    return null;
  }
};

export const ctx = {
  demo: false,
  canSave: true,
  S: fix(readS(REAL_KEY)),
  cur: '',
  view: 'today',
  tab: {},
  mon: '',
  ymode: 'score',
  seen: '',
  q: '',
  brp: '4,4,4,4',
  tlen: 25,
  tsub: ''
};

export const now = () => (ctx.demo ? DEMO_TODAY : key(new Date()));
ctx.cur = now();
ctx.seen = now();

export const store = () => {
  try {
    localStorage.setItem(ctx.demo ? DEMO_KEY : REAL_KEY, JSON.stringify(ctx.S));
    ctx.canSave = true;
  } catch {
    ctx.canSave = false;
  }
};

let saveTimer;
export const soon = () => {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(store, 250);
};

/* Day and calendar helpers */
export const day = k => ctx.S.days[k] || {};
export const D = (k = ctx.cur) => (ctx.S.days[k] ??= {});
export const wkStart = k => plus(k, -((dt(k).getDay() - ctx.S.ws + 7) % 7));
export const wkDays = k => {
  const s = wkStart(k);
  return [0, 1, 2, 3, 4, 5, 6].map(i => plus(s, i));
};
export const back = (n, to = now()) =>
  Array.from({ length: n }, (_, i) => plus(to, i - n + 1));

export const money = n => {
  const c = ctx.S.cur;
  const locale = c === '₹' || c === 'Rs ' ? 'en-IN' : 'en-US';
  return esc(c) + Math.round(num(n)).toLocaleString(locale);
};

/* Derived metrics */
export const water = k => sum((day(k).w || []).map(x => num(x)));
export const slept = k => {
  const s = day(k).sl;
  return s ? ((mins(s.u) - mins(s.b) + 1440) % 1440) / 60 : 0;
};
export const studied = k => sum((day(k).study || []).map(x => num(x.m)));

export const due = (h, k) => h.days.includes(dt(k).getDay());
export const habs = k =>
  ctx.S.habits.filter(h => due(h, k) && (k >= h.from || day(k).h?.[h.id]));
export const hdone = (h, k) => !!day(k).h?.[h.id];

export const streak = h => {
  let n = 0;
  let k = now();
  if (!hdone(h, k)) k = plus(k, -1);
  for (let i = 0; i < 800; i++, k = plus(k, -1)) {
    if (!due(h, k)) continue;
    if (hdone(h, k)) n++;
    else break;
  }
  return n;
};

export const run = f => {
  let best = 0;
  let n = 0;
  const ks = Object.keys(ctx.S.days).sort();
  let prev = '';
  for (const k of ks) {
    if (f(k)) {
      n = prev && plus(prev, 1) === k ? n + 1 : 1;
      prev = k;
      best = Math.max(best, n);
    }
  }
  return best;
};

export const score = k => {
  const d = day(k);
  const a = [];
  const t = ctx.S.tg;
  const on = c => !ctx.S.off[c];
  if (on('water')) a.push(cl(water(k) / t.water));
  if (on('sleep')) a.push(cl(slept(k) / t.sleep));
  const h = habs(k);
  if (on('habits') && h.length) a.push(h.filter(x => hdone(x, k)).length / h.length);
  if (on('move')) a.push(cl(Math.max(num(d.steps) / t.steps, num(d.move) / t.move)));
  if (on('study')) a.push(cl(studied(k) / t.study));
  const p = (d.top || []).filter(x => x?.t);
  const dueTasks = ctx.S.todos.filter(t => isTaskDueOn(t, k));
  if (on('top') && (p.length || dueTasks.length)) {
    const doneP = p.filter(x => x.d).length;
    const doneT = dueTasks.filter(t => isTaskDoneOn(t, k)).length;
    a.push((doneP + doneT) / (p.length + dueTasks.length));
  }
  return a.length ? Math.round((sum(a) / a.length) * 100) : 0;
};

export const eventsOn = k => {
  const w = dt(k).getDay();
  const o = ctx.S.events.filter(
    e =>
      !(e.skip || []).includes(k) &&
      (e.d === k ||
        (k > e.d &&
          (((e.rep || []).includes(w) && (!e.until || k <= e.until)) ||
            (e.yearly && e.d.slice(5) === k.slice(5)))))
  );
  for (const p of ctx.S.people) {
    if (p.b && p.b.slice(5) === k.slice(5)) {
      o.push({
        id: 'b' + p.id,
        t: p.n + "'s birthday",
        cat: 'Birthday',
        d: k,
        time: '',
        bday: 1
      });
    }
  }
  for (const x of ctx.S.exams) {
    if (x.d === k) {
      o.push({
        id: 'x' + x.id,
        t: x.n,
        cat: 'Study',
        d: k,
        time: '',
        exam: x.id
      });
    }
  }
  return o.sort((a, b) => (a.time || '').localeCompare(b.time || ''));
};

export const gprog = g =>
  g.done
    ? 1
    : num(g.goal)
      ? cl(num(g.now) / num(g.goal))
      : (g.steps || []).length
        ? g.steps.filter(s => s.d).length / g.steps.length
        : 0;

export const nudge = () => {
  const t = now();
  if (ctx.cur > t) {
    return 'Planning ahead. Set your three priorities now and wake up knowing where to start.';
  }
  if (ctx.cur < t) {
    return 'Looking back. You can still fill in anything you missed.';
  }
  const l3 = back(4).slice(0, 3).map(slept).filter(Boolean);
  const x = ctx.S.exams.filter(e => e.d >= t).sort((a, b) => a.d.localeCompare(b.d))[0];
  const hr = new Date().getHours();
  if (x && gap(t, x.d) <= 14) {
    const left = gap(t, x.d);
    return `${left ? left + (left === 1 ? ' day' : ' days') + ' to go' : 'Today'}: ${x.n}. ${studied(t) ? 'You have studied ' + hm(studied(t)) + ' so far.' : 'One focus session now is a good start.'}`;
  }
  if (l3.length === 3 && sum(l3) / 3 < ctx.S.tg.sleep - 1.5) {
    return `You averaged ${hm(sum(l3) * 20)} of sleep over three nights. An early night would help more than another task.`;
  }
  if (!ctx.S.off.water && hr >= 14 && water(t) < ctx.S.tg.water * 0.4) {
    return `You are at ${Math.round((water(t) / ctx.S.tg.water) * 100)}% of your water with the afternoon here. Have a glass now.`;
  }
  const h = ctx.S.habits
    .filter(hb => due(hb, t) && !hdone(hb, t))
    .map(hb => [streak(hb), hb])
    .sort((a, b) => b[0] - a[0])[0];
  if (h && h[0] >= 3) {
    return `${h[1].name}: a ${h[0]}-day streak is waiting for today's tick.`;
  }
  if (t < '2027-01-01') {
    const left = gap(t, '2027-01-01');
    return `${left} ${left === 1 ? 'day' : 'days'} until 2027. Set your goals now and use these days as a warm-up.`;
  }
  return ASK[dt(t).getDate() % ASK.length];
};

export const timerLeft = () => {
  const t = ctx.S.timer;
  if (!t) return ctx.tlen * 60;
  return Math.max(0, t.rem != null ? t.rem : Math.round((t.end - Date.now()) / 1000));
};

export const logTimer = (m, k) => {
  const t = ctx.S.timer;
  ctx.S.timer = null;
  if (t && m >= 1) {
    (D(k).study ??= []).push({ s: t.s || '', m: Math.round(m) });
  }
};

export function medals() {
  const ks = Object.keys(ctx.S.days);
  const bs = Math.max(
    0,
    ...ctx.S.habits.map(h => {
      let b = 0;
      let n = 0;
      if (!ks.length) return 0;
      const d = ks.filter(k => due(h, k)).sort();
      let pr = '';
      for (const k of d) {
        if (!hdone(h, k)) {
          n = 0;
          pr = '';
          continue;
        }
        let miss = false;
        if (pr) {
          for (let z = plus(pr, 1); z < k; z = plus(z, 1)) {
            if (due(h, z)) {
              miss = true;
              break;
            }
          }
        }
        n = miss ? 1 : n + 1;
        pr = k;
        b = Math.max(b, n);
      }
      return b;
    })
  );

  return [
    ['First step', 'Log your first day', ks.filter(k => score(k) > 0).length, 1],
    ['Well watered', 'Water target, 7 days in a row', run(k => water(k) >= ctx.S.tg.water), 7],
    ['Good sleeper', 'Sleep target, 7 nights in a row', run(k => slept(k) >= ctx.S.tg.sleep), 7],
    ['One week strong', 'A 7-day habit streak', bs, 7],
    ['Second nature', 'A 21-day habit streak', bs, 21],
    ['Unshakeable', 'A 66-day habit streak', bs, 66],
    ['Deep focus', '50 hours of study', Math.floor(sum(ks.map(studied)) / 60), 50],
    ['Page turner', '1,000 pages read', sum(ks.map(k => num(day(k).pages))), 1000],
    ['On my feet', '500,000 steps', sum(ks.map(k => num(day(k).steps))), 5e5],
    ['Honest pages', '30 journal entries', ks.filter(k => ctx.S.days[k].jr || ctx.S.days[k].grat).length, 30],
    ['Done and dusted', 'Finish a goal', ctx.S.goals.filter(g => gprog(g) >= 1).length, 1],
    ['Full day', 'Reach a 100% day', ks.some(k => score(k) === 100) ? 1 : 0, 1]
  ];
}

/* Isolated sample planner generator (never touches user data) */
export function sample() {
  const s = blank();
  let r = 7;
  const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(R() * a.length)];
  const E = (t, d, time, cat, rep = [], dur = 60) =>
    s.events.push({ id: uid(), t, d, time, dur, cat, rep, yearly: false, until: '', skip: [] });

  Object.assign(s, { setup: true, name: 'Aarav', backup: '2027-06-14' });
  s.habits = [
    'Read 10 minutes',
    'Stretch 5 minutes',
    'No phone before bed',
    'Walk after dinner',
    'Make the bed'
  ].map((name, i) => ({
    id: 'h' + i,
    name,
    days: i === 3 ? [1, 2, 3, 4, 5] : [...ALLD],
    from: '2027-01-01'
  }));

  s.pills = [
    { id: 'p1', n: 'Vitamin D', time: '09:00' },
    { id: 'p2', n: 'Omega-3', time: '13:30' },
    { id: 'p3', n: 'Magnesium', time: '21:30' }
  ];

  s.subjects = [
    {
      id: 's1',
      n: 'Statistics',
      topics: ['Probability basics', 'Distributions', 'Hypothesis testing', 'Regression', 'Time series'].map((t, i) => ({ t, d: i < 3 }))
    },
    {
      id: 's2',
      n: 'Marketing',
      topics: ['Positioning', 'Pricing', 'Channels', 'Brand'].map((t, i) => ({ t, d: i < 2 }))
    },
    {
      id: 's3',
      n: 'Spanish',
      topics: ['Greetings', 'Past tense', 'Food and travel'].map((t, i) => ({ t, d: i < 1 }))
    }
  ];

  s.exams = [
    { id: 'e1', n: 'Statistics final', d: '2027-07-05' },
    { id: 'e2', n: 'Marketing project due', d: '2027-06-29' }
  ];

  const G = [
    'A long call with an old friend',
    'The rain finally came',
    'Finished the hard chapter',
    'Mom laughed at my joke',
    'Quiet morning with coffee',
    'Someone said thank you',
    'Good food, good company'
  ];
  const J = [
    'Slow start, but I got the important thing done before lunch. Mornings really do work better for me.',
    'Said no to an extra commitment and felt lighter right away.',
    'Tired today. Going to bed early instead of pushing through.',
    'Studied outside for an hour. Changing the place helped more than changing the plan.'
  ];

  for (let k = '2027-01-01', i = 0; k <= DEMO_TODAY; k = plus(k, 1), i++) {
    const T0 = k === DEMO_TODAY;
    const g = 0.45 + Math.min(0.35, i / 400);
    const we = [0, 6].includes(dt(k).getDay());
    if (!T0 && R() < 0.05) continue;
    const d = (s.days[k] = { h: {}, p: {}, meals: {} });
    d.w = Array(T0 ? 5 : 3 + Math.floor(R() * 4 + g * 4)).fill(250);
    const h = T0 ? 7.25 : 5.5 + R() * 2.2 + g * 1.3;
    const m = (420 - Math.round(h * 4) * 15 + 1440) % 1440;
    d.sl = { b: p2(Math.floor(m / 60)) + ':' + p2(m % 60), u: '07:00' };
    d.mood = T0 ? 4 : Math.round(cl(h - 3.6 + R() * 1.6 - 0.6, 1, 5));
    d.en = 1 + Math.floor(R() * 3 + g * 2);
    d.st = 1 + Math.floor(R() * 4);
    d.steps = T0 ? 5000 : Math.round(3500 + R() * 6500 + g * 1500);
    d.move = T0 ? 20 : Math.round((R() * 30 + g * 25) / 5) * 5;
    d.pages = T0 ? 9 : Math.floor(R() * 14 + g * 10);
    s.habits.forEach((x, j) => {
      if (x.days.includes(dt(k).getDay()) && (T0 ? j % 2 === 0 : R() < g + 0.2 || (j === 4 && i > 100))) {
        d.h[x.id] = 1;
      }
    });
    s.pills.forEach((x, j) => {
      if (T0 ? j < 1 : R() < 0.85) d.p[x.id] = 1;
    });
    if (T0 || R() < (we ? 0.35 : 0.85)) {
      d.study = [
        { s: pick(['s1', 's1', 's2', 's3']), m: T0 ? 50 : pick([25, 50, 50, 75, 100]) },
        ...(R() < 0.5 && !T0 ? [{ s: pick(['s2', 's3']), m: pick([25, 50]) }] : [])
      ];
    }
    if (R() < 0.6) d.grat = pick(G);
    if (R() < 0.3) d.jr = pick(J);
    if (R() < 0.75) {
      s.tx.push({ id: uid(), d: k, k: 'out', c: pick(['Food', 'Food', 'Travel', 'Shopping', 'Fun', 'Health']), a: 50 * Math.ceil(R() * 16), t: '' });
    }
    if (k.endsWith('-01')) {
      s.tx.push({ id: uid(), d: k, k: 'in', c: 'Other', a: 42000, t: 'Monthly income' });
      s.tx.push({ id: uid(), d: k, k: 'out', c: 'Home', a: 12000, t: 'Rent' });
    }
  }

  Object.assign(s.days[DEMO_TODAY], {
    top: [
      { t: 'Finish regression notes', d: true },
      { t: 'Record the new video', d: false },
      { t: 'Book train tickets', d: false }
    ],
    meals: { b: 1, f: 1 },
    grat: 'Quiet morning with coffee',
    mvn: 'Morning walk'
  });

  E('Gym', '2027-01-04', '07:00', 'Health', [1, 3, 5]);
  E('Statistics class', '2027-01-05', '10:00', 'Study', [2, 4], 90);
  E('Team call', '2027-01-05', '12:00', 'Work', [2, 4], 30);
  E('Dentist', '2027-06-18', '16:00', 'Health');
  E('Movie night', '2027-06-19', '19:30', 'Fun', [], 150);
  E('Lunch with Riya', '2027-06-20', '13:00', 'Personal', [], 90);
  E('Client review', '2027-06-16', '15:00', 'Work');
  E('Plan next week', '2027-01-03', '18:00', 'Personal', [0], 45);

  s.todos = [
    normalizeTask({
      id: 't1',
      t: 'Reply to the landlord',
      notes: 'Confirm next month rent date.',
      due: DEMO_TODAY,
      priority: 'high',
      subtasks: [
        { id: 'st1', t: 'Check bank balance', d: true },
        { id: 'st2', t: 'Send confirmation email', d: false }
      ],
      pinnedDay: DEMO_TODAY,
      createdAt: 1
    }),
    normalizeTask({
      id: 't2',
      t: 'Order new notebook',
      done: DEMO_TODAY,
      due: DEMO_TODAY,
      priority: 'low',
      createdAt: 2
    }),
    normalizeTask({
      id: 't3',
      t: 'Send invoice',
      due: plus(DEMO_TODAY, 1),
      priority: 'medium',
      noteId: 'n1',
      createdAt: 3
    }),
    normalizeTask({
      id: 't4',
      t: 'Review Statistics flashcards',
      due: DEMO_TODAY,
      priority: 'medium',
      rec: { freq: 'weekdays', interval: 1, unit: 'days', days: [], until: '' },
      doneDates: [plus(DEMO_TODAY, -1)],
      subjectId: 's1',
      createdAt: 4
    }),
    normalizeTask({
      id: 't5',
      t: 'Log weekly book progress',
      due: DEMO_TODAY,
      priority: 'low',
      rec: { freq: 'custom', interval: 3, unit: 'days', days: [], until: '' },
      goalId: 'g1',
      createdAt: 5
    })
  ];
  s.quits = [
    { id: 'q1', n: 'Sugar in tea', since: '2027-05-26', best: 12 },
    { id: 'q2', n: 'Late-night scrolling', since: '2027-06-12', best: 9 }
  ];
  s.people = [
    { id: 'm', n: 'Mom', every: 2, last: '2027-06-15', b: '1972-08-20' },
    { id: 'r', n: 'Riya', every: 7, last: '2027-06-14', b: '1999-06-25' },
    { id: 'k', n: 'Kabir', every: 14, last: '2027-06-08', b: '' }
  ];
  s.goals = [
    { id: 'g1', t: 'Read 24 books', area: 'Growth', q: 'All year', why: 'I think more clearly when I read.', goal: 24, now: 11, unit: 'books', steps: [] },
    { id: 'g2', t: 'Pass every exam this semester', area: 'Work', q: 'Q2', why: '', goal: '', unit: '', now: 0, steps: ['Make a syllabus list', 'Finish all notes', 'Solve five past papers', 'Revise weak topics'].map((t, i) => ({ t, d: i < 2 })) },
    { id: 'g3', t: 'Run my first 10 km', area: 'Body', q: 'Q3', why: 'To prove to myself that I can.', goal: 10, now: 6, unit: 'km', steps: [] },
    { id: 'g4', t: 'Take my parents on a trip', area: 'Family', q: 'Q4', why: '', goal: '', unit: '', now: 0, steps: ['Choose the place', 'Save for it', 'Book tickets'].map((t, i) => ({ t, d: i < 1 })) }
  ];
  s.wheel = { Body: 7, Mind: 6, Money: 5, Love: 7, Family: 8, Work: 7, Growth: 8, Fun: 4 };
  s.vision = {
    word: 'Steady',
    dec: 'I kept my promises to myself, even the small ones.',
    keep: 'Morning walks. Friends who tell me the truth.',
    drop: 'Saying yes when I mean no.',
    q1: 'Build the routine',
    q2: 'Exams first',
    q3: 'Get strong',
    q4: 'Family and rest'
  };
  s.weeks = {
    '2027-06-14': {
      g: [
        { t: 'Finish two statistics units', d: true },
        { t: 'Gym three times', d: false },
        { t: 'Cook at home four nights', d: false }
      ],
      win: 'Studied before noon every day so far.'
    }
  };
  s.budgets = { Food: 9000, Travel: 3000, Shopping: 4000, Fun: 2500, Home: 12000 };
  s.pots = [
    { id: 'o1', n: 'Family trip', goal: 60000, have: 27500 },
    { id: 'o2', n: 'New laptop', goal: 80000, have: 52000 }
  ];
  s.bills = [
    { id: 'b1', n: 'Phone and internet', a: 899, day: 5 },
    { id: 'b2', n: 'Gym', a: 1500, day: 1 },
    { id: 'b3', n: 'Music', a: 119, day: 18 }
  ];
  s.paid = { '2027-06:b1': 1, '2027-06:b2': 1 };
  s.notes = [
    { id: 'n1', t: 'Video ideas', b: 'A week of studying in public\nWhat I wish I knew before my first exam', ts: 2 },
    { id: 'n2', t: 'Gift ideas', b: 'Mom: that blue shawl\nRiya: film camera', ts: 1 }
  ];
  s.lists[0].i = [
    { t: 'A novel from my grandfather’s shelf', d: true },
    { t: 'Something about design', d: false }
  ];
  s.lists[2].i = [
    { t: 'See the sea at sunrise', d: true },
    { t: 'Learn to swim properly', d: false },
    { t: 'Sleep under the stars', d: false }
  ];
  return s;
}
