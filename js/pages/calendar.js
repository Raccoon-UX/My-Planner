import { add, bar, card, quick, tabs, tick } from '../components.js';
import { CATS, H0, M3, MO, W3 } from '../constants.js';
import {
  ctx,
  day,
  eventsOn,
  habs,
  hdone,
  money,
  now,
  slept,
  studied,
  water,
  wkDays,
  wkStart
} from '../state.js';
import { cl, dt, esc, gap, hm, ic, key, mins, nice, num, p2, plus, sum } from '../utils.js';
import { getTasksDueOn, isTaskDoneOn } from '../tasks.js';

function lay(es) {
  const a = es
    .filter(e => e.time)
    .map(e => ({ e, s: cl(mins(e.time), 0, 1439), n: Math.max(30, num(e.dur, 60)) }));
  let g = [];
  let end = -1;
  const fin = () => {
    const cs = [];
    for (const x of g) {
      let c = cs.findIndex(z => z <= x.s);
      if (c < 0) c = cs.push(0) - 1;
      cs[c] = x.s + x.n;
      x.c = c;
    }
    for (const x of g) x.w = cs.length;
    g = [];
  };
  for (const x of a) {
    if (x.s >= end) fin();
    g.push(x);
    end = Math.max(end, x.s + x.n);
  }
  fin();
  return a;
}

function weekGrid(ks) {
  const n = new Date();
  const nm = n.getHours() * 60 + n.getMinutes();
  const pct = m => (m / 60 - H0) * 46;
  const open = e => (e.bday || e.exam ? '' : `data-a="event" data-id="${esc(e.id)}"`);
  const todayKey = now();

  return `<div class="wk">
    <span></span>
    ${ks.map(k => `<button type="button" class="h ${k === todayKey ? 'on' : ''}" data-a="open" data-k="${k}"><span class="sm">${W3[dt(k).getDay()]}</span><span class="n">${dt(k).getDate()}</span></button>`).join('')}
    <span></span>
    ${ks
      .map(
        k =>
          `<div>${eventsOn(k)
            .filter(e => !e.time || mins(e.time) < H0 * 60)
            .map(
              e =>
                `<button type="button" class="ev f" style="--c:${CATS[e.cat] || '#fff'}" ${open(e)} data-k="${k}">${esc((e.time ? e.time + ' ' : '') + e.t)}</button>`
            )
            .join('')}${getTasksDueOn(k)
            .map(
              t =>
                `<button type="button" class="ev f tchip ${isTaskDoneOn(t, k) ? 'done' : ''}" data-a="todo" data-id="${esc(t.id)}" data-k="${k}" title="Toggle task: ${esc(t.t)}">${ic(isTaskDoneOn(t, k) ? 'check' : 'check-square')} ${esc(t.t)}</button>`
            )
            .join('')}</div>`
      )
      .join('')}
    <div class="hrs">${Array.from({ length: 17 }, (_, i) => `<span>${i ? p2(i + H0) + ':00' : ''}</span>`).join('')}</div>
    ${ks
      .map(
        k =>
          `<div class="cday ${k === todayKey ? 'on' : ''}" data-slot="${k}" title="Click a time slot to add an event">${lay(eventsOn(k))
            .filter(x => x.s >= H0 * 60)
            .map(
              x =>
                `<button type="button" class="ev" style="--c:${CATS[x.e.cat] || '#fff'};top:${pct(x.s)}px;height:${Math.min((x.n / 60) * 46, pct(1380) - pct(x.s)) - 2}px;left:${(x.c / x.w) * 100}%;width:calc(${100 / x.w}% - 3px)" ${open(x.e)} data-k="${k}">${esc(x.e.t)}<br>${esc(x.e.time)}</button>`
            )
            .join('')}${k === todayKey && nm > H0 * 60 && nm < 1380 ? `<i class="nowl" style="top:${pct(nm)}px"></i>` : ''}</div>`
      )
      .join('')}
  </div>
  <div class="wlist">${ks
    .map(
      k =>
        `<div class="li" style="align-items:flex-start;padding:10px 0"><button type="button" data-a="open" data-k="${k}" style="width:52px;text-align:left"><span class="sm">${W3[dt(k).getDay()]}</span><br><span class="n" style="font-size:24px">${dt(k).getDate()}</span></button><div class="gr">${
          eventsOn(k)
            .map(
              e =>
                `<button type="button" class="ev f" style="--c:${CATS[e.cat] || '#fff'};min-height:40px;font-size:15px" ${open(e)} data-k="${k}">${esc((e.time ? e.time + '  ' : '') + e.t)}</button>`
            )
            .join('') || '<span class="mut sm">Free</span>'
        }</div><button type="button" class="ib q" data-a="event" data-k="${k}" aria-label="Add on ${nice(k)}">${ic('plus')}</button></div>`
    )
    .join('')}</div>`;
}

