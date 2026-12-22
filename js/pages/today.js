import { add, bar, card, cols, edit, plusB, quick, sel, tick } from '../components.js';
import { AC, ASK, CARDS, CATS, HABIT_IDEAS, MO, W3, WD } from '../constants.js';
import {
  ctx,
  day,
  eventsOn,
  gprog,
  habs,
  hdone,
  money,
  now,
  nudge,
  score,
  slept,
  streak,
  studied,
  timerLeft,
  water,
  wkDays
} from '../state.js';
import { getTodayQueue, isRecurring, isTaskDoneOn, priorityDot, recLabel, subtaskStats } from '../tasks.js';
import { cl, dt, esc, gap, hm, ic, mins, num, p2, plus, sum } from '../utils.js';

export function renderTimer() {
  const t = ctx.S.timer;
  const secs = timerLeft();
  return `<div class="n clock" id="clock">${p2(Math.floor(secs / 60))}:${p2(Math.floor(secs % 60))}</div>${
    t
      ? `<p class="mut" style="text-align:center">${esc(ctx.S.subjects.find(s => s.id === t.s)?.n || 'Focus')}</p><div class="acts" style="justify-content:center"><button type="button" class="btn p" data-a="tpause">${ic(t.rem != null ? 'play' : 'pause')}${t.rem != null ? 'Resume' : 'Pause'}</button><button type="button" class="btn" data-a="tstop">Stop and log</button></div>`
      : `<div class="acts" style="justify-content:center">${[15, 25, 50, 90]
          .map(
            m =>
              `<button type="button" class="chip" data-a="tlen" data-n="${m}" aria-pressed="${ctx.tlen === m}">${m} min</button>`
          )
          .join('')}</div>${
          ctx.S.subjects.length
            ? sel(
                'tsub',
                [['', 'No subject'], ...ctx.S.subjects.map(s => [s.id, s.n])],
                ctx.tsub,
                'aria-label="Subject"'
              )
            : ''
        }<button type="button" class="btn p" data-a="tstart">${ic('play')}Start focus</button>`
  }`;
}

