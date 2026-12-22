import { bar, card, cols, edit, monNav, plusB, tick } from '../components.js';
import { SPEND } from '../constants.js';
import { ctx, money } from '../state.js';
import { esc, ic, nice, num, sum } from '../utils.js';

export function renderMoney() {
  ctx.mon ||= ctx.cur.slice(0, 7);
  const x = ctx.S.tx.filter(t => t.d.startsWith(ctx.mon));
  const inn = sum(x.filter(t => t.k === 'in').map(t => num(t.a)));
  const out = sum(x.filter(t => t.k !== 'in').map(t => num(t.a)));
  const by = SPEND.map(c => [
    c,
    sum(x.filter(t => t.k !== 'in' && t.c === c).map(t => num(t.a))),
    num(ctx.S.budgets[c])
  ])
    .filter(r => r[1] || r[2])
    .sort((a, b) => b[1] - a[1]);
  const mx = Math.max(1, ...by.map(r => r[1]));

  return `<div class="top">
    <h1>Money</h1>
    <div class="row wrap">${monNav()}<button type="button" class="btn p" data-a="tx">${ic('plus')}Entry</button></div>
  </div>
  <section class="card" style="margin-bottom:16px">
    <div class="g3">${[
      ['Came in', inn],
      ['Went out', out],
      ['Left over', inn - out]
    ]
      .map(
        ([l, v]) =>
          `<div class="kp"><span class="n">${v < 0 ? '−' : ''}${money(Math.abs(v))}</span><span class="mut">${l}</span></div>`
      )
      .join('')}</div>
  </section>
  ${cols('money', [
    card(
      'mb',
      'Where it goes',
      'wallet',
      by
        .map(
          ([c, v, b]) =>
            `<div class="hb"><b>${c}</b>${bar(b ? v / b : v / mx, 'mb' + c)}<span class="sm">${money(v)}${b ? ` of ${money(b)}${v > b ? ' · over' : ''}` : ''}</span></div>`
        )
        .join('') || '<p class="empty">Add what you spend and it sorts itself here.</p>',
      `<button type="button" class="lk sm" data-a="budgets">Budgets</button>`
    ),
    card(
      'mp',
      'Saving for',
      'piggy-bank',
      ctx.S.pots
        .map(
          p =>
            `<div class="stack" style="gap:7px"><div class="row"><b class="gr">${esc(p.n)}</b><button type="button" class="btn" data-a="potadd" data-id="${esc(p.id)}">${ic('plus')}Add</button>${edit('pot', p.id, 'Edit ' + p.n)}</div>${bar(num(p.have) / Math.max(1, num(p.goal)), 'po' + esc(p.id))}<p class="sm mut">${money(p.have)} of ${money(p.goal)}</p></div>`
        )
        .join('') || '<p class="empty">A trip, a laptop, an emergency fund. Name it and watch it fill.</p>',
      plusB('pot', 'Add savings goal')
    ),
    card(
      'ml',
      'Bills and subscriptions',
      'repeat',
      ctx.S.bills.length
        ? `<div>${[...ctx.S.bills]
            .sort((a, b) => num(a.day) - num(b.day))
            .map(b => {
              const o = ctx.S.paid[ctx.mon + ':' + b.id];
              return `<div class="li ${o ? 'done' : ''}">${tick(o, 'paid', `data-id="${esc(b.id)}"`, b.n + ' paid')}<span class="t">${esc(b.n)}<br><span class="xs mut">Due on day ${num(b.day)}</span></span><b>${money(b.a)}</b>${edit('bill', b.id, 'Edit ' + b.n)}</div>`;
            })
            .join('')}</div><p class="sm mut">${money(sum(ctx.S.bills.map(b => num(b.a))))} every month</p>`
        : '<p class="empty">List what leaves your account every month and tick it when paid.</p>',
      plusB('bill', 'Add bill')
    ),
    card(
      'mt',
      'Entries',
      'list-todo',
      x.length
        ? `<div>${[...x]
            .sort((a, b) => b.d.localeCompare(a.d))
            .map(
              t =>
                `<div class="li"><span class="t">${esc(t.t || t.c)}<br><span class="xs mut">${nice(t.d)} · ${esc(t.k === 'in' ? 'Income' : t.c)}</span></span><b>${t.k === 'in' ? '+' : ''}${money(t.a)}</b>${edit('tx', t.id, 'Edit entry')}</div>`
            )
            .join('')}</div>`
        : '<p class="empty">Nothing logged this month.</p>'
    )
  ])}`;
}
