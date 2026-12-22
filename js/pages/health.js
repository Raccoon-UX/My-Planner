import { bar, card, chart } from '../components.js';
import { back, ctx, day, slept, water } from '../state.js';
import { hm, nice, num, sum } from '../utils.js';
import { T } from './today.js';

export function renderHealth() {
  const ks = back(30);
  const wt = Object.keys(ctx.S.days)
    .filter(k => num(ctx.S.days[k].wt))
    .sort()
    .slice(-30);
  const f = (k, n) => num(day(k)[n]);

  const corrBody = (() => {
    const g = a => (a.length ? sum(a.map(k => f(k, 'mood'))) / a.length : 0);
    const r = ks.filter(k => slept(k) && f(k, 'mood'));
    const A = r.filter(k => slept(k) >= ctx.S.tg.sleep - 1);
    const B = r.filter(k => slept(k) < ctx.S.tg.sleep - 1);
    return A.length > 2 && B.length > 2
      ? `<p>Your average mood after each kind of night, over the last 30 days.</p>${[
          [`${ctx.S.tg.sleep - 1}h or more`, A],
          [`Under ${ctx.S.tg.sleep - 1}h`, B]
        ]
          .map(
            ([l, x], i) =>
              `<div class="hb"><b>${l}</b>${bar(g(x) / 5, 'ms' + i)}<span>${g(x).toFixed(1)} of 5</span></div>`
          )
          .join('')}<p class="sm mut">${A.length} and ${B.length} nights. A pattern, not proof.</p>`
      : '<p class="empty">Log sleep and mood for a couple of weeks and this will show how they move together.</p>';
  })();

  return `<div class="top">
    <h1>Health</h1>
    <div class="acts">
      <button type="button" class="btn" data-a="exact" data-k="wt" data-l="Weight (kg)">Log weight</button>
      <button type="button" class="btn p" data-a="targets">Daily targets</button>
    </div>
  </div>
  <div class="g2">
    ${card('hw', 'Water, 30 days', 'droplet', chart(ks, water, ctx.S.tg.water, v => (v / 1000).toFixed(1) + ' L'))}
    ${card('hs', 'Sleep, 30 days', 'moon', chart(ks, slept, ctx.S.tg.sleep, v => hm(v * 60)))}
    ${card('ht', 'Steps, 30 days', 'footprints', chart(ks, k => f(k, 'steps'), ctx.S.tg.steps, v => Math.round(v).toLocaleString()))}
    ${card('hv', 'Active minutes, 30 days', 'activity', chart(ks, k => f(k, 'move'), ctx.S.tg.move, hm))}
    ${card('hm', 'Mood, 30 days', 'smile', chart(ks, k => f(k, 'mood'), 0, v => Math.round(v * 10) / 10 + ' of 5', 5))}
    ${card('hz', 'Mood and sleep', 'moon', corrBody)}
    ${
      wt.length
        ? card(
            'hk',
            'Weight',
            'activity',
            `<div>${wt
              .slice(-6)
              .reverse()
              .map(k => `<div class="li"><span class="t">${nice(k)}</span><b>${num(ctx.S.days[k].wt)} kg</b></div>`)
              .join('')}</div>`
          )
        : ''
    }
    ${T.pills()}
  </div>
  <p class="sm mut" style="margin-top:16px">A record of what you log, not medical advice. For anything that worries you, talk to a doctor.</p>`;
}