export const T = {
  plan() {
    const es = eventsOn(ctx.cur);
    const n = new Date();
    const nm = n.getHours() * 60 + n.getMinutes();
    let put = ctx.cur !== now();
    const rows = es
      .map(e => {
        let l = '';
        if (!put && e.time && mins(e.time) > nm) {
          put = true;
          l = `<div class="now">Now ${p2(n.getHours())}:${p2(n.getMinutes())}</div>`;
        }
        const d = day(ctx.cur).ev?.[e.id];
        return (
          l +
          `<div class="li ${d ? 'done' : ''}">${tick(d, 'evdone', `data-id="${esc(e.id)}"`, e.t)}<span class="tm">${esc(e.time || 'All day')}</span><i class="dot" style="--c:${CATS[e.cat] || '#fff'}"></i><span class="t">${esc(e.t)}</span>${e.bday || e.exam ? '' : edit('event', e.id, 'Edit ' + e.t)}</div>`
        );
      })
      .join('');
    return card(
      'plan',
      ctx.cur === now() ? 'My day' : `${W3[dt(ctx.cur).getDay()]} ${dt(ctx.cur).getDate()} ${MO[dt(ctx.cur).getMonth()].slice(0, 3)}`,
      'calendar',
      `<div class="tl">${rows || '<p class="empty">Nothing planned. Type something in the box above, like “gym 7am”.</p>'}</div>`,
      plusB('event', 'Add event')
    );
  },

  top() {
    const d = day(ctx.cur);
    const tp = d.top || [];
    const pinnedTasks = ctx.S.todos.filter(t => t.pinnedDay === ctx.cur);
    const td = getTodayQueue(ctx.cur).filter(t => t.pinnedDay !== ctx.cur);
    const renderMiniTask = t => {
      const done = isTaskDoneOn(t, ctx.cur);
      const rec = isRecurring(t);
      const overdue = !rec && !t.done && t.due && t.due < ctx.cur;
      const st = subtaskStats(t);
      return `<div class="li ${done ? 'done' : ''}">${tick(done, 'todo', `data-id="${esc(t.id)}" data-k="${ctx.cur}"`, t.t)}<span class="t">${priorityDot(t.priority)}${esc(t.t)}${overdue ? `<br><span class="xs overdue-txt">From ${esc(W3[dt(t.due).getDay()])} ${dt(t.due).getDate()} ${esc(MO[dt(t.due).getMonth()].slice(0, 3))}</span>` : rec ? `<br><span class="xs mut">${esc(recLabel(t))}</span>` : ''}${st.total ? ` <span class="xs mut">· ${st.done}/${st.total}</span>` : ''}</span>${edit('task', t.id, 'Edit ' + t.t)}</div>`;
    };
    return card(
      'top',
      'Top three',
      'list-todo',
      `<div>${[0, 1, 2]
        .map(
          i =>
            `<div class="li ${tp[i]?.d ? 'done' : ''}">${tick(tp[i]?.d, 'topd', `data-i="${i}"`, 'Priority ' + (i + 1))}<input id="top${i}" data-top="${i}" value="${esc(tp[i]?.t)}" placeholder="${['The one that matters most', 'Then this', 'And this'][i]}" aria-label="Priority ${i + 1}"></div>`
        )
        .join('')}</div>
      ${pinnedTasks.length ? `<div class="pinned-group"><span class="xs mut">Pinned tasks</span>${pinnedTasks.map(renderMiniTask).join('')}</div>` : ''}
      <div class="row sp" style="margin-top:2px"><h3>To do</h3><button type="button" class="lk sm" style="min-height:32px" data-a="go" data-k="tasks">All tasks</button></div>
      <div>${td.map(renderMiniTask).join('') || '<p class="empty">All clear.</p>'}</div>${add('ntodo', 'addtodo', 'Add a to-do')}`
    );
  },

  water() {
    const w = water(ctx.cur);
    const t = ctx.S.tg;
    const remGlasses = Math.ceil((t.water - w) / t.glass);
    return card(
      'water',
      'Water',
      'droplet',
      `<div class="water"><svg viewBox="0 0 120 160" role="img" aria-label="${w} of ${t.water} millilitres"><defs><clipPath id="gl"><path d="M9 6H111L99 146Q98 154 90 154H30Q22 154 21 146Z"/></clipPath><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c8f1ff"/><stop offset=".45" stop-color="#3fa9f5"/></linearGradient></defs>
      <path d="M9 6H111L99 146Q98 154 90 154H30Q22 154 21 146Z" fill="var(--card2)"/><g clip-path="url(#gl)"><g class="wl" data-tw="water" style="--v:${cl(w / t.water)}"><g class="wv"><path fill="url(#wg)" d="M-10 34q15-8 30 0t30 0 30 0 30 0 30 0 30 0 30 0V320H-10Z"/></g></g><path d="M24 14L34 142" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".28"/></g>
      <path d="M9 6H111L99 146Q98 154 90 154H30Q22 154 21 146Z" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/></svg>
      <div class="stack" style="gap:10px"><div><span class="n big">${(w / 1000).toFixed(2).replace(/0$/, '')}</span> <span>of ${t.water / 1000} L</span><p class="sm mut">${w >= t.water ? 'Target reached.' : `${remGlasses} more ${remGlasses === 1 ? 'glass' : 'glasses'} to go`}</p></div>${bar(w / t.water, 'wb')}</div></div>
      <div class="acts"><button type="button" class="btn p" data-a="water" data-ml="${t.glass}">${ic('plus')}Glass ${t.glass} ml</button><button type="button" class="btn" data-a="water" data-ml="${t.bottle}">${ic('plus')}Bottle ${t.bottle} ml</button><button type="button" class="btn" data-a="unwater" ${w ? '' : 'disabled'}>${ic('undo-2')}Undo</button></div>`,
      `<button type="button" class="lk sm" data-a="targets">Target</button>`
    );
  },

  sleep() {
    const s = day(ctx.cur).sl;
    const h = s ? slept(ctx.cur) : 0;
    const g = ctx.S.tg.sleep;
    const pt = (a, r) => {
      const x = Math.PI * (1 - a);
      return [160 + Math.cos(x) * r, 158 - Math.sin(x) * r];
    };
    const N = 49;
    const tk = Array.from({ length: N }, (_, i) => {
      const a = i / (N - 1);
      const [x, y] = pt(a, 120);
      const [X, Y] = pt(a, 146);
      const on = s && a * 12 <= h + 0.01;
      return `<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${on ? 'var(--hi)' : 'var(--ink)'}" stroke-opacity="${on ? 1 : 0.35}" stroke-width="${on ? 5 : 3}" stroke-linecap="round"/>`;
    }).join('');
    const [gx, gy] = pt(cl(g / 12), 109);
    const [kx, ky] = pt(cl(h / 12), 133);
    return card(
      'sleep',
      'Sleep',
      'moon',
      `<div class="gauge" data-g="sleep" role="slider" aria-label="Hours of sleep" aria-valuemin="0" aria-valuemax="12" aria-valuenow="${s ? h.toFixed(2) : 0}"><svg viewBox="0 0 320 172" aria-hidden="true">${tk}<circle cx="${gx}" cy="${gy}" r="5" fill="var(--warm)"/>${s ? `<circle cx="${kx}" cy="${ky}" r="15" fill="var(--hi)" stroke="var(--bg)" stroke-width="4"/>` : ''}</svg><div class="c"><span class="n">${s ? `${Math.floor(h)}h ${p2(Math.round(h * 60) % 60)}` : '–'}</span><p class="sm mut">${!s ? 'Drag the dial or set times' : h < g - 2 ? 'Short night' : h < g ? 'Nearly there' : h <= g + 2 ? 'On target' : 'Long sleep'} · target ${g}h</p></div></div>
      <div class="times"><label class="f">To bed<input type="time" id="slb" data-sl="b" value="${esc(s?.b || '23:00')}"></label><label class="f">Woke up<input type="time" id="slu" data-sl="u" value="${esc(s?.u || '07:00')}"></label></div>${s ? '' : '<button type="button" class="btn" data-a="logsleep">Log these times</button>'}`
    );
  },

  mood() {
    const d = day(ctx.cur);
    const F = ['frown', 'annoyed', 'meh', 'smile', 'laugh'];
    const W = ['Awful', 'Low', 'Okay', 'Good', 'Great'];
    const r = (k, l) =>
      `<div class="scale"><b class="sm">${l}</b>${[1, 2, 3, 4, 5]
        .map(
          i =>
            `<button type="button" data-a="rate" data-k="${k}" data-n="${i}" aria-pressed="${d[k] === i}" aria-label="${l} ${k === 'mood' ? W[i - 1] : i + ' of 5'}">${k === 'mood' ? ic(F[i - 1]) : i}</button>`
        )
        .join('')}</div>`;
    return card('mood', 'How are you?', 'smile', r('mood', 'Mood') + r('en', 'Energy') + r('st', 'Stress'));
  },

  habits() {
    const h = habs(ctx.cur);
    const n = h.filter(x => hdone(x, ctx.cur)).length;
    return card(
      'habits',
      'Habits',
      'repeat',
      h.length
        ? `<div>${h
            .map(x => {
              const s = streak(x);
              return `<div class="li ${hdone(x, ctx.cur) ? 'done' : ''}">${tick(hdone(x, ctx.cur), 'hab', `data-id="${esc(x.id)}" data-k="${ctx.cur}"`, x.name)}<span class="t">${esc(x.name)}</span>${s > 1 ? `<span class="sm mut row" style="gap:3px">${ic('flame')}${s}</span>` : ''}</div>`;
            })
            .join('')}</div>${bar(n / h.length, 'hb')}<p class="sm mut">${n} of ${h.length} done</p>`
        : `<p class="empty">Pick a few to begin.</p><div class="acts">${HABIT_IDEAS.slice(0, 5)
            .map(x => `<button type="button" class="chip dash" data-a="habidea" data-t="${esc(x)}">${esc(x)}</button>`)
            .join('')}</div>`,
      plusB('habit', 'Add habit')
    );
  },

  move() {
    const d = day(ctx.cur);
    const t = ctx.S.tg;
    return card(
      'move',
      'Move',
      'footprints',
      `<div><span class="n big">${num(d.steps).toLocaleString()}</span> <span>of ${t.steps.toLocaleString()} steps</span></div>${bar(num(d.steps) / t.steps, 'st')}<div class="acts"><button type="button" class="btn" data-a="inc" data-k="steps" data-n="1000">+1,000</button><button type="button" class="btn" data-a="inc" data-k="steps" data-n="-1000">−1,000</button><button type="button" class="btn" data-a="exact" data-k="steps" data-l="Steps">Exact</button></div>
      <div class="li" style="border-top:1px solid var(--line);padding-top:10px"><span class="t"><b>${num(d.move)} min</b> active <span class="mut sm">of ${t.move}</span></span><button type="button" class="ib" data-a="inc" data-k="move" data-n="-5" aria-label="5 minutes less">${ic('minus')}</button><button type="button" class="ib" data-a="inc" data-k="move" data-n="5" aria-label="5 minutes more">${ic('plus')}</button></div><input id="mvn" data-d="mvn" value="${esc(d.mvn)}" placeholder="What did you do? Walk, gym, yoga" aria-label="Workout note">`
    );
  },

  study() {
    const m = studied(ctx.cur);
    return card(
      'study',
      'Study',
      'graduation-cap',
      `${renderTimer()}<div class="row sp"><span><b>${hm(m)}</b> today</span><span class="mut sm">Target ${hm(ctx.S.tg.study)}</span></div>${bar(m / ctx.S.tg.study, 'sy')}<button type="button" class="lk sm" style="justify-self:start" data-a="logstudy">Log time by hand</button>`
    );
  },

  food() {
    const d = day(ctx.cur);
    const m = d.meals || {};
    return card(
      'food',
      'Food',
      'salad',
      `<div>${[
        ['b', 'Breakfast'],
        ['l', 'Lunch'],
        ['d', 'Dinner'],
        ['f', 'Fruit or vegetables'],
        ['p', 'Protein with a meal']
      ]
        .map(
          ([k, l]) =>
            `<div class="li ${m[k] ? 'done' : ''}">${tick(m[k], 'meal', `data-k="${k}"`, l)}<span class="t">${l}</span></div>`
        )
        .join('')}</div><textarea id="food" data-d="food" placeholder="What did you eat? How did it make you feel?" aria-label="Food note">${esc(d.food)}</textarea>`
    );
  },

  pills() {
    return card(
      'pills',
      'Supplements',
      'pill',
      ctx.S.pills.length
        ? `<div class="pills">${[...ctx.S.pills]
            .sort((a, b) => (a.time || '').localeCompare(b.time || ''))
            .map((p, i) => {
              const o = day(ctx.cur).p?.[p.id];
              const c = AC[i % 8];
              return `<button type="button" class="pill" role="checkbox" aria-checked="${!!o}" data-a="pill" data-id="${esc(p.id)}"><svg viewBox="0 0 64 46" aria-hidden="true"><g transform="rotate(-28 32 23)"><rect x="4" y="12" width="56" height="23" rx="11.5" fill="#fff"/><path d="M32 12H48.500a11.500 11.500 0 0 1 0 23H32Z" fill="${c}"/><rect x="4" y="12" width="56" height="23" rx="11.5" fill="none" stroke="#0003"/><path d="M13 17.500H50" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/></g></svg><b>${esc(p.n)}</b><span class="xs mut">${o ? 'Taken' : esc(p.time || 'Any time')}</span></button>`;
            })
            .join('')}</div><button type="button" class="lk sm" style="justify-self:start" data-a="pillman">Edit list</button>`
        : '<p class="empty">Add vitamins or medicine you already take and tick them off each day.</p>',
      plusB('pilladd', 'Add supplement')
    );
  },

  read() {
    const n = num(day(ctx.cur).pages);
    return card(
      'read',
      'Reading',
      'book-open',
      `<div class="step"><button type="button" class="ib" data-a="inc" data-k="pages" data-n="-1" aria-label="One page less">${ic('minus')}</button><div><span class="n big">${n}</span><p class="sm mut">pages of ${ctx.S.tg.pages}</p></div><button type="button" class="ib" data-a="inc" data-k="pages" data-n="1" data-hold aria-label="One page more">${ic('plus')}</button></div>${bar(n / ctx.S.tg.pages, 'pg')}<p class="xs mut">Hold + to go faster</p>`
    );
  },

  people() {
    const L = ctx.S.people
      .map(p => ({ ...p, left: p.last ? num(p.every, 7) - gap(p.last, now()) : 0 }))
      .sort((a, b) => a.left - b.left)
      .slice(0, 5);
    return card(
      'people',
      'People I love',
      'heart',
      L.length
        ? `<div>${L.map(
            p =>
              `<div class="li">${tick(p.last === now(), 'called', `data-id="${esc(p.id)}"`, 'Talked to ' + p.n)}<span class="t">${esc(p.n)}<br><span class="xs mut">${p.last === now() ? 'Talked today' : p.left <= 0 ? 'Time to reach out' : 'Next in ' + p.left + (p.left === 1 ? ' day' : ' days')}</span></span>${edit('person', p.id, 'Edit ' + p.n)}</div>`
          ).join('')}</div>`
        : '<p class="empty">Add someone and how often you want to talk. Birthdays show up in your calendar.</p>',
      plusB('person', 'Add person')
    );
  },

  money() {
    const t = ctx.S.tx.filter(x => x.d === ctx.cur);
    const o = sum(t.filter(x => x.k !== 'in').map(x => num(x.a)));
    return card(
      'money',
      'Money',
      'wallet',
      `<div><span class="n big">${money(o)}</span> <span>spent</span></div>${
        t.length
          ? `<div>${t
              .map(
                x =>
                  `<div class="li"><span class="t">${esc(x.t || x.c)}</span><b>${x.k === 'in' ? '+' : ''}${money(x.a)}</b>${edit('tx', x.id, 'Edit entry')}</div>`
              )
              .join('')}</div>`
          : ''
      }`,
      plusB('tx', 'Add entry')
    );
  },

  quit() {
    const M = [1, 3, 7, 14, 30, 60, 90, 180, 365];
    return card(
      'quit',
      'Days without',
      'flame',
      ctx.S.quits
        .map(x => {
          const n = Math.max(0, gap(x.since, now()));
          const nx = M.find(m => m > n);
          return `<div class="stack" style="gap:8px"><div class="row"><span class="n big">${n}</span><span class="gr">${esc(x.n)}<br><span class="xs mut">${nx ? 'Next milestone ' + nx + (nx === 1 ? ' day' : ' days') : 'A full year'}${num(x.best) > n ? ' · best ' + num(x.best) : ''}</span></span>${edit('quit', x.id, 'Edit ' + x.n)}</div><div class="mile">${M.map(m => `<i class="${n >= m ? 'on' : ''}" title="${m} days"></i>`).join('')}</div></div>`;
        })
        .join('') ||
        `<p class="empty">Count the days since you stopped something.</p><div class="acts">${['Sugar', 'Smoking', 'Late-night scrolling']
          .map(x => `<button type="button" class="chip dash" data-a="quitidea" data-t="${esc(x)}">${esc(x)}</button>`)
          .join('')}</div>`,
      plusB('quit', 'Add counter')
    );
  },

  breathe() {
    return card(
      'breathe',
      'Breathe',
      'wind',
      `<div class="breath"><button type="button" id="brb" data-a="breathe">Start</button></div>${sel(
        'brp',
        [
          ['4,4,4,4', 'Box · 4 in, 4 hold, 4 out, 4 hold'],
          ['4,0,6,0', 'Calm · 4 in, 6 out'],
          ['4,7,8,0', 'Sleepy · 4 in, 7 hold, 8 out']
        ],
        ctx.brp,
        'aria-label="Breathing pattern"'
      )}`
    );
  },

  grat() {
    const d = day(ctx.cur);
    return card(
      'grat',
      'Journal',
      'notebook-pen',
      `<label class="f">One good thing<input id="grat" data-d="grat" value="${esc(d.grat)}" placeholder="Small counts"></label><label class="f">${ASK[(dt(ctx.cur).getDate() + dt(ctx.cur).getMonth() * 3) % ASK.length]}<textarea id="jr" data-d="jr" placeholder="Write freely">${esc(d.jr)}</textarea></label>`
    );
  }
};

