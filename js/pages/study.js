import { add, bar, card, chart, cols, edit, tick } from '../components.js';
import { back, ctx, now, studied } from '../state.js';
import { esc, gap, hm, ic, nice, num, sum } from '../utils.js';
import { T } from './today.js';

export function renderStudy() {
  const ks = back(14);
  const by = ctx.S.subjects.map(s => [
    s,
    sum(
      Object.values(ctx.S.days)
        .flatMap(d => d.study || [])
        .filter(x => x.s === s.id)
        .map(x => num(x.m))
    )
  ]);
  const mx = Math.max(1, ...by.map(b => b[1]));
  const todayKey = now();
  const ex = ctx.S.exams.filter(x => x.d >= todayKey).sort((a, b) => a.d.localeCompare(b.d));

  const recent = Object.entries(ctx.S.days)
    .flatMap(([k, d]) => (d.study || []).map((entry, idx) => ({ k, idx, s: entry.s, m: num(entry.m) })))
    .filter(x => x.m > 0)
    .sort((a, b) => b.k.localeCompare(a.k) || b.idx - a.idx)
    .slice(0, 8);

  return `<div class="top">
    <h1>Study</h1>
    <div class="acts">
      <button type="button" class="btn" data-a="exam">${ic('plus')}Exam or deadline</button>
      <button type="button" class="btn p" data-a="subject">${ic('plus')}Subject</button>
    </div>
  </div>
  ${cols('study', [
    T.study(),
    card(
      'ex',
      'Coming up',
      'calendar',
      ex
        .map(
          x =>
            `<div class="li"><span class="n big" style="min-width:64px">${gap(todayKey, x.d)}</span><span class="t">${esc(x.n)}<br><span class="sm mut">${gap(todayKey, x.d) === 1 ? 'day' : 'days'} · ${nice(x.d)}</span></span>${edit('exam', x.id, 'Edit ' + x.n)}</div>`
        )
        .join('') || '<p class="empty">Add an exam or deadline and the countdown starts. It also appears in your calendar.</p>'
    ),
    card('s14', 'Last 14 days', 'activity', chart(ks, studied, ctx.S.tg.study, hm)),
    card(
      'sb',
      'Time by subject',
      'clock',
      by.map(([s, m]) => `<div class="hb"><b>${esc(s.n)}</b>${bar(m / mx, 'sb' + esc(s.id))}<span>${hm(m)}</span></div>`).join('') ||
        '<p class="empty">Add a subject, then pick it when you start the timer.</p>'
    ),
    card(
      'sr',
      'Recent sessions',
      'history',
      recent.length
        ? `<div>${recent
            .map(r => {
              const subName = ctx.S.subjects.find(s => s.id === r.s)?.n || 'Focus';
              return `<div class="li"><span class="t">${esc(subName)}<br><span class="xs mut">${nice(r.k)}</span></span><b>${hm(r.m)}</b><button type="button" class="ib q" data-a="studyx" data-k="${r.k}" data-i="${r.idx}" aria-label="Delete ${esc(subName)} session">${ic('x')}</button></div>`;
            })
            .join('')}</div>`
        : '<p class="empty">Completed timer sessions and logged study blocks appear here.</p>'
    ),
    ...ctx.S.subjects.map(s => {
      const t = s.topics || [];
      const d = t.filter(x => x.d).length;
      return card(
        'su' + s.id,
        esc(s.n),
        'book-open',
        `<div>${
          t
            .map(
              (x, i) =>
                `<div class="li ${x.d ? 'done' : ''}">${tick(x.d, 'topic', `data-id="${esc(s.id)}" data-i="${i}"`, x.t)}<span class="t">${esc(x.t)}</span><button type="button" class="ib q" data-a="topicx" data-id="${esc(s.id)}" data-i="${i}" aria-label="Delete ${esc(x.t)}">${ic('x')}</button></div>`
            )
            .join('') || '<p class="empty">List the chapters or topics to cover.</p>'
        }</div>${t.length ? bar(d / t.length, 'tp' + esc(s.id)) + `<p class="sm mut">${d} of ${t.length} covered</p>` : ''}${add('nt' + esc(s.id), 'addtopic', 'Add a topic', `data-id="${esc(s.id)}"`)}`,
        edit('subject', s.id, 'Edit ' + s.n)
      );
    })
  ])}`;
}