function monthGrid() {
  const f = ctx.cur.slice(0, 8) + '01';
  const s = wkStart(f);
  const last = key(new Date(dt(f).getFullYear(), dt(f).getMonth() + 1, 0));
  const n = Math.ceil((gap(s, last) + 1) / 7) * 7;
  const todayKey = now();

  return `<div class="mon">
    ${[0, 1, 2, 3, 4, 5, 6].map(i => `<b class="sm" style="text-align:center">${W3[(i + ctx.S.ws) % 7]}</b>`).join('')}
    ${Array.from({ length: n }, (_, i) => {
      const k = plus(s, i);
      const e = eventsOn(k);
      const ts = getTasksDueOn(k);
      const items = [
        ...e.slice(0, 2).map(x => `<span style="--c:${CATS[x.cat] || '#fff'}">${esc(x.t)}</span>`),
        ...ts.slice(0, Math.max(0, 3 - Math.min(2, e.length))).map(t => `<span class="mtask ${isTaskDoneOn(t, k) ? 'done' : ''}">${esc(t.t)}</span>`)
      ];
      const total = e.length + ts.length;
      return `<button type="button" class="c ${k.slice(0, 7) === f.slice(0, 7) ? '' : 'o'} ${k === todayKey ? 'on' : ''}" data-a="open" data-k="${k}" aria-label="${nice(k)}, ${e.length} events, ${ts.length} tasks"><b>${+k.slice(8)}</b>${items.join('')}${total > items.length ? `<small class="xs mut">+${total - items.length}</small>` : ''}</button>`;
    }).join('')}
  </div>`;
}

export function renderCalendar() {
  const m = ctx.tab.week === 'month';
  const ks = wkDays(ctx.cur);
  const W = ctx.S.weeks[ks[0]] || {};
  const g = W.g || [];
  const a = dt(ks[0]);
  const b = dt(ks[6]);
  const ttl = m
    ? `${MO[dt(ctx.cur).getMonth()]} ${dt(ctx.cur).getFullYear()}`
    : `${a.getDate()} ${a.getMonth() === b.getMonth() ? '' : M3[a.getMonth()] + ' '}– ${b.getDate()} ${MO[b.getMonth()]}`;
  const mv = n =>
    m
      ? (() => {
          const d = dt(ctx.cur);
          return key(new Date(d.getFullYear(), d.getMonth() + n, 1));
        })()
      : plus(ctx.cur, 7 * n);

  return `<div class="top">
    <h1>${ttl}</h1>
    <div class="row wrap">
      <button type="button" class="ib" data-a="goto" data-k="${mv(-1)}" aria-label="Previous">${ic('chevron-left')}</button>
      <button type="button" class="btn" data-a="goto" data-k="${now()}">Today</button>
      <button type="button" class="ib" data-a="goto" data-k="${mv(1)}" aria-label="Next">${ic('chevron-right')}</button>
      ${tabs('week', { week: 'Week', month: 'Month' })}
    </div>
  </div>
  ${quick()}
  <div class="acts" style="margin:-4px 0 16px">${['gym every mon wed fri 7am', 'team call tomorrow 11:30', 'mom birthday 20 aug']
    .map(t => `<button type="button" class="chip dash" data-a="qfill" data-t="${t}">${t}</button>`)
    .join('')}</div>
  <div class="stack">
    <section class="card">${m ? monthGrid() : weekGrid(ks)}</section>
    ${
      m
        ? ''
        : `<div class="g2">
          ${card(
            'wg',
            'Goals this week',
            'target',
            `<div>${
              g
                .map(
                  (x, i) =>
                    `<div class="li ${x.d ? 'done' : ''}">${tick(x.d, 'wgd', `data-i="${i}"`, x.t)}<span class="t">${esc(x.t)}</span><button type="button" class="ib q" data-a="wgx" data-i="${i}" aria-label="Delete ${esc(x.t)}">${ic('x')}</button></div>`
                )
                .join('') || '<p class="empty">Three is plenty. What would make this a good week?</p>'
            }</div>${g.length ? bar(g.filter(x => x.d).length / g.length, 'wg') : ''}${add('nwg', 'addwg', 'Add a weekly goal')}`
          )}
          ${card(
            'wr',
            'Look back at the week',
            'history',
            [
              ['win', 'What went well?'],
              ['hard', 'What was hard?'],
              ['next', 'What changes next week?']
            ]
              .map(
                ([k, l]) =>
                  `<label class="f">${l}<textarea id="wr${k}" data-w="${k}" style="min-height:64px">${esc(W[k])}</textarea></label>`
              )
              .join('')
          )}
        </div>
        ${card(
          'ws',
          'The week in numbers',
          'activity',
          `<div class="g3">${[
            ['Water', (sum(ks.map(water)) / 1000).toFixed(1) + ' L'],
            ['Average sleep', hm((sum(ks.map(slept)) / (ks.filter(slept).length || 1)) * 60)],
            ['Study', hm(sum(ks.map(studied)))],
            ['Habits ticked', sum(ks.map(k => habs(k).filter(h => hdone(h, k)).length))],
            ['Steps', sum(ks.map(k => num(day(k).steps))).toLocaleString()],
            ['Spent', money(sum(ctx.S.tx.filter(x => x.k !== 'in' && ks.includes(x.d)).map(x => num(x.a))))]
          ]
            .map(([l, v]) => `<div class="kp"><span class="n">${v}</span><span class="mut">${l}</span></div>`)
            .join('')}</div>`
        )}`
    }
  </div>`;
}