function renderOverviewRow() {
  // 1. Upcoming Goals (top 3 active)
  const activeGoals = ctx.S.goals.filter(g => !g.done).slice(0, 3);
  const goalsHtml = activeGoals.length
    ? activeGoals
        .map(g => {
          const p = Math.round(gprog(g) * 100);
          return `<div class="ov-g"><div class="row sp"><span class="t sm" style="font-weight:600">${esc(g.t)}</span><span class="xs mut">${p}%</span></div>${bar(p / 100, 'ovg' + esc(g.id))}</div>`;
        })
        .join('')
    : '<p class="empty sm">No active goals yet. Set one in Goals.</p>';

  // 2. This Week (focus / score mini bar chart)
  const ks = wkDays(ctx.cur);
  const weekStudy = sum(ks.map(studied));
  const useStudy = weekStudy > 0;
  const vals = ks.map(k => (useStudy ? studied(k) : score(k)));
  const maxVal = Math.max(1, ...vals);
  const weekHtml = `<div class="row sp"><span class="n" style="font-size:24px">${useStudy ? hm(weekStudy) : Math.round(sum(vals) / 7) + '%'}</span><span class="xs mut">${useStudy ? 'Focus time' : 'Avg score'}</span></div>
    <div class="ov-bars" role="img" aria-label="${useStudy ? 'Weekly focus minutes' : 'Weekly day score'}">${ks
      .map((k, i) => {
        const pct = Math.max(vals[i] ? 10 : 4, Math.round((vals[i] / maxVal) * 100));
        return `<div class="ov-b ${k === ctx.cur ? 'on' : ''}" title="${W3[dt(k).getDay()]}: ${useStudy ? hm(vals[i]) : vals[i] + '%'}"><i style="height:${pct}%"></i><span>${W3[dt(k).getDay()][0]}</span></div>`;
      })
      .join('')}</div>`;

  // 3. Finances (current month spend vs budget ring)
  const ym = ctx.cur.slice(0, 7);
  const mTx = ctx.S.tx.filter(t => t.d.startsWith(ym));
  const spent = sum(mTx.filter(t => t.k !== 'in').map(t => num(t.a)));
  const totalBudget = sum(Object.values(ctx.S.budgets).map(v => num(v)));
  const ratio = totalBudget > 0 ? cl(spent / totalBudget) : 0;
  const pct = totalBudget > 0 ? Math.round((spent / totalBudget) * 100) : 0;
  const finHtml = `<div class="ov-fin">
    <div class="gr">
      <div class="n" style="font-size:26px">${money(spent)}</div>
      <p class="xs mut">${totalBudget > 0 ? `of ${money(totalBudget)} budget` : 'spent this month'}</p>
    </div>
    <div class="ov-ring" role="img" aria-label="${totalBudget > 0 ? pct + '% of monthly budget spent' : 'Monthly spending'}">
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="26"/>
        <circle cx="32" cy="32" r="26" pathLength="100" style="--v:${ratio};${ratio ? '' : 'opacity:0'}"/>
      </svg>
      <span class="xs" style="font-weight:700">${totalBudget > 0 ? pct + '%' : '—'}</span>
    </div>
  </div>`;

  return `<div class="g3 ov-row">
    ${card('ov-goals', 'Upcoming Goals', 'target', goalsHtml, `<button type="button" class="lk sm" style="min-height:32px" data-a="go" data-k="goals">See all</button>`)}
    ${card('ov-week', 'This Week', 'activity', weekHtml, `<button type="button" class="lk sm" style="min-height:32px" data-a="go" data-k="week">Calendar</button>`)}
    ${card('ov-fin', 'Finances', 'wallet', finHtml, `<button type="button" class="lk sm" style="min-height:32px" data-a="go" data-k="money">Details</button>`)}
  </div>`;
}

