import { bar, card } from '../components.js';
import { AC, MO } from '../constants.js';
import { ctx, day, habs, hdone, medals, now, score, slept, studied, water } from '../state.js';
import { cl, gap, nice, num, p2, sum } from '../utils.js';

export function renderYear() {
  const L = {
    score: 'Day score',
    mood: 'Mood',
    water: 'Water',
    sleep: 'Sleep',
    study: 'Study',
    habits: 'Habits'
  };
  const Y = 2027;
  const f = {
    score,
    mood: k => num(day(k).mood) * 20,
    water: k => (water(k) / ctx.S.tg.water) * 100,
    sleep: k => (slept(k) / ctx.S.tg.sleep) * 100,
    study: k => (studied(k) / ctx.S.tg.study) * 100,
    habits: k => {
      const h = habs(k);
      return h.length ? (h.filter(x => hdone(x, k)).length / h.length) * 100 : 0;
    }
  }[ctx.ymode];

  const t = now();
  const gone = cl(gap('2027-01-01', t) + 1, 0, 365);
  const ks = Object.keys(ctx.S.days).filter(k => k.startsWith('2027'));
  const ms = medals();
  const earned = ms.filter(m => m[2] >= m[3]).length;

  return `<div class="top">
    <h1>My year</h1>
    <div class="tabs">${Object.entries(L)
      .map(
        ([k, l]) =>
          `<button type="button" class="chip" data-a="ymode" data-k="${k}" aria-pressed="${ctx.ymode === k}">${l}</button>`
      )
      .join('')}</div>
  </div>
  <div class="stack">
    <section class="card">
      <p>${
        t < '2027-01-01'
          ? `2027 starts in ${gap(t, '2027-01-01')} days. Every square is a day waiting to be filled.`
          : `Day ${gone} of 365. The brighter the square, the fuller the day. Tap one to open it.`
      }</p>
      <div class="yr" role="region" aria-label="2027 year in pixels">${MO.map(
        (m, i) =>
          `<span>${m.slice(0, 3)}</span>${Array.from({ length: 31 }, (_, d) => {
            const k = `${Y}-${p2(i + 1)}-${p2(d + 1)}`;
            if (d >= new Date(Y, i + 1, 0).getDate()) return '<span></span>';
            const v = Math.round(cl(f(k), 0, 100));
            return `<button type="button" data-a="open" data-k="${k}" class="${k === t ? 'on' : ''}" style="--p:${v}" title="${nice(k)}: ${v}%" aria-label="${nice(k)}, ${v}%"></button>`;
          }).join('')}`
      ).join('')}</div>
    </section>
    ${card(
      'yn',
      '2027 so far',
      'sparkles',
      `<div class="g3">${[
        ['Days logged', ks.length],
        ['Water', Math.round(sum(ks.map(water)) / 1000).toLocaleString() + ' L'],
        ['Study', Math.round(sum(ks.map(studied)) / 60) + ' h'],
        ['Pages read', sum(ks.map(k => num(day(k).pages))).toLocaleString()],
        ['Steps', sum(ks.map(k => num(day(k).steps))).toLocaleString()],
        ['Habits ticked', sum(ks.map(k => Object.values(day(k).h || {}).filter(Boolean).length)).toLocaleString()]
      ]
        .map(([l, v]) => `<div class="kp"><span class="n">${v}</span><span class="mut">${l}</span></div>`)
        .join('')}</div>`
    )}
    ${card(
      'ym',
      `Medals: ${earned} of ${ms.length}`,
      'award',
      `<div class="med">${ms
        .map(
          ([n, d, v, g], i) =>
            `<div class="${v >= g ? '' : 'no'}"><svg class="m" viewBox="0 0 66 78" aria-hidden="true"><path d="M18 40L10 76L24 68L33 77L42 68L56 76L48 40Z" fill="${AC[(i + 3) % 8]}"/><circle cx="33" cy="30" r="28" fill="${AC[i % 8]}"/><circle cx="33" cy="30" r="21" fill="none" stroke="#0004" stroke-width="2.500"/><path d="M33 17l4 8.500 9 1-6.700 6.200 1.900 9L33 37.200l-8.200 4.500 1.900-9L20 26.500l9-1Z" fill="#fff"/></svg><b>${n}</b><span class="xs mut">${d}</span>${v >= g ? '<span class="xs"><b>Earned</b></span>' : bar(v / g, 'md' + i)}</div>`
        )
        .join('')}</div>`
    )}
  </div>`;
}
