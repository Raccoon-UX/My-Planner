import { bar, card, edit, monNav } from '../components.js';
import { HABIT_IDEAS, W3 } from '../constants.js';
import { ctx, due, hdone, now, streak } from '../state.js';
import { dt, esc, ic, nice, p2 } from '../utils.js';

export function renderHabits() {
  ctx.mon ||= ctx.cur.slice(0, 7);
  const [y, m] = ctx.mon.split('-').map(Number);
  const n = new Date(y, m, 0).getDate();
  const ks = Array.from({ length: n }, (_, i) => `${ctx.mon}-${p2(i + 1)}`);
  const todayKey = now();

  return `<div class="top"><h1>Habits</h1>${monNav()}</div>
  <div class="stack">
    <section class="card">
      ${
        ctx.S.habits.length
          ? `<div class="scroll"><table class="hm"><thead><tr><th class="nm" aria-label="Habit"></th>${ks
              .map(k => `<th class="${k === todayKey ? 'on' : ''}">${W3[dt(k).getDay()][0]}<br>${+k.slice(8)}</th>`)
              .join('')}<th></th></tr></thead><tbody>${ctx.S.habits
              .map(
                h =>
                  `<tr><th class="nm">${esc(h.name)}</th>${ks
                    .map(
                      k =>
                        `<td><button type="button" class="${due(h, k) ? '' : 'off'}" role="checkbox" aria-checked="${hdone(h, k)}" aria-label="${esc(h.name)}, ${nice(k)}" data-a="hab" data-id="${esc(h.id)}" data-k="${k}"></button></td>`
                    )
                    .join('')}<td>${edit('habit', h.id, 'Edit ' + h.name)}</td></tr>`
              )
              .join('')}</tbody></table></div>`
          : '<p class="empty">No habits yet. Pick some below, or write your own.</p>'
      }
      <div class="acts"><button type="button" class="btn p" data-a="habit">${ic('plus')}New habit</button></div>
    </section>
    <div class="g2">
      ${card(
        'hs',
        'Streaks and consistency',
        'flame',
        ctx.S.habits
          .map(h => {
            const d = ks.filter(k => k <= todayKey && due(h, k) && (k >= h.from || hdone(h, k)));
            const r = d.length ? d.filter(k => hdone(h, k)).length / d.length : 0;
            return `<div><div class="row sp"><b class="gr">${esc(h.name)}</b><span class="sm mut">${streak(h)}-day streak · ${Math.round(r * 100)}%</span></div>${bar(r, 'hr' + esc(h.id))}</div>`;
          })
          .join('') || '<p class="empty">Your streaks will show here.</p>'
      )}
      ${card(
        'hi',
        'Ideas to borrow',
        'sparkles',
        `<div class="acts">${HABIT_IDEAS.filter(x => !ctx.S.habits.some(h => h.name === x))
          .map(x => `<button type="button" class="chip dash" data-a="habidea" data-t="${esc(x)}">${esc(x)}</button>`)
          .join('')}</div><p class="sm mut">Start with two or three. Add more once those feel easy.</p>`
      )}
    </div>
  </div>`;
}