export function renderToday() {
  const sc = score(ctx.cur);
  const h = new Date().getHours();
  const hi = h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  const todayKey = now();
  const d = dt(ctx.cur);
  const curLabel = `${W3[d.getDay()]} ${d.getDate()} ${MO[d.getMonth()].slice(0, 3)}`;
  const visibleCards = Object.keys(CARDS).filter(c => !ctx.S.off[c]);

  return `<div class="hero">
    <div>
      <h1>${ctx.cur === todayKey ? hi + (ctx.S.name ? ', ' + esc(ctx.S.name) : '') : curLabel}</h1>
      <p>${ctx.cur === todayKey ? `<b>${WD[d.getDay()]}, ${d.getDate()} ${MO[d.getMonth()]}.</b> ` : ''}${esc(nudge())}</p>
      ${ctx.cur === todayKey ? '' : `<button type="button" class="lk" data-a="goto" data-k="${todayKey}">Back to today</button>`}
    </div>
    <div class="ring" role="img" aria-label="Day score ${sc} percent">
      <svg viewBox="0 0 132 132" aria-hidden="true">
        <circle cx="66" cy="66" r="58"/>
        <circle cx="66" cy="66" r="58" pathLength="100" data-tw="ring" style="--v:${sc / 100};${sc ? '' : 'opacity:0'}"/>
      </svg>
      <div><span class="n">${sc}%</span><p class="xs">of today</p></div>
    </div>
  </div>
  <div class="strip">
    <button type="button" class="ib" data-a="goto" data-k="${plus(ctx.cur, -7)}" aria-label="Previous week">${ic('chevron-left')}</button>
    ${wkDays(ctx.cur)
      .map(
        k =>
          `<button type="button" class="d" data-a="goto" data-k="${k}" ${k === ctx.cur ? 'aria-current="date"' : ''} aria-label="${esc(W3[dt(k).getDay()])} ${dt(k).getDate()} ${esc(MO[dt(k).getMonth()].slice(0, 3))}, ${score(k)}%"><span class="xs">${W3[dt(k).getDay()]}</span><span class="n">${dt(k).getDate()}</span><u style="--p:${score(k)}"></u></button>`
      )
      .join('')}
    <button type="button" class="ib" data-a="goto" data-k="${plus(ctx.cur, 7)}" aria-label="Next week">${ic('chevron-right')}</button>
  </div>
  ${quick()}
  ${ctx.S.off.overview ? '' : renderOverviewRow()}
  ${visibleCards.length ? cols('today', visibleCards.map(c => T[c]())) : `<section class="card"><p class="empty">All Today cards are hidden. Turn some back on in Me.</p><button type="button" class="btn p" style="justify-self:start" data-a="go" data-k="me">Open Me settings</button></section>`}`;
}
